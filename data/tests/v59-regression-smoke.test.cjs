const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
require('./bundle-test-compat.cjs');

const root = path.resolve(__dirname, '../..');
const app = fs.readFileSync(path.join(root, 'data/js/app.js'), 'utf8');
const htmlSource = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const closeFix = fs.readFileSync(path.join(root, 'data/js/reference-ui-repair-v58.js'), 'utf8');
const panelOrganizer = fs.readFileSync(path.join(root, 'data/js/reference-ui-repair-v59.js'), 'utf8');
const referenceCss = fs.readFileSync(path.join(root, 'data/css/reference-ui-repair-v59.css'), 'utf8');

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

test('every brush exposed in the UI routes to a material renderer or a dedicated effect renderer', () => {
  const presetSelect = htmlSource.slice(htmlSource.indexOf('id=\"brushPreset\"'), htmlSource.indexOf('</select>', htmlSource.indexOf('id=\"brushPreset\"')));
  const exposed = [...presetSelect.matchAll(/<option value=\"([^\"]+)\"/g)].map(match => match[1]);
  const smoothMatch = app.match(/const SMOOTH_INK_PRESETS=new Set\(\[(.*?)\]\);/);
  const smooth = new Set([...smoothMatch[1].matchAll(/'([^']+)'/g)].map(match => match[1]));
  const special = new Set(['pixel', 'spray', 'glitter']);
  assert.equal(exposed.length, 81, 'all 81 UI brush presets should be present');
  for (const preset of exposed) assert.ok(smooth.has(preset) || special.has(preset), `${preset} has no registered renderer`);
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
  const dock = {
    classList: makeClassList(['is-open']), hidden: false, inert: false, style: {}, attrs: {},
    setAttribute(key, value) { this.attrs[key] = value; }
  };
  const row = { classList: makeClassList(['pf59-reference-open']) };
  const toggle = {
    classList: makeClassList(['is-active']), attrs: {}, focused: false,
    setAttribute(key, value) { this.attrs[key] = value; },
    focus() { this.focused = true; }
  };
  const button = { attrs: {}, setAttribute(key, value) { this.attrs[key] = value; } };
  let clickHandler, closeEvent = false;
  const document = {
    getElementById(id) { return id === 'pf56ReferenceDock' ? dock : id === 'pf56ReferenceToggle' ? toggle : id === 'pf56StageRow' ? row : null; },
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
  assert.equal(dock.hidden, true);
  assert.equal(dock.inert, true);
  assert.equal(dock.attrs['aria-hidden'], 'true');
  assert.equal(dock.style.pointerEvents, 'none');
  assert.equal(row.classList.contains('pf59-reference-closed'), true);
  assert.equal(toggle.classList.contains('is-active'), false);
  assert.equal(toggle.attrs['aria-expanded'], 'false');
  assert.equal(button.attrs['aria-expanded'], 'false');
  assert.equal(toggle.focused, true);
  assert.equal(closeEvent, true);
  assert.deepEqual(flags, { prevented: true, stopped: true, immediate: true });
});


test('mobile reference close removes the panel from layout and hit testing', () => {
  assert.match(referenceCss, /#pf56ReferenceDock\[hidden\][\s\S]*?pointer-events:\s*none\s*!important/);
  assert.match(referenceCss, /\.pf56-stage-row\.pf59-reference-closed\s*>\s*\.stage[\s\S]*?height:\s*100%\s*!important/);
  assert.match(referenceCss, /\.pf56-reference-dock\.is-closed[\s\S]*?display:\s*none\s*!important/);
  assert.match(referenceCss, /#rightbar \.pf59-panel-nav \{ display: none !important; \}/);
});

test('desktop panel organizer keeps existing panels and only adds navigation/collapse metadata', () => {
  assert.match(panelOrganizer, /rightbar\.querySelectorAll\('\:scope > \.panel'\)/);
  assert.match(panelOrganizer, /pf59Category/);
  assert.match(panelOrganizer, /pf59-panel-collapsed/);
  assert.match(panelOrganizer, /window\.addEventListener\('pf:reference-desk-closed'/);
  assert.match(panelOrganizer, /includes\('ERASER'\)/);
  assert.match(panelOrganizer, /includes\('ARTIST PHYSICS'\)/);
  assert.match(panelOrganizer, /localStorage\.setItem/);
  assert.match(panelOrganizer, /panel.classList.toggle\('folded', !expanded\)/);
  assert.doesNotMatch(panelOrganizer, /head\.addEventListener\('keydown'/);
  const accordion = fs.readFileSync(path.join(root, 'data/js/panel-accordion-v65.js'), 'utf8');
  assert.match(accordion, /document.addEventListener\('keydown'/);
  assert.match(accordion, /closest\?\.\('\.panelhead'\)/);
  assert.doesNotMatch(panelOrganizer, /rightbar\.innerHTML\s*=/);
});

test('runtime shell includes and precaches the v59 repair modules', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(html, /reference-ui-repair-v59\.css/);
  assert.match(html, /reference-ui-repair-v59\.js/);
  assert.match(worker, /pixel-forge-v90.0.0/);
  assert.match(worker, /reference-ui-repair-v59\.css/);
  assert.match(worker, /reference-ui-repair-v59\.js/);
});
