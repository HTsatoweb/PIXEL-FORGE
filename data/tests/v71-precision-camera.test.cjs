const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const pages = [
  ['index.html', './data/css/precision-camera-ui-v72.css', './data/js/interop-precision-v72.js'],
  ['editor.html', './data/css/precision-camera-ui-v72.css', './data/js/interop-precision-v72.js'],
  ['help.html', './data/css/precision-camera-ui-v72.css', './data/js/interop-precision-v72.js'],
  ['data/camera/index.html', '../css/precision-camera-ui-v72.css', '../js/interop-precision-v72.js']
];

function extract(source, start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `function range found: ${start}`);
  return source.slice(a, b);
}

test('all four entry HTML files load the v72 shared interop and visual system exactly once', () => {
  for (const [file, css, js] of pages) {
    const html = read(file);
    assert.equal(html.split(css).length - 1, 1, `${file} loads v71 CSS once`);
    assert.equal(html.split(js).length - 1, 1, `${file} loads v71 JS once`);
    assert.ok(html.includes('global-settings-v72'), `${file} keeps shared preferences`);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
    assert.equal(new Set(ids).size, ids.length, `${file} has no duplicate static IDs`);
  }
});

test('HELP and camera wait for the global settings ready event before interop boot', () => {
  const interop = read('data/js/interop-precision-v72.js');
  const settings = read('data/js/global-settings-v72.js');
  assert.match(interop, /pf:global-settings-ready/);
  assert.match(interop, /let settingsReady = !!window\.PF_GLOBAL_SETTINGS\?\.get/);
  assert.match(interop, /if \(!booted && settingsReady && workbenchReady\)/);
  assert.match(settings, /window\.PF_GLOBAL_SETTINGS=Object\.freeze\(/);
  assert.match(settings, /dispatchEvent\(new CustomEvent\('pf:global-settings-ready'/);
  const install = extract(interop, 'function installCamera()', 'function installGlobalInterop()');
  assert.match(install, /const globalDock = \$\('pfGlobalDock'\)/);
  assert.match(install, /scroll\.append\(globalDock\)/);
  assert.match(install, /scroll\.append\(aside\)/);
});

test('camera has a full-screen live viewfinder and separate mobile/desktop overlays', () => {
  const css = read('data/css/precision-camera-ui-v72.css');
  const interop = read('data/js/interop-precision-v72.js');
  assert.match(css, /#stage\.stage \{ position:fixed; inset:0; width:100vw; height:var\(--pf-v69-vh,100dvh\)/);
  assert.match(css, /#stage>video \{[^}]*object-fit:cover/);
  assert.match(css, /@media \(min-width:821px\)/);
  assert.match(css, /@media \(max-width:820px\), \(pointer:coarse\)/);
  assert.match(interop, /document\.body\.dataset\.pfV69Device = compact \? 'mobile' : 'desktop'/);
  assert.match(interop, /visualViewport\?\.height/);
});

test('camera adjustment chips show one control at a time and tapping the preview closes it', () => {
  const js = read('data/js/interop-precision-v72.js');
  const camera = read('data/camera/index.html');
  for (const id of ['zoomRange','proEV','isoSelect','whiteBalanceSelect']) assert.ok(js.includes(id));
  assert.match(js, /pop\.hidden = false/);
  assert.match(js, /function closeTune\(\) \{ openTuneKey = null; pop\.hidden = true/);
  assert.match(js, /stage\.addEventListener\('click',[\s\S]*closeTune\(\)/);
  assert.match(js, /pfV69SettingsButton/);
  assert.match(js, /Escape/);
  assert.ok(camera.includes('id="shutterBtn"'));
  assert.ok(camera.includes('id="video"'));
});

test('camera settings and legacy palette controls write through the common 20-theme settings API', () => {
  const camera = read('data/camera/index.html');
  const settings = read('data/js/global-settings-v72.js');
  const interop = read('data/js/interop-precision-v72.js');
  assert.match(camera, /window\.PF_GLOBAL_SETTINGS\?\.apply/);
  assert.match(camera, /PF_GLOBAL_SETTINGS\.apply\(\{theme:shared\}\)/);
  assert.match(settings, /const THEME_NAMES = Object\.keys\(THEME\)/);
  assert.match(settings, /function applySettings\(settings/);
  assert.match(interop, /pf:global-settings-changed/);
  assert.match(interop, /event\.key === STORAGE_KEY/);
});

test('pressure zero is no longer replaced with default pressure and pressure smoothing is applied only once', () => {
  const app = read('data/js/app.js');
  const normalize = extract(app, 'function normalizePenPressure(rawValue)', 'function processBrushSamples(e)');
  const pressure = extract(app, 'function pressureResponse(value)', 'function smooth01(t)');
  const ribbon = extract(app, 'function ribbonPolygon(points,width)', 'function symmetryStrokePaths(points)');
  assert.match(normalize, /Number\.isFinite\(n\)\?Math\.max\(0,Math\.min\(1,n\)\):floor/);
  assert.match(pressure, /Number\.isFinite\(n\)\?n:\.5/);
  assert.doesNotMatch(pressure, /Number\(value\)\s*\|\|\s*\.5/);
  assert.match(ribbon, /Pressure is smoothed once during sample ingestion/);
  assert.doesNotMatch(ribbon, /pressure\s*=\s*pressure\s*\*\s*\.\d+\s*\+/);
  assert.match(app, /const pressureFollow=1-pressureSmoothing\*\.55/);
});

test('long-stroke decimation protects pressure peaks and geometric deviation', () => {
  const app = read('data/js/app.js');
  const fn = extract(app, 'function strokePreviewSamplePath(points)', 'function buildViewportStrokePreview(layer,points)');
  const sandbox = { state: { lowMemory:false, renderQuality:'performance' }, navigator:{deviceMemory:8}, isMobileLayout:()=>false, Math, Number, Set };
  vm.createContext(sandbox);
  vm.runInContext(`${fn}; this.run=strokePreviewSamplePath;`, sandbox);
  const points = Array.from({length:5000},(_,i)=>({x:i,y:Math.sin(i/23)*15,p:i===2789?.03:i===2790?1:.55,v:0}));
  const sampled = sandbox.run(points);
  assert.ok(sampled.length <= 900, `bounded sample count, got ${sampled.length}`);
  assert.ok(sampled.some(p=>p.p===.03), 'pressure trough preserved');
  assert.ok(sampled.some(p=>p.p===1), 'pressure peak preserved');
  assert.equal(sampled[0],points[0]);
  assert.equal(sampled.at(-1),points.at(-1));
});

test('transform controls support independent XY scale, 0.1-degree rotation and 0.1px position', () => {
  const html = read('editor.html');
  const app = read('data/js/app.js');
  for (const id of ['objectRotationExact','objectScaleX','objectScaleY','objectX','objectY','objectNudgeStep','objectNudgeUp','objectNudgeDown','objectNudgeLeft','objectNudgeRight']) assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /id="objectRotationExact"[^>]*step="0\.1"/);
  assert.match(html, /id="objectScaleX"[^>]*step="0\.1"/);
  assert.match(html, /id="objectScaleY"[^>]*step="0\.1"/);
  assert.match(html, /id="objectX"[^>]*step="0\.1"/);
  assert.match(html, /id="objectY"[^>]*step="0\.1"/);
  assert.match(app, /function applyObjectTransformXY\(angle,scaleX,scaleY,dx,dy,flipX=false\)/);
  assert.match(app, /renderLayerTransform\(layer,src,base,Number\(dx\)\|\|0,Number\(dy\)\|\|0,Number\(angle\)\|\|0,sx,sy\)/);
  assert.match(app, /const step=event\.shiftKey\?1:\(event\.altKey\?\.01:\.1\)/);
});

test('old version-specific Markdown files are removed and HELP points only to current release docs', () => {
  const docs = fs.readdirSync(path.join(root,'data/docs'));
  const oldMarkdown = docs.filter(name=>/^(CHANGELOG|IMPLEMENTATION_SCOPE|TEST_RESULTS|CAMERA_FEATURES|FEATURE_REGISTRY|FEATURE_SUPPORT_MATRIX|UI_REVIEW|UI_MODES)_v(?:5[0-9]|6[0-9]|7[01])/.test(name) && name.endsWith('.md'));
  assert.deepEqual(oldMarkdown,[]);
  const help = read('help.html');
  assert.match(help,/id="release-v74"/);
  assert.ok(help.includes('PROJECT_DOCUMENTATION_v91.md'));
  for (const name of ['CHANGELOG_v66_JA.md','CHANGELOG_v68_JA.md','TEST_RESULTS_v68_JA.md']) assert.ok(!help.includes(name));
});

test('service worker caches v72 camera/precision modules and every referenced local resource exists', () => {
  const sw = read('sw.js');
  assert.match(sw,/const CACHE_NAME = 'pixel-forge-v92.0.0'/);
  const cacheBody = [(sw.match(/const CORE_FILES = \[(.*?)\];/s)||[])[1]||'', (sw.match(/const OPTIONAL_FILES = \[(.*?)\];/s)||[])[1]||''].join('\n');
  const refs = [...cacheBody.matchAll(/"(\.\/[^"]+)"/g)].map(m=>m[1]);
  assert.ok(refs.length>=15);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(root,ref.slice(2))),`missing ${ref}`);
});

test('camera interop waits for legacy viewfinder generation as well as shared preferences', () => {
  const interop = read('data/js/interop-precision-v72.js');
  const legacy = read('data/js/modern-workflow-v72.js');
  assert.match(interop, /pf:global-settings-ready/);
  assert.match(interop, /pf:modern-workflow-ready/);
  assert.match(interop, /page !== 'camera' && page !== 'editor' \|\| !!window\.PF_MODERN_V68\?\.booted/);
  assert.match(legacy, /window\.PF_MODERN_V68=\{[\s\S]*booted:true[\s\S]*dispatchEvent\(new CustomEvent\('pf:modern-workflow-ready'/);
  assert.match(interop, /if \(!booted && settingsReady && workbenchReady\) \{ booted = true; boot\(\); \}/);
});

test('current README and release links do not reference removed historical Markdown documents', () => {
  const readme = read('data/docs/README_JA.md');
  assert.match(readme, /v74\.0/);
  assert.doesNotMatch(readme, /CHANGELOG_v5[0-9]_JA\.md|TEST_RESULTS_v5[0-9]_JA\.md|IMPLEMENTATION_SCOPE_v5[0-9]_JA\.md/);
  for (const file of ['index.html','editor.html','help.html','data/camera/index.html']) {
    const html = read(file);
    assert.doesNotMatch(html, /CHANGELOG_v(?:5[0-9]|6[0-9]|70)_JA\.md|TEST_RESULTS_v(?:5[0-9]|6[0-9]|70)_JA\.md|IMPLEMENTATION_SCOPE_v(?:5[0-9]|6[0-9]|70)_JA\.md/);
  }
  const help = read('help.html');
  assert.match(help, /href="#global-v74"/);
  assert.match(help, /id="global-v74"/);
  assert.match(help, /id="release-v74"/);
});
