#!/usr/bin/env node

import { studioDraftDiff } from "./studio-draft-diff.mjs";
import { assessStudioReadiness } from "./studio-readiness.mjs";
import { studioWorkspaceId, readStudioDraft, writeStudioDraft, listStudioDrafts } from "./studio-drafts.mjs";

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { importStudioPhoto, MAX_PHOTO_BYTES } from "./studio-photo-service.mjs";
import {preparePhotoAdjustment,adjustmentSource} from './studio-photo-adjustments.mjs';
import { importStudioVideo, MAX_VIDEO_BYTES } from './studio-video-service.mjs';
import { byteRange } from '../workers/photo-auth/video-service.mjs';
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareJourneyPlan, journeyRevision } from "./journey-planner.mjs";
import { writePlanSources } from "./studio-plan-sources.mjs";
import { rememberRevision, readRevision, reconcile, conflictReview } from "./studio-reconcile.mjs";
import "../studio/plan-extras.js";
import { createJourney } from "./create-journey.mjs";
import { loadContent, validateOverrides } from "./journey-content.mjs";
import { renderJourneyPage, studioAsset, readOverrides } from "./build-site.mjs";
import { proposeGpxRoute } from "./gpx-route-service.mjs";
import { proposeStudioRoute, studioRouteAvailability } from "./studio-route-service.mjs";

const repoRoot = process.env.ATLAS_STUDIO_ROOT ? path.resolve(process.env.ATLAS_STUDIO_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.ATLAS_STUDIO_PORT || 4173);
const photoPath = path.join(repoRoot, "content/photo-overrides.json");
const routePath = path.join(repoRoot, "content/route-overrides.json");
const dayPath = path.join(repoRoot, "content/day-overrides.json");
const backupDirectory = path.join(repoRoot, "build/studio-backups");
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif"
  ,".mp4": "video/mp4"
};

function readJson(filename) {
  return JSON.parse(fs.readFileSync(filename, "utf8"));
}

function isPlainObject(value) {
  return Boolean(value) && !Array.isArray(value) && typeof value === "object";
}

function validCoordinate(point) {
  return Array.isArray(point) && point.length === 2 && Number.isFinite(point[0]) && Number.isFinite(point[1]) && Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}

function validateState(state) {
  if (!isPlainObject(state) || !isPlainObject(state.photos) || !isPlainObject(state.routes) || !isPlainObject(state.days)) throw new Error("State must contain photo, route, and day objects");
  for (const [id, photo] of Object.entries(state.photos)) {
    if (!id || !isPlainObject(photo)) throw new Error("Invalid photo override");
    if (photo.location != null) {
      if (!isPlainObject(photo.location) || !Number.isFinite(photo.location.lng) || !Number.isFinite(photo.location.lat)) throw new Error(`Invalid location for ${id}`);
      if (Math.abs(photo.location.lng) > 180 || Math.abs(photo.location.lat) > 90) throw new Error(`Out-of-range location for ${id}`);
    }
    for (const field of ["caption", "description", "alt", "locationLabel", "dayId"]) {
      if (photo[field] != null && typeof photo[field] !== "string") throw new Error(`Invalid ${field} for ${id}`);
    }
  }
  for (const [id, route] of Object.entries(state.routes)) {
    if (!id || !isPlainObject(route)) throw new Error("Invalid route override");
    for (const field of ["controlPoints", "geometry"]) {
      if (!Array.isArray(route[field]) || route[field].length < 2 || !route[field].every(validCoordinate)) throw new Error(`Invalid ${field} for ${id}`);
    }
  }
  for (const [id, day] of Object.entries(state.days)) {
    if (!id || !isPlainObject(day)) throw new Error("Invalid day override");
    for (const field of ["date", "title", "tagline", "text"]) {
      if (day[field] != null && typeof day[field] !== "string") throw new Error(`Invalid ${field} for ${id}`);
    }
  }
}

function writeJsonAtomic(filename, value) {
  const temporary = `${filename}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`);
  fs.renameSync(temporary, filename);
}

