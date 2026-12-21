const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const pages = [
  ['index.html', './data/css/modern-workflow-v68.css', './data/js/modern-workflow-v72.js'],
  ['editor.html', './data/css/modern-workflow-v68.css', './data/js/modern-workflow-v72.js'],
  ['help.html', './data/css/modern-workflow-v68.css', './data/js/modern-workflow-v72.js'],
  ['data/camera/index.html', '../css/modern-workflow-v68.css', '../js/modern-workflow-v72.js']
];

function attrs(tag) {
  const result = {};
  for (const match of tag.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return result;
}
function numericPresetCount(html, ids, count = 11) {
  const inputs = new Map();
  for (const tag of html.matchAll(/<input\b[^>]*>/gi)) {
    const a = attrs(tag[0]);
    if (a.id) inputs.set(a.id, a);
  }
  let total = 0;
  for (const id of ids) {
    const a = inputs.get(id);
    if (!a || a.type !== 'range' || Object.hasOwn(a, 'disabled')) continue;
    const min = Number(a.min), max = Number(a.max), step = Math.max(Number(a.step) || 1, 0.000001);
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) continue;
    const values = new Set();
    for (let i = 0; i < count; i++) {
      const raw = min + (max - min) * (i / (count - 1));
      const snapped = min + Math.round((raw - min) / step) * step;
      values.add(Number(Math.max(min, Math.min(max, snapped)).toFixed(4)));
    }
    total += values.size;
  }
  return total;
}

const editorControls = [
  'sizeRange','opacityRange','stabilizerRange','hardness','spacing','brushFlow','brushJitter','brushAngle','polygonSides','curveBend',
  'fillTolerance','fillOpacity','fillFeather','eraserOpacity','eraserHardness','smudgeStrength','rainbowPhase','rainbowCycles','rainbowMix','waterAmount','pigment','waterSpread'
];
const cameraControls = [
  'burstRate','quality','requestedFps','proEV','whiteBalanceKelvin','digitalND','afSensitivity','afFocusDistance',
  'wbShiftAB','wbShiftGM','highlightTone','shadowTone','clarityTone','hueTone','grainTone','vignetteTone',
  'skinSoftTone','hazeTone','blackLevelTone','brightness','contrast','saturation'
];

test('all four HTML pages load the v68 shared theme and workbench controller', () => {
  for (const [file, css, js] of pages) {
    const html = read(file);
    assert.ok(html.includes(css), `${file} missing ${css}`);
    assert.ok(html.includes(js), `${file} missing ${js}`);
    assert.ok(html.includes('global-settings-v72'), `${file} must keep the shared settings controller`);
  }
  assert.ok(fs.existsSync(path.join(root, 'data/css/modern-workflow-v68.css')));
  assert.ok(fs.existsSync(path.join(root, 'data/js/modern-workflow-v72.js')));
});

test('global palette overrides legacy fixed-color editor/help/camera surfaces', () => {
  const css = read('data/css/modern-workflow-v68.css');
  for (const page of ['home','editor','help','camera']) assert.ok(css.includes(`data-pf-global-page="${page}"`), page);
  assert.match(css, /background:var\(--bg\)!important/);
  assert.match(css, /var\(--panel\)!important/);
  assert.match(css, /var\(--accent\)/);
});

test('editor and camera offer more than 200 real control-bound quick presets each', () => {
  const editor = numericPresetCount(read('editor.html'), editorControls);
  const camera = numericPresetCount(read('data/camera/index.html'), cameraControls);
  assert.equal(editor, 240);
  assert.equal(camera, 225);
  const js = read('data/js/modern-workflow-v72.js');
  assert.match(js, /makeNumericGroups\(ids, presetCount = 11\)/);
  assert.match(js, /bridge\.setControl\(id,value\)/);
  assert.match(js, /cameraSetControl\(id,value\)/);
});

