(function (root) {
  'use strict';
  const located = point => Array.isArray(point) && point.length >= 2 && Number.isFinite(point[0]) && Number.isFinite(point[1]);

  function overhead(coordinates) {
    let previous = coordinates[0][0];
    return coordinates.map(([longitude, latitude]) => {
      // Unwrap dateline crossings before measuring the flat overview.
      const x = longitude + 360 * Math.round((previous - longitude) / 360);
      previous = x;
      const lat = Math.max(-85.051129, Math.min(85.051129, latitude));
      return [x, Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI];
    });
  }

  function overviewAnchors(points, tolerance) {
    const anchors = new Set([0, points.length - 1]), pending = [[0, points.length - 1]];
    while (pending.length) {
      const [first, last] = pending.pop(), a = points[first], b = points[last];
      const dx = b[0] - a[0], dy = b[1] - a[1], squaredLength = dx * dx + dy * dy;
      let furthest = -1, maximum = tolerance * tolerance;
      for (let index = first + 1; index < last; index++) {
        const point = points[index];
        const fraction = squaredLength ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / squaredLength)) : 0;
        const distance = (point[0] - a[0] - fraction * dx) ** 2 + (point[1] - a[1] - fraction * dy) ** 2;
        if (distance > maximum) { maximum = distance; furthest = index; }
      }
      if (furthest >= 0) { anchors.add(furthest); pending.push([first, furthest], [furthest, last]); }
    }
    return [...anchors].sort((a, b) => a - b);
  }

  function plan(segments, coordinates) {
    const legs = segments.map(segment => ({ segment, coordinates: coordinates(segment).filter(located) })).filter(leg => leg.coordinates.length > 1);
    for (const leg of legs) {
      const points = overhead(leg.coordinates), path = [0];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let index = 0; index < points.length; index++) {
        const [x, y] = points[index];
        minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        if (index) path.push(path[index - 1] + Math.hypot(x - points[index - 1][0], y - points[index - 1][1]));
      }
      // The clock follows the broad shape; the rendered route keeps every vertex.
      const anchors = overviewAnchors(points, Math.hypot(maxX - minX, maxY - minY) * 0.025);
      leg.distances = [0]; leg.offsets = [0];
      for (let span = 1; span < anchors.length; span++) {
        const first = anchors[span - 1], last = anchors[span];
        const dx = points[last][0] - points[first][0], dy = points[last][1] - points[first][1];
        const chord = Math.hypot(dx, dy), start = leg.distances.at(-1), clock = [];
        let forward = 0, folded = 0, previousProjection = 0;
        for (let index = first + 1; index <= last; index++) {
          const projection = chord ? ((points[index][0] - points[first][0]) * dx + (points[index][1] - points[first][1]) * dy) / (chord * chord) : 0;
          const next = Math.max(forward, Math.min(1, projection));
          if (next === forward) folded += path[index] - path[index - 1];
          else if (previousProjection < forward) {
            // Split the returning edge where it catches up, so its forward part
            // resumes normal overview speed instead of lingering in the fold.
            const fraction = (forward - previousProjection) / (projection - previousProjection);
            folded += (path[index] - path[index - 1]) * fraction;
            clock.push({ offset: index - 1 + fraction, forward, folded });
          }
          forward = next;
          previousProjection = projection;
          clock.push({ offset: index, forward, folded });
        }
        // Actual backtracking gets a small time budget instead of an instantaneous jump.
        const foldBudget = folded ? 0.04 : 0;
        for (const point of clock) {
          leg.offsets.push(point.offset);
          leg.distances.push(start + chord * ((1 - foldBudget) * point.forward + (folded ? foldBudget * point.folded / folded : 0)));
        }
      }
      leg.overviewIndices = anchors;
      leg.distance = leg.distances.at(-1);
      leg.weight = leg.distance || 1e-12;
    }
    const total = legs.reduce((sum, leg) => sum + leg.weight, 0);
    let start = 0;
    for (const leg of legs) { leg.start = start; leg.end = start += leg.weight / total; }
    if (legs.length) legs.at(-1).end = 1;
    return { legs, duration: 2000, arrivalHold: 250 };
  }

  // Interpolate by distance, with no route-wide measurements in the animation loop.
  function sample(leg, progress) {
    const amount = Math.max(0, Math.min(1, progress));
    if (!leg.distance || amount === 0) return { index: 1, point: leg.coordinates[0] };
    if (amount === 1) return { index: leg.coordinates.length - 1, point: leg.coordinates.at(-1) };
    const target = leg.distance * amount;
    let low = 1, high = leg.distances.length - 1;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (leg.distances[middle] < target) low = middle + 1; else high = middle;
    }
    const clockFraction = (target - leg.distances[low - 1]) / (leg.distances[low] - leg.distances[low - 1]);
    const offset = leg.offsets[low - 1] + (leg.offsets[low] - leg.offsets[low - 1]) * clockFraction;
    const index = Math.max(1, Math.ceil(offset)), from = leg.coordinates[index - 1], to = leg.coordinates[index];
    const fraction = offset - index + 1;
    return { index, point: [from[0] + (to[0] - from[0]) * fraction, from[1] + (to[1] - from[1]) * fraction] };
  }

  function frame(plan, progress, { drawLines = true, since = -1 } = {}) {
    const amount = Math.max(0, Math.min(1, progress));
    const active = plan.legs.find(leg => amount < leg.end) || plan.legs.at(-1);
    const localProgress = leg => leg.end > leg.start ? (amount - leg.start) / (leg.end - leg.start) : amount >= leg.end ? 1 : 0;
    const tip = active && sample(active, localProgress(active));
    const lines = drawLines ? plan.legs.filter(leg => since < 0 || (leg.end > since && leg.start <= amount)).map(leg => {
      const point = leg === active ? tip : sample(leg, localProgress(leg));
      return { segment: leg.segment, coordinates: [...leg.coordinates.slice(0, point.index), point.point] };
    }) : [];
    return { active, progress: amount, position: tip?.point, index: tip?.index, lines };
  }

  // Inline 120 Hz OffscreenCanvas route-trace worker. Paints the growing route
  // trail and orange tracking circle directly from a Worker so iOS Safari
  // presents frames at ProMotion 120 Hz without waiting on the 60 Hz main pass.
  function traceWorkerMain() {
    let canvas = null, ctx = null, width = 0, height = 0, ratio = 1;
    let trails = [], progress = 0, duration = 2000, syncTime = 0, running = false, timer = null, lastDrawn = -1;
    const hasPath2D = typeof self.Path2D === 'function';

    function resetTrailPaths() {
      if (!hasPath2D) return;
      for (const trail of trails) {
        const path = new self.Path2D();
        if (trail.points.length) path.moveTo(trail.points[0][0], trail.points[0][1]);
        trail.path = path;
        trail.vertex = 0;
      }
    }

    function sampleTrail(trail, localProgress) {
      const amount = Math.max(0, Math.min(1, localProgress));
      const pts = trail.points;
      if (!trail.distance || amount === 0) return { index: 1, point: pts[0] };
      if (amount === 1) return { index: pts.length - 1, point: pts[pts.length - 1] };
      const target = trail.distance * amount;
      let low = 1, high = trail.distances.length - 1;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (trail.distances[mid] < target) low = mid + 1; else high = mid;
      }
      const span = trail.distances[low] - trail.distances[low - 1];
      const frac = span ? (target - trail.distances[low - 1]) / span : 0;
      const offset = trail.offsets[low - 1] + (trail.offsets[low] - trail.offsets[low - 1]) * frac;
      const index = Math.max(1, Math.min(pts.length - 1, Math.ceil(offset)));
      const a = pts[index - 1], b = pts[index];
      const f = offset - index + 1;
      return { index, point: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] };
    }

    function render(value) {
      if (!ctx || !trails.length) return;
      const p = Math.max(0, Math.min(1, value));
      if (Math.abs(p - lastDrawn) < 0.0002 && lastDrawn >= 0) return;
      if (p < lastDrawn) resetTrailPaths();
      lastDrawn = p;
      ctx.clearRect(0, 0, width, height);
      const active = trails.find(t => p < t.end) || trails[trails.length - 1];
      const local = t => t.end > t.start ? (p - t.start) / (t.end - t.start) : p >= t.end ? 1 : 0;
      const tipSample = sampleTrail(active, local(active));
      for (const trail of trails) {
        if (p <= trail.start) continue;
        const isActive = trail === active;
        const endIndex = isActive ? tipSample.index - 1 : trail.points.length - 1;
        const style = trail.style;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (hasPath2D && trail.path) {
          while (trail.vertex < endIndex) {
            const pt = trail.points[++trail.vertex];
            trail.path.lineTo(pt[0], pt[1]);
          }
          const drawPath = isActive ? new self.Path2D(trail.path) : trail.path;
          if (isActive) drawPath.lineTo(tipSample.point[0], tipSample.point[1]);
          if (style.casing) {
            ctx.setLineDash([]); ctx.lineWidth = style.casingWidth;
            ctx.strokeStyle = style.casing; ctx.globalAlpha = 0.96; ctx.stroke(drawPath);
          }
          ctx.setLineDash((style.dash || []).map(v => v * style.width));
          ctx.lineWidth = style.width; ctx.strokeStyle = style.color; ctx.globalAlpha = 1; ctx.stroke(drawPath);
        } else {
          ctx.beginPath();
          ctx.moveTo(trail.points[0][0], trail.points[0][1]);
          for (let i = 1; i <= endIndex; i++) ctx.lineTo(trail.points[i][0], trail.points[i][1]);
          if (isActive) ctx.lineTo(tipSample.point[0], tipSample.point[1]);
          if (style.casing) {
            ctx.setLineDash([]); ctx.lineWidth = style.casingWidth;
            ctx.strokeStyle = style.casing; ctx.globalAlpha = 0.96; ctx.stroke();
          }
          ctx.setLineDash((style.dash || []).map(v => v * style.width));
          ctx.lineWidth = style.width; ctx.strokeStyle = style.color; ctx.globalAlpha = 1; ctx.stroke();
        }
      }
      ctx.save();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(tipSample.point[0], tipSample.point[1], 13, 0, Math.PI * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#d4512c';
      ctx.shadowColor = '#203b4345';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#fffdf7';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    function tick() {
      if (!running) return;
      const now = self.performance ? self.performance.now() : Date.now();
      // Cap forward extrapolation to ~1 main-thread frame (18 ms) and never
      // move backward so main-thread stalls never cause snap-back jumps.
      const leadMs = Math.min(18, Math.max(0, now - syncTime));
      const predicted = duration > 0 ? Math.min(1, Math.max(lastDrawn < 0 ? 0 : lastDrawn, progress + leadMs / duration)) : progress;
      render(predicted);
      if (predicted < 1 && progress < 1) timer = self.setTimeout(tick, 8);
      else { running = false; timer = null; }
    }

    self.onmessage = ({ data }) => {
      if (data.type === 'init') {
        canvas = data.canvas;
        ctx = canvas.getContext('2d');
      } else if (data.type === 'project') {
        width = data.width; height = data.height; ratio = data.ratio;
        trails = data.trails; duration = data.duration || 2000;
        resetTrailPaths();
        if (canvas && ctx) {
          const nextW = Math.max(1, Math.round(width * ratio));
          const nextH = Math.max(1, Math.round(height * ratio));
          if (canvas.width !== nextW || canvas.height !== nextH) {
            canvas.width = nextW;
            canvas.height = nextH;
          }
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          const resumeAt = Math.max(progress, lastDrawn < 0 ? 0 : lastDrawn);
          lastDrawn = -1;
          if (syncTime > 0) render(resumeAt);
        }
      } else if (data.type === 'sync') {
        // Keep the 120 Hz dot monotonic so rAF timestamp lag never pulls the
        // marker backward behind an extrapolated worker frame; allow resets on replay.
        if (data.progress < lastDrawn - 0.05) {
          lastDrawn = -1;
          resetTrailPaths();
        }
        progress = data.progress;
        duration = data.duration || duration;
        syncTime = self.performance ? self.performance.now() : Date.now();
        render(Math.max(lastDrawn < 0 ? 0 : lastDrawn, progress));
        if (progress < 1 && !running) {
          running = true;
          timer = self.setTimeout(tick, 8);
        } else if (progress >= 1 && timer !== null) {
          self.clearTimeout(timer); timer = null; running = false;
        }
      } else if (data.type === 'stop') {
        running = false;
        if (timer !== null) { self.clearTimeout(timer); timer = null; }
      }
    };
  }

  function createOffscreenDrawing({ canvas, map, plan, styleForSegment, pixelRatio, env = root }) {
    if (env.document?.documentElement?.dataset?.liquidGlass === 'off') return null;
    if (typeof canvas.transferControlToOffscreen !== 'function' || typeof env.Worker !== 'function' || typeof env.Blob !== 'function' || typeof env.URL?.createObjectURL !== 'function') return null;
    let worker = null, workerURL = '', offscreen = null, destroyed = false, lastProgress = -1;
    let releaseBoost = null;
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      map.off('move', project); map.off('resize', project);
      try { worker?.postMessage({ type: 'stop' }); } catch { /* Worker may already be closing. */ }
      worker?.terminate(); worker = null;
      if (workerURL) { env.URL.revokeObjectURL(workerURL); workerURL = ''; }
      releaseBoost?.(); releaseBoost = null;
      canvas.remove();
    }
    try {
      offscreen = canvas.transferControlToOffscreen();
      workerURL = env.URL.createObjectURL(new env.Blob([`(${traceWorkerMain.toString()})();`], { type: 'text/javascript' }));
      worker = new env.Worker(workerURL);
      worker.onerror = destroy;
      worker.postMessage({ type: 'init', canvas: offscreen }, [offscreen]);
      releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
    } catch {
      worker?.terminate();
      if (workerURL) env.URL.revokeObjectURL(workerURL);
      releaseBoost?.();
      return null;
    }
    canvas.dataset.traceRenderer = 'offscreen-120hz';
    function project() {
      if (destroyed || !worker) return;
      const base = map.getCanvas(), ratio = pixelRatio();
      const trails = plan.legs.map(leg => ({
        points: leg.coordinates.map(point => { const p = map.project(point); return [p.x, p.y]; }),
        start: leg.start, end: leg.end, distance: leg.distance,
        distances: leg.distances, offsets: leg.offsets,
        style: styleForSegment(leg.segment)
      }));
      worker.postMessage({ type: 'project', width: base.clientWidth, height: base.clientHeight, ratio, trails, duration: plan.duration || 2000 });
    }
    project();
    map.on('move', project); map.on('resize', project);
    return {
      draw(frame) {
        if (destroyed || !worker || frame.progress === lastProgress) return;
        lastProgress = frame.progress;
        worker.postMessage({ type: 'sync', progress: frame.progress, duration: plan.duration || 2000 });
      },
      destroy
    };
  }

  // A cached canvas draws the route trail and tracking circle on every display frame.
  // Uses a 120 Hz OffscreenCanvas worker when supported, falling back cleanly to 2D.
  function createDrawing({ map, plan, styleForSegment, document = root.document, Path = root.Path2D, pixelRatio = () => root.devicePixelRatio || 1 }) {
    const canvas = document.createElement('canvas');
    canvas.className = 'arrival-trace';
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Journey progress');
    map.getCanvas().after(canvas);
    const offscreen = createOffscreenDrawing({ canvas, map, plan, styleForSegment, pixelRatio });
    if (offscreen) return offscreen;
    const context = canvas.getContext('2d');
    if (!context || !Path) { canvas.remove(); return null; }
    let trails = [], width = 0, height = 0, lastFrame = null, destroyed = false;
    function paint(frame) {
      if (destroyed || !frame.position) return;
      lastFrame = frame;
      context.clearRect(0, 0, width, height);
      const tip = map.project(frame.position);
      for (const trail of trails) {
        if (frame.progress <= trail.leg.start) continue;
        const active = trail.leg === frame.active;
        const last = active ? frame.index - 1 : trail.points.length - 1;
        while (trail.vertex < last) {
          const point = trail.points[++trail.vertex]; trail.path.lineTo(point.x, point.y);
        }
        const path = active ? new Path(trail.path) : trail.path;
        if (active) path.lineTo(tip.x, tip.y);
        const style = trail.style;
        context.lineCap = 'round'; context.lineJoin = 'round';
        if (style.casing) {
          context.setLineDash([]); context.lineWidth = style.casingWidth;
          context.strokeStyle = style.casing; context.globalAlpha = 0.96; context.stroke(path);
        }
        context.setLineDash((style.dash || []).map(value => value * style.width));
        context.lineWidth = style.width; context.strokeStyle = style.color; context.globalAlpha = 1; context.stroke(path);
      }
      context.save(); context.setLineDash([]); context.beginPath();
      context.arc(tip.x, tip.y, 13, 0, Math.PI * 2);
      context.globalAlpha = 1; context.fillStyle = '#d4512c'; context.shadowColor = '#203b4345'; context.shadowBlur = 8; context.shadowOffsetY = 2; context.fill();
      context.shadowColor = 'transparent'; context.strokeStyle = '#fffdf7'; context.lineWidth = 3; context.stroke();
      context.restore();
    }
    function project() {
      if (destroyed) return;
      const base = map.getCanvas(), ratio = pixelRatio();
      width = base.clientWidth; height = base.clientHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      trails = plan.legs.map(leg => {
        const points = leg.coordinates.map(point => map.project(point)), path = new Path();
        path.moveTo(points[0].x, points[0].y);
        return { leg, points, path, vertex: 0, style: styleForSegment(leg.segment) };
      });
      if (lastFrame) paint(lastFrame);
    }
    project(); map.on('move', project); map.on('resize', project);
    return {
      draw(frame) { if (frame.progress !== lastFrame?.progress) paint(frame); },
      destroy() { if (destroyed) return; destroyed = true; map.off('move', project); map.off('resize', project); canvas.remove(); }
    };
  }

  function destination(day, places, segments, coordinates) {
    const place = places.find(place => place.id === (day.destinationId || day.placeId));
    if (Number.isFinite(place?.lng) && Number.isFinite(place?.lat)) return [place.lng, place.lat];
    return segments.slice().reverse().flatMap(segment => coordinates(segment).slice().reverse()).find(located) || null;
  }

  function routePadding(mapRect, panelRect, headerRect = null) {
    const side = Math.min(64, Math.max(48, mapRect.width * 0.08));
    const overlap = panelRect && panelRect.top < mapRect.bottom && panelRect.bottom > mapRect.top
      ? mapRect.bottom - Math.max(mapRect.top, panelRect.top) : 0;
    const topOverlap = headerRect && headerRect.bottom > mapRect.top && headerRect.top < mapRect.bottom
      ? Math.min(mapRect.bottom, headerRect.bottom) - mapRect.top : 0;
    // Leave room for the circle and endpoint labels clear of any floating title
    // header above and arrival card below. When either sits outside the map
    // (classic layout), it costs zero map space.
    let top = Math.min(topOverlap + 64, topOverlap > 0 ? mapRect.height * 0.44 : mapRect.height / 3);
    let bottom = Math.min(overlap + 64, mapRect.height * 0.45);
    if (topOverlap > 0) {
      const maxVertical = Math.max(0, mapRect.height - 60);
      if (top + bottom > maxVertical && top + bottom > 0) {
        const scale = maxVertical / (top + bottom);
        top = Math.floor(top * scale);
        bottom = Math.floor(bottom * scale);
      }
    }
    return { top, right: side, bottom, left: side };
  }

  function cameraMoves(from, route) {
    const coordinates = center => Array.isArray(center) ? center : [center.lng, center.lat];
    const sameCenter = (a, b) => coordinates(a).every((value, index) => Math.abs(value - coordinates(b)[index]) < 0.00001);
    if (Math.abs(from.zoom - route.zoom) < 0.001 && sameCenter(from.center, route.center)) return [];
    // One direct pan/zoom to the fitted route, without a separate pullback or
    // flight arc. The travel clock starts only after this view is stationary.
    return [{ ...route, duration: 850 }];
  }

  function afterCamera(map, move, ready) {
    // Stop an older camera before listening for this move's completion.
    map.stop();
    let active = true;
    const moves = Array.isArray(move) ? move : [move];
    let owner, index = 0;
    function finish(event) {
      if (!active || (event && event.arrivalCamera !== owner)) return;
      if (index === moves.length) { active = false; map.off('moveend', finish); ready(); return; }
      const step = owner = {};
      moves[index++]({ arrivalCamera: step });
      // A no-op camera can complete synchronously; don't advance its successor twice.
      if (active && owner === step && !map.isMoving()) finish({arrivalCamera:step});
    }
    map.on('moveend', finish);
    finish();
    return () => {
      if (!active) return;
      active = false; map.off('moveend', finish); map.stop();
    };
  }

  // An owned clock prevents a previous city from stealing the camera after navigation.
  function create({ onFrame, onStay, onState, onArrival, requestFrame = callback => root.requestAnimationFrame(callback), cancelFrame = id => root.cancelAnimationFrame(id) }) {
    let pending = null, preparation = null, generation = 0, current = null, phase = 'idle';
    const state = value => { phase = value; onState?.(value, current); };
    function stop() {
      generation++; if (pending !== null) cancelFrame(pending); pending = null;
      const cleanup = preparation; preparation = null; cleanup?.();
    }
    function stay() { stop(); if (!current) return; state('stay'); onStay(current); }
    function start(key, plan, { reducedMotion = false, prepare } = {}) {
      stop(); current = { key, plan };
      if (reducedMotion || !plan.legs.length) { stay(); return; }
      const owner = generation;
      let origin, begun = false;
      function tick(now) {
        if (owner !== generation) return;
        origin ??= now;
        const elapsed = now - origin;
        const progress = Math.max(0, Math.min(1, elapsed / plan.duration));
        onFrame(frame(plan, progress, { drawLines: false }), current);
        if (elapsed >= plan.duration + (plan.arrivalHold || 0)) { stay(); return; }
        pending = requestFrame(tick);
      }
      function begin() {
        if (owner !== generation || begun) return;
        begun = true;
        const cleanup = preparation; preparation = null; cleanup?.();
        state('arrival'); onArrival?.(current);
        if (owner !== generation) return;
        onFrame(frame(plan, 0, { drawLines: false }), current);
        pending = requestFrame(tick);
      }
      if (prepare) {
        state('framing');
        const cleanup = prepare(begin);
        if (owner === generation && !begun) preparation = cleanup; else cleanup?.();
      } else begin();
    }
    function cancel() { stop(); state('idle'); current = null; }
    function explore() { stop(); state('explore'); }
    return { start, stay, cancel, explore, get phase() { return phase; }, get key() { return current?.key; } };
  }
  root.JOURNEY_ATLAS_ARRIVAL = { plan, frame, destination, create, createDrawing, routePadding, cameraMoves, afterCamera };
})(typeof window === 'undefined' ? globalThis : window);