function saveState(state) {
  validateState(state);
  validateOverrides(state, loadContent(repoRoot, { includeDrafts: true }).data);
  fs.mkdirSync(backupDirectory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.copyFileSync(photoPath, path.join(backupDirectory, `${stamp}-photo-overrides.json`));
  fs.copyFileSync(routePath, path.join(backupDirectory, `${stamp}-route-overrides.json`));
  fs.copyFileSync(dayPath, path.join(backupDirectory, `${stamp}-day-overrides.json`));
  const { data } = loadContent(repoRoot, { includeDrafts: true });
  const published = data.journeys.filter(j => j.published);
  const publicIds = { photos: new Set(published.flatMap(j => j.photos.map(p => p.id))), routes: new Set(published.flatMap(j => j.segments.map(s => s.id))), days: new Set(published.flatMap(j => j.days.map(d => d.id))) };
  const subset = (kind, publicOnly) => Object.fromEntries(Object.entries(state[kind]).filter(([id]) => publicIds[kind].has(id) === publicOnly));
  const draftPath = path.join(repoRoot, "build/studio-draft-overrides.json");
  if (fs.existsSync(draftPath)) fs.copyFileSync(draftPath, path.join(backupDirectory, `${stamp}-draft-overrides.json`));
  const originals = new Map([draftPath, photoPath, routePath, dayPath].map(file => [file, fs.existsSync(file) ? fs.readFileSync(file) : null]));
  try {
    writeJsonAtomic(draftPath, Object.fromEntries(Object.keys(publicIds).map(kind => [kind, subset(kind, false)])));
    writeJsonAtomic(photoPath, subset("photos", true));
    writeJsonAtomic(routePath, subset("routes", true));
    writeJsonAtomic(dayPath, subset("days", true));
    execFileSync(process.execPath, [path.join(repoRoot, "scripts/build-content-overrides.mjs")], { cwd: repoRoot, stdio: "inherit" });
  } catch (error) {
    for (const [file, value] of originals) { if (value === null) fs.rmSync(file, { force:true }); else fs.writeFileSync(file, value); }
    throw error;
  }
}

function send(response, status, body, contentType = "text/plain; charset=utf-8") {
  response.writeHead(status, { "Content-Type": contentType, "Cache-Control": "no-store" });
  response.end(body);
}

function serveFile(response, filename) {
  if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) return send(response, 404, "Not found");
  response.writeHead(200, { "Content-Type": mimeTypes[path.extname(filename)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(filename).pipe(response);
}

function staticFileFor(pathname) {
  if (pathname === '/photo-adjustments-ui.js') return path.join(repoRoot,'studio/photo-adjustments-ui.js');
  if (pathname === "/" || pathname === "/studio" || pathname === "/studio/") return path.join(repoRoot, "studio/index.html");
  if (pathname === "/studio/story-review.html") return path.join(repoRoot, "studio/story-review.html");
  if (["/studio.css", "/studio.js", "/plan-extras.js", "/place-editor.js", "/studio-recovery.js", "/draft-review.js", "/photo-batch.js", "/photo-batch-ui.js", "/photo-editing.js", "/photo-batch.css", "/ready-to-share.js", "/video-import.js"].includes(pathname)) return path.join(repoRoot, "studio", pathname.slice(1));
  if (pathname.startsWith("/dist/")) {
    const relative = pathname.slice(6);
    const resolved = path.resolve(repoRoot, "dist", relative || "index.html");
    const distRoot = path.join(repoRoot, "dist");
    if (resolved === distRoot || resolved.startsWith(`${distRoot}${path.sep}`)) return resolved;
  }
  if (/^\/build\/private-photo-assets\/v1\/[a-f0-9]{64}\.(?:webp|avif)$/.test(pathname) || /^\/build\/[a-z0-9-]+\/[^/]+\.webp$/.test(pathname)) {
    const resolved = path.resolve(repoRoot, pathname.slice(1));
    if (resolved.startsWith(`${path.join(repoRoot, "build")}${path.sep}`)) return resolved;
  }

  return null;
}

function reconcileSave(input, data, journey) {
  const saved = readOverrides(repoRoot);
  const stateRevision = rememberRevision(repoRoot, saved);
  const revision = journey ? rememberRevision(repoRoot, journey) : undefined;
  if (!input.stateRevision && !input.preview) throw new Error('The saved version is missing. Your draft is kept; reopen Studio to load the saved version.');
  if (journey && !input.revision && !input.preview) throw new Error('The trip revision is missing. Your draft is kept; reopen Studio to load the trip revision.');
  // Choices only apply to the exact disk versions shown in the dialog.
  const choices = input.resolution?.stateRevision === stateRevision && input.resolution?.revision === revision ? input.resolution.choices : {};
  const stateBase = input.stateRevision === stateRevision ? saved : readRevision(repoRoot, input.stateRevision);
  const state = reconcile(stateBase, input.state || saved, saved, { choices, prefix: ['state'] });
  let plan = { conflicts: [] };
  if (journey) {
    const base = input.revision === revision ? journey : readRevision(repoRoot, input.revision);
    const changes = globalThis.JOURNEY_ATLAS_PLAN_EXTRAS.changes;
    // Only submitted fields belong to this save; immutable trip metadata and
    // newly imported photo files always come from the latest source.
    const pick = value => value && Object.fromEntries(Object.entries(changes(value)).filter(([key]) => Object.hasOwn(input.changes || {}, key)));
    plan = reconcile(pick(base), input.changes || {}, pick(journey), { choices, prefix: ['plan', journey.id] });
  }
  const conflicts = [...state.conflicts, ...plan.conflicts];
  if (conflicts.length) {
    const error = new Error('Choose which version to keep for the fields changed in both places. Your draft is safe.');
    error.conflict = { conflicts: conflictReview(conflicts, data, saved), stateRevision, revision };
    throw error;
  }
  return { state: state.value, changes: plan.value };
}
let photoImportBusy = false;
let videoImportBusy = false;
const server = http.createServer((request, response) => {
  const localPort = request.socket.localPort;
  const remote = request.socket.remoteAddress;
  if (remote !== "127.0.0.1" && remote !== "::1" && remote !== "::ffff:127.0.0.1") return send(response, 403, "Atlas Studio is local only");
  if (![ `127.0.0.1:${localPort}`, `localhost:${localPort}` ].includes(request.headers.host)) return send(response, 403, "Unexpected host");
  const url = new URL(request.url, `http://127.0.0.1:${localPort}`);
  // Only same-origin browser writes may reach the loopback editor.
  if (!["GET", "HEAD"].includes(request.method) && request.headers.origin && request.headers.origin !== `http://127.0.0.1:${localPort}` && request.headers.origin !== `http://localhost:${localPort}`) return send(response, 403, "Unexpected origin");
  if (['GET','HEAD'].includes(request.method) && /^\/build\/private-video-assets\/v1\/[a-f0-9]{64}\.mp4$/.test(url.pathname)) {
    const filename=path.join(repoRoot,url.pathname.slice(1));
    if (!fs.existsSync(filename)) return send(response,404,'Video not found');
    const size=fs.statSync(filename).size, range=byteRange(request.headers.range,size);
    if (range===false) {response.writeHead(416,{'Content-Range':`bytes */${size}`,'Cache-Control':'no-store'});return response.end();}
    response.writeHead(range?206:200,{'Content-Type':'video/mp4','Content-Length':range?.length||size,'Cache-Control':'no-store','Accept-Ranges':'bytes',...(range?{'Content-Range':`bytes ${range.offset}-${range.end}/${size}`}:{})});
    if (request.method==='HEAD') return response.end();
    return fs.createReadStream(filename,range?{start:range.offset,end:range.end}:undefined).pipe(response);
  }
  if (request.method==='POST' && url.pathname==='/api/videos/import') {
    if (videoImportBusy) return send(response,409,JSON.stringify({ok:false,error:'Another video is processing. Try again shortly.'}),'application/json');
    videoImportBusy=true;const chunks=[];let size=0,tooLarge=false,processing=false;
    const release=()=>{if(!processing)videoImportBusy=false;};
    request.on('aborted',release);request.on('error',release);
    request.on('data',chunk=>{size+=chunk.length;if(size>MAX_VIDEO_BYTES){if(!tooLarge)send(response,413,JSON.stringify({ok:false,error:'Videos must be 250 MB or smaller.'}),'application/json');tooLarge=true;chunks.length=0;}else if(!tooLarge)chunks.push(chunk);});
    request.on('end',async()=>{
      processing=true;
      try {if(tooLarge)return;const result=await importStudioVideo(repoRoot,{journeyId:url.searchParams.get('journeyId'),dayId:url.searchParams.get('dayId'),filename:url.searchParams.get('filename'),title:url.searchParams.get('title'),takenAt:url.searchParams.get('takenAt'),bytes:Buffer.concat(chunks)});send(response,201,JSON.stringify({ok:true,...result}),'application/json');}
      catch(error){send(response,400,JSON.stringify({ok:false,error:error.message}),'application/json');}
      finally{videoImportBusy=false;}
    });
    return;
  }
  if (request.method === 'POST' && url.pathname === '/api/readiness') {
    const chunks = []; let size = 0, rejected = false;
    request.on('data', chunk => {
      size += chunk.length;
      if (size > 5_000_000) {
        if (!rejected) send(response, 413, JSON.stringify({ ok:false, error:'This readiness request is too large.' }), 'application/json');
        rejected = true; chunks.length = 0;
      } else if (!rejected) chunks.push(chunk);
    });
    request.on('end', () => {
      if (rejected) return;
      try { send(response, 200, JSON.stringify({ ok:true, report:assessStudioReadiness(repoRoot, JSON.parse(Buffer.concat(chunks).toString('utf8'))) }), 'application/json'); }
      catch (error) { send(response, 400, JSON.stringify({ ok:false, error:error.message }), 'application/json'); }
    });
    return;
  }
  if (request.method === "POST" && url.pathname === "/api/draft-diff") {
    let body="";
    request.setEncoding("utf8");
    request.on("data", chunk => { body+=chunk; if(body.length>5_000_000) request.destroy(); });
    request.on("end", () => {
      try {
        const {data,routes}=loadContent(repoRoot,{includeDrafts:true});
        send(response,200,JSON.stringify({ok:true,changes:studioDraftDiff(data,readOverrides(repoRoot),JSON.parse(body),routes)}),"application/json");
      } catch(error) { send(response,400,JSON.stringify({ok:false,error:error.message}),"application/json"); }
    });
    return;
  }
  if (request.method === "GET" && url.pathname === "/api/drafts") {
    return send(response, 200, JSON.stringify({ok:true, drafts:listStudioDrafts(repoRoot)}), "application/json");
  }
  const draftMatch = url.pathname.match(/^\/api\/drafts\/([a-zA-Z0-9-]{1,80})$/);
  if (draftMatch && request.method === "GET") {
    try {
      return send(response, 200, JSON.stringify({ok:true, draft:readStudioDraft(repoRoot, draftMatch[1])}), "application/json");
    } catch(error) {
      return send(response, 500, JSON.stringify({ok:false,error:`Draft could not be read; the file has been preserved. ${error.message}`}), "application/json");
    }
  }
  if (draftMatch && request.method === "PUT") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", chunk => { body += chunk; if (body.length > 5_000_000) request.destroy(); });
    request.on("end", () => {
      try {
        const draft = writeStudioDraft(repoRoot, draftMatch[1], JSON.parse(body));
        send(response, 200, JSON.stringify({ok:true, draft:{sequence:draft.sequence, updatedAt:draft.updatedAt}}), "application/json");
      } catch(error) { send(response, 400, JSON.stringify({ok:false, error:error.message}), "application/json"); }
    });
    return;
  }
  if (request.method === "POST" && url.pathname === "/api/photos/import") {
    if (photoImportBusy) return send(response, 409, JSON.stringify({ ok:false, error:'Another photo is processing. Try again shortly.' }), 'application/json');
    photoImportBusy = true;
    const chunks = []; let size = 0, tooLarge = false;
    request.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_PHOTO_BYTES) {
        if (!tooLarge) send(response, 413, JSON.stringify({ ok:false, error:'Photos must be 50 MB or smaller.' }), 'application/json');
        tooLarge = true; chunks.length = 0;
      } else if (!tooLarge) chunks.push(chunk);
    });
    request.on('aborted', () => { photoImportBusy = false; });
    request.on('error', () => { photoImportBusy = false; });
    request.on('end', async () => {
      try {
        if (tooLarge) return;
        const result = await importStudioPhoto(repoRoot, { journeyId:url.searchParams.get('journeyId'), dayId:url.searchParams.get('dayId'), filename:url.searchParams.get('filename'), bytes:Buffer.concat(chunks) });
        send(response, 201, JSON.stringify({ ok:true, ...result }), 'application/json');
      } catch(error) { send(response, 400, JSON.stringify({ ok:false, error:error.message, needsDay:Boolean(error.needsDay) }), 'application/json'); }
      finally { photoImportBusy = false; }
    });
    return;
  }
  if (request.method === "GET" && url.pathname.startsWith("/api/preview-assets/")) {
    try { return send(response, 200, studioAsset(repoRoot, path.basename(url.pathname, ".js")), "text/javascript; charset=utf-8"); }
    catch (error) { return send(response, 400, error.message); }
  }
  if (request.method === "GET" && url.pathname.startsWith("/preview/")) {
    try {
      const { data } = loadContent(repoRoot, { includeDrafts: true });
      const journey = data.journeys.find(j => (j.slug || `${j.id}.html`) === url.pathname.slice(9));
      if (!journey) return send(response, 404, "Unknown journey");
      return send(response, 200, renderJourneyPage(repoRoot, journey, { preview: true }), "text/html; charset=utf-8");
    } catch (error) { return send(response, 400, error.message); }
  }
  if (request.method === "POST" && url.pathname === "/api/journeys") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", chunk => { body += chunk; if (body.length > 10000) request.destroy(); });
    request.on("end", () => {
      try { const journey = createJourney(repoRoot, JSON.parse(body)); return send(response, 201, JSON.stringify({ ok: true, journey, revision:journeyRevision(journey) }), "application/json; charset=utf-8"); }
      catch (error) { return send(response, 400, JSON.stringify({ ok: false, error: error.message }), "application/json; charset=utf-8"); }
    });
    return;
  }
  if (request.method === "POST" && url.pathname === "/api/journey-plan") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", chunk => { body += chunk; if (body.length > 3_000_000) request.destroy(); });
    request.on("end", () => {
      let sourceWrite;
      try {
        const input = JSON.parse(body);
        const { data } = loadContent(repoRoot, { includeDrafts: true });
        const base = data.journeys.find(j => j.id === input.journeyId);
        if (!base) throw new Error("Unknown journey");
        const merged = reconcileSave(input, data, base);
        const result = prepareJourneyPlan(data, base, merged.changes, merged.state, input.alignment);
        if (!input.preview) {
          sourceWrite = writePlanSources(repoRoot, base, result.journey);
          saveState(result.state);
          result.journey = loadContent(repoRoot, { includeDrafts:true }).data.journeys.find(j => j.id === base.id);
          result.state = readOverrides(repoRoot);
        }
        send(response, 200, JSON.stringify({ ok:true, ...result, stateRevision:rememberRevision(repoRoot, readOverrides(repoRoot)), revision:rememberRevision(repoRoot, input.preview ? base : result.journey) }), "application/json; charset=utf-8");
      } catch (error) {
        sourceWrite?.restore();
        send(response, error.conflict ? 409 : 400, JSON.stringify({ ok:false, error:error.message, ...error.conflict }), "application/json; charset=utf-8");
      }
    });
    return;
  }
  if (request.method === "GET" && url.pathname === "/api/state") {
    return send(response, 200, JSON.stringify({ ...readOverrides(repoRoot), workspaceId:studioWorkspaceId(repoRoot), stateRevision:rememberRevision(repoRoot, readOverrides(repoRoot)), revisions:Object.fromEntries(loadContent(repoRoot,{includeDrafts:true}).data.journeys.map(j=>[j.id,rememberRevision(repoRoot,j)])) }), "application/json; charset=utf-8");
  }
  if (request.method === "PUT" && url.pathname === "/api/state") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) request.destroy();
    });
    request.on("end", () => {
      try {
        const input = JSON.parse(body);
        const { data } = loadContent(repoRoot, { includeDrafts:true });
        const merged = reconcileSave({ ...input, state: { photos:input.photos, routes:input.routes, days:input.days } }, data);
        saveState(merged.state);
        const state = readOverrides(repoRoot);
        send(response, 200, JSON.stringify({ ok: true, state, stateRevision:rememberRevision(repoRoot,state) }), "application/json; charset=utf-8");
      } catch (error) {
        send(response, error.conflict ? 409 : 400, JSON.stringify({ ok:false, error:error.message, ...error.conflict }), "application/json; charset=utf-8");
      }
    });
    return;
  }
  if (request.method === "GET" && url.pathname === "/api/route-availability") {
    const availability = studioRouteAvailability({ repoRoot, journeyId: url.searchParams.get("journeyId"), segmentId: url.searchParams.get("segmentId") });
    send(response, 200, JSON.stringify(availability), "application/json; charset=utf-8");
    return;
  }
  if (request.method === "POST" && url.pathname === "/api/route-proposal") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 500_000) request.destroy();
    });
    request.on("end", () => {
      try {
        const proposal = proposeStudioRoute({ ...JSON.parse(body), repoRoot });
        send(response, 200, JSON.stringify({ ok: true, proposal }), "application/json; charset=utf-8");
      } catch (error) {
        send(response, 422, JSON.stringify({ ok: false, error: error.message, unsafe: Boolean(error.unsafe), warnings: error.warnings || [] }), "application/json; charset=utf-8");
      }
    });
    return;
  }
  if (request.method === "POST" && url.pathname === "/api/gpx-proposal") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 20_000_000) request.destroy();
    });
    request.on("end", () => {
      try {
        const proposal = proposeGpxRoute({ ...JSON.parse(body), repoRoot });
        send(response, 200, JSON.stringify({ ok: true, proposal }), "application/json; charset=utf-8");
      } catch (error) {
        send(response, 422, JSON.stringify({ ok: false, error: error.message, unsafe: Boolean(error.unsafe), warnings: error.warnings || [] }), "application/json; charset=utf-8");
      }
    });
    return;
  }
  if (request.method === "GET" && url.pathname === "/dist/assets/photo-service.js" && process.env.ATLAS_PHOTO_SERVICE_ORIGIN) {
    const origin = process.env.ATLAS_PHOTO_SERVICE_ORIGIN;
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) return send(response, 500, "Invalid local photo service");
    return send(response, 200, `window.JOURNEY_ATLAS_PHOTO_SERVICE = ${JSON.stringify({ origin })};`, "application/javascript");
  }
  if (request.method === 'GET' && url.pathname === '/api/photo-adjustments/source') {
    try {
      const journey=loadContent(repoRoot,{includeDrafts:true}).data.journeys.find(j=>j.id===url.searchParams.get('journeyId'));
      const photo=journey?.photos.find(p=>p.id===url.searchParams.get('photoId'));
      if (!photo) throw new Error('Choose a photo.');
      return serveFile(response,adjustmentSource(repoRoot,photo));
    } catch (error) { return send(response,404,error.message); }
  }
  if (request.method === 'POST' && url.pathname === '/api/photo-adjustments') {
    let body='';
    request.setEncoding('utf8');
    request.on('data',chunk=>{body+=chunk;if(body.length>50000)request.destroy();});
    request.on('end',async()=>{
      try {
        const imageEdit=await preparePhotoAdjustment(repoRoot,JSON.parse(body));
        send(response,200,JSON.stringify({ok:true,imageEdit}),'application/json; charset=utf-8');
      } catch (error) { send(response,400,JSON.stringify({ok:false,error:error.message}),'application/json; charset=utf-8'); }
    });
    return;
  }
  if (request.method !== "GET") return send(response, 405, "Method not allowed");
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return send(response, 400, "Invalid URL encoding"); }
  const filename = staticFileFor(pathname);
  if (!filename) return send(response, 404, "Not found");
  serveFile(response, filename);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Atlas Studio: http://127.0.0.1:${server.address().port}/studio/`);
  console.log("Press Ctrl+C to stop.");
});