test('camera uses a compact viewfinder overlay and preserves the original capture handlers', () => {
  const js = read('data/js/modern-workflow-v72.js');
  const css = read('data/css/modern-workflow-v68.css');
  const html = read('data/camera/index.html');
  for (const id of ['flipBtn','gridBtn','crossBtn','timerBtn','torchBtn','openReviewBtn','fullscreenBtn','shutterBtn']) {
    assert.ok(html.includes(`id="${id}"`), `original ${id} remains`);
  }
  for (const token of ['pfV68BigShutter','pfV68QuickZoom','pfV68QuickEV','pfV68QuickISO','pfV68QuickWB']) assert.ok(js.includes(token));
  assert.match(css, /\.pf-v68-camera-overlay/);
  assert.match(css, /#pfV68BigShutter\{width:78px;height:78px/);
  assert.match(css, /\.actionbar\{display:none!important\}/);
  assert.match(js, /originalShutter\.click\(\)/);
  assert.match(js, /data-proxy="openReviewBtn"/);
});

test('camera-specific preferences store compact layout, quick tray and viewfinder ratio separately', () => {
  const js = read('data/js/modern-workflow-v72.js');
  for (const token of ['neoProCameraUIv68','pfV68CameraLayout','pfV68CameraOverlay','pfV68CameraQuickTray','pfV68CameraAspect','pfV68CameraResetLayout']) assert.ok(js.includes(token));
  assert.match(js, /document\.body\.dataset\.pfCameraLayout/);
});

test('autosave label does not create an observer mutation loop and keeps full status in title', () => {
  const js = read('data/js/modern-workflow-v72.js');
  assert.match(js, /if\(status\.textContent\.trim\(\)!==compact\)status\.textContent=compact/);
  assert.match(js, /status\.title=full/);
  assert.match(js, /compactLabels=new Set/);
});

test('infinite canvas event queue never drops pointer-up at the 8192 event limit', () => {
  const app = read('data/js/app.js');
  const start = app.indexOf('function pfQueueWorldPointerEvent(kind,event)');
  const end = app.indexOf('\nfunction pfFlushWorldPointerEvents()', start);
  assert.ok(start >= 0 && end > start);
  const fn = app.slice(start, end);
  const queue = Array.from({length:8192}, () => ({kind:'move', event:{pointerId:41}}));
  const sandbox = {pfInfiniteWorld:{pendingEvents:queue}};
  vm.runInNewContext(`${fn}\npfQueueWorldPointerEvent('up',{pointerId:41});`, sandbox);
  assert.equal(queue.length, 8192);
  assert.equal(queue.at(-1).kind, 'up');
});

test('infinite canvas recenter is available when idle and blocked while a pointer is down', () => {
  const app = read('data/js/app.js');
  assert.match(app, /recenterInfiniteCanvas:\(\)=>\{if\(!pfInfiniteWorld\.enabled\|\|pfInfiniteWorld\.busy\|\|state\.pointerDown\)/);
});

test('shared audit includes the v68 feature/API checks and HELP documents the changes', () => {
  const global = read('data/js/global-settings-v72.js');
  const modern = read('data/js/modern-workflow-v72.js');
  const help = read('help.html');
  assert.match(global, /window\.PF_MODERN_V68\?\.audit\?\./);
  assert.match(modern, /function runV68Audit\(\)/);
  assert.match(modern, /getInfiniteCanvasState/);
  assert.match(help, /id="release-v74"/);
  assert.match(help, /NEO PRO CAMERA/);
});

test('service worker precaches the v68 assets and the full v68 documentation set', () => {
  const sw = read('sw.js');
  assert.match(sw, /const CACHE_NAME = 'pixel-forge-v90.0.0'/);
  for (const file of ['./data/css/modern-workflow-v68.css','./data/js/modern-workflow-v72.js','./data/css/precision-camera-ui-v72.css','./data/js/interop-precision-v72.js','./data/docs/CHANGELOG_v78_JA.md','./data/docs/IMPLEMENTATION_SCOPE_v78_JA.md','./data/docs/TEST_RESULTS_v78_JA.md']) {
    assert.ok(sw.includes(file), `${file} missing from service worker`);
    assert.ok(fs.existsSync(path.join(root, file.slice(2))), `${file} does not exist`);
  }
});
