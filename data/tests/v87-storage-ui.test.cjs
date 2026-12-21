const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v87 starts with no artificial virtual-card cap but documents the browser quota', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /<option value="0" selected>容量制限なし（ブラウザ保存容量内）/);
  assert.match(camera, /const MEDIA_DEFAULTS=.*capacityGB:0/);
  assert.match(camera, /function mediaCapacityBytes\(\)\{const gb=Number\(\$\('mediaCapacityGB'\)\?\.value\?\?0\)/);
  assert.match(camera, /実際のブラウザー保存容量は別途適用/);
});

test('v87 includes non-destructive one-click virtual-card repair and storage diagnostics', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /id="mediaRepairCapacityBtn"/);
  assert.match(camera, /function mediaRepairCapacitySettings\(\)/);
  assert.match(camera, /既存写真は変更・削除していません/);
  assert.match(camera, /id="retryStorageCheckBtn"/);
  assert.match(camera, /async function mediaRefreshStorageDiagnostics\(\)/);
  assert.match(camera, /navigator\.storage\?\.estimate/);
});

test('v87 settings API opens directly and exposes state', () => {
  const settings = read('data/js/global-settings-v72.js');
  assert.match(settings, /open:\(\)=>\{const panel=\$\('pfGlobalPanel'\),toggle=\$\('pfGlobalToggle'\);if\(!panel\|\|!toggle\)return false;panel\.hidden=false/);
  assert.match(settings, /isOpen:\(\)=>\{const panel=\$\('pfGlobalPanel'\);return !!panel&&!panel\.hidden/);
});

test('v87 Home gallery provides incremental reveal while preserving the 200-item adapter limit', () => {
  const home = read('data/js/home-camera-recent-v81.js');
  const index = read('index.html');
  const store = read('data/js/camera-media-store-v76.js');
  assert.match(home, /HOME_RECENT_STEP = 48/);
  assert.match(home, /HOME_RECENT_MAX = 200/);
  assert.match(home, /pfCameraRecentMore/);
  assert.match(index, /id="pfCameraRecentMore"/);
  assert.match(store, /Math\.min\(200/);
});

test('v87 responsive stylesheet is loaded and precached by the updated release', () => {
  const sw = read('sw.js');
  const css = read('data/css/experience-v87.css');
  for (const file of ['index.html','editor.html','data/camera/index.html']) assert.match(read(file), /experience-v87\.css/);
  assert.match(sw, /pixel-forge-v90\.0\.0/);
  assert.match(sw, /\.\/data\/css\/experience-v87\.css/);
  assert.match(css, /@media\(max-width:520px\)/);
});
