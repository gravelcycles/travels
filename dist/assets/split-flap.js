(function (root) {
  'use strict';

  // Vintage Solari di Udine mechanical split-flap departure board for arrival
  // animations ("FROM → TO"). Steps sequentially forward along an ordered
  // letter drum with realistic ~125 ms gravity-weighted flap drops, preserves
  // European diacritics, never double-flashes between framing -> arrival on
  // the same route, and settles immediately under reduced motion.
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
      from: normalizeSegment(raw, 24),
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

  // Build an ordered forward drum sequence ending cleanly on targetChar.
  // E.g. landing on 'M' steps sequentially: F -> G -> H -> I -> J -> K -> L -> M.
  function drumSequence(targetChar, steps) {
    if (targetChar === ' ') return [' '];
    const targetIdx = baseDrumIndex(targetChar);
    const len = DRUM.length - 1; // exclude leading space from spinning glyphs
    const seq = [];
    for (let i = steps - 1; i >= 1; i--) {
      const idx = (((targetIdx - 1 - i) % len) + len) % len + 1;
      seq.push(DRUM[idx]);
    }
    seq.push(targetChar);
    return seq;
  }

  function statusCopy(phase, mode) {
    const prefix = phase === 'framing' ? 'BOARDING' : phase === 'arrival' ? 'EN ROUTE' : 'ARRIVED';
    return `${prefix}${mode ? ` · ${mode.toLocaleUpperCase()}` : ''}`;
  }

  function createTile(doc, initialChar, { accent = false } = {}) {
    const tile = doc.createElement('span');
    tile.className = accent ? 'flap-tile flap-tile-arrow' : 'flap-tile';
    const top = doc.createElement('span');
    top.className = 'flap-half flap-top';
    const bottom = doc.createElement('span');
    bottom.className = 'flap-half flap-bottom';
    const leafTop = doc.createElement('span');
    leafTop.className = 'flap-leaf flap-leaf-top';
    const leafBottom = doc.createElement('span');
    leafBottom.className = 'flap-leaf flap-leaf-bottom';
    top.textContent = bottom.textContent = leafTop.textContent = leafBottom.textContent = initialChar;
    tile.append(top, bottom, leafTop, leafBottom);
    return { tile, top, bottom, leafTop, leafBottom, current: initialChar, timer: null };
  }

  function flipTile(cell, nextChar, reduced, env = root) {
    if (cell.current === nextChar) return;
    const prev = cell.current;
    cell.current = nextChar;
    const clear = env.clearTimeout || clearTimeout;
    const schedule = env.setTimeout || setTimeout;
    if (reduced) {
      if (cell.timer) { clear(cell.timer); cell.timer = null; }
      cell.top.textContent = cell.bottom.textContent = cell.leafTop.textContent = cell.leafBottom.textContent = nextChar;
      cell.tile.classList.remove('is-flipping');
      return;
    }
    // Top shows incoming char behind the falling upper leaf; bottom holds
    // outgoing char until the lower leaf lands cleanly over it (~120 ms).
    cell.top.textContent = nextChar;
    cell.bottom.textContent = prev;
    cell.leafTop.textContent = prev;
    cell.leafBottom.textContent = nextChar;
    cell.tile.classList.remove('is-flipping');
    void cell.tile.offsetWidth;
    cell.tile.classList.add('is-flipping');
    if (cell.timer) clear(cell.timer);
    cell.timer = schedule(() => {
      cell.bottom.textContent = cell.current;
      cell.leafTop.textContent = cell.current;
      cell.tile.classList.remove('is-flipping');
      cell.timer = null;
    }, 122);
  }

  function create(container, { env = root } = {}) {
    const doc = container?.ownerDocument || env.document;
    let cells = [];
    let timers = [];
    let lastRouteKey = '';
    let statusLabelEl = null;
    let releaseBoost = null;

    function clearTimers() {
      const clear = env.clearTimeout || clearTimeout;
      for (const id of timers) clear(id);
      timers = [];
      for (const cell of cells) {
        if (cell.timer) { clear(cell.timer); cell.timer = null; }
      }
      releaseBoost?.();
      releaseBoost = null;
    }

    function clear() {
      clearTimers();
      lastRouteKey = '';
      statusLabelEl = null;
      cells = [];
      if (container) {
        container.innerHTML = '';
        container.hidden = true;
        delete container.dataset.tickerActive;
        delete container.dataset.tickerPhase;
      }
    }

    function buildRow(doc, text, className) {
      const group = doc.createElement('span');
      group.className = className;
      const chars = Array.from(text);
      const rowCells = chars.map(ch => {
        const cell = createTile(doc, ' ', { accent: false });
        if (ch === ' ') cell.tile.classList.add('flap-tile-space');
        group.append(cell.tile);
        return { ...cell, target: ch };
      });
      return { group, rowCells };
    }

    function show(text, { phase = 'arrival', mode = '', reducedMotion = false, force = false } = {}) {
      if (!container || !doc) return;
      const parsed = parseRoute(text);
      // Key by route + mode, NOT phase, so transitioning framing -> arrival on
      // the same trip leg updates only the status rail instead of re-flashing.
      const routeKey = `${parsed.from}|${parsed.to}|${mode}`;
      if (!force && routeKey === lastRouteKey && !container.hidden) {
        container.dataset.tickerPhase = phase;
        if (statusLabelEl) statusLabelEl.textContent = statusCopy(phase, mode);
        return;
      }
      lastRouteKey = routeKey;
      clearTimers();
      container.innerHTML = '';
      container.hidden = false;
      container.dataset.tickerActive = 'true';
      container.dataset.tickerPhase = phase;

      const header = doc.createElement('span');
      header.className = 'flap-status-rail';
      const badge = doc.createElement('span');
      badge.className = 'flap-status-dot';
      const statusText = doc.createElement('span');
      statusText.className = 'flap-status-label';
      statusText.textContent = statusCopy(phase, mode);
      statusLabelEl = statusText;
      header.append(badge, statusText);

      const track = doc.createElement('div');
      track.className = parsed.kind === 'route' ? 'flap-track flap-track-route' : 'flap-track flap-track-single';
      const allCells = [];

      const fromRow = buildRow(doc, parsed.from, 'flap-group flap-from');
      track.append(fromRow.group);
      allCells.push(...fromRow.rowCells);

      if (parsed.kind === 'route') {
        const arrow = createTile(doc, reducedMotion ? '→' : ' ', { accent: true });
        track.append(arrow.tile);
        allCells.push({ ...arrow, target: '→', isArrow: true });
        const toRow = buildRow(doc, parsed.to, 'flap-group flap-to');
        track.append(toRow.group);
        allCells.push(...toRow.rowCells);
      }

      container.append(header, track);
      cells = allCells;

      const schedule = env.setTimeout || setTimeout;
      if (reducedMotion) {
        for (const cell of cells) flipTile(cell, cell.target, true, env);
        return;
      }

      releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
      let maxEnd = 0;

      cells.forEach((cell, index) => {
        if (cell.target === ' ') {
          flipTile(cell, ' ', true, env);
          return;
        }
        // Authentic mechanical solenoid drum cadence: sequential forward steps
        // along the alphabet drum (~125-145 ms per flip) with gentle left-to-right
        // cascade and slight deceleration as the final card latches home.
        const sequence = cell.isArrow
          ? ['·', '-', '▸', '→']
          : drumSequence(cell.target, 6 + ((index * 3 + (cell.target.codePointAt(0) || 0)) % 5));
        const startDelay = Math.min(480, index * 34);
        let cursor = startDelay;
        for (let step = 0; step < sequence.length; step++) {
          const char = sequence[step];
          const remaining = sequence.length - 1 - step;
          const when = cursor;
          maxEnd = Math.max(maxEnd, when + 140);
          timers.push(schedule(() => flipTile(cell, char, false, env), when));
          // Slight mechanical jitter + natural gravity settle on final 2 flaps.
          const jitter = ((index * 17 + step * 11) % 16) - 8;
          const latchEase = remaining === 1 ? 38 : remaining === 2 ? 18 : 0;
          cursor += 126 + jitter + latchEase;
        }
      });

      timers.push(schedule(() => {
        releaseBoost?.();
        releaseBoost = null;
      }, maxEnd + 60));
    }

    return { show, clear };
  }

  const exported = { create, parseRoute, normalizeSegment, drumSequence, DRUM };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.JOURNEY_ATLAS_SPLIT_FLAP = exported;
})(typeof window !== 'undefined' ? window : globalThis);
