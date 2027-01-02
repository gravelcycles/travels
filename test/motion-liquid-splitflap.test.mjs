import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { renderJourneyPage } from '../scripts/build-site.mjs';
import { loadContent } from '../scripts/journey-content.mjs';
import { createJourney } from '../scripts/create-journey.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const read = file => fs.readFileSync(path.join(repo, file), 'utf8');

function mockDom(reducedMotion = false) {
  const created = [], appended = [], removed = [];
  const makeNode = tag => {
    const attrs = new Map(), listeners = new Map(), classes = new Set();
    const node = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      hidden: false,
      dataset: {},
      children: [],
      style: {
        cssText: '',
        _props: new Map(),
        setProperty(k, v) { this._props.set(k, v); },
        removeProperty(k) { this._props.delete(k); },
        getPropertyValue(k) { return this._props.get(k) || ''; }
      },
      classList: {
        add(...names) { names.forEach(n => classes.add(n)); },
        remove(...names) { names.forEach(n => classes.delete(n)); },
        contains: n => classes.has(n)
      },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      append(...nodes) { this.children.push(...nodes); appended.push(...nodes); },
      prepend(...nodes) { this.children.unshift(...nodes); appended.push(...nodes); },
      remove() { removed.push(this); },
      addEventListener(type, fn) { (listeners.get(type) || listeners.set(type, []).get(type)).push(fn); },
      removeEventListener(type, fn) { listeners.set(type, (listeners.get(type) || []).filter(f => f !== fn)); },
      emit(type, event = {}) { for (const fn of listeners.get(type) || []) fn(event); },
      querySelectorAll: () => [],
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 56 }),
      scrollTo() {},
      get offsetWidth() { return 20; },
      set innerHTML(v) { this._html = v; if (v === '') this.children = []; },
      get innerHTML() { return this._html || ''; }
    };
    created.push(node);
    return node;
  };
  const body = makeNode('body');
  const doc = {
    documentElement: makeNode('html'),
    body,
    readyState: 'complete',
    createElement: tag => makeNode(tag),
    createElementNS: (_, tag) => makeNode(tag),
    getElementById: id => created.find(n => n.id === id) || null,
    querySelector: () => null,
    addEventListener() {}
  };
  let nextTimer = 0;
  const timers = new Map();
  const env = {
    document: doc,
    devicePixelRatio: 2,
    performance: { now: () => 1000 },
    matchMedia: query => ({ matches: query.includes('reduced-motion') ? reducedMotion : false }),
    requestAnimationFrame: cb => { const id = ++nextTimer; timers.set(id, cb); return id; },
    cancelAnimationFrame: id => { timers.delete(id); },
    setTimeout: (fn, ms) => { const id = ++nextTimer; timers.set(id, { fn, ms }); return id; },
    clearTimeout: id => { timers.delete(id); },
    addEventListener() {},
    removeEventListener() {}
  };
  return { env, doc, created, appended, removed, timers, makeNode };
}

test('motion-120hz boost is ref-counted, cleans up at idle, and respects reduced motion', () => {
  const { env, appended, removed } = mockDom(false);
  vm.runInNewContext(read('dist/assets/motion-120hz.js'), { window: env });
  const engine = env.JOURNEY_ATLAS_120HZ;
  assert.equal(engine.activeBoosts(), 0);
  const a = engine.acquireBoost();
  const b = engine.acquireBoost();
  assert.equal(engine.activeBoosts(), 2);
  assert.ok(appended.some(node => node.dataset.promotionBooster === 'true'));
  a();
  assert.equal(engine.activeBoosts(), 1);
  assert.equal(removed.length, 0);
  b();
  b();
  assert.equal(engine.activeBoosts(), 0);
  assert.ok(removed.some(node => node.dataset.promotionBooster === 'true'));

  const reduced = mockDom(true);
  vm.runInNewContext(read('dist/assets/motion-120hz.js'), { window: reduced.env });
  const release = reduced.env.JOURNEY_ATLAS_120HZ.acquireBoost();
  assert.equal(reduced.env.JOURNEY_ATLAS_120HZ.activeBoosts(), 0);
  assert.equal(reduced.appended.length, 0);
  release();
});

