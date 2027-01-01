(function (root) {
  'use strict';

  // Full Liquid Glass interactive shader lens & optical specular controller.
  // Renders a 120 Hz OffscreenCanvas WebGL rounded-pill refraction lens on
  // floating navigation bars (inspired by _UILiquidLensView & Rida F'kih's
  // 120 Hz OffscreenCanvas approach), with spring physics, stretch-on-drag,
  // chromatic specular rim, pointer-light tracking and full reduced-motion /
  // non-WebGL fallbacks.

  function lensWorkerMain() {
    let canvas = null, gl = null, ctx2d = null, prog = null, locs = {};
    let width = 300, height = 56, dpr = 2;
    let state = {
      x: 0.5, targetX: 0.5, vx: 0,
      w: 0.34, targetW: 0.34,
      lift: 0, targetLift: 0,
      visible: 0, targetVisible: 0,
      stretch: 0, targetStretch: 0,
      tintMode: 0, darkMode: 0, time: 0
    };
    let running = false, timer = null, lastTime = 0;

    const VERT = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const FRAG = `
      precision highp float;
      varying vec2 v_uv;
      uniform vec2 u_res;
      uniform vec2 u_center;
      uniform vec2 u_half;
      uniform float u_lift;
      uniform float u_visible;
      uniform float u_stretch;
      uniform float u_dark;
      uniform float u_time;

      float sdRoundBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + vec2(r);
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      void main() {
        if (u_visible <= 0.004) { gl_FragColor = vec4(0.0); return; }
        vec2 px = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
        vec2 p = px - u_center;
        // Subtle directional stretch along drag velocity
        float sx = 1.0 + clamp(abs(u_stretch) * 0.14, 0.0, 0.22);
        float sy = 1.0 / sqrt(sx);
        vec2 q = vec2(p.x / sx, p.y / sy);
        float radius = min(u_half.x, u_half.y);
        float d = sdRoundBox(q, u_half, radius);

        // Soft outer glass drop shadow
        float shadow = exp(-max(d, 0.0) * 0.22) * 0.22 * u_lift;
        if (d > 14.0) {
          gl_FragColor = vec4(0.06, 0.14, 0.16, shadow * u_visible);
          return;
        }

        float aa = smoothstep(1.2, -1.2, d);
        if (aa <= 0.001) {
          gl_FragColor = vec4(0.06, 0.14, 0.16, shadow * u_visible);
          return;
        }

        // Curved lens normal derived from inward SDF distance
        vec2 eps = vec2(1.5, 0.0);
        vec2 grad = normalize(vec2(
          sdRoundBox(q + eps.xy, u_half, radius) - sdRoundBox(q - eps.xy, u_half, radius),
          sdRoundBox(q + eps.yx, u_half, radius) - sdRoundBox(q - eps.yx, u_half, radius)
        ) + vec2(1e-5));

        float bevel = smoothstep(13.0, 0.0, -d);
        float rim = pow(bevel, 1.85);
        float innerRim = smoothstep(3.2, 0.0, abs(d + 1.4));

        // Top-left studio light + opposing bounce light
        vec2 lightDir = normalize(vec2(-0.42, -0.91));
        vec2 bounceDir = normalize(vec2(0.35, 0.94));
        float specTop = pow(max(0.0, dot(grad, lightDir)), 2.2) * rim;
        float specBot = pow(max(0.0, dot(grad, bounceDir)), 2.6) * rim * 0.55;

        // Subtle chromatic dispersion along the curved bevel
        float caShift = rim * (0.42 + 0.35 * u_lift);
        float rRim = smoothstep(3.4, 0.0, abs(d + 0.9));
        float gRim = innerRim;
        float bRim = smoothstep(3.4, 0.0, abs(d + 2.1));
        vec3 dispersion = vec3(rRim * 1.0, gRim * 0.96, bRim * 1.08) * (0.28 + 0.24 * u_lift);

        // Gentle caustic sweep across the liquid dome
        float wave = 0.5 + 0.5 * sin((q.x / max(1.0, u_half.x)) * 2.4 + u_time * 1.8 - u_stretch * 2.0);
        float dome = smoothstep(0.0, -u_half.y * 0.95, d);
        float caustic = (0.06 + 0.07 * wave) * dome * (0.5 + 0.5 * u_lift);

        vec3 tint = mix(vec3(0.99, 0.985, 0.97), vec3(0.84, 0.95, 0.97), u_dark);
        vec3 color = tint * (0.20 + 0.16 * u_lift + caustic)
          + vec3(1.0, 0.99, 0.97) * (specTop * 0.72 + specBot * 0.45)
          + dispersion * mix(vec3(1.0, 0.95, 0.92), vec3(0.76, 0.94, 1.0), 0.5 + 0.5 * grad.x);

        float alpha = clamp((0.18 + 0.18 * u_lift + rim * 0.42 + specTop * 0.42 + caShift * 0.12), 0.0, 0.88) * aa * u_visible;
        gl_FragColor = vec4(color, alpha);
      }
    `;

    function initGL() {
      if (!canvas) return false;
      try {
        gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
        if (!gl) return false;
        const compile = (type, src) => {
          const sh = gl.createShader(type);
          gl.shaderSource(sh, src);
          gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error('Shader failed');
          return sh;
        };
        prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error('Link failed');
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        const posLoc = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        for (const name of ['u_res', 'u_center', 'u_half', 'u_lift', 'u_visible', 'u_stretch', 'u_dark', 'u_time']) {
          locs[name] = gl.getUniformLocation(prog, name);
        }
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        return true;
      } catch {
        gl = null;
        ctx2d = canvas.getContext('2d');
        return Boolean(ctx2d);
      }
    }

    function drawFrame() {
      const wPx = Math.max(1, Math.round(width * dpr));
      const hPx = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== wPx || canvas.height !== hPx) {
        canvas.width = wPx;
        canvas.height = hPx;
      }
      const cx = state.x * wPx;
      const cy = hPx * 0.5;
      const scale = 1 + state.lift * 0.08;
      const halfW = Math.max(16 * dpr, (state.w * wPx * 0.5) * scale);
      const halfH = Math.max(14 * dpr, (hPx * 0.39) * scale);

      if (gl && prog) {
        gl.viewport(0, 0, wPx, hPx);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(locs.u_res, wPx, hPx);
        gl.uniform2f(locs.u_center, cx, cy);
        gl.uniform2f(locs.u_half, halfW, halfH);
        gl.uniform1f(locs.u_lift, state.lift);
        gl.uniform1f(locs.u_visible, state.visible);
        gl.uniform1f(locs.u_stretch, state.stretch);
        gl.uniform1f(locs.u_dark, state.darkMode);
        gl.uniform1f(locs.u_time, state.time);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, wPx, hPx);
        if (state.visible <= 0.01) return;
        const r = Math.min(halfW, halfH);
        ctx2d.save();
        ctx2d.globalAlpha = state.visible * (0.45 + 0.35 * state.lift);
        const grad = ctx2d.createLinearGradient(cx, cy - halfH, cx, cy + halfH);
        grad.addColorStop(0, 'rgba(255,255,255,0.68)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.18)');
        grad.addColorStop(1, 'rgba(210,235,240,0.34)');
        ctx2d.fillStyle = grad;
        ctx2d.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx2d.lineWidth = Math.max(1, dpr);
        ctx2d.beginPath();
        ctx2d.roundRect(cx - halfW, cy - halfH, halfW * 2, halfH * 2, r);
        ctx2d.fill();
        ctx2d.stroke();
        ctx2d.restore();
      }
    }

    function tick() {
      if (!running) return;
      const now = self.performance ? self.performance.now() : Date.now();
      const dt = Math.min(0.032, Math.max(0.002, (now - (lastTime || now)) / 1000));
      lastTime = now;
      state.time += dt;

      // Critically-to-slightly-underdamped spring for x position
      const stiffness = 310, damping = 26;
      const ax = (state.targetX - state.x) * stiffness - state.vx * damping;
      state.vx += ax * dt;
      state.x += state.vx * dt;

      const lerp = (cur, target, rate) => cur + (target - cur) * Math.min(1, dt * rate);
      state.w = lerp(state.w, state.targetW, 18);
      state.lift = lerp(state.lift, state.targetLift, 20);
      state.visible = lerp(state.visible, state.targetVisible, 16);
      state.stretch = lerp(state.stretch, state.targetStretch + state.vx * 0.4, 18);

      drawFrame();

      const settled =
        Math.abs(state.targetX - state.x) < 0.0008 &&
        Math.abs(state.vx) < 0.002 &&
        Math.abs(state.targetW - state.w) < 0.001 &&
        Math.abs(state.targetLift - state.lift) < 0.002 &&
        Math.abs(state.targetVisible - state.visible) < 0.003 &&
        Math.abs(state.stretch) < 0.004;

      if (settled && state.targetLift < 0.01) {
        running = false;
        timer = null;
        return;
      }
      timer = self.setTimeout(tick, 8);
    }

    function wake() {
      if (running) return;
      running = true;
      lastTime = self.performance ? self.performance.now() : Date.now();
      timer = self.setTimeout(tick, 0);
    }

    self.onmessage = ({ data }) => {
      if (data.type === 'init') {
        canvas = data.canvas;
        width = data.width || 300;
        height = data.height || 56;
        dpr = data.dpr || 2;
        state.darkMode = data.dark ? 1 : 0;
        initGL();
      } else if (data.type === 'resize') {
        width = data.width || width;
        height = data.height || height;
        dpr = data.dpr || dpr;
        drawFrame();
      } else if (data.type === 'target') {
        if (typeof data.x === 'number') state.targetX = data.x;
        if (typeof data.w === 'number') state.targetW = data.w;
        if (typeof data.lift === 'number') state.targetLift = data.lift;
        if (typeof data.visible === 'number') state.targetVisible = data.visible;
        if (typeof data.stretch === 'number') state.targetStretch = data.stretch;
        if (data.snap) {
          state.x = state.targetX; state.vx = 0; state.w = state.targetW;
        }
        wake();
      }
    };
  }

  function injectOpticalFilter(doc) {
    if (!doc?.body || doc.getElementById('liquid-glass-svg-defs')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(ns, 'svg');
    svg.id = 'liquid-glass-svg-defs';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none;overflow:hidden;';
    svg.innerHTML = `<defs><filter id="liquid-glass-refract" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
    doc.body.append(svg);
  }

  function attachLensBar(bar, { dark = false, env = root } = {}) {
    if (!bar || bar.dataset.liquidLensBound === 'true') return null;
    const doc = bar.ownerDocument || env.document;
    const reduced = () => Boolean(env.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    bar.dataset.liquidLensBound = 'true';
    bar.classList.add('liquid-lens-host');

    const canvas = doc.createElement('canvas');
    canvas.className = 'liquid-lens-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    bar.prepend(canvas);

    let worker = null, workerURL = '', useOffscreen = false, releaseBoost = null;
    const rectOf = () => bar.getBoundingClientRect();

    if (typeof canvas.transferControlToOffscreen === 'function' && typeof env.Worker === 'function' && typeof env.Blob === 'function' && typeof env.URL?.createObjectURL === 'function') {
      try {
        const rect = rectOf();
        const offscreen = canvas.transferControlToOffscreen();
        workerURL = env.URL.createObjectURL(new env.Blob([`(${lensWorkerMain.toString()})();`], { type: 'text/javascript' }));
        worker = new env.Worker(workerURL);
        worker.postMessage({
          type: 'init',
          canvas: offscreen,
          width: Math.max(120, rect.width || 320),
          height: Math.max(40, rect.height || 56),
          dpr: Math.min(3, env.devicePixelRatio || 2),
          dark
        }, [offscreen]);
        useOffscreen = true;
        bar.dataset.liquidLensRenderer = 'offscreen-webgl-120hz';
      } catch {
        worker?.terminate(); worker = null;
        if (workerURL) { env.URL.revokeObjectURL(workerURL); workerURL = ''; }
      }
    }

    if (!useOffscreen) {
      bar.dataset.liquidLensRenderer = 'css-fallback';
      canvas.remove();
    }

    const send = payload => {
      if (!worker || reduced()) return;
      worker.postMessage({ type: 'target', ...payload });
    };

    const buttons = () => [...bar.querySelectorAll('button:not([hidden])')];
    function metricsForButton(button) {
      const barRect = rectOf();
      if (!barRect.width || !button) return { x: 0.5, w: 0.34 };
      const r = button.getBoundingClientRect();
      return {
        x: Math.max(0.08, Math.min(0.92, (r.left + r.width / 2 - barRect.left) / barRect.width)),
        w: Math.max(0.14, Math.min(0.74, (r.width + 8) / barRect.width))
      };
    }

    function buttonAtClientX(clientX) {
      let best = null, bestDist = Infinity;
      for (const btn of buttons()) {
        const r = btn.getBoundingClientRect();
        const dist = Math.abs(clientX - (r.left + r.width / 2));
        if (dist < bestDist) { bestDist = dist; best = btn; }
      }
      return best;
    }

    let dragging = false, startX = 0, lastX = 0, moved = false, startButton = null;
    function setBoost(on) {
      if (on && !releaseBoost) releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
      else if (!on && releaseBoost) { releaseBoost(); releaseBoost = null; }
    }

    function restTarget() {
      const list = buttons();
      const center = list.length >= 3 ? list[1] : list[0];
      return metricsForButton(center);
    }

    // Rest a subtle luminous pill around the primary center control so the
    // Liquid Glass lens is visible at rest and lifts smoothly on touch/hover.
    const initial = restTarget();
    send({ x: initial.x, w: initial.w, lift: 0, visible: 0.68, stretch: 0, snap: true });

    const onPointerDown = event => {
      if (reduced() || event.button > 0 || event.isPrimary === false) return;
      const barRect = rectOf();
      if (!barRect.width) return;
      dragging = true; moved = false;
      startX = lastX = event.clientX;
      startButton = event.target.closest?.('button') || buttonAtClientX(event.clientX);
      setBoost(true);
      const m = metricsForButton(startButton);
      bar.classList.add('is-lens-active');
      send({ x: m.x, w: m.w, lift: 1, visible: 1, stretch: 0 });
    };

    const onPointerMove = event => {
      if (reduced()) return;
      const barRect = rectOf();
      if (!barRect.width) return;
      if (dragging) {
        const dx = event.clientX - lastX;
        lastX = event.clientX;
        if (Math.abs(event.clientX - startX) > 10) moved = true;
        const normX = (event.clientX - barRect.left) / barRect.width;
        const over = normX < 0 ? normX : normX > 1 ? normX - 1 : 0;
        const clampedX = Math.max(0.06, Math.min(0.94, normX));
        const nearest = buttonAtClientX(event.clientX);
        const m = metricsForButton(nearest);
        if (over) bar.style.setProperty('--glass-pull-x', `${Math.max(-8, Math.min(8, over * 18))}px`);
        else bar.style.removeProperty('--glass-pull-x');
        send({ x: clampedX, w: m.w, lift: 1, visible: 1, stretch: Math.max(-1.4, Math.min(1.4, dx * 0.08 + over * 2)) });
      } else if (event.pointerType === 'mouse') {
        const btn = event.target.closest?.('button');
        if (!btn) return;
        const m = metricsForButton(btn);
        send({ x: m.x, w: m.w, lift: 0.45, visible: 0.92, stretch: 0 });
      }
    };

    const finishDrag = (event, cancelled = false) => {
      if (!dragging) return;
      dragging = false;
      bar.classList.remove('is-lens-active');
      bar.style.removeProperty('--glass-pull-x');
      const target = !cancelled && moved ? buttonAtClientX(lastX) : null;
      const rest = restTarget();
      send({ x: rest.x, w: rest.w, lift: 0, visible: 0.68, stretch: 0 });
      env.setTimeout?.(() => setBoost(false), 320);
      // Only fire a synthetic click when the finger slid to a DIFFERENT button
      // than the one pressed down, preventing native double-click toggling.
      if (target && target !== startButton && moved && !target.disabled) target.click();
      startButton = null;
      moved = false;
    };

    const onPointerLeave = event => {
      if (dragging || event.pointerType !== 'mouse') return;
      const rest = restTarget();
      send({ x: rest.x, w: rest.w, lift: 0, visible: 0.68, stretch: 0 });
    };

    const onWindowPointerUp = event => finishDrag(event, false);
    const onWindowPointerCancel = event => finishDrag(event, true);
    bar.addEventListener('pointerdown', onPointerDown);
    bar.addEventListener('pointermove', onPointerMove);
    bar.addEventListener('pointerleave', onPointerLeave);
    env.addEventListener?.('pointerup', onWindowPointerUp);
    env.addEventListener?.('pointercancel', onWindowPointerCancel);

    let ro = null;
    if (typeof env.ResizeObserver === 'function' && worker) {
      ro = new env.ResizeObserver(() => {
        const r = rectOf();
        if (r.width > 0 && r.height > 0) {
          worker.postMessage({ type: 'resize', width: r.width, height: r.height, dpr: Math.min(3, env.devicePixelRatio || 2) });
        }
      });
      ro.observe(bar);
    }

    return {
      renderer: () => bar.dataset.liquidLensRenderer,
      destroy() {
        setBoost(false);
        ro?.disconnect();
        worker?.terminate(); worker = null;
        if (workerURL) env.URL.revokeObjectURL(workerURL);
        bar.removeEventListener('pointerdown', onPointerDown);
        bar.removeEventListener('pointermove', onPointerMove);
        bar.removeEventListener('pointerleave', onPointerLeave);
        env.removeEventListener?.('pointerup', onWindowPointerUp);
        env.removeEventListener?.('pointercancel', onWindowPointerCancel);
        bar.classList.remove('liquid-lens-host', 'is-lens-active');
        bar.style.removeProperty('--glass-pull-x');
        canvas.remove();
        delete bar.dataset.liquidLensBound;
        delete bar.dataset.liquidLensRenderer;
      }
    };
  }

  function bindPointerSheen(doc, env = root) {
    if (!doc || env.matchMedia?.('(hover: none)')?.matches) return;
    let frame = 0, lastEvent = null;
    const selector = '.journey-card, .arrival-chapter, .day-navigator, .map-legend, .route-inspector, .mobile-day-summary, .pp-panel, .comments-dialog, .notes-dialog';
    doc.addEventListener('pointermove', event => {
      if (doc.documentElement?.dataset?.liquidGlass !== 'on' || event.pointerType !== 'mouse') return;
      lastEvent = event;
      if (frame) return;
      frame = (env.requestAnimationFrame || (fn => setTimeout(fn, 16)))(() => {
        frame = 0;
        const e = lastEvent; lastEvent = null;
        if (doc.documentElement?.dataset?.liquidGlass !== 'on' || !e?.target?.closest) return;
        const surface = e.target.closest(selector);
        if (!surface) return;
        const r = surface.getBoundingClientRect();
        if (!r.width || !r.height) return;
        surface.style.setProperty('--glass-x', `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`);
        surface.style.setProperty('--glass-y', `${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
      });
    }, { passive: true });
  }

  const STORAGE_KEY = 'atlas-liquid-glass-v1';

  function readSavedPreference(env = root) {
    const doc = env.document;
    try {
      const param = env.location?.search ? new URLSearchParams(env.location.search).get('glass') : null;
      if (param === 'on' || param === 'off') {
        env.localStorage?.setItem(STORAGE_KEY, param);
        return param === 'on';
      }
      if (env.localStorage) {
        const stored = env.localStorage.getItem(STORAGE_KEY);
        if (stored === 'on' || stored === 'off') return stored === 'on';
      }
    } catch { /* Private browsing or restricted storage falls back to DOM state. */ }
    return doc?.documentElement?.dataset?.liquidGlass === 'on';
  }

  function init(env = root) {
    const doc = env.document;
    if (!doc?.documentElement) return null;
    let enabled = readSavedPreference(env);
    let bars = [];
    let headerObserver = null;

    function syncMapHeaderClearance() {
      const panel = doc.querySelector?.('.map-panel');
      const header = doc.querySelector?.('.map-header');
      if (!panel || !header) return;
      if (!enabled) {
        panel.style?.removeProperty?.('--glass-header-bottom');
        return;
      }
      const height = header.offsetHeight || header.getBoundingClientRect?.().height || 0;
      if (height > 0) {
        const top = header.offsetTop || 12;
        panel.style?.setProperty?.('--glass-header-bottom', `${Math.ceil(top + height + 10)}px`);
      }
    }

    function syncButtons() {
      const buttons = doc.querySelectorAll ? [...doc.querySelectorAll('[data-glass-toggle]')] : [];
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(enabled));
        button.setAttribute('aria-label', enabled ? 'Turn off Liquid Glass mode' : 'Turn on Liquid Glass mode');
        button.title = enabled
          ? 'Liquid Glass, 120 Hz & split-flap ticker: On (click to turn off)'
          : 'Liquid Glass, 120 Hz & split-flap ticker: Off (click to try)';
      }
    }

    function teardownBars() {
      for (const bar of bars) bar.destroy();
      bars = [];
      headerObserver?.disconnect?.();
      headerObserver = null;
      syncMapHeaderClearance();
    }

    function mountBars() {
      teardownBars();
      if (!enabled) return;
      injectOpticalFilter(doc);
      for (const [selector, dark] of [['.mobile-nav', false], ['#day-navigator', false]]) {
        const node = doc.querySelector?.(selector);
        if (node) {
          const instance = attachLensBar(node, { dark, env });
          if (instance) bars.push(instance);
        }
      }
      syncMapHeaderClearance();
      const header = doc.querySelector?.('.map-header');
      if (header && typeof env.ResizeObserver === 'function') {
        headerObserver = new env.ResizeObserver(syncMapHeaderClearance);
        headerObserver.observe(header);
      }
    }

    function setEnabled(next, { persist = true } = {}) {
      enabled = Boolean(next);
      doc.documentElement.dataset.liquidGlass = enabled ? 'on' : 'off';
      if (persist) {
        try { env.localStorage?.setItem(STORAGE_KEY, enabled ? 'on' : 'off'); } catch { /* Ignore storage quota/privacy blocks. */ }
      }
      if (enabled) mountBars(); else teardownBars();
      syncButtons();
      if (typeof env.dispatchEvent === 'function' && typeof env.CustomEvent === 'function') {
        env.dispatchEvent(new env.CustomEvent('atlas-liquid-glass-change', { detail: { enabled } }));
      } else if (typeof env.dispatchEvent === 'function' && typeof env.Event === 'function') {
        env.dispatchEvent(new env.Event('atlas-liquid-glass-change'));
      }
      return enabled;
    }

    bindPointerSheen(doc, env);
    doc.addEventListener('click', event => {
      const toggle = event.target?.closest?.('[data-glass-toggle]');
      if (!toggle) return;
      setEnabled(!enabled);
    });
    setEnabled(enabled, { persist: false });

    return {
      isEnabled: () => enabled,
      setEnabled,
      toggle: () => setEnabled(!enabled),
      bars: () => bars
    };
  }

  let controller = null;
  const exported = {
    init,
    attachLensBar,
    lensWorkerMain,
    isEnabled: () => Boolean(controller?.isEnabled()),
    setEnabled: (value, options) => controller ? controller.setEnabled(value, options) : false,
    toggle: () => controller ? controller.toggle() : false
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else {
    root.JOURNEY_ATLAS_LIQUID_GLASS = exported;
    const boot = () => { controller = init(root); };
    if (root.document?.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', boot, { once: true });
    else if (root.document) boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
