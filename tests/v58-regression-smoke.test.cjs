const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const closeFix = fs.readFileSync(path.join(root, 'js/reference-ui-repair-v58.js'), 'utf8');

function evaluateHelpers(state, stage) {
  const start = app.indexOf('const VISIBLE_RENDER_CHUNK=512;');
  const end = app.indexOf('function renderLayers(){', start);
  assert.ok(start >= 0 && end > start, 'visible chunk helpers exist');
  const code = app.slice(start, end);
  const sandbox = { state, stage, display: { clientWidth: stage.clientWidth, clientHeight: stage.clientHeight }, Math };
  vm.createContext(sandbox);
  vm.runInContext(code + '\nthis.getVisibleDocumentRect = getVisibleDocumentRect; this.drawDocumentImageChunks = drawDocumentImageChunks;', sandbox);
  return sandbox;
}

test('visible document bounds follow pan and viewport instead of whole document', () => {
  const state = { width: 10000, height: 8000, zoom: 1, panX: -1000, panY: -300 };
  const helpers = evaluateHelpers(state, { clientWidth: 1200, clientHeight: 800 });
  const rect = helpers.getVisibleDocumentRect();
  assert.deepEqual(JSON.parse(JSON.stringify(rect)), { x: 1000, y: 300, w: 1200, h: 800, chunks: 12 });
  assert.ok(rect.w * rect.h < state.width * state.height * 0.02);
});

test('zoomed-in viewport requests only the intersecting chunk range', () => {
  const state = { width: 10000, height: 8000, zoom: 2, panX: 100, panY: 50 };
  const helpers = evaluateHelpers(state, { clientWidth: 1200, clientHeight: 800 });
  const rect = helpers.getVisibleDocumentRect();
  assert.deepEqual(JSON.parse(JSON.stringify(rect)), { x: 0, y: 0, w: 550, h: 375, chunks: 2 });
});

test('panning completely outside the document returns zero visible chunks', () => {
  const state = { width: 10000, height: 8000, zoom: 1, panX: -20000, panY: -12000 };
  const helpers = evaluateHelpers(state, { clientWidth: 1200, clientHeight: 800 });
  assert.equal(helpers.getVisibleDocumentRect().chunks, 0);
});

test('layer-image chunk helper draws only the intersecting 512px cells', () => {
  const state = { width: 2048, height: 2048, zoom: 1, panX: 0, panY: 0 };
  const stage = { clientWidth: 600, clientHeight: 600 };
  const helpers = evaluateHelpers(state, stage);
  const calls = [];
  const ctx = { drawImage: (...args) => calls.push(args) };
  helpers.drawDocumentImageChunks(ctx, { width: 2048, height: 2048 }, { x: 500, y: 500, w: 600, h: 600 });
  assert.equal(calls.length, 9);
  for (const call of calls) {
    assert.equal(call.length, 9);
    assert.ok(call[1] % 512 === 0 && call[2] % 512 === 0);
    assert.ok(call[3] <= 512 && call[4] <= 512);
  }
});

test('natural-media brushes with bespoke bristle/powder rendering use the smooth material path', () => {
  const smoothMatch = app.match(/const SMOOTH_INK_PRESETS=new Set\(\[(.*?)\]\);/);
  assert.ok(smoothMatch, 'smooth material preset registry exists');
  const presets = new Set([...smoothMatch[1].matchAll(/'([^']+)'/g)].map(match => match[1]));
  for (const id of ['filbertBrush', 'hakeBrush', 'mopBrush', 'rakeBrush', 'daggerBrush', 'blenderBrush', 'fanDryBrush', 'softCarbon', 'waxCrayon', 'graphitePowder', 'sumiWide']) {
    assert.ok(presets.has(id), `${id} must use the smooth natural-media renderer`);
  }
});

test('wet-media simulation is bounded and uses the existing pixel worker', () => {
  assert.match(app, /const WET_MEDIA_PRESETS=new Set\(/);
  assert.match(app, /area>950000/);
  assert.match(app, /runPixelWorker\('diffuse',payload,input\.data\)/);
  assert.match(app, /type:'pixelsRegion'.*before,after/s);
});

test('reference close repair closes the dock and suppresses conflicting older handlers', () => {
  const makeClassList = initial => {
    const values = new Set(initial);
    return { add: value => values.add(value), remove: value => values.delete(value), contains: value => values.has(value) };
  };
  const dock = { classList: makeClassList(['is-open']) };
  const toggle = {
    classList: makeClassList(['is-active']), attrs: {}, focused: false,
    setAttribute(key, value) { this.attrs[key] = value; },
    focus() { this.focused = true; }
  };
  const button = { attrs: {}, setAttribute(key, value) { this.attrs[key] = value; } };
  let clickHandler, closeEvent = false;
  const document = {
    getElementById(id) { return id === 'pf56ReferenceDock' ? dock : id === 'pf56ReferenceToggle' ? toggle : null; },
    querySelector() { return button; },
    addEventListener(type, fn, capture) { assert.equal(type, 'click'); assert.equal(capture, true); clickHandler = fn; }
  };
  const sandbox = {
    document,
    window: { dispatchEvent(event) { if (event.type === 'pf:reference-desk-closed') closeEvent = true; } },
    CustomEvent: class { constructor(type) { this.type = type; } },
    requestAnimationFrame(fn) { fn(); }
  };
  vm.createContext(sandbox);
  vm.runInContext(closeFix, sandbox);
  const flags = { prevented: false, stopped: false, immediate: false };
  clickHandler({ target: { closest: selector => selector === '[data-pf56-ref-hide]' ? button : null },
    preventDefault() { flags.prevented = true; }, stopPropagation() { flags.stopped = true; }, stopImmediatePropagation() { flags.immediate = true; } });
  assert.equal(dock.classList.contains('is-open'), false);
  assert.equal(dock.classList.contains('is-closed'), true);
  assert.equal(toggle.classList.contains('is-active'), false);
  assert.equal(toggle.attrs['aria-expanded'], 'false');
  assert.equal(button.attrs['aria-expanded'], 'false');
  assert.equal(toggle.focused, true);
  assert.equal(closeEvent, true);
  assert.deepEqual(flags, { prevented: true, stopped: true, immediate: true });
});
