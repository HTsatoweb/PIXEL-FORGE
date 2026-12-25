const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v82 mode cards only select; the dedicated CTA performs the editor route', () => {
  const modes = read('data/js/mode-workspaces-v37.js');
  const index = read('index.html');
  assert.match(modes, /function onModeSelected\(mode\)\{if\(!modes\[mode\]\)return false;apply\(mode,\{persist:true,notify:true\}\);return true;\}/);
  assert.match(modes, /function beginNew\(\)\{return enterMode\(selected\);\}/);
  assert.match(modes, /searchParams\.set\('pf-mode',mode\)/);
  assert.match(modes, /\$\('pfModeStart'\)\?\.addEventListener\('click',[\s\S]*?beginNew\(\)/);
  assert.match(index, /カードでモードを選び、下の「このモードで新規作成」から開始します/);
  assert.match(index, /id="pfModeStart"/);
});

test('v82 camera settings persist sooner without removing change flush or periodic checkpoints', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /cameraPrefsTimerV75=setTimeout\(flushCameraPrefsV75,80\)/);
  assert.match(camera, /function flushCameraPrefsV75\(/);
  assert.match(camera, /saveCameraCheckpointV76\(true\)/);
  assert.match(camera, /prepareCameraNavigationV76/);
  assert.match(camera, /experience-v82\.css/);
});

test('v82 camera quick controls cannot be clipped and still adapt to narrow/short screens', () => {
  const css = read('data/css/experience-v82.css');
  assert.match(css, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(css, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /max-height:none !important/);
  assert.match(css, /overflow:visible !important/);
  assert.match(css, /object-fit:contain !important/);
});

test('v82 Home gallery keeps the shared v2 database and displays complete images', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('camera-media-store-v76.js') < html.indexOf('home-camera-recent-v81.js'));
  const store = read('data/js/camera-media-store-v76.js');
  const gallery = read('data/js/home-camera-recent-v81.js');
  assert.match(store, /const DB_NAME = 'NEO_PRO_CAMERA_MEDIA'/);
  assert.match(store, /const DB_VERSION = 2/);
  assert.match(store, /function readRecent\(/);
  assert.match(gallery, /shared\.readRecent\(HOME_RECENT_LIMIT\)/);
  assert.match(gallery, /location\.origin/);
  assert.match(read('data/css/experience-v82.css'), /object-fit:contain !important/);
});

test('v82 keeps the Infinite World viewport fit rules without changing project storage formats', () => {
  const editor = read('editor.html');
  const fit = read('data/js/editor-recipes-v73.js');
  const app = read('data/js/app.js');
  assert.match(editor, /experience-v82\.css/);
  assert.match(fit, /fitViewToScreen/);
  assert.match(app, /PF_APP_RELEASE='92\.0\.0'/);
  assert.match(app, /PF_EDITOR_PREFS_FORMAT/);
  assert.match(app, /PIXEL_FORGE_ARCHIVE/);
});

test('v82 release metadata and offline shell include the new style and docs', () => {
  const sw = read('sw.js');
  assert.match(sw, /CACHE_NAME = 'pixel-forge-v92\.0\.0'/);
  assert.match(sw, /\.\/data\/css\/studio\.bundle\.css/);
  for (const file of ['data/docs/PROJECT_DOCUMENTATION_v88.md','data/docs/README_JA.md']) {
    assert.ok(fs.existsSync(path.join(root, file)), file);
    assert.ok(sw.includes('./' + file), file + ' cached as optional documentation');
  }
  assert.match(read('manifest.webmanifest'), /PIXEL FORGE STUDIO v92\.0/);
});