test('split-flap board parses routes, preserves European diacritics and settles cleanly', () => {
  const { env, doc, makeNode, timers } = mockDom(false);
  vm.runInNewContext(read('dist/assets/split-flap.js'), { window: env });
  const api = env.JOURNEY_ATLAS_SPLIT_FLAP;
  assert.deepEqual({ ...api.parseRoute('Sighișoara → Brașov') }, { kind: 'route', from: 'SIGHIȘOARA', to: 'BRAȘOV' });
  assert.deepEqual({ ...api.parseRoute('Zürich -> Kraków') }, { kind: 'route', from: 'ZÜRICH', to: 'KRAKÓW' });
  assert.deepEqual({ ...api.parseRoute('St. Moritz · day trip') }, { kind: 'single', from: 'ST. MORITZ · DAY TRIP', to: '' });

  const host = makeNode('div');
  host.ownerDocument = doc;
  const board = api.create(host, { env });
  board.show('Budapest → Timișoara', { phase: 'arrival', mode: 'Train', reducedMotion: true });
  assert.equal(host.hidden, false);
  assert.equal(host.dataset.tickerActive, 'true');
  assert.equal(timers.size, 0, 'Reduced motion settles immediately with no flip timers');
  const rail = host.children[0], track = host.children[1];
  assert.match(rail.children[1].textContent, /EN ROUTE · TRAIN/);
  assert.equal(track.children.length, 3, 'Origin group, arrow tile and destination group');
  const glyphText = tile => tile.children[0].children[0].textContent;
  assert.equal(glyphText(track.children[1]), '→');
  const destLetters = track.children[2].children.map(glyphText).join('');
  assert.equal(destLetters, 'TIMIȘOARA');
  assert.equal(track.children[2].children[0].children[2].className, 'flap-card', 'Single double-sided 3D hinged card present');

  board.show('Milan → Bellagio', { phase: 'framing', mode: 'Train + Ferry', reducedMotion: false, force: true });
  const initialFrames = timers.size;
  const trackBefore = host.children[1];
  assert.equal(initialFrames, 1, 'Animated arrival drives all columns from one vsync rAF loop (no setTimeout storm)');
  // Transitioning framing -> arrival on the same route updates only the status rail
  // without wiping the DOM or restarting the flip animation (no double-flash).
  board.show('Milan → Bellagio', { phase: 'arrival', mode: 'Train + Ferry', reducedMotion: false });
  assert.equal(host.children[1], trackBefore, 'Same-route phase change preserves mounted tiles');
  assert.equal(timers.size, initialFrames, 'Same-route phase change does not re-flash tiles');
  assert.match(host.children[0].children[1].textContent, /EN ROUTE · TRAIN \+ FERRY/);
  assert.deepEqual([...api.drumSequence('M', 5)], ['I', 'J', 'K', 'L', 'M'], 'Drum steps sequentially forward through the alphabet');
  assert.ok(api.drumStepsFor('A', 0) >= 8, 'Board clatters long enough to spill naturally into the 2.0 s route animation');
  assert.ok(api.drumStepsFor('Z', 0) > api.drumStepsFor('A', 0), 'Later alphabet letters travel farther along the mechanical drum');

  // Settling onto the destination keeps the same final Solari look and glides
  // the destination tiles from their live position in "FROM → TO" into place.
  const destGroup = trackBefore.children[2];
  destGroup.getBoundingClientRect = () => ({ left: 260, top: 420, width: 140, height: 38 });
  host.querySelector = sel => sel === '.flap-to' ? destGroup : sel === '.flap-from' ? trackBefore.children[0] : sel === '.flap-tile-arrow' ? trackBefore.children[1] : null;
  const glideAnimations = [];
  const origCreate = doc.createElement.bind(doc);
  doc.createElement = tag => {
    const node = origCreate(tag);
    node.getBoundingClientRect = () => ({ left: 40, top: 420, width: 140, height: 38 });
    node.animate = (keyframes, opts) => {
      glideAnimations.push({ keyframes, opts, className: node.className });
      return { finished: Promise.resolve() };
    };
    return node;
  };
  board.settle('Bellagio', { phase: 'stay', subtitle: 'Jun 12', reducedMotion: false });
  assert.equal(host.hidden, false);
  assert.equal(host.dataset.tickerMode, 'place');
  assert.match(host.children[0].children[1].textContent, /ARRIVED · JUN 12/);
  const settledLetters = host.children[1].children[0].children.map(glyphText).join('');
  assert.equal(settledLetters, 'BELLAGIO');
  const glideAnim = glideAnimations.find(a => a.className.includes('flap-place-group'));
  const ghostAnim = glideAnimations.find(a => a.className.includes('split-flap-depart-ghost'));
  assert.ok(glideAnim, 'Settling from route triggers FLIP glide animation of destination tiles');
  assert.match(glideAnim.keyframes[0].transform, /translate3d\(220px, 0px, 0\)/);
  assert.ok(ghostAnim, 'Departing origin + arrow fades cleanly out via ghost');
  board.clear();
  assert.equal(timers.size, 0, 'Clearing cancels all pending flip timers');
  assert.equal(host.hidden, true);
});

