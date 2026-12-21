const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const pages = ['index.html', 'editor.html', 'help.html', 'data/camera/index.html'];

test('all entry pages use the same v72 global settings controller and visual tokens', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /global-settings-v72\.css/);
    assert.match(html, /global-settings-v72\.js/);
    assert.match(html, /ui-polish-v72\.css/);
    assert.match(html, /modern-workflow-v72\.js/);
  }
});

test('camera tuning controls stay in normal flex flow and capture modes do not wrap', () => {
  const css = read('data/css/precision-camera-ui-v72.css');
  assert.match(css, /\.pf-v69-tune-launcher\s*\{[^}]*position:relative\s*!important/s);
  assert.match(css, /\.pf-v69-tune-launcher\s*\{[^}]*flex-wrap:nowrap/s);
  assert.match(css, /\.pf-v68-camera-modes\s*\{[^}]*flex-wrap:nowrap\s*!important/s);
  assert.match(css, /\.pf-v68-camera-bottomrow\s*\{[^}]*grid-template-columns:minmax\(0,1fr\) 68px auto/s);
  assert.match(css, /\.pf-v68-camera-toprow\s*\{[^}]*overflow-x:auto/s);
  assert.match(css, /\.pf-v68-camera-toprow > \* \{ flex:0 0 auto; \}/);
  assert.match(read('data/css/experience-v74.css'), /--pf-v74-tune-popover-bottom/);
  assert.match(read('data/css/experience-v74.css'), /bottom:var\(--pf-v74-tune-popover-bottom/);
});

test('500 camera recipes are generated as 25 scene groups by 20 looks', () => {
  const source = read('data/js/camera-workflows-v72.js');
  const context = { window: {} };
  vm.runInNewContext(source, context, { filename: 'camera-workflows-v72.js' });
  const api = context.window.PF_CAMERA_WORKFLOWS_V72;
  assert.equal(api.count, 500);
  assert.equal(api.categories.length, 25);
  assert.equal(new Set(api.recipes.map(recipe => recipe.id)).size, 500);
  for (const category of api.categories) {
    assert.equal(api.recipes.filter(recipe => recipe.category === category).length, 20);
  }
});

test('every camera recipe value maps to a real existing camera input', () => {
  const source = read('data/js/camera-workflows-v72.js');
  const camera = read('data/camera/index.html');
  const context = { window: {} };
  vm.runInNewContext(source, context, { filename: 'camera-workflows-v72.js' });
  const controls = [...new Set(context.window.PF_CAMERA_WORKFLOWS_V72.recipes.flatMap(recipe => Object.keys(recipe.values)))];
  for (const id of controls) assert.match(camera, new RegExp(`id=["']${id}["']`), `camera control ${id} exists`);
  assert.ok(controls.length >= 15);
});

test('recipe application batches preference writes and preview recalculation', () => {
  const camera = read('data/camera/index.html');
  const recipes = read('data/js/camera-workflows-v72.js');
  assert.match(camera, /function savePrefs\(\)\{[\s\S]*?PF_CAMERA_BATCH_APPLY_V72[\s\S]*?setTimeout\(flushCameraPrefsV75,80\)/);
  assert.match(camera, /function updatePreviewFilter\(\)\{if\(window\.PF_CAMERA_BATCH_APPLY_V72\)/);
  assert.match(recipes, /window\.PF_CAMERA_BATCH_APPLY_V72=true/);
  assert.match(recipes, /finally\{window\.PF_CAMERA_BATCH_APPLY_V72=false/);
  assert.match(recipes, /window\.updatePreviewFilter\(\);[\s\S]*window\.savePrefs\(\)/);
});

test('home gallery reads saved photos through the shared v76 store without mutating camera media', () => {
  const html = read('index.html');
  const source = read('data/js/home-camera-recent-v76.js');
  const store = read('data/js/camera-media-store-v76.js');
  assert.match(html, /id="pfCameraRecentGrid"/);
  assert.match(html, /最近の撮影/);
  assert.match(source, /shared\.readRecent\(12\)/);
  assert.match(source, /getStore\(\)\?\.diagnostics\?\.\(\)/);
  assert.match(store, /const DB_NAME = 'NEO_PRO_CAMERA_MEDIA'/);
  assert.match(store, /const DB_VERSION = 2/);
  assert.match(store, /readFromStore\(database, storeName, remaining\)/);
  assert.match(source, /store\.close\?\.\(\)/);
  assert.match(source, /if \(renderTask\) \{ rerenderRequested = true/);
  assert.doesNotMatch(source, /transaction\('media',\s*'readwrite'\)/);
});

test('home recent gallery preview closes with button, backdrop or Escape', () => {
  const source = read('data/js/home-camera-recent-v76.js');
  assert.match(source, /data-close-preview/);
  assert.match(source, /e\.key === 'Escape'/);
  assert.match(source, /URL\.createObjectURL/);
  assert.match(source, /URL\.revokeObjectURL/);
});

test('editor quick brush deck mirrors the existing size, opacity and stabilizer controls', () => {
  const html = read('editor.html');
  const source = read('data/js/editor-enhancements-v72.js');
  for (const id of ['sizeRange', 'opacityRange', 'stabilizerRange']) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
    assert.ok(source.includes(`['${id}'`));
  }
  assert.match(source, /PF_STUDIO_API\?\.setControl/);
  assert.match(html, /editor-enhancements-v72\.js/);
});

test('v72 theme writes ignore no-op values and prevent self-generated event loops', () => {
  const source = read('data/js/global-settings-v72.js');
  assert.match(source, /if \(!changed\) return previous/);
  assert.match(source, /source:'pf-global-v72'/);
  assert.match(source, /event\.detail\?\.source === 'pf-global-v72'\) return/);
  assert.doesNotMatch(source, /cameraTheme\.dispatchEvent\(new Event\('change'/);
});

test('startup progress matches the current external module count on home and editor', () => {
  for (const page of ['index.html', 'editor.html']) {
    const html = read(page);
    const count = [...html.matchAll(/<script\b(?=[^>]*\bsrc=)[^>]*\bdata-pf-boot-module/gi)].length;
    assert.equal(count, 1);
    assert.match(html, /total=1,done=false/);
  }
});

test('service worker precaches all new v72 modules and styles', () => {
  const sw = read('sw.js');
  const files = [
    './data/css/global-settings-v72.css', './data/css/precision-camera-ui-v72.css', './data/css/ui-polish-v72.css',
    './data/js/global-settings-v72.js', './data/js/modern-workflow-v72.js', './data/js/interop-precision-v72.js',
    './data/js/camera-workflows-v72.js', './data/js/home-camera-recent-v81.js', './data/js/editor-enhancements-v72.js'
  ];
  for (const file of files) {
    assert.ok(sw.includes(file), `service worker includes ${file}`);
    assert.ok(fs.existsSync(path.join(root, file.slice(2))), `${file} exists`);
  }
});
