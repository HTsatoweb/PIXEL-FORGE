const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v86 camera now loads the shared settings dock exactly once and wires the quick button', () => {
  const camera = read('data/camera/index.html');
  const settingsLoads = camera.match(/<script src="\.\.\/js\/camera-prelude\.bundle\.js"/g) || [];
  assert.equal(settingsLoads.length, 1);
  assert.match(camera, /id="pfCameraSettingsQuick"/);
  assert.match(camera, /id="pfCameraSettingsQuick"/);
  const cameraExtensions = read('data/js/camera-extensions.bundle.js');
  assert.match(cameraExtensions, /PF_CAMERA_SETTINGS_DRAWER/);
  assert.match(cameraExtensions, /PF_CAMERA_OPEN_SETTINGS_V89/);
  assert.match(cameraExtensions, /typeof api\?\.open === 'function'/);
  assert.doesNotMatch(cameraExtensions, /PF_GLOBAL_SETTINGS\?\.open/);
  assert.match(read('data/js/global-settings-v72.js'), /function createDock\(\)/);
  assert.match(read('data/js/global-settings-v72.js'), /管理者への許可依頼文をコピー/);
});

test('v86 preserves the v2 camera database while allowing larger recent-media reads and local-file import', () => {
  const store = read('data/js/camera-media-store-v76.js');
  const home = read('data/js/home-camera-recent-v81.js');
  const camera = read('data/camera/index.html');
  assert.match(store, /const DB_VERSION = 2/);
  assert.match(store, /Math\.min\(200/);
  assert.match(home, /const HOME_RECENT_STEP = 48/);
  assert.match(home, /readDirectDatabase\(HOME_RECENT_LIMIT\)/);
  assert.match(home, /resolve\(out\.slice\(0, HOME_RECENT_LIMIT\)\)/);
  assert.match(camera, /id="importMediaBtn"/);
  assert.match(camera, /async function importMediaFiles\(files\)/);
  assert.match(camera, /skipCardGate:true/);
});

test('v86 opens native file/save pickers before asynchronous ZIP preparation and routes multi-select to ZIP', () => {
  const camera = read('data/camera/index.html');
  const zipStart = camera.indexOf('async function exportZip(');
  const zipEnd = camera.indexOf('\nfunction renderFeatures', zipStart);
  const zip = camera.slice(zipStart, zipEnd);
  assert.ok(zip.indexOf('showSaveFilePicker') < zip.indexOf('await zipFileList(items)'));
  assert.match(camera, /if\(selected\.length===1\)\{await downloadItem\(selected\[0\]\);return\}\s*await exportZip\('selected',selected\)/);
  assert.match(camera, /async function downloadItem\(item\)/);
  assert.match(camera, /showSaveFilePicker/);
});

test('v86 responsive stylesheet and offline cache are included in all main entry points', () => {
  const css = read('data/css/camera.bundle.css');
  const sw = read('sw.js');
  assert.match(css, /@media\(max-width:850px\)/);
  assert.match(css, /height:auto!important;min-height:64px/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  for (const file of ['index.html', 'editor.html']) assert.match(read(file), /studio\.bundle\.css/);
  assert.match(read('data/camera/index.html'), /camera\.bundle\.css/);
  assert.match(sw, /pixel-forge-v90\.0\.0/);
  assert.match(sw, /\.\/data\/css\/camera\.bundle\.css/);
  assert.match(read('data/js/app.js'), /PF_APP_RELEASE='90\.0\.0'/);
});

test('v86 does not contain a filter bypass and keeps the existing database version unchanged', () => {
  const settings = read('data/js/global-settings-v72.js');
  const store = read('data/js/camera-media-store-v76.js');
  assert.match(settings, /制限の回避は行わず/);
  assert.match(settings, /管理者に利用許可を依頼/);
  assert.match(store, /const DB_VERSION = 2/);
  assert.doesNotMatch(settings, /disableFilter|bypassFilter|circumventFilter/i);
});
