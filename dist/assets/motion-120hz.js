(function (root) {
  'use strict';

  // Shared 120 Hz iOS Safari ProMotion helpers (see docs/FRAMEWORK.md).
  // Ref-counted so nothing runs while the page is idle, and disabled under
  // prefers-reduced-motion: reduce.
  function createEngine(env = root) {
    const doc = env.document;
    const reduced = () => Boolean(env.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const modeActive = () => !doc?.documentElement || doc.documentElement.dataset.liquidGlass !== 'off';
    const hasDOM = Boolean(doc && doc.body && doc.createElement);
    let boostCount = 0;
    let rafId = null;
    let nudgeTimer = null;
    let scroller = null;
    let nudgePhase = 0;
    let lastRaf = 0;
    let measuredHz = 60;

    function supportsOffscreenCanvas() {
      return Boolean(
        typeof env.Worker === 'function' &&
        typeof env.OffscreenCanvas === 'function' &&
        typeof env.HTMLCanvasElement === 'function' &&
        typeof env.HTMLCanvasElement.prototype?.transferControlToOffscreen === 'function'
      );
    }

    function ensureScroller() {
      if (scroller || !hasDOM) return scroller;
      const host = doc.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.dataset.promotionBooster = 'true';
      host.style.cssText = 'position:fixed;top:-4px;left:-4px;width:2px;height:2px;overflow:scroll;pointer-events:none;opacity:0.001;z-index:-1;contain:strict;scrollbar-width:none;';
      const spacer = doc.createElement('div');
      spacer.style.cssText = 'width:2px;height:600px;';
      host.append(spacer);
      doc.body.append(host);
      scroller = host;
      return scroller;
    }

    function removeScroller() {
      if (!scroller) return;
      scroller.remove();
      scroller = null;
    }

    function flushTick(now) {
      if (boostCount <= 0 || reduced() || doc?.hidden) {
        rafId = null;
        return;
      }
      if (lastRaf > 0) {
        const dt = now - lastRaf;
        if (dt > 4 && dt < 40) {
          const hz = 1000 / dt;
          measuredHz = measuredHz * 0.8 + hz * 0.2;
        }
      }
      lastRaf = now;
      rafId = env.requestAnimationFrame ? env.requestAnimationFrame(flushTick) : null;
    }

    const needsScrollNudge = (() => {
      const ua = env.navigator?.userAgent || '';
      if (!ua) return true; // Keep unit/headless harnesses exercising the booster lifecycle.
      return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (env.navigator?.maxTouchPoints || 0) > 1);
    })();

    function pumpScroller() {
      if (boostCount <= 0 || reduced() || !needsScrollNudge || doc?.hidden) {
        nudgeTimer = null;
        return;
      }
      const node = ensureScroller();
      if (node && typeof node.scrollTo === 'function') {
        nudgePhase = nudgePhase ? 0 : 1;
        try {
          node.scrollTo({ top: nudgePhase ? 400 : 10, behavior: 'smooth' });
        } catch {
          node.scrollTop = nudgePhase ? 400 : 10;
        }
      }
      nudgeTimer = env.setTimeout ? env.setTimeout(pumpScroller, 260) : null;
    }

    doc?.addEventListener?.('visibilitychange', () => {
      if (doc.hidden) {
        if (rafId !== null && env.cancelAnimationFrame) env.cancelAnimationFrame(rafId);
        rafId = null;
        if (nudgeTimer !== null && env.clearTimeout) env.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      } else if (boostCount > 0 && !reduced() && modeActive()) {
        if (rafId === null && env.requestAnimationFrame) rafId = env.requestAnimationFrame(flushTick);
        if (nudgeTimer === null) pumpScroller();
      }
    });

    function acquireBoost() {
      if (reduced() || !modeActive()) return () => {};
      let released = false;
      boostCount++;
      if (boostCount === 1 && hasDOM) {
        lastRaf = 0;
        if (env.requestAnimationFrame) rafId = env.requestAnimationFrame(flushTick);
        pumpScroller();
      }
      return function release() {
        if (released) return;
        released = true;
        boostCount = Math.max(0, boostCount - 1);
        if (boostCount === 0) {
          if (rafId !== null && env.cancelAnimationFrame) env.cancelAnimationFrame(rafId);
          rafId = null;
          if (nudgeTimer !== null && env.clearTimeout) env.clearTimeout(nudgeTimer);
          nudgeTimer = null;
          removeScroller();
        }
      };
    }

    // Phase-locked high-frequency sampler (~120 Hz) using MessageChannel +
    // setTimeout paced against rAF timestamps, avoiding CPU spin and COOP/COEP.
    function createSampler(callback, { targetHz = 120 } = {}) {
      let active = false;
      let timerId = null;
      let channel = null;
      let releaseBoost = null;
      let lastTick = 0;
      const interval = Math.max(4, Math.floor(1000 / targetHz));

      function step() {
        if (!active) return;
        const now = env.performance?.now ? env.performance.now() : Date.now();
        if (now - lastTick >= interval - 1) {
          lastTick = now;
          callback(now);
        }
        if (!active) return;
        const nextDelay = Math.max(1, interval - ((env.performance?.now ? env.performance.now() : Date.now()) - lastTick));
        timerId = env.setTimeout(() => {
          if (!active) return;
          if (channel) channel.port2.postMessage(0);
          else step();
        }, nextDelay);
      }

      return {
        start() {
          if (active) return;
          active = true;
          lastTick = 0;
          releaseBoost = acquireBoost();
          if (typeof env.MessageChannel === 'function') {
            channel = new env.MessageChannel();
            channel.port1.onmessage = step;
            channel.port2.postMessage(0);
          } else {
            step();
          }
        },
        stop() {
          if (!active) return;
          active = false;
          if (timerId !== null && env.clearTimeout) env.clearTimeout(timerId);
          timerId = null;
          if (channel) {
            channel.port1.onmessage = null;
            channel.port1.close?.();
            channel.port2.close?.();
            channel = null;
          }
          releaseBoost?.();
          releaseBoost = null;
        },
        isActive: () => active
      };
    }

    // Attach a DPR-scaled invisible scroll controller or passive touch tracker
    // to read high-frequency pointer/touch deltas on iOS Safari.
    function createScrollController(element, { onStart, onDelta, onEnd, axis = 'both' } = {}) {
      if (!element) return { destroy() {} };
      let active = false;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastY = 0;
      let lastTime = 0;
      let vx = 0;
      let vy = 0;
      let releaseBoost = null;
      let pointerId = null;

      function begin(x, y, now, id = null) {
        active = true;
        pointerId = id;
        startX = lastX = x;
        startY = lastY = y;
        lastTime = now;
        vx = vy = 0;
        releaseBoost?.();
        releaseBoost = acquireBoost();
        onStart?.({ x, y, time: now });
      }

      function move(x, y, now) {
        if (!active) return;
        const dt = Math.max(1, now - lastTime);
        const dx = axis === 'y' ? 0 : x - lastX;
        const dy = axis === 'x' ? 0 : y - lastY;
        vx = vx * 0.45 + (dx / dt) * 0.55;
        vy = vy * 0.45 + (dy / dt) * 0.55;
        lastX = x;
        lastY = y;
        lastTime = now;
        onDelta?.({
          x, y,
          dx: axis === 'y' ? 0 : x - startX,
          dy: axis === 'x' ? 0 : y - startY,
          stepX: dx, stepY: dy,
          vx, vy,
          time: now
        });
      }

      function finish(cancelled = false) {
        if (!active) return;
        active = false;
        pointerId = null;
        releaseBoost?.();
        releaseBoost = null;
        onEnd?.({
          dx: axis === 'y' ? 0 : lastX - startX,
          dy: axis === 'x' ? 0 : lastY - startY,
          vx, vy,
          cancelled
        });
      }

      const now = () => env.performance?.now ? env.performance.now() : Date.now();
      const onTouchStart = event => {
        if (event.touches.length !== 1) { finish(true); return; }
        const t = event.touches[0];
        begin(t.clientX, t.clientY, now(), t.identifier);
      };
      const onTouchMove = event => {
        if (!active || event.touches.length !== 1) return;
        const t = event.touches[0];
        move(t.clientX, t.clientY, now());
      };
      const onTouchEnd = () => finish(false);
      const onTouchCancel = () => finish(true);

      const onPointerDown = event => {
        if (event.pointerType === 'touch' || event.button > 0 || event.isPrimary === false) return;
        begin(event.clientX, event.clientY, now(), event.pointerId);
      };
      const onPointerMove = event => {
        if (!active || event.pointerType === 'touch' || event.pointerId !== pointerId) return;
        move(event.clientX, event.clientY, now());
      };
      const onPointerUp = event => {
        if (event.pointerType === 'touch' || event.pointerId !== pointerId) return;
        finish(false);
      };
      const onPointerCancel = event => {
        if (event.pointerType === 'touch' || event.pointerId !== pointerId) return;
        finish(true);
      };

      element.addEventListener('touchstart', onTouchStart, { passive: true });
      element.addEventListener('touchmove', onTouchMove, { passive: true });
      element.addEventListener('touchend', onTouchEnd, { passive: true });
      element.addEventListener('touchcancel', onTouchCancel, { passive: true });
      element.addEventListener('pointerdown', onPointerDown);
      env.addEventListener?.('pointermove', onPointerMove);
      env.addEventListener?.('pointerup', onPointerUp);
      env.addEventListener?.('pointercancel', onPointerCancel);

      return {
        isActive: () => active,
        destroy() {
          finish(true);
          element.removeEventListener('touchstart', onTouchStart);
          element.removeEventListener('touchmove', onTouchMove);
          element.removeEventListener('touchend', onTouchEnd);
          element.removeEventListener('touchcancel', onTouchCancel);
          element.removeEventListener('pointerdown', onPointerDown);
          env.removeEventListener?.('pointermove', onPointerMove);
          env.removeEventListener?.('pointerup', onPointerUp);
          env.removeEventListener?.('pointercancel', onPointerCancel);
        }
      };
    }

    const debugEnabled = (() => {
      try {
        return Boolean(env.location?.search && new URLSearchParams(env.location.search).get('debug') === '1');
      } catch {
        return false;
      }
    })();
    const debugEntries = [];
    let debugPill = null;

    function mountDebugPill() {
      if (!debugEnabled || !hasDOM || debugPill) return;
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.dataset.atlasDebugLog = 'true';
      btn.textContent = 'Copy log (0)';
      btn.style.cssText = 'position:fixed;top:max(58px,env(safe-area-inset-top));right:10px;z-index:2147483640;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(12,24,28,.86);color:#f6f0e2;font:600 12px/1 ui-monospace,monospace;cursor:pointer;';
      btn.addEventListener?.('click', () => {
        const text = JSON.stringify({
          ua: env.navigator?.userAgent || '',
          vw: env.innerWidth || 0,
          vh: env.innerHeight || 0,
          dpr: env.devicePixelRatio || 1,
          glass: doc.documentElement?.dataset?.liquidGlass || 'off',
          hz: Math.round(measuredHz),
          events: debugEntries
        }, null, 2);
        const done = ok => { btn.textContent = ok ? `Copied (${debugEntries.length})` : `Log ready (${debugEntries.length})`; };
        if (env.navigator?.clipboard?.writeText) env.navigator.clipboard.writeText(text).then(() => done(true), () => { env.prompt?.('Copy debug log:', text); done(false); });
        else { env.prompt?.('Copy debug log:', text); done(false); }
      });
      doc.body.append(btn);
      debugPill = btn;
    }

    function log(event, detail = null) {
      if (!debugEnabled) return;
      const t = Math.round(env.performance?.now ? env.performance.now() : Date.now());
      debugEntries.push(detail ? { t, event, ...detail } : { t, event });
      if (debugEntries.length > 140) debugEntries.shift();
      mountDebugPill();
      if (debugPill) debugPill.textContent = `Copy log (${debugEntries.length})`;
    }

    if (debugEnabled && env.addEventListener) {
      env.addEventListener('error', e => log('error', { msg: e?.message || 'error' }));
      env.addEventListener('unhandledrejection', e => log('rejection', { msg: String(e?.reason || '') }));
      env.addEventListener('atlas-liquid-glass-change', e => log('glass', { enabled: Boolean(e?.detail?.enabled) }));
    }

    return {
      acquireBoost,
      createSampler,
      createScrollController,
      supportsOffscreenCanvas,
      activeBoosts: () => boostCount,
      estimatedHz: () => Math.round(measuredHz),
      log,
      getLogs: () => [...debugEntries]
    };
  }

  const engine = createEngine(root);
  const exported = { ...engine, createEngine };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.JOURNEY_ATLAS_120HZ = exported;
})(typeof window !== 'undefined' ? window : globalThis);
