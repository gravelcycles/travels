(function (root) {
  'use strict';
  // Prepared fitted surfaces for the shared mobile viewer. Full sources,
  // access and zoom remain owned by the existing image elements and loader.
  // When Liquid Glass / 120 Hz mode is enabled and transferControlToOffscreen
  // is supported, composites the 3 fitted photo slots onto one 120 Hz
  // OffscreenCanvas stage worker (no double-scaling, no double-dismiss, and
  // clean live fallback to 3-canvas bitmaprenderer / native images).
  function rasterWorker() {
    let pending = [], working = false;
    self.onmessage = event => {
      const job = event.data;
      pending = pending.filter(item => item.slot !== job.slot);
      pending.push(job); run();
    };
    async function run() {
      if (working) return;
      working = true;
      while (pending.length) {
        const job = pending.shift();
        let source, surface, step = 'fetch';
        try {
          let blob = job.blob;
          if (!blob) {
            const response = await fetch(job.src);
            if (!response.ok) throw Error('Image unavailable');
            blob = await response.blob();
          }
          step = 'decode';
          source = await createImageBitmap(blob);
          step = 'surface';
          surface = new OffscreenCanvas(job.width, job.height);
          const context = surface.getContext('2d');
          if (!context) throw Error('Raster context unavailable');
          context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high';
          step = 'draw';
          context.drawImage(source, 0, 0, job.width, job.height);
          source.close(); source = null;
          step = 'transfer';
          const bitmap = surface.transferToImageBitmap();
          self.postMessage({slot:job.slot, id:job.id, bitmap}, [bitmap]);
        } catch {
          self.postMessage({slot:job.slot, id:job.id, error:step});
        } finally {
          source?.close();
          if (surface) surface.width = surface.height = 0;
        }
      }
      working = false;
    }
  }

  function stageCompositorWorker() {
    let canvas = null, ctx = null, stageW = 0, stageH = 0, dpr = 1;
    let pending = [], working = false;
    const bitmaps = new Map();
    let pose = { dx: 0, panX: 0, panY: 0, zoomScale: 1, gap: 16, items: [] };
    let settle = null, settleTimer = null, lastPaintedKey = '';

    function drawStage() {
      if (!ctx || !stageW || !stageH) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);
      const cx = stageW / 2, cy = stageH / 2;
      const items = pose.items || [];
      const zoomScale = pose.zoomScale || 1;
      const panX = pose.panX || 0, panY = pose.panY || 0;
      let drawnMainId = 0;
      const drawnIds = [];
      for (const item of items) {
        if (zoomScale > 1 && item.delta !== 0) continue;
        const entry = bitmaps.get(item.slot);
        if (!entry || entry.id !== item.id || !entry.bitmap) continue;
        // entry.cssW / cssH are fitted to the full stage; apply the exact
        // per-slot mediaFit (y offset + inset scale) and live zoom transform
        // during pinch/double-tap without stalling on a cold native decode.
        const w = entry.cssW, h = entry.cssH;
        const tx = item.delta === 0 ? pose.dx + panX : pose.dx + item.delta * (stageW + (pose.gap || 16));
        const baseY = item.delta === 0 && typeof pose.fitY === 'number' ? pose.fitY : (item.fitY || 0);
        const baseScale = item.delta === 0 && typeof pose.fitScale === 'number' ? pose.fitScale : (item.fitScale || 1);
        const ty = baseY + (item.delta === 0 ? panY : 0);
        const s = baseScale * (item.delta === 0 ? zoomScale : 1);
        ctx.save();
        ctx.translate(cx + tx, cy + ty);
        if (s !== 1) ctx.scale(s, s);
        ctx.drawImage(entry.bitmap, -w / 2, -h / 2, w, h);
        ctx.restore();
        drawnIds.push(item.id);
        if (item.delta === 0) drawnMainId = item.id;
      }
      ctx.restore();
      const paintedKey = `${drawnMainId}|${drawnIds.join(',')}`;
      if (paintedKey !== lastPaintedKey) {
        lastPaintedKey = paintedKey;
        self.postMessage({ type: 'painted', mainId: drawnMainId, ids: drawnIds });
      }
    }

    function stopSettle() {
      if (settleTimer !== null) { self.clearTimeout(settleTimer); settleTimer = null; }
      settle = null;
    }

    function tickSettle() {
      if (!settle) { settleTimer = null; return; }
      const now = self.performance ? self.performance.now() : Date.now();
      const t = Math.max(0, Math.min(1, (now - settle.start) / settle.duration));
      const eased = 1 - Math.pow(1 - t, 3);
      pose.dx = settle.fromDx + (settle.toDx - settle.fromDx) * eased;
      drawStage();
      if (t < 1) settleTimer = self.setTimeout(tickSettle, 8);
      else stopSettle();
    }

    async function runJobs() {
      if (working) return;
      working = true;
      while (pending.length) {
        const job = pending.shift();
        let source, surface, step = 'fetch';
        try {
          let blob = job.blob;
          if (!blob) {
            const response = await fetch(job.src);
            if (!response.ok) throw Error('Image unavailable');
            blob = await response.blob();
          }
          step = 'decode';
          source = await createImageBitmap(blob);
          step = 'surface';
          surface = new OffscreenCanvas(job.width, job.height);
          const context = surface.getContext('2d');
          if (!context) throw Error('Raster context unavailable');
          context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high';
          step = 'draw';
          context.drawImage(source, 0, 0, job.width, job.height);
          source.close(); source = null;
          step = 'transfer';
          const bitmap = surface.transferToImageBitmap();
          const prev = bitmaps.get(job.slot);
          if (prev?.bitmap) prev.bitmap.close();
          bitmaps.set(job.slot, { id: job.id, bitmap, cssW: job.cssW, cssH: job.cssH });
          self.postMessage({ type: 'ready', slot: job.slot, id: job.id });
          drawStage();
        } catch {
          self.postMessage({ type: 'error', slot: job.slot, id: job.id, error: step });
        } finally {
          source?.close();
          if (surface) surface.width = surface.height = 0;
        }
      }
      working = false;
    }

    self.onmessage = ({ data }) => {
      if (data.type === 'init') {
        canvas = data.canvas;
        ctx = canvas.getContext('2d');
      } else if (data.type === 'resize') {
        const nextW = Math.max(1, Math.round(data.width * (data.dpr || 1)));
        const nextH = Math.max(1, Math.round(data.height * (data.dpr || 1)));
        const changed = stageW !== data.width || stageH !== data.height || dpr !== (data.dpr || 1) ||
          (canvas && (canvas.width !== nextW || canvas.height !== nextH));
        stageW = data.width; stageH = data.height; dpr = data.dpr || 1;
        if (!changed) return;
        if (canvas && (canvas.width !== nextW || canvas.height !== nextH)) {
          canvas.width = nextW;
          canvas.height = nextH;
          lastPaintedKey = '';
        }
        drawStage();
      } else if (data.type === 'prepare') {
        pending = pending.filter(item => item.slot !== data.slot);
        pending.push(data);
        runJobs();
      } else if (data.type === 'discard') {
        pending = pending.filter(item => item.slot !== data.slot);
        const old = bitmaps.get(data.slot);
        if (old?.bitmap) old.bitmap.close();
        bitmaps.delete(data.slot);
        drawStage();
      } else if (data.type === 'pose') {
        stopSettle();
        pose = { ...pose, ...data.pose };
        drawStage();
      } else if (data.type === 'stopSettle') {
        stopSettle();
      } else if (data.type === 'settle') {
        stopSettle();
        if (data.items) pose.items = data.items;
        if (typeof data.fitY === 'number') pose.fitY = data.fitY;
        if (typeof data.fitScale === 'number') pose.fitScale = data.fitScale;
        pose.panX = 0; pose.panY = 0; pose.zoomScale = 1;
        settle = {
          start: self.performance ? self.performance.now() : Date.now(),
          duration: Math.max(16, data.duration || 220),
          fromDx: data.fromDx ?? pose.dx, toDx: data.toDx ?? 0
        };
        tickSettle();
      } else if (data.type === 'clear') {
        stopSettle();
        pending = [];
        lastPaintedKey = '';
        for (const entry of bitmaps.values()) entry.bitmap?.close();
        bitmaps.clear();
        if (ctx && canvas) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    };
  }

  function create({stage, frame, enabled, preview = () => '', moving = () => false}, env = root) {
    if (!env.Worker || !env.OffscreenCanvas || !env.createImageBitmap) {
      stage.dataset.swipeRenderer = 'unsupported'; return null;
    }
    const slots = new Map();
    const reduced = env.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:false};
    let worker = null, workerURL = '', serial = 0, width = 0, height = 0, cssW = 0, cssH = 0, active = false, blocked = false;
    let stageCanvas = null, stageOffscreenMode = false, lastPose = null, stagePaintedMainId = 0, stagePaintedIds = new Set();
    let lastWorkerStageW = 0, lastWorkerStageH = 0, lastWorkerDpr = 0;
    let activeSettle = null;

    function wantsOffscreenStage() {
      return env.document?.documentElement?.dataset?.liquidGlass !== 'off' &&
        typeof env.HTMLCanvasElement?.prototype?.transferControlToOffscreen === 'function';
    }

    function teardownOffscreenStage() {
      if (!stageOffscreenMode) return;
      worker?.terminate(); worker = null;
      if (workerURL) { env.URL.revokeObjectURL(workerURL); workerURL = ''; }
      stageCanvas?.remove?.(); stageCanvas = null;
      stageOffscreenMode = false;
      stage.dataset.swipeRenderer = 'prepared';
      for (const slot of slots.values()) {
        if (!slot.canvas) {
          const canvas = env.document.createElement('canvas');
          const context = canvas.getContext('bitmaprenderer');
          if (context) {
            canvas.className = 'mobile-photo-raster'; canvas.hidden = true;
            canvas.setAttribute('role', 'img');
            canvas.setAttribute('aria-hidden', 'true'); canvas.width = canvas.height = 0;
            frame.append(canvas);
            slot.canvas = canvas; slot.context = context;
          }
        }
        discard(slot);
      }
    }

    function tryInitOffscreenStage() {
      if (stageCanvas || !wantsOffscreenStage()) return stageOffscreenMode;
      const probe = env.document.createElement('canvas');
      if (typeof probe.transferControlToOffscreen !== 'function') { probe.remove?.(); return false; }
      try {
        const offscreen = probe.transferControlToOffscreen();
        const url = env.URL.createObjectURL(new env.Blob([`(${stageCompositorWorker.toString()})();`], {type:'text/javascript'}));
        const nextWorker = new env.Worker(url);
        // Clean up any prior 3-canvas worker/nodes before switching modes.
        worker?.terminate();
        if (workerURL) env.URL.revokeObjectURL(workerURL);
        for (const slot of slots.values()) {
          slot.canvas?.remove?.(); slot.canvas = null; slot.context = null;
          discard(slot);
        }
        worker = nextWorker; workerURL = url;
        probe.className = 'mobile-photo-stage-canvas';
        probe.hidden = true;
        probe.setAttribute('role', 'img');
        probe.setAttribute('aria-hidden', 'true');
        frame.append(probe);
        stageCanvas = probe;
        stageOffscreenMode = true;
        stage.dataset.swipeRenderer = 'offscreen-120hz';
        worker.postMessage({ type: 'init', canvas: offscreen }, [offscreen]);
        lastWorkerStageW = lastWorkerStageH = lastWorkerDpr = 0;
        if (cssW > 0 && cssH > 0) {
          const ratio = env.devicePixelRatio || 1;
          lastWorkerStageW = cssW; lastWorkerStageH = cssH; lastWorkerDpr = ratio;
          worker.postMessage({ type: 'resize', width: cssW, height: cssH, dpr: ratio });
        }
        worker.onmessage = ({ data }) => {
          if (data.type === 'painted') {
            stagePaintedMainId = data.mainId || 0;
            stagePaintedIds = new Set(Array.isArray(data.ids) ? data.ids : (stagePaintedMainId ? [stagePaintedMainId] : []));
            env.JOURNEY_ATLAS_120HZ?.log?.('raster:painted', { mainId: stagePaintedMainId });
            sync({ skipPose: true });
            return;
          }
          const slot = [...slots.values()].find(item => item.slot === data.slot);
          if (!slot || data.id !== slot.id || !enabled()) return;
          env.clearTimeout(slot.timer); slot.timer = null;
          if (data.type === 'error') { stage.dataset.swipeRasterError = data.error; slot.failed = true; slot.ready = false; sync(); return; }
          if (data.type === 'ready') { slot.ready = true; sync(); }
        };
        worker.onerror = () => {
          teardownOffscreenStage();
          sync();
        };
        return true;
      } catch {
        probe.remove?.();
        return false;
      }
    }

    stage.dataset.swipeRenderer = 'prepared';
    tryInitOffscreenStage();

    function discard(slot) {
      env.clearTimeout(slot.timer); slot.timer = null;
      slot.bitmap?.close(); slot.bitmap = null;
      slot.id = ++serial; slot.key = ''; slot.src = ''; slot.ready = false;
      if (stageOffscreenMode && worker) {
        try { worker.postMessage({ type: 'discard', slot: slot.slot }); } catch { /* ignore */ }
      }
      if (slot.canvas) {
        slot.canvas.width = slot.canvas.height = 0;
        slot.canvas.hidden = true;
        slot.canvas.style.backgroundImage = '';
        slot.canvas.style.backgroundSize = '';
        delete slot.canvas.dataset.photoRasterPreview;
      }
      delete slot.image.dataset.photoRasterVisible;
    }

    function present(slot) {
      const bitmap = slot.bitmap;
      slot.bitmap = null;
      try {
        slot.canvas.width = slot.width; slot.canvas.height = slot.height;
        slot.context.transferFromImageBitmap(bitmap);
        slot.ready = true;
      } catch { bitmap.close(); slot.failed = true; slot.ready = false; }
    }

    function parseSlotTransform(image) {
      const t = image.style?.transform || '';
      const tm = t.match(/translate3d\([^,]+,\s*([-\d.e]+)px/);
      const sm = t.match(/scale\(([-\d.e]+)\)/);
      return {
        fitY: tm ? Number(tm[1]) || 0 : 0,
        fitScale: sm ? Number(sm[1]) || 1 : 1
      };
    }

    function buildPoseItems() {
      const items = [];
      for (const slot of slots.values()) {
        const { image } = slot;
        if (!slot.ready || slot.src !== image.src || image.hidden || image.dataset.photoState !== 'ready') continue;
        const delta = image.id === 'modal-photo' ? 0 : (slot.delta || 0);
        const fitY = typeof slot.fitY === 'number' ? slot.fitY : parseSlotTransform(image).fitY;
        const fitScale = typeof slot.fitScale === 'number' ? slot.fitScale : parseSlotTransform(image).fitScale;
        items.push({ slot: slot.slot, id: slot.id, delta, fitY, fitScale });
      }
      return items;
    }

    function sync({ skipPose = false } = {}) {
      let ready = 0;
      const canUpdate = active && enabled() && !moving();
      if (stageOffscreenMode && stageCanvas) {
        let mainSlot = null, mainLabel = 'Photograph';
        const visibleSlots = [];
        for (const slot of slots.values()) {
          const { image } = slot;
          const revealDone = reduced.matches || image.id !== 'modal-photo' || image.dataset.photoReveal === 'instant' || slot.revealedSrc === image.src;
          const canPresent = !slot.initial || slot.presented || !moving();
          const visible = active && enabled() && canPresent && slot.src === image.src && !image.hidden &&
            image.dataset.photoState === 'ready' && slot.ready && revealDone;
          ready += Number(slot.ready);
          if (visible) {
            slot.presented = true;
            visibleSlots.push(slot);
            if (image.id === 'modal-photo') { mainSlot = slot; mainLabel = image.alt || 'Photograph'; }
          }
        }
        // Only hide native images AFTER the worker confirms it has painted the
        // main photo bitmap onto the OffscreenCanvas (including when promoted
        // seamlessly from an already-painted swipe neighbor), eliminating
        // blank-frame and stale-frame flashes.
        const showStage = Boolean(mainSlot);
        const stagePainted = Boolean(mainSlot && (stagePaintedMainId === mainSlot.id || stagePaintedIds.has(mainSlot.id)));
        for (const slot of slots.values()) {
          const hideNative = stagePainted && visibleSlots.includes(slot);
          if (hideNative && slot.image.dataset.photoRasterVisible !== 'true') slot.image.dataset.photoRasterVisible = 'true';
          else if (!hideNative && slot.image.dataset.photoRasterVisible) delete slot.image.dataset.photoRasterVisible;
        }
        if (stageCanvas.hidden === showStage) stageCanvas.hidden = !showStage;
        const paintedStr = String(stagePainted);
        if (stageCanvas.dataset.painted !== paintedStr) stageCanvas.dataset.painted = paintedStr;
        stageCanvas.setAttribute('aria-hidden', String(!stagePainted));
        if (showStage) stageCanvas.setAttribute('aria-label', mainLabel);
        if (showStage && worker && !skipPose && !activeSettle) {
          const items = buildPoseItems();
          worker.postMessage({ type: 'pose', pose: { ...(lastPose || { dx: 0, gap: 16 }), items } });
        }
        if (stage.dataset.swipeRasterReady !== String(ready)) stage.dataset.swipeRasterReady = String(ready);
        return;
      }

      for (const slot of slots.values()) {
        const {image, canvas} = slot;
        if (!canvas) continue;
        if (slot.bitmap && canUpdate) present(slot);
        const revealDone = reduced.matches || image.id !== 'modal-photo' || image.dataset.photoReveal === 'instant' || slot.revealedSrc === image.src;
        const pendingPreview = Boolean(!slot.ready && !slot.failed && slot.neighbor && slot.preview);
        const canPresent = !slot.initial || slot.presented || !moving();
        const visible = active && enabled() && canPresent && slot.src === image.src && !image.hidden &&
          image.dataset.photoState === 'ready' && (slot.ready && revealDone || pendingPreview);
        ready += Number(slot.ready);
        if (canvas.style.transform !== image.style.transform) canvas.style.transform = image.style.transform;
        const layer = image.id === 'modal-photo' ? '1' : '0';
        if (canvas.style.zIndex !== layer) canvas.style.zIndex = layer;
        if (canvas.hidden === visible) canvas.hidden = !visible;
        if (visible && pendingPreview) {
          if (!canvas.dataset.photoRasterPreview) {
            canvas.style.backgroundImage = `url(${JSON.stringify(slot.preview)})`;
            canvas.style.backgroundSize = slot.previewSize;
            canvas.dataset.photoRasterPreview = 'true';
          }
        } else if (canvas.dataset.photoRasterPreview) {
          canvas.style.backgroundImage = canvas.style.backgroundSize = '';
          delete canvas.dataset.photoRasterPreview;
        }
        if (visible && slot.ready) slot.presented = true;
        const accessible = visible && layer === '1';
        const label = image.alt || 'Photograph';
        if (canvas.getAttribute('aria-hidden') !== String(!accessible)) canvas.setAttribute('aria-hidden', String(!accessible));
        if (accessible && canvas.getAttribute('aria-label') !== label) canvas.setAttribute('aria-label', label);
        if (visible && image.dataset.photoRasterVisible !== 'true') image.dataset.photoRasterVisible = 'true';
        else if (!visible && image.dataset.photoRasterVisible) delete image.dataset.photoRasterVisible;
      }
      if (stage.dataset.swipeRasterReady !== String(ready)) stage.dataset.swipeRasterReady = String(ready);
    }

    function stopWorker() {
      if (stageOffscreenMode) {
        if (worker) { try { worker.postMessage({ type: 'clear' }); } catch { /* ignore */ } }
        return;
      }
      worker?.terminate(); worker = null;
      if (workerURL) env.URL.revokeObjectURL(workerURL);
      workerURL = '';
    }

    function ensureWorker() {
      if (worker) return worker;
      try {
        workerURL = env.URL.createObjectURL(new env.Blob([`(${rasterWorker.toString()})();`], {type:'text/javascript'}));
        worker = new env.Worker(workerURL);
        worker.onmessage = ({data}) => {
          const slot = [...slots.values()].find(item => item.slot === data.slot);
          if (!slot || data.id !== slot.id || !enabled()) { data.bitmap?.close(); return; }
          env.clearTimeout(slot.timer); slot.timer = null;
          if (data.error) { stage.dataset.swipeRasterError = data.error; slot.failed = true; slot.ready = false; sync(); return; }
          slot.bitmap?.close(); slot.bitmap = data.bitmap;
          sync();
        };
        worker.onerror = () => { stopWorker(); for (const slot of slots.values()) discard(slot); sync(); };
        return worker;
      } catch { stopWorker(); return null; }
    }

    function register(image, delta = 0) {
      if (slots.has(image) || slots.size >= 3) return;
      if (stageOffscreenMode) {
        slots.set(image, {image, canvas:null, context:null, slot:slots.size, delta, id:0, key:'', ready:false});
        return;
      }
      const canvas = env.document.createElement('canvas');
      const context = canvas.getContext('bitmaprenderer');
      if (!context) { stage.dataset.swipeRenderer = 'unsupported'; return; }
      canvas.className = 'mobile-photo-raster'; canvas.hidden = true;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-hidden', 'true'); canvas.width = canvas.height = 0;
      frame.append(canvas);
      slots.set(image, {image, canvas, context, slot:slots.size, delta, id:0, key:'', ready:false});
    }

    function setRoles(mainImage, prevImage, nextImage) {
      for (const slot of slots.values()) {
        slot.delta = slot.image === mainImage ? 0 : slot.image === prevImage ? -1 : slot.image === nextImage ? 1 : 0;
      }
    }

    function setSlotFit(image, fitY, fitScale) {
      const slot = slots.get(image);
      if (!slot) return;
      slot.fitY = fitY;
      slot.fitScale = fitScale;
    }

    function prepare(image) {
      const slot = slots.get(image);
      if (!slot) return;
      const src = image.src;
      if (blocked || !enabled() || !width || !height || image.hidden || image.dataset.photoState !== 'ready' ||
          !image.complete || !image.naturalWidth || !src || src.startsWith('data:') ||
          image.currentSrc && image.currentSrc !== src) {
        if (slot.key) discard(slot);
        return;
      }
      const key = `${src}:${width}x${height}`;
      if (slot.key === key) return;
      discard(slot);
      if (!reduced.matches && image.id === 'modal-photo' && image.dataset.photoReveal !== 'instant' && slot.revealedSrc !== src) return;
      if (new env.URL(src, env.location.href).origin !== env.location.origin) return;
      slot.key = key; slot.src = src;
      slot.initial = image.id === 'modal-photo'; slot.neighbor = !slot.initial;
      slot.presented = false; slot.failed = false;
      const blur = image.dataset.privateBlur || preview(image);
      slot.preview = /^data:image\//.test(blur) ? blur : '';
      const fit = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const fittedWidth = image.naturalWidth * fit, fittedHeight = image.naturalHeight * fit;
      const ratio = env.devicePixelRatio || 1;
      slot.width = Math.ceil(fittedWidth); slot.height = Math.ceil(fittedHeight);
      slot.cssW = fittedWidth / ratio; slot.cssH = fittedHeight / ratio;
      if (slot.canvas) {
        slot.canvas.style.width = `${slot.cssW}px`;
        slot.canvas.style.height = `${slot.cssH}px`;
      }
      slot.previewSize = '100% 100%';
      const blob = env.JOURNEY_ATLAS_AUTH?.imageBlob?.(image);
      if (image.dataset.privateSrc && !blob) { discard(slot); return; }
      const target = ensureWorker();
      try {
        if (!target) throw Error('Preparation unavailable');
        if (stageOffscreenMode) {
          target.postMessage({ type: 'prepare', slot: slot.slot, id: slot.id, src: blob ? undefined : src, blob, width: slot.width, height: slot.height, cssW: slot.cssW, cssH: slot.cssH });
        } else {
          target.postMessage({slot:slot.slot, id:slot.id, src:blob ? undefined : src, blob, width:slot.width, height:slot.height});
        }
        const id = slot.id;
        slot.timer = env.setTimeout(() => {
          if (id !== slot.id) return;
          blocked = true; stopWorker();
          for (const item of slots.values()) discard(item);
          sync();
        }, 3000);
      } catch { slot.failed = true; }
    }

    function prepareAll() {
      const images = [...slots.keys()];
      for (const image of [...images.filter(image => image.id !== 'modal-photo'), ...images.filter(image => image.id === 'modal-photo')]) prepare(image);
      sync();
    }

    function resize(cssWidth, cssHeight) {
      const ratio = env.devicePixelRatio || 1;
      cssW = cssWidth; cssH = cssHeight;
      let nextWidth = Math.ceil(cssWidth * ratio), nextHeight = Math.ceil(cssHeight * ratio);
      if (nextWidth * nextHeight > 4000000) nextWidth = nextHeight = 0;
      const bitmapSizeChanged = width !== nextWidth || height !== nextHeight;
      if (bitmapSizeChanged) {
        stopWorker(); width = nextWidth; height = nextHeight;
        stagePaintedMainId = 0; stagePaintedIds.clear();
        for (const slot of slots.values()) discard(slot);
      }
      if (stageOffscreenMode && worker && cssWidth > 0 && cssHeight > 0 &&
          (cssWidth !== lastWorkerStageW || cssHeight !== lastWorkerStageH || ratio !== lastWorkerDpr)) {
        lastWorkerStageW = cssWidth; lastWorkerStageH = cssHeight; lastWorkerDpr = ratio;
        worker.postMessage({ type: 'resize', width: cssWidth, height: cssHeight, dpr: ratio });
      }
      prepareAll();
    }

    function pose(next) {
      activeSettle = null;
      const prevFitY = lastPose?.fitY, prevFitScale = lastPose?.fitScale;
      lastPose = {
        dx: 0, panX: 0, panY: 0, zoomScale: 1, gap: 16,
        ...(typeof prevFitY === 'number' ? { fitY: prevFitY } : {}),
        ...(typeof prevFitScale === 'number' ? { fitScale: prevFitScale } : {}),
        ...next
      };
      if (!stageOffscreenMode || !worker || !active || !enabled() || !stageCanvas || stageCanvas.hidden) return;
      worker.postMessage({ type: 'pose', pose: { ...lastPose, items: buildPoseItems() } });
    }

    function settle(options) {
      if (!stageOffscreenMode || !worker || !active || !enabled() || !stageCanvas || stageCanvas.hidden) return;
      const fromDx = options?.fromDx ?? 0, toDx = options?.toDx ?? 0, duration = Math.max(16, options?.duration || 220);
      activeSettle = {
        start: env.performance?.now ? env.performance.now() : Date.now(),
        fromDx, toDx, duration
      };
      lastPose = { ...(lastPose || { panX: 0, panY: 0, zoomScale: 1, gap: 16 }), dx: toDx, panX: 0, panY: 0, zoomScale: 1 };
      worker.postMessage({
        type: 'settle',
        fromDx, toDx, duration,
        ...(typeof lastPose.fitY === 'number' ? { fitY: lastPose.fitY } : {}),
        ...(typeof lastPose.fitScale === 'number' ? { fitScale: lastPose.fitScale } : {}),
        items: buildPoseItems()
      });
    }

    function stopSettle() {
      let currentDx = null;
      if (activeSettle) {
        const now = env.performance?.now ? env.performance.now() : Date.now();
        const t = Math.max(0, Math.min(1, (now - activeSettle.start) / activeSettle.duration));
        const eased = 1 - Math.pow(1 - t, 3);
        currentDx = activeSettle.fromDx + (activeSettle.toDx - activeSettle.fromDx) * eased;
        activeSettle = null;
      }
      if (stageOffscreenMode && worker) {
        try { worker.postMessage({ type: 'stopSettle' }); } catch { /* ignore */ }
      }
      return currentDx;
    }

    function clear() {
      active = false; blocked = false; lastPose = null; activeSettle = null;
      stagePaintedMainId = 0; stagePaintedIds.clear(); stopWorker();
      for (const slot of slots.values()) { discard(slot); slot.revealedSrc = ''; }
      if (stageCanvas) { stageCanvas.hidden = true; stageCanvas.dataset.painted = 'false'; }
      sync({ skipPose: true });
    }

    frame.addEventListener('atlas-photo-state', event => { prepare(event.target); sync(); }, true);
    frame.addEventListener('animationend', event => {
      const slot = slots.get(event.target);
      if (slot && event.animationName === 'photo-resolve') { slot.revealedSrc = event.target.src; prepareAll(); }
    });
    env.addEventListener('atlas-photos-locked', clear);
    env.addEventListener('atlas-liquid-glass-change', () => {
      if (wantsOffscreenStage()) {
        if (!stageOffscreenMode && tryInitOffscreenStage()) prepareAll();
      } else if (stageOffscreenMode) {
        teardownOffscreenStage();
        prepareAll();
      }
    });
    return {
      register, setRoles, setSlotFit, prepareAll, resize, sync, pose, settle, stopSettle, clear,
      isOffscreen: () => stageOffscreenMode,
      active(value, options) { active = value; sync(options); }
    };
  }
  root.JourneyPhotoSwipeRaster = {create};
})(typeof window === 'undefined' ? globalThis : window);
