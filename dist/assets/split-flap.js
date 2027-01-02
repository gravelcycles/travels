(function (root) {
  'use strict';

  // High-FPS Solari di Udine mechanical split-flap departure board & settled
  // place plaque. Driven by a single vsync-aligned requestAnimationFrame loop
  // and GPU-composited Web Animations API (ZERO forced offsetWidth reflows,
  // ZERO setTimeout storms), with unidirectional forward drum stepping and
  // smooth GPU FLIP gliding when the destination moves to its settled slot.
  const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·-./&';

  function normalizeSegment(text, maxChars = 16) {
    const cleaned = String(text || '').trim().replace(/\s+/g, ' ').toLocaleUpperCase();
    if (!cleaned) return '';
    return cleaned.length > maxChars ? `${cleaned.slice(0, maxChars - 1).trimEnd()}…` : cleaned;
  }

  function parseRoute(text) {
    const raw = String(text || '').trim();
    const parts = raw.split(/\s*(?:→|->)\s*/);
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return {
        kind: 'route',
        from: normalizeSegment(parts[0], 15),
        to: normalizeSegment(parts.slice(1).join(' → '), 15)
      };
    }
    return {
      kind: 'single',
      from: normalizeSegment(raw, 22),
      to: ''
    };
  }

  function baseDrumIndex(ch) {
    const direct = DRUM.indexOf(ch);
    if (direct >= 0) return direct;
    const stripped = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const fallback = DRUM.indexOf(stripped[0] || '');
    return fallback >= 0 ? fallback : 1;
  }

  // Real Solari drums only spin forward. Compute realistic drum step count
  // proportional to alphabet position (A-E settle earlier, R-Z clatter longer)
  // so the board takes ~1.6-2.2 s and spills organically into the 2.0 s route
  // trace before locking in cleanly ahead of arrival settlement.
  function drumStepsFor(targetChar, index = 0) {
    if (targetChar === ' ') return 1;
    const idx = baseDrumIndex(targetChar);
    return 8 + Math.round((idx / (DRUM.length - 1)) * 10) + (index % 3);
  }

  // Build an ordered unidirectional forward drum sequence ending on targetChar.
  function drumSequence(targetChar, steps) {
    if (targetChar === ' ') return [' '];
    const targetIdx = baseDrumIndex(targetChar);
    const len = DRUM.length - 1;
    const count = Math.max(1, steps | 0);
    const seq = [];
    for (let i = count - 1; i >= 1; i--) {
      const idx = (((targetIdx - 1 - i) % len) + len) % len + 1;
      seq.push(DRUM[idx]);
    }
    seq.push(targetChar);
    return seq;
  }

  function statusCopy(phase, mode, subtitle = '') {
    if (phase === 'stay') return subtitle ? `ARRIVED · ${subtitle.toLocaleUpperCase()}` : 'ARRIVED';
    if (phase === 'explore') return subtitle ? `EXPLORE · ${subtitle.toLocaleUpperCase()}` : 'EXPLORE';
    const prefix = phase === 'framing' ? 'BOARDING' : 'EN ROUTE';
    return `${prefix}${mode ? ` · ${mode.toLocaleUpperCase()}` : ''}`;
  }

  function makeFace(doc, className, text) {
    const el = doc.createElement('span');
    el.className = className;
    const glyph = doc.createElement('span');
    glyph.className = 'flap-glyph';
    glyph.textContent = text;
    const shade = doc.createElement('span');
    shade.className = 'flap-shade';
    el.append(glyph, shade);
    return { el, glyph, shade };
  }

  function createTile(doc, initialChar, { accent = false, blank = false } = {}) {
    const tile = doc.createElement('span');
    tile.className = accent ? 'flap-tile flap-tile-arrow' : blank ? 'flap-tile flap-tile-space' : 'flap-tile';
    const top = makeFace(doc, 'flap-half flap-top', initialChar);
    const bottom = makeFace(doc, 'flap-half flap-bottom', initialChar);
    const card = doc.createElement('span');
    card.className = 'flap-card';
    const front = makeFace(doc, 'flap-face flap-face-front', initialChar);
    const back = makeFace(doc, 'flap-face flap-face-back', initialChar);
    card.append(front.el, back.el);
    tile.append(top.el, bottom.el, card);
    return {
      tile,
      top: top.glyph,
      bottom: bottom.glyph,
      front: front.glyph,
      back: back.glyph,
      frontShade: front.shade,
      backShade: back.shade,
      card,
      current: initialChar,
      anims: []
    };
  }

  function cancelTileAnims(cell) {
    if (!cell.anims?.length) return;
    for (const anim of cell.anims) {
      try { anim.cancel(); } catch { /* ignore */ }
    }
    cell.anims.length = 0;
  }

  function setInstant(cell, ch) {
    cancelTileAnims(cell);
    cell.current = ch;
    cell.top.textContent = cell.bottom.textContent = cell.front.textContent = cell.back.textContent = ch;
    if (cell.card.style) cell.card.style.opacity = '0';
  }

  // Zero-reflow GPU-composited single-card 180° Solari flap via Web Animations API.
  function flipTile(cell, nextChar, reduced, { duration = 80, isFinal = false } = {}) {
    if (cell.current === nextChar) return;
    const prev = cell.current;
    cell.current = nextChar;
    cancelTileAnims(cell);
    if (reduced || typeof cell.card.animate !== 'function') {
      setInstant(cell, nextChar);
      return;
    }
    cell.top.textContent = nextChar;
    cell.bottom.textContent = prev;
    cell.front.textContent = prev;
    cell.back.textContent = nextChar;
    if (cell.card.style) cell.card.style.opacity = '1';

    const keyframes = isFinal
      ? [
          { transform: 'rotateX(0deg)' },
          { transform: 'rotateX(-90deg)', offset: 0.46 },
          { transform: 'rotateX(-183.5deg)', offset: 0.87 },
          { transform: 'rotateX(-178.5deg)', offset: 0.94 },
          { transform: 'rotateX(-180deg)', offset: 1 }
        ]
      : [
          { transform: 'rotateX(0deg)' },
          { transform: 'rotateX(-90deg)', offset: 0.48 },
          { transform: 'rotateX(-180deg)', offset: 1 }
        ];
    const cardAnim = cell.card.animate(keyframes, {
      duration,
      easing: isFinal ? 'cubic-bezier(.34, 0, .22, 1)' : 'cubic-bezier(.42, 0, .26, 1)',
      fill: 'forwards'
    });
    cell.anims.push(cardAnim);

    // Lightweight compositor-only opacity shading on front/back faces.
    if (typeof cell.frontShade.animate === 'function') {
      cell.anims.push(cell.frontShade.animate([
        { opacity: 0 },
        { opacity: 0.78, offset: 0.5 },
        { opacity: 0.78 }
      ], { duration, easing: 'linear', fill: 'forwards' }));
    }
    if (typeof cell.backShade.animate === 'function') {
      cell.anims.push(cell.backShade.animate([
        { opacity: 0.82 },
        { opacity: 0.76, offset: 0.48 },
        { opacity: 0 }
      ], { duration, easing: 'linear', fill: 'forwards' }));
    }

    const landedChar = nextChar;
    cardAnim.finished?.then(() => {
      if (cell.current !== landedChar) return;
      cell.bottom.textContent = landedChar;
      cell.front.textContent = landedChar;
      cancelTileAnims(cell);
      if (cell.card.style) cell.card.style.opacity = '0';
    }, () => {});
  }

  function spawnDepartingGhost(sourceNodes, env = root, activeGhosts = null, pos = null) {
    const doc = env.document;
    if (!doc?.body || !sourceNodes.length) return null;
    let left, top;
    if (pos && Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
      left = pos.left; top = pos.top;
    } else {
      const rects = sourceNodes.map(n => n?.getBoundingClientRect?.()).filter(r => r && r.width > 0 && r.height > 0);
      if (!rects.length) return null;
      left = Math.min(...rects.map(r => r.left));
      top = Math.min(...rects.map(r => r.top));
    }
    const ghost = doc.createElement('div');
    ghost.className = 'split-flap-depart-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.left = `${left}px`;
    ghost.style.top = `${top}px`;
    for (const node of sourceNodes) {
      if (node?.cloneNode) {
        const clone = node.cloneNode(true);
        // Hide any mid-flip card caught during "Skip to city" so the ghost stays crisp.
        for (const card of clone.querySelectorAll?.('.flap-card') || []) {
          if (card.style) card.style.opacity = '0';
        }
        ghost.append(clone);
      }
    }
    doc.body.append(ghost);
    if (typeof ghost.animate === 'function') {
      const anim = ghost.animate([
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        { opacity: 0, transform: 'translate3d(-14px, -2px, 0) scale(.96)' }
      ], { duration: 150, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
      const cleanup = () => { activeGhosts?.delete(cleanup); try { anim.cancel?.(); } catch {} ghost.remove(); };
      activeGhosts?.add(cleanup);
      anim.finished.then(cleanup, cleanup);
      return cleanup;
    } else {
      ghost.remove();
      return null;
    }
  }

  function glideElement(targetEl, fromRect, { reducedMotion = false, env = root, duration = 480, onCancel = null } = {}) {
    if (reducedMotion || !targetEl || !fromRect || !fromRect.width || !fromRect.height) return null;
    const toRect = targetEl.getBoundingClientRect?.();
    if (!toRect || !toRect.width || !toRect.height) return null;
    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    const sx = fromRect.width / toRect.width;
    const sy = fromRect.height / toRect.height;
    // Keep Solari letterforms undistorted when a truncated route segment glides
    // into a wider full destination plaque.
    const uniform = Math.abs(sx - sy) > 0.15;
    const scaleX = uniform ? sy : sx;
    if (Math.hypot(dx, dy) < 2 && Math.abs(scaleX - 1) < 0.02 && Math.abs(sy - 1) < 0.02) return null;
    if (typeof targetEl.animate !== 'function') return null;

    const releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
    targetEl.classList.add('is-gliding');
    const anim = targetEl.animate([
      { transformOrigin: 'top left', transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scaleX}, ${sy})` },
      { transformOrigin: 'top left', transform: 'translate3d(0, 0, 0) scale(1, 1)' }
    ], {
      duration,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'none'
    });
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      targetEl.classList.remove('is-gliding');
      releaseBoost?.();
      onCancel?.(finish);
    };
    const cancel = () => {
      try { anim.cancel?.(); } catch { /* ignore */ }
      finish();
    };
    anim.finished.then(finish, finish);
    return cancel;
  }

  function create(container, { env = root } = {}) {
    const doc = container?.ownerDocument || env.document;
    let cells = [];
    let rafId = null;
    let lastKey = '';
    let lastKind = '';
    let statusLabelEl = null;
    let releaseBoost = null;
    let cancelGlide = null;
    const activeGhosts = new Set();

    const nowMs = () => (env.performance?.now ? env.performance.now() : Date.now());

    function clearTransients() {
      cancelGlide?.();
      cancelGlide = null;
      for (const cleanup of [...activeGhosts]) cleanup();
      activeGhosts.clear();
    }

    function stopLoop() {
      if (rafId !== null) {
        (env.cancelAnimationFrame || cancelAnimationFrame)?.(rafId);
        rafId = null;
      }
      for (const cell of cells) cancelTileAnims(cell);
      clearTransients();
      if (container?.dataset) delete container.dataset.flipping;
      releaseBoost?.();
      releaseBoost = null;
    }

    function clear() {
      stopLoop();
      lastKey = '';
      lastKind = '';
      statusLabelEl = null;
      cells = [];
      if (container) {
        container.innerHTML = '';
        container.hidden = true;
        delete container.dataset.tickerActive;
        delete container.dataset.tickerPhase;
        delete container.dataset.tickerMode;
      }
    }

    function buildRow(text, className, { instant = false } = {}) {
      const group = doc.createElement('span');
      group.className = className;
      const chars = Array.from(text);
      const rowCells = chars.map(ch => {
        const isSpace = ch === ' ';
        const cell = createTile(doc, instant ? ch : ' ', { blank: isSpace });
        group.append(cell.tile);
        return { ...cell, target: ch, isSpace };
      });
      return { group, rowCells };
    }

    function buildHeader(phase, mode, subtitle) {
      const header = doc.createElement('span');
      header.className = 'flap-status-rail';
      const badge = doc.createElement('span');
      badge.className = 'flap-status-dot';
      const statusText = doc.createElement('span');
      statusText.className = 'flap-status-label';
      statusText.textContent = statusCopy(phase, mode, subtitle);
      statusLabelEl = statusText;
      header.append(badge, statusText);
      return header;
    }

    // Single vsync-locked rAF loop drives every column without setTimeout storms
    // or forced reflows, keeping MapLibre + Liquid Glass silky smooth.
    function runDrumCascade(allCells, { reducedMotion = false, compact = false } = {}) {
      if (reducedMotion || typeof env.requestAnimationFrame !== 'function') {
        for (const cell of allCells) setInstant(cell, cell.target);
        return;
      }
      const startTime = nowMs();
      const tracks = [];
      allCells.forEach((cell, index) => {
        if (cell.target === ' ') {
          setInstant(cell, ' ');
          return;
        }
        const steps = cell.isArrow
          ? 7
          : compact
            ? Math.min(6, Math.max(3, Math.round(drumStepsFor(cell.target, index) * 0.38)))
            : drumStepsFor(cell.target, index);
        const sequence = cell.isArrow ? ['·', '-', '/', '▸', '>', '▸', '→'] : drumSequence(cell.target, steps);
        const delay = Math.min(compact ? 160 : 360, index * (compact ? 16 : 24));
        tracks.push({
          cell,
          index,
          sequence,
          step: 0,
          nextAt: startTime + delay
        });
      });
      if (!tracks.length) return;

      if (container?.dataset) container.dataset.flipping = 'true';
      releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;

      function tick(frameNow) {
        rafId = null;
        const t = typeof frameNow === 'number' && frameNow >= startTime - 100 ? frameNow : nowMs();
        let remainingTracks = 0;
        for (const item of tracks) {
          if (item.step >= item.sequence.length) continue;
          if (t >= item.nextAt) {
            const remaining = item.sequence.length - 1 - item.step;
            const isFinal = remaining === 0;
            const duration = isFinal ? 128 : remaining === 1 ? 96 : 82;
            const nextChar = item.sequence[item.step++];
            flipTile(item.cell, nextChar, false, { duration, isFinal });
            if (item.step < item.sequence.length) {
              const jitter = ((item.index * 17 + item.step * 11) % 10) - 5;
              const latch = remaining === 1 ? 22 : remaining === 2 ? 12 : 0;
              item.nextAt = t + Math.max(duration + 6, 94 + jitter + latch);
            }
          }
          if (item.step < item.sequence.length) remainingTracks++;
        }
        if (remainingTracks > 0) {
          rafId = env.requestAnimationFrame(tick);
        } else {
          if (container?.dataset) delete container.dataset.flipping;
          releaseBoost?.();
          releaseBoost = null;
        }
      }

      rafId = env.requestAnimationFrame(tick);
    }

    function captureDestination() {
      if (!container || container.hidden) return null;
      const destGroup = container.querySelector?.('.flap-to') || container.querySelector?.('.flap-place-group');
      const rect = destGroup?.getBoundingClientRect?.();
      if (!rect || !rect.width || !rect.height) return null;
      const departing = [
        container.querySelector?.('.flap-from'),
        container.querySelector?.('.flap-tile-arrow')
      ].filter(Boolean);
      const depRects = departing.map(n => n?.getBoundingClientRect?.()).filter(r => r && r.width > 0 && r.height > 0);
      const departingPos = depRects.length
        ? { left: Math.min(...depRects.map(r => r.left)), top: Math.min(...depRects.map(r => r.top)) }
        : null;
      return { rect, departing, departingPos };
    }

    function show(text, { phase = 'arrival', mode = '', reducedMotion = false, force = false } = {}) {
      if (!container || !doc) return;
      const parsed = parseRoute(text);
      const routeKey = `route|${parsed.from}|${parsed.to}|${mode}`;
      if (!force && routeKey === lastKey && !container.hidden) {
        container.dataset.tickerPhase = phase;
        if (statusLabelEl) statusLabelEl.textContent = statusCopy(phase, mode);
        return;
      }
      lastKey = routeKey;
      lastKind = 'route';
      stopLoop();
      container.innerHTML = '';
      container.hidden = false;
      container.dataset.tickerActive = 'true';
      container.dataset.tickerPhase = phase;
      container.dataset.tickerMode = 'route';

      const header = buildHeader(phase, mode, '');
      const track = doc.createElement('div');
      track.className = parsed.kind === 'route' ? 'flap-track flap-track-route' : 'flap-track flap-track-single';
      const allCells = [];

      const fromRow = buildRow(parsed.from, 'flap-group flap-from');
      track.append(fromRow.group);
      allCells.push(...fromRow.rowCells);

      if (parsed.kind === 'route') {
        const arrow = createTile(doc, reducedMotion ? '→' : ' ', { accent: true });
        track.append(arrow.tile);
        allCells.push({ ...arrow, target: '→', isArrow: true });
        const toRow = buildRow(parsed.to, 'flap-group flap-to');
        track.append(toRow.group);
        allCells.push(...toRow.rowCells);
      }

      container.append(header, track);
      cells = allCells;
      runDrumCascade(cells, { reducedMotion });
    }

    function settle(placeName, {
      phase = 'stay',
      subtitle = '',
      showStatus = true,
      reducedMotion = false,
      glideFrom = null,
      force = false
    } = {}) {
      if (!container || !doc) return;
      const normalized = normalizeSegment(placeName, 22);
      if (!normalized) { clear(); return; }
      const placeKey = `place|${normalized}`;
      const samePlace = !force && placeKey === lastKey && !container.hidden;
      if (samePlace) {
        container.dataset.tickerPhase = phase;
        if (statusLabelEl) statusLabelEl.textContent = statusCopy(phase, '', subtitle);
        return;
      }

      const internalOrigin = !glideFrom && lastKind === 'route' && !container.hidden
        ? captureDestination()
        : null;
      const origin = glideFrom || internalOrigin;

      lastKey = placeKey;
      lastKind = 'place';
      stopLoop();
      if (origin?.departing?.length && !reducedMotion) {
        spawnDepartingGhost(origin.departing, env, activeGhosts, origin.departingPos || null);
      }
      container.innerHTML = '';
      container.hidden = false;
      container.dataset.tickerActive = 'true';
      container.dataset.tickerPhase = phase;
      container.dataset.tickerMode = 'place';

      const track = doc.createElement('div');
      track.className = 'flap-track flap-track-place';
      const instant = Boolean(origin?.rect) || reducedMotion;
      const placeRow = buildRow(normalized, 'flap-group flap-place-group', { instant });
      track.append(placeRow.group);
      cells = placeRow.rowCells;

      if (showStatus) {
        const header = buildHeader(phase, '', subtitle);
        container.append(header, track);
      } else {
        statusLabelEl = null;
        container.append(track);
      }

      if (origin?.rect && !reducedMotion) {
        cancelGlide = glideElement(placeRow.group, origin.rect, { reducedMotion, env });
      } else {
        runDrumCascade(cells, { reducedMotion, compact: true });
      }
    }

    return { show, settle, clear, captureDestination };
  }

  const exported = {
    create,
    parseRoute,
    normalizeSegment,
    drumSequence,
    drumStepsFor,
    glideElement,
    DRUM
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.JOURNEY_ATLAS_SPLIT_FLAP = exported;
})(typeof window !== 'undefined' ? window : globalThis);