test('arrival-chapter upgrades route traces to 120 Hz OffscreenCanvas worker when supported', () => {
  const workers = [], revoked = [], events = new Map();
  let boosts = 0;
  class Worker {
    constructor() { this.messages = []; workers.push(this); }
    postMessage(msg) { this.messages.push(msg); }
    terminate() { this.terminated = true; }
  }
  const offscreen = { transferred: true };
  const canvas = {
    dataset: {},
    setAttribute() {},
    remove() { this.removed = true; },
    transferControlToOffscreen() { return offscreen; }
  };
  const base = { clientWidth: 600, clientHeight: 400, after(node) { this.afterNode = node; } };
  const map = {
    getCanvas: () => base,
    project: ([lng, lat]) => ({ x: lng * 10, y: lat * 10 }),
    on: (name, fn) => events.set(name, fn),
    off: name => events.delete(name)
  };
  const env = {
    Worker, Blob,
    URL: { createObjectURL: () => 'blob:trace', revokeObjectURL: u => revoked.push(u) },
    JOURNEY_ATLAS_120HZ: { acquireBoost: () => { boosts++; return () => { boosts--; }; } },
    document: { createElement: () => canvas },
    devicePixelRatio: 2
  };
  vm.runInNewContext(read('dist/assets/arrival-chapter.js'), { window: env });
  const plan = env.JOURNEY_ATLAS_ARRIVAL.plan([{ id: 'rail', geometry: [[10, 48], [11, 48]] }], s => s.geometry);
  const drawing = env.JOURNEY_ATLAS_ARRIVAL.createDrawing({
    map, plan, document: env.document, pixelRatio: () => 2,
    styleForSegment: () => ({ color: '#006f92', width: 6, casing: '#fff', casingWidth: 10, dash: null })
  });
  assert.equal(canvas.dataset.traceRenderer, 'offscreen-120hz');
  assert.equal(workers.length, 1);
  assert.equal(boosts, 1);
  assert.equal(workers[0].messages[0].type, 'init');
  assert.equal(workers[0].messages[1].type, 'project');
  drawing.draw(env.JOURNEY_ATLAS_ARRIVAL.frame(plan, 0.5, { drawLines: false }));
  assert.equal(workers[0].messages.at(-1).type, 'sync');
  assert.equal(workers[0].messages.at(-1).progress, 0.5);
  drawing.destroy();
  assert.equal(workers[0].terminated, true);
  assert.equal(boosts, 0);
  assert.equal(revoked.length, 1);
  assert.equal(canvas.removed, true);
});

