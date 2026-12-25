const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function countArrayItems(source, start, end) {
  const a = source.indexOf(start); assert.notEqual(a, -1, `missing ${start}`);
  const b = source.indexOf(end, a); assert.notEqual(b, -1, `missing ${end}`);
  return (source.slice(a, b).match(/^\s*\[/gm) || []).length;
}
function countStringLiterals(source, start, end) {
  const a = source.indexOf(start); assert.notEqual(a, -1, `missing ${start}`);
  const b = source.indexOf(end, a); assert.notEqual(b, -1, `missing ${end}`);
  return (source.slice(a, b).match(/'[^']*'/g) || []).length;
}

test('v73 adds 500 camera capture recipes bound to real camera controls', () => {
  const js = read('data/js/camera-recipes-v73.js');
  const html = read('data/camera/index.html');
  const ids = ['proEV','whiteBalanceKelvin','brightness','contrast','saturation','sharpness','highlightTone','shadowTone','clarityTone','hueTone','grainTone','vignetteTone','hazeTone','skinSoftTone','blackLevelTone','wbShiftAB','wbShiftGM'];
  assert.match(js, /for\(let s=0;s<scenes\.length;s\+\+\) for\(let l=0;l<looks\.length;l\+\+\)/);
  assert.equal(countArrayItems(js, 'const scenes = [', '  ];\n  const looks'), 25);
  assert.equal(countStringLiterals(js, 'const looks = [', '  ];\n  const fields'), 20);
  for (const id of ids) assert.match(html, new RegExp(`id=["']${id}["']`), `camera input ${id} exists`);
  assert.match(js, /window\.PF_CAMERA_BATCH_APPLY_V72=true/);
  assert.match(js, /runtime\.flushPreviewFilter\(\);runtime\.savePrefs\(\)/);
});

test('v73 adds 500 editor workflow recipes and keeps them connected to real controls', () => {
  const js = read('data/js/editor-recipes-v73.js');
  const html = read('editor.html');
  assert.match(js, /for \(let c = 0; c < categories\.length; c\+\+\) for \(let v = 0; v < looks\.length; v\+\+\)/);
  assert.equal(countStringLiterals(js, 'const categories = [', '  ];\n  const looks'), 25);
  assert.equal(countStringLiterals(js, 'const looks = [', '  ];\n  const numericIds'), 20);
  assert.match(js, /api\.setControl\(id,value\)/);
  assert.match(html, /id="sizeRange"/);
  assert.match(html, /id="brushPreset"/);
  assert.match(html, /editor-recipes-v73\.js/);
});

test('v73 editor focus view hides chrome and fits the document after viewport changes', () => {
  const css = read('data/css/experience-v73.css');
  const js = read('data/js/editor-recipes-v73.js');
  const app = read('data/js/app.js');
  assert.match(css, /body\.pf-v73-editor-focus \.workspace\{position:fixed!important;inset:0!important/);
  assert.match(css, /body\.pf-v73-editor-focus \.workspace>\.leftbar/);
  assert.match(css, /body\.pf-v73-editor-focus \.workspace>\.center>\.bottombar/);
  assert.match(css, /body\.pf-v73-editor-focus \.workspace>\.center>\.pf-beginner-coach/);
  assert.match(css, /#stage\{overflow:hidden!important/);
  assert.match(js, /api\.fitViewToScreen\?\./);
  assert.match(app, /fitViewToScreen:\(\)=>\{setViewCenter\(\);renderLayers\(\)/);
  assert.match(app, /PF_EDITOR_AUTO_FIT_ON_RESIZE===true/);
});

test('v73 camera overlay uses separate grid rows to avoid controls overlapping the shutter', () => {
  const css = read('data/css/experience-v73.css');
  const interop = read('data/js/interop-precision-v72.js');
  assert.match(css, /grid-template-rows:auto minmax\(0,1fr\) auto auto/);
  assert.match(css, /\.pf-v68-camera-toprow\{[\s\S]*?grid-row:1/);
  assert.match(css, /\.pf-v69-tune-launcher\{[\s\S]*?grid-row:3/);
  assert.match(css, /\.pf-v68-camera-bottomrow\{[\s\S]*?grid-row:4/);
  assert.match(interop, /className = 'pf-v69-tune-launcher'/);
  assert.match(interop, /querySelector\('.pf-v68-camera-bottomrow'\)/);
});

test('v73 batches live preview work and flushes immediately before capture and recording', () => {
  const html = read('data/camera/index.html');
  assert.match(html, /function updatePreviewFilter\(\)\{if\(window\.PF_CAMERA_BATCH_APPLY_V72\)/);
  assert.match(html, /requestAnimationFrame\(\(\)=>\{pfPreviewRecalcFrameV73=0;updatePreviewFilterNowV73\(\)\}\)/);
  assert.match(html, /function flushPreviewFilterV73\(\)/);
  assert.match(html, /async function captureFromVideo\(session=null,options=\{\}\)\{flushPreviewFilterV73\(\)/);
  assert.match(html, /async function startRecording\(\)\{\s*flushPreviewFilterV73\(\)/);
  assert.match(html, /PF_CAMERA_RUNTIME_V73=Object\.freeze/);
});

test('v73 home gallery shares IndexedDB v2 and responds to camera save notifications', () => {
  const home = read('data/js/home-camera-recent-v76.js');
  const camera = read('data/camera/index.html');
  const index = read('index.html');
  assert.match(home, /const getStore = \(\) => window\.PF_CAMERA_MEDIA_STORE_V76/);
  assert.match(home, /shared\.readRecent\(12\)/);
  assert.match(home, /'pf-camera-media-v73'/);
  assert.match(home, /pfCameraRecentRefresh/);
  assert.match(camera, /postMessage\(\{type:'media-saved'/);
  assert.match(index, /id="pfCameraRecentRefresh"/);
});

test('v73 scripts and shared stylesheet are connected to the relevant HTML pages and offline cache', () => {
  for (const page of ['index.html','editor.html','help.html','data/camera/index.html']) assert.match(read(page), /experience-v73\.css/);
  assert.match(read('editor.html'), /editor-recipes-v73\.js/);
  assert.match(read('data/camera/index.html'), /camera-recipes-v73\.js/);
  const sw=read('sw.js');
  assert.match(sw, /CACHE_NAME = 'pixel-forge-v92.0.0'/);
  for(const asset of ['experience-v73.css','editor-recipes-v73.js','camera-recipes-v73.js'])assert.match(sw,new RegExp(asset.replaceAll('.','\\.')));
});
