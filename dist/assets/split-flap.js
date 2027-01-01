(function (root) {
  'use strict';

  // Authentic Solari di Udine mechanical split-flap departure board & settled
  // place plaque. Uses true single-card 180° 3D flaps with dynamic lighting
  // shadows, unidirectional forward alphabet drum stepping (staggered by real
  // drum distance + solenoid relay wave), and smooth GPU FLIP gliding when a
  // destination name moves from "FROM → TO" into its settled place slot.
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
  // proportional to alphabet position (so A-E settle first and R-Z clatter
  // slightly longer) while staying bounded within the arrival duration.
  function drumStepsFor(targetChar, index = 0) {
    if (targetChar === ' ') return 1;
    const idx = baseDrumIndex(targetChar); // 1..40
    return 6 + Math.round((idx / (DRUM.length - 1)) * 9) + (index % 3);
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
    return { el, glyph };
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
      card,
      current: initialChar,
      timer: null
    };
  }

  function setInstant(cell, ch) {
    cell.current = ch;
    cell.top.textContent = cell.bottom.textContent = cell.front.textContent = cell.back.textContent = ch;
    cell.tile.classList.remove('is-flipping');
  }

  function flipTile(cell, nextChar, reduced, env = root, duration = 96) {
    if (cell.current === nextChar) return;
    const prev = cell.current;
    cell.current = nextChar;
    const clear = env.clearTimeout || clearTimeout;
    const schedule = env.setTimeout || setTimeout;
    if (cell.onEnd) {
      cell.card.removeEventListener?.('animationend', cell.onEnd);
      cell.onEnd = null;
    }
    if (cell.timer) { clear(cell.timer); cell.timer = null; }
    if (reduced) {
      setInstant(cell, nextChar);
      return;
    }
    // Real Solari anatomy: static upper half reveals incoming char behind the
    // falling card; card front holds outgoing top half, card back carries
    // incoming bottom half, and static bottom holds outgoing bottom until land.
    cell.top.textContent = nextChar;
    cell.bottom.textContent = prev;
    cell.front.textContent = prev;
    cell.back.textContent = nextChar;
    if (cell.tile.style?.setProperty) cell.tile.style.setProperty('--flap-dur', `${duration}ms`);
    cell.tile.classList.remove('is-flipping');
    void cell.tile.offsetWidth;
    cell.tile.classList.add('is-flipping');
    const finish = () => {
      if (cell.onEnd) {
        cell.card.removeEventListener?.('animationend', cell.onEnd);
        cell.onEnd = null;
      }
      if (cell.timer) { clear(cell.timer); cell.timer = null; }
      cell.bottom.textContent = cell.current;
      cell.front.textContent = cell.current;
      cell.tile.classList.remove('is-flipping');
    };
    cell.onEnd = finish;
    cell.card.addEventListener?.('animationend', finish, { once: true });
    // Safety fallback if the tab is backgrounded or running in a headless/test DOM.
    cell.timer = schedule(finish, duration + 45);
  }

  function spawnDepartingGhost(sourceNodes, env = root) {
    const doc = env.document;
    if (!doc?.body || !sourceNodes.length) return;
    const rects = sourceNodes.map(n => n?.getBoundingClientRect?.()).filter(r => r && r.width > 0 && r.height > 0);
    if (!rects.length) return;
    const left = Math.min(...rects.map(r => r.left));
    const top = Math.min(...rects.map(r => r.top));
    const ghost = doc.createElement('div');
    ghost.className = 'split-flap-depart-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.left = `${left}px`;
    ghost.style.top = `${top}px`;
    for (const node of sourceNodes) {
      if (node?.cloneNode) ghost.append(node.cloneNode(true));
    }
    doc.body.append(ghost);
    if (typeof ghost.animate === 'function') {
      const anim = ghost.animate([
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        { opacity: 0, transform: 'translate3d(-12px, -4px, 0) scale(.96)' }
      ], { duration: 240, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
      anim.finished.then(() => ghost.remove(), () => ghost.remove());
    } else {
      ghost.remove();
    }
  }

  function glideElement(targetEl, fromRect, { reducedMotion = false, env = root, duration = 560 } = {}) {
    if (reducedMotion || !targetEl || !fromRect || !fromRect.width || !fromRect.height) return false;
    const toRect = targetEl.getBoundingClientRect?.();
    if (!toRect || !toRect.width || !toRect.height) return false;
    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    const sx = fromRect.width / toRect.width;
    const sy = fromRect.height / toRect.height;
    if (Math.hypot(dx, dy) < 2 && Math.abs(sx - 1) < 0.02 && Math.abs(sy - 1) < 0.02) return false;
    if (typeof targetEl.animate !== 'function') return false;

    const releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
    targetEl.classList.add('is-gliding');
    const anim = targetEl.animate([
      { transformOrigin: 'top left', transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
      { transformOrigin: 'top left', transform: 'translate3d(0, 0, 0) scale(1, 1)' }
    ], {
      duration,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'none'
    });
    const finish = () => {
      targetEl.classList.remove('is-gliding');
      releaseBoost?.();
    };
    anim.finished.then(finish, finish);
    return true;
  }

  function create(container, { env = root } = {}) {
    const doc = container?.ownerDocument || env.document;
    let cells = [];
    let timers = [];
    let lastKey = '';
    let lastKind = '';
    let statusLabelEl = null;
    let releaseBoost = null;

    function clearTimers() {
      const clear = env.clearTimeout || clearTimeout;
      for (const id of timers) clear(id);
      timers = [];
      for (const cell of cells) {
        if (cell.onEnd) { cell.card.removeEventListener?.('animationend', cell.onEnd); cell.onEnd = null; }
        if (cell.timer) { clear(cell.timer); cell.timer = null; }
      }
      releaseBoost?.();
      releaseBoost = null;
    }

    function clear() {
      clearTimers();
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

    function runDrumCascade(allCells, { reducedMotion = false, compact = false } = {}) {
      const schedule = env.setTimeout || setTimeout;
      if (reducedMotion) {
        for (const cell of allCells) setInstant(cell, cell.target);
        return;
      }
      releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
      let maxEnd = 0;

      allCells.forEach((cell, index) => {
        if (cell.target === ' ') {
          setInstant(cell, ' ');
          return;
        }
        const steps = cell.isArrow
          ? 4
          : compact
            ? Math.min(7, Math.max(4, Math.round(drumStepsFor(cell.target, index) * 0.55)))
            : drumStepsFor(cell.target, index);
        const sequence = cell.isArrow ? ['·', '-', '▸', '→'] : drumSequence(cell.target, steps);
        // Gentle left-to-right mechanical relay wave + slight per-solenoid tolerance.
        const startDelay = Math.min(compact ? 220 : 380, index * (compact ? 18 : 24));
        let cursor = startDelay;
        for (let step = 0; step < sequence.length; step++) {
          const char = sequence[step];
          const remaining = sequence.length - 1 - step;
          const isFinal = remaining === 0;
          const flapDur = isFinal ? 132 : remaining === 1 ? 104 : 88;
          const when = cursor;
          maxEnd = Math.max(maxEnd, when + flapDur + 45);
          timers.push(schedule(() => flipTile(cell, char, false, env, flapDur), when));
          // Keep every inter-flap interval strictly longer than flapDur so a
          // new card never interrupts or flashes the previous card mid-swing.
          const tolerance = ((index * 19 + step * 13) % 10) - 4;
          const latchSlowdown = remaining === 1 ? 24 : remaining === 2 ? 12 : 0;
          cursor += Math.max(flapDur + 16, 108 + tolerance + latchSlowdown);
        }
      });

      timers.push(schedule(() => {
        releaseBoost?.();
        releaseBoost = null;
      }, maxEnd + 40));
    }

    // Capture the live destination tiles rect + optional departing ghost right
    // before transitioning from a "FROM → TO" travel board to a settled place.
    function captureDestination() {
      if (!container || container.hidden) return null;
      const destGroup = container.querySelector?.('.flap-to') || container.querySelector?.('.flap-place-group');
      const rect = destGroup?.getBoundingClientRect?.();
      if (!rect || !rect.width || !rect.height) return null;
      const departing = [
        container.querySelector?.('.flap-from'),
        container.querySelector?.('.flap-tile-arrow')
      ].filter(Boolean);
      return { rect, departing };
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
      clearTimers();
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

    // Settle onto the destination place name using the same final Solari look.
    // When `glideFrom` (captured from the travel board's destination group) is
    // provided or when transitioning directly from a route board inside the
    // same container, physically glides the destination tiles into place!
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

      // If this container itself was just showing "FROM → TO", capture its
      // live destination tiles before replacing the DOM so we can FLIP-glide.
      const internalOrigin = !glideFrom && lastKind === 'route' && !container.hidden
        ? captureDestination()
        : null;
      const origin = glideFrom || internalOrigin;

      if (origin?.departing?.length && !reducedMotion) {
        spawnDepartingGhost(origin.departing, env);
      }

      lastKey = placeKey;
      lastKind = 'place';
      clearTimers();
      container.innerHTML = '';
      container.hidden = false;
      container.dataset.tickerActive = 'true';
      container.dataset.tickerPhase = phase;
      container.dataset.tickerMode = 'place';

      const track = doc.createElement('div');
      track.className = 'flap-track flap-track-place';
      // When gliding directly from the finished arrival board, lock letters
      // immediately so the tiles stay crisp and readable throughout the glide.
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
        glideElement(placeRow.group, origin.rect, { reducedMotion, env });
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
