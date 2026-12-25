const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v85 keeps camera IndexedDB v2 and adds old-record blob compatibility', () => {
  const store = read('data/js/camera-media-store-v76.js');
  const gallery = read('data/js/home-camera-recent-v81.js');
  assert.match(store, /const DB_NAME = 'NEO_PRO_CAMERA_MEDIA'/);
  assert.match(store, /const DB_VERSION = 2/);
  assert.match(gallery, /value\.dataUrl/);
  assert.match(gallery, /value\.dataURL/);
  assert.match(gallery, /ArrayBuffer\.isView\(raw\)/);
  assert.match(gallery, /readDirectDatabase\(HOME_RECENT_LIMIT\)/);
  assert.match(gallery, /created_at/);
  assert.match(gallery, /rawType\.startsWith\('image\/'\)/);
  assert.doesNotMatch(gallery, /objectStore\(['"]media['"]\)\.delete\(/);
});

test('v85 camera tune controls move off the center and preserve the entire preview frame', () => {
  const css = read('data/css/experience-v85.css');
  assert.match(css, /\.pf-v69-tune-launcher\s*\{[\s\S]*?inset-inline-end/);
  assert.match(css, /inset-inline-start:auto/);
  assert.match(css, /grid-template-columns:repeat\(2/);
  assert.match(css, /#stage video#video\s*\{[\s\S]*?object-fit:contain/);
  assert.match(css, /\.pf-v69-tune-popover\s*\{[\s\S]*?inset-inline-end/);
});

test('v85 capture navigation waits for one-shot capture and always releases its lock', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /async function takeSingle\(\)\{if\(singleCaptureInFlightV85\)return false;singleCaptureInFlightV85=true;try\{/);
  assert.match(camera, /finally\{singleCaptureInFlightV85=false\}\}/);
  assert.match(camera, /while\(\(captureBusy\|\|singleCaptureInFlightV85\)/);
  assert.match(camera, /cameraAutosaveTimerV76=setInterval\(\(\)=>\{saveCameraCheckpointV76\(true\)/);
  assert.match(camera, /await saveCameraCheckpointV76\(true\)/);
});

test('v85 editor saves before same-origin HTML navigation and keeps a visible exit from focus mode', () => {
  const reliability = read('data/js/reliability-v85.js');
  const css = read('data/css/experience-v85.css');
  assert.match(reliability, /api\.saveNow\(\)/);
  assert.match(reliability, /location\.assign\(target\.href\)/);
  assert.match(css, /body\.pf-v73-editor-focus #stage/);
  assert.match(css, /button\[data-act="exit"\] \{display:inline-flex !important\}/);
  assert.match(read('editor.html'), /experience-v85\.css/);
});

test('v85 keeps full-feature and advanced paint workspaces distinct', () => {
  const modes = read('data/js/mode-workspaces-v37.js');
  assert.match(modes, /full:\{name:'全機能モード'/);
  assert.match(modes, /pro:\{name:'上級者モード'/);
  assert.match(read('data/js/mode-palette-v83.js'), /technicalPen/);
  assert.match(read('data/js/mode-engines-v38.js'), /setMode/);
});

test('v85 roots expose the same camera gallery, settings integration and release cache', () => {
  const home = read('index.html');
  const editor = read('editor.html');
  const camera = read('data/camera/index.html');
  const sw = read('sw.js');
  assert.match(home, /studio-home\.bundle\.js/);
  assert.match(editor, /studio-editor\.bundle\.js/);
  assert.match(camera, /camera-prelude\.bundle\.js/);
  assert.match(camera, /camera-extensions\.bundle\.js/);
  assert.match(sw, /pixel-forge-v92\.0\.0/);
  for (const file of ['data/css/studio.bundle.css','data/js/studio-home.bundle.js','data/js/studio-editor.bundle.js','data/docs/PROJECT_DOCUMENTATION_v88.md']) {
    assert.ok(fs.existsSync(path.join(root, file)), file + ' is retained in a bundle/archive');
    assert.ok(sw.includes('./' + file), file + ' is mapped to its consolidated bundle/archive');
  }
  assert.ok(sw.includes('./data/js/studio-home.bundle.js'));
  assert.ok(sw.includes('./data/js/studio-editor.bundle.js'));
  assert.ok(sw.includes('./data/css/studio.bundle.css'));
});