test('photo-swipe-raster uses single 120 Hz OffscreenCanvas compositor stage when transferControlToOffscreen exists', () => {
  const workers = [], events = new Map();
  class Worker {
    constructor() { this.messages = []; workers.push(this); }
    postMessage(msg) { this.messages.push(msg); }
    terminate() { this.terminated = true; }
  }
  const stage = { dataset: {}, style: {} };
  const frame = { children: [], append(n) { this.children.push(n); }, addEventListener(name, fn) { events.set(name, fn); } };
  const canvases = [];
  const env = {
    location: { origin: 'https://example.test', href: 'https://example.test/trip', search: '' },
    devicePixelRatio: 3,
    HTMLCanvasElement: { prototype: { transferControlToOffscreen() {} } },
    Blob, Worker, OffscreenCanvas: class {}, createImageBitmap() {},
    URL: class extends URL { static createObjectURL() { return 'blob:stage'; } static revokeObjectURL() {} },
    matchMedia: () => ({ matches: false }),
    setTimeout: () => 1, clearTimeout() {},
    addEventListener: (n, fn) => events.set(n, fn),
    JOURNEY_ATLAS_AUTH: { imageBlob: () => ({ encoded: 'avif' }) },
    document: {
      createElement() {
        const attrs = {};
        const c = { hidden: true, dataset: {}, style: {}, setAttribute(k, v) { attrs[k] = v; }, getAttribute: k => attrs[k] ?? null, transferControlToOffscreen: () => ({ offscreen: true }), remove() {} };
        canvases.push(c);
        return c;
      }
    }
  };
  vm.runInNewContext(read('dist/assets/photo-swipe-raster.js'), { window: env });
  const api = env.JourneyPhotoSwipeRaster.create({ stage, frame, enabled: () => true });
  assert.equal(stage.dataset.swipeRenderer, 'offscreen-120hz');
  assert.equal(canvases.length, 1);
  assert.equal(workers.length, 1);
  const img = { id: 'modal-photo', alt: 'Alps', src: 'blob:https://example.test/p0', currentSrc: '', hidden: false, complete: true, naturalWidth: 4000, naturalHeight: 3000, dataset: { photoState: 'ready', photoReveal: 'instant', privateSrc: 'p' }, style: {} };
  api.register(img, 0);
  api.resize(390, 666);
  api.active(true);
  const prep = workers[0].messages.find(m => m.type === 'prepare');
  assert.ok(prep);
  workers[0].onmessage({ data: { type: 'ready', slot: prep.slot, id: prep.id } });
  assert.equal(canvases[0].hidden, false);
  assert.equal(canvases[0].dataset.painted, 'false', 'Canvas stays invisible until painted ack prevents stale-frame flash');
  assert.equal(img.dataset.photoRasterVisible, undefined, 'Native photo stays visible until worker confirms painted frame (no black flash)');
  workers[0].onmessage({ data: { type: 'painted', mainId: prep.id, ids: [prep.id] } });
  assert.equal(canvases[0].dataset.painted, 'true');
  assert.equal(img.dataset.photoRasterVisible, 'true');
  // Calling resize() with unchanged dimensions (every photo switch in measure())
  // must NOT re-send resize to the worker or reallocate the GPU canvas buffer.
  const resizeCountBefore = workers[0].messages.filter(m => m.type === 'resize').length;
  api.resize(390, 666);
  assert.equal(workers[0].messages.filter(m => m.type === 'resize').length, resizeCountBefore, 'Unchanged resize skips GPU buffer reallocation');
  // Promoting an already-painted neighbor slot keeps canvas painted seamlessly with zero flicker.
  const nextImg = { id: '', alt: 'Next', src: 'blob:https://example.test/p1', currentSrc: '', hidden: false, complete: true, naturalWidth: 4000, naturalHeight: 3000, dataset: { photoState: 'ready', photoReveal: 'instant', privateSrc: 'p1' }, style: {} };
  api.register(nextImg, 1);
  api.prepareAll();
  const nextPrep = workers[0].messages.filter(m => m.type === 'prepare').at(-1);
  workers[0].onmessage({ data: { type: 'ready', slot: nextPrep.slot, id: nextPrep.id } });
  workers[0].onmessage({ data: { type: 'painted', mainId: prep.id, ids: [prep.id, nextPrep.id] } });
  img.id = ''; nextImg.id = 'modal-photo';
  api.setRoles(nextImg, img, null);
  api.sync({ skipPose: true });
  assert.equal(canvases[0].dataset.painted, 'true', 'Already-painted neighbor promotes without flickering back to native img');
  assert.equal(nextImg.dataset.photoRasterVisible, 'true');
  api.pose({ dx: -90, gap: 16 });
  assert.equal(workers[0].messages.at(-1).type, 'pose');
  assert.equal(workers[0].messages.at(-1).pose.dx, -90);
  api.settle({ fromDx: -90, toDx: 0, duration: 220 });
  assert.equal(workers[0].messages.at(-1).type, 'settle');
  const interruptedDx = api.stopSettle();
  assert.equal(typeof interruptedDx, 'number', 'Interrupting settle returns interpolated visual offset');
  assert.equal(workers[0].messages.at(-1).type, 'stopSettle');
  events.get('atlas-photos-locked')();
  assert.equal(canvases[0].hidden, true);
  assert.equal(canvases[0].dataset.painted, 'false');
  assert.ok(workers[0].messages.some(m => m.type === 'clear'));
  assert.equal(workers[0].messages.at(-1).type, 'discard');
});

