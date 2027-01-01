(function (root) {
  'use strict';

  // Vintage Solari-style mechanical split-flap departure board for arrival
  // animations ("FROM → TO"). Renders crisp uppercase flap cells with 3D
  // hinged top/bottom leaf flips, European diacritic support, and instant
  // reduced-motion settlement.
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

  function randomDrumChar(seed) {
    const index = Math.abs(Math.floor(seed)) % (DRUM.length - 1) + 1;
    return DRUM[index];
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

  function flipTile(cell, nextChar, reduced) {
    if (cell.current === nextChar) return;
    const prev = cell.current;
    cell.current = nextChar;
    if (reduced) {
      cell.top.textContent = cell.bottom.textContent = cell.leafTop.textContent = cell.leafBottom.textContent = nextChar;
      cell.tile.classList.remove('is-flipping');
      return;
    }
    // Top shows the incoming character behind the falling upper leaf; bottom
    // keeps the outgoing character until the lower leaf lands over it.
    cell.top.textContent = nextChar;
    cell.bottom.textContent = prev;
    cell.leafTop.textContent = prev;
    cell.leafBottom.textContent = nextChar;
    cell.tile.classList.remove('is-flipping');
    void cell.tile.offsetWidth;
    cell.tile.classList.add('is-flipping');
    if (cell.timer) clearTimeout(cell.timer);
    cell.timer = setTimeout(() => {
      cell.bottom.textContent = cell.current;
      cell.leafTop.textContent = cell.current;
      cell.tile.classList.remove('is-flipping');
      cell.timer = null;
    }, 95);
  }

  function create(container, { env = root } = {}) {
    const doc = container?.ownerDocument || env.document;
    let cells = [];
    let timers = [];
    let lastSignature = '';
    let releaseBoost = null;

    function clearTimers() {
      for (const id of timers) (env.clearTimeout || clearTimeout)(id);
      timers = [];
      for (const cell of cells) {
        if (cell.timer) { (env.clearTimeout || clearTimeout)(cell.timer); cell.timer = null; }
      }
      releaseBoost?.();
      releaseBoost = null;
    }

    function clear() {
      clearTimers();
      lastSignature = '';
      cells = [];
      if (container) {
        container.innerHTML = '';
        container.hidden = true;
        delete container.dataset.tickerActive;
      }
    }

    function buildRow(doc, text, className) {
      const group = doc.createElement('span');
      group.className = className;
      const chars = Array.from(text);
      const rowCells = chars.map(ch => {
        const cell = createTile(doc, ch === ' ' ? ' ' : ' ', { accent: false });
        if (ch === ' ') cell.tile.classList.add('flap-tile-space');
        group.append(cell.tile);
        return { ...cell, target: ch };
      });
      return { group, rowCells };
    }

    function show(text, { phase = 'arrival', mode = '', reducedMotion = false, force = false } = {}) {
      if (!container || !doc) return;
      const parsed = parseRoute(text);
      const signature = `${parsed.from}|${parsed.to}|${phase}|${mode}`;
      if (!force && signature === lastSignature && !container.hidden) return;
      lastSignature = signature;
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
      statusText.textContent = phase === 'framing'
        ? `BOARDING${mode ? ` · ${mode.toLocaleUpperCase()}` : ''}`
        : phase === 'arrival'
          ? `EN ROUTE${mode ? ` · ${mode.toLocaleUpperCase()}` : ''}`
          : `ARRIVED${mode ? ` · ${mode.toLocaleUpperCase()}` : ''}`;
      header.append(badge, statusText);

      const track = doc.createElement('div');
      track.className = parsed.kind === 'route' ? 'flap-track flap-track-route' : 'flap-track flap-track-single';
      const allCells = [];

      const fromRow = buildRow(doc, parsed.from, 'flap-group flap-from');
      track.append(fromRow.group);
      allCells.push(...fromRow.rowCells);

      if (parsed.kind === 'route') {
        const arrow = createTile(doc, reducedMotion ? '→' : '·', { accent: true });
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
        for (const cell of cells) flipTile(cell, cell.target, true);
        return;
      }

      releaseBoost = env.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
      let maxEnd = 0;

      cells.forEach((cell, index) => {
        if (cell.target === ' ') {
          flipTile(cell, ' ', true);
          return;
        }
        const steps = cell.isArrow ? 2 : 3 + (index % 3);
        const startDelay = Math.min(420, index * 24);
        const stepMs = 74;
        for (let step = 0; step < steps; step++) {
          const isFinal = step === steps - 1;
          const char = isFinal
            ? cell.target
            : cell.isArrow
              ? (step % 2 ? '▸' : '·')
              : randomDrumChar(index * 7 + step * 5 + (cell.target.codePointAt(0) || 1));
          const when = startDelay + step * stepMs;
          maxEnd = Math.max(maxEnd, when + 120);
          timers.push(schedule(() => flipTile(cell, char, false), when));
        }
      });

      timers.push(schedule(() => {
        releaseBoost?.();
        releaseBoost = null;
      }, maxEnd + 40));
    }

    return { show, clear };
  }

  const exported = { create, parseRoute, normalizeSegment, DRUM };
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.JOURNEY_ATLAS_SPLIT_FLAP = exported;
})(typeof window !== 'undefined' ? window : globalThis);
