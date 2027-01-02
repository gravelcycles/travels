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
      cloneNode() { return makeNode(tag); },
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
    addEventListener() {}
  };
  let nextTimer = 0;
  const timers = new Map();
  const env = {
    document: doc,
    performance: { now: () => 1000 },
    matchMedia: query => ({ matches: query.includes('reduced-motion') ? reducedMotion : false }),
    requestAnimationFrame: cb => { const id = ++nextTimer; timers.set(id, cb); return id; },
    cancelAnimationFrame: id => { timers.delete(id); }
  };
  return { env, doc, created, appended, removed, timers, makeNode };
}

test('split-flap board parses routes, preserves European diacritics, paces across route travel, and settles cleanly', () => {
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
  assert.equal(timers.size, 0, 'Reduced motion settles immediately with no flip frames');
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
  assert.equal(initialFrames, 1, 'Animated arrival drives all columns from one vsync rAF loop');
  // Transitioning framing -> arrival on the same route updates only the status rail
  // without wiping the DOM or restarting the flip animation.
  board.show('Milan → Bellagio', { phase: 'arrival', mode: 'Train + Ferry', reducedMotion: false });
  assert.equal(host.children[1], trackBefore, 'Same-route phase change preserves mounted tiles');
  assert.equal(timers.size, initialFrames, 'Same-route phase change does not re-flash tiles');
  assert.match(host.children[0].children[1].textContent, /EN ROUTE · TRAIN \+ FERRY/);
  assert.deepEqual([...api.drumSequence('M', 5)], ['I', 'J', 'K', 'L', 'M'], 'Drum steps sequentially forward through the alphabet');
  assert.ok(api.drumStepsFor('A', 0) >= 8, 'Board clatters long enough to spill naturally into the 2.0 s route animation');
  assert.ok(api.drumStepsFor('Z', 0) > api.drumStepsFor('A', 0), 'Later alphabet letters travel farther along the mechanical drum');

  // Settling onto the destination keeps the Solari look and glides tiles into place.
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
      return { finished: Promise.resolve(), cancel() {} };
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
  assert.equal(timers.size, 0, 'Clearing cancels all pending flip frames');
  assert.equal(host.hidden, true);
});

test('split-flap board inherits across reference, city, demo, and fresh drafts with all Liquid Glass code removed', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-splitflap-contract-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(path.join(repo, 'content'), path.join(root, 'content'), { recursive: true });
  const draft = createJourney(root, { title: 'Board draft', slug: 'board-draft', startDate: '2028-04-01', endDate: '2028-04-02', timeZone: 'Europe/Zurich' });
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
    assert.ok(html.includes('split-flap.js'), `${journey.id}: loads split-flap.js`);
    assert.doesNotMatch(html, /liquid-glass|motion-120hz|data-glass-toggle/, `${journey.id}: contains no Liquid Glass or 120 Hz code`);
  }
  const catalog = read('content/templates/catalog.html');
  assert.doesNotMatch(catalog, /liquid-glass|motion-120hz|data-glass-toggle/, 'catalog template contains no Liquid Glass or 120 Hz code');
  for (const removed of ['dist/assets/liquid-glass.js', 'dist/assets/liquid-glass.css', 'dist/assets/motion-120hz.js']) {
    assert.equal(fs.existsSync(path.join(repo, removed)), false, `${removed} is removed`);
  }
});