test('liquid-glass CSS opts out of iOS 10 Hz scroll throttle and enables full-bleed floating glass when toggled on', () => {
  const css = read('dist/assets/liquid-glass.css');
  assert.match(css, /@supports \(animation-timeline: scroll\(\)\)[\s\S]*animation-timeline: scroll\(root\)/, 'iOS Safari 10 Hz scroll-throttle opt-out is present');
  assert.match(css, /:root\[data-liquid-glass="on"\] \.map-panel #map \{[\s\S]*position: absolute;/, 'Desktop and phone maps run full-bleed behind floating Liquid Glass');
  assert.match(css, /:root\[data-liquid-glass="on"\] \.mobile-nav \{[\s\S]*position: fixed;[\s\S]*border-radius: 999px;/, 'Phone nav floats as a detached Liquid Glass pill over the full-bleed map');
  assert.match(css, /--sheet-drag-progress/, 'Sheet drag synchronizes backdrop dimming');
  assert.match(css, /\.photo-prev\s*\{\s*justify-self:\s*start;\s*\}/, 'Left fullscreen arrow stays on the left edge');
  assert.match(css, /\.photo-next\s*\{\s*justify-self:\s*end;\s*\}/, 'Right fullscreen arrow stays on the right edge');
  assert.match(css, /:root\[data-liquid-glass="on"\] \.photo-viewer \.photo-nav \{[\s\S]*width: 72px;[\s\S]*height: clamp\(112px, 22vh, 184px\);/, 'Desktop fullscreen L/R arrows render as prominent Liquid Glass edge capsules');
  assert.match(css, /:root\[data-liquid-glass="on"\] \.photo-viewer \.photo-nav \.ui-icon \{[\s\S]*width: 44px;[\s\S]*height: 44px;/, 'Desktop fullscreen chevron icons stay large and legible');
  assert.match(css, /--glass-header-bottom/, 'Floating desktop map header clearance keeps map zoom buttons uncovered');
  assert.doesNotMatch(css, /\.location-pin-number|\.photo-bubble|\.pp-pin\s*\{/, 'Map markers keep their original crisp styling with zero per-marker backdrop-filter cost');
  assert.doesNotMatch(css, /--glass-x|--glass-y/, 'Glass surfaces use static studio highlights instead of per-mousemove style recalcs');
  const placesCss = read('dist/assets/places-panel.css');
  assert.match(placesCss, /\.maplibregl-popup\s*\{\s*z-index:\s*20;\s*\}/, 'Map popups stay above photo bubbles and stop signposts');
});

test('liquid-glass defaults off, toggles cleanly on/off with persistence, and mounts/tears down lens bars', () => {
  const { env, doc, makeNode } = mockDom(false);
  const stored = new Map();
  env.localStorage = { getItem: k => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)) };
  const toggleBtn = makeNode('button');
  const bar = makeNode('nav');
  bar.querySelectorAll = () => [];
  doc.querySelector = sel => sel === '.mobile-nav' ? bar : null;
  doc.querySelectorAll = sel => sel === '[data-glass-toggle]' ? [toggleBtn] : [];
  vm.runInNewContext(read('dist/assets/liquid-glass.js'), { window: env, URLSearchParams });
  const api = env.JOURNEY_ATLAS_LIQUID_GLASS;
  assert.equal(api.isEnabled(), false, 'Off by default so classic warm-paper UI stays untouched');
  assert.equal(doc.documentElement.dataset.liquidGlass, 'off');
  assert.equal(bar.dataset.liquidLensBound, undefined);
  assert.equal(toggleBtn.getAttribute('aria-pressed'), 'false');

  api.setEnabled(true);
  assert.equal(api.isEnabled(), true);
  assert.equal(doc.documentElement.dataset.liquidGlass, 'on');
  assert.equal(stored.get('atlas-liquid-glass-v1'), 'on');
  assert.ok(doc.getElementById('liquid-glass-svg-defs'));
  assert.equal(bar.dataset.liquidLensBound, 'true');
  assert.equal(bar.dataset.liquidLensRenderer, 'css-fallback');
  assert.equal(toggleBtn.getAttribute('aria-pressed'), 'true');

  api.toggle();
  assert.equal(api.isEnabled(), false);
  assert.equal(doc.documentElement.dataset.liquidGlass, 'off');
  assert.equal(stored.get('atlas-liquid-glass-v1'), 'off');
  assert.equal(bar.dataset.liquidLensBound, undefined, 'Tearing down removes lens bindings');
  assert.equal(toggleBtn.getAttribute('aria-pressed'), 'false');

  // Hidden nav bars (opposite breakpoint) do not allocate WebGL workers.
  const desktopNav = makeNode('nav');
  desktopNav.querySelectorAll = () => [];
  doc.querySelector = sel => sel === '.mobile-nav' ? bar : sel === '#day-navigator' ? desktopNav : null;
  env.getComputedStyle = node => ({ display: node === bar ? 'none' : 'grid' });
  api.setEnabled(true);
  assert.equal(bar.dataset.liquidLensBound, undefined, 'Hidden mobile nav skips WebGL lens allocation on desktop');
  assert.equal(desktopNav.dataset.liquidLensBound, 'true', 'Visible desktop nav mounts lens');
});

test('lensWorkerMain stops its 120 Hz loop once hover settles and arrival trace worker stays monotonic', () => {
  const { env } = mockDom(false);
  vm.runInNewContext(read('dist/assets/liquid-glass.js'), { window: env, URLSearchParams });
  let now = 0, scheduled = null;
  const workerSelf = {
    performance: { now: () => now },
    setTimeout(fn, ms) { scheduled = { fn, ms }; return 1; },
    clearTimeout() { scheduled = null; }
  };
  const fakeCanvas = {
    width: 0, height: 0,
    getContext: type => type === '2d' ? {
      clearRect() {}, save() {}, restore() {}, beginPath() {}, roundRect() {}, fill() {}, stroke() {},
      createLinearGradient: () => ({ addColorStop() {} })
    } : null
  };
  vm.runInNewContext(`(${env.JOURNEY_ATLAS_LIQUID_GLASS.lensWorkerMain.toString()})();`, { self: workerSelf });
  workerSelf.onmessage({ data: { type: 'init', canvas: fakeCanvas, width: 300, height: 56, dpr: 2, dark: false } });
  // Hovering a button sets targetLift=0.45 with dragging=false: must settle and stop ticking.
  workerSelf.onmessage({ data: { type: 'target', x: 0.7, w: 0.3, lift: 0.45, visible: 0.92, stretch: 0, dragging: false } });
  let ticks = 0;
  while (scheduled && ticks < 200) {
    const fn = scheduled.fn; scheduled = null; now += 16; ticks++; fn();
  }
  assert.equal(scheduled, null, 'Hover lens settles and stops burning 120 Hz GPU frames');
  assert.ok(ticks > 1 && ticks < 200);

  // Arrival trace worker stays monotonic when main-thread rAF sync lags behind 120 Hz extrapolation.
  const arrivalSrc = read('dist/assets/arrival-chapter.js');
  const match = arrivalSrc.match(/function traceWorkerMain\(\) \{[\s\S]*?\n  \}/);
  assert.ok(match);
  let traceNow = 1000, traceTimer = null;
  const drawnX = [];
  const traceSelf = {
    performance: { now: () => traceNow },
    setTimeout(fn) { traceTimer = fn; return 1; },
    clearTimeout() { traceTimer = null; },
    onmessage: null
  };
  const traceCtx = {
    clearRect() {}, setTransform() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    setLineDash() {}, save() {}, restore() {}, fill() {},
    arc(x) { drawnX.push(x); }
  };
  const traceCanvas = { width: 0, height: 0, getContext: () => traceCtx };
  vm.runInNewContext(`(${match[0]})();`, { self: traceSelf });
  traceSelf.onmessage({ data: { type: 'init', canvas: traceCanvas } });
  traceSelf.onmessage({
    data: {
      type: 'project', width: 400, height: 300, ratio: 2, duration: 1000,
      trails: [{ points: [[0, 100], [400, 100]], start: 0, end: 1, distance: 400, distances: [0, 400], offsets: [0, 1], style: { color: '#006f92', width: 6 } }]
    }
  });
  traceSelf.onmessage({ data: { type: 'sync', progress: 0.5, duration: 1000 } });
  traceNow += 12;
  traceTimer?.(); // Extrapolates forward to ~0.512
  const extrapolatedX = drawnX.at(-1);
  assert.ok(extrapolatedX > 200);
  // Slightly older main-thread rAF sync arrives at 0.506: dot must NOT jump backward!
  traceSelf.onmessage({ data: { type: 'sync', progress: 0.506, duration: 1000 } });
  assert.ok(drawnX.at(-1) >= extrapolatedX, '120 Hz trace dot never jitters backward on lagging rAF sync');
  // Genuine Replay reset (progress=0) resets cleanly back to start.
  traceSelf.onmessage({ data: { type: 'sync', progress: 0, duration: 1000 } });
  assert.equal(drawnX.at(-1), 0, 'Replay reset returns trace dot to origin');
});

test('120 Hz runtime, Liquid Glass toggle and split-flap ticker inherit across reference, city, demo, catalog and fresh drafts', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-liquid-contract-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(path.join(repo, 'content'), path.join(root, 'content'), { recursive: true });
  const draft = createJourney(root, { title: 'Glass draft', slug: 'glass-draft', startDate: '2028-04-01', endDate: '2028-04-02', timeZone: 'Europe/Zurich' });
  const { data } = loadContent(root, { includeDrafts: true });
  const targets = [
    data.journeys.find(j => j.id === 'switzerland-italy-family-2026'),
    data.journeys.find(j => j.id === 'backpacking-europe-heading-east'),
    data.journeys.find(j => j.kind === 'demo'),
    data.journeys.find(j => j.id === draft.id)
  ];
  for (const journey of targets) {
    const html = renderJourneyPage(root, journey, { preview: true });
    assert.match(html, /id="arrival-ticker"/, `${journey.id}: split-flap ticker markup present`);
    assert.match(html, /id="mobile-day-ticker"/, `${journey.id}: settled mobile Solari place plaque markup present`);
    assert.equal(html.split('data-glass-toggle').length - 1, 2, `${journey.id}: desktop and mobile headers include the on/off toggle`);
    for (const asset of ['motion-120hz.js', 'split-flap.js', 'liquid-glass.js', 'liquid-glass.css']) {
      assert.ok(html.includes(asset), `${journey.id}: loads ${asset}`);
    }
    assert.ok(html.indexOf('liquid-glass.css') < html.indexOf('feel.css'), `${journey.id}: feel.css remains last`);
  }
  const catalog = read('dist/index.html');
  assert.match(catalog, /data-glass-toggle/);
  assert.match(catalog, /liquid-glass\.css\?v=/);
  assert.match(catalog, /liquid-glass\.js\?v=/);
  assert.match(catalog, /motion-120hz\.js\?v=/);
});
