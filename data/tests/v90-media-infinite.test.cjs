const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v90 home gallery exposes visible selection and explicit download controls', () => {
  const html = read('index.html');
  const home = read('data/js/studio-home.bundle.js');
  for (const id of ['pfCameraRecentSelectVisible','pfCameraRecentClearSelection','pfCameraRecentDownloadSelected','pfCameraRecentSelectedCount','pfCameraRecentDownloadReady']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(home, /const selectedKeys = new Set\(\)/);
  assert.match(home, /async function exportSelectedHomeMedia\(\)/);
  assert.match(home, /function updateHomeSelectionUI\(\)/);
});

test('v90 home photo download is a real user-activated download link, not a delayed synthetic click', () => {
  const home = read('data/js/studio-home.bundle.js');
  assert.match(home, /saveButton\.href = url/);
  assert.match(home, /saveButton\.download = safeMediaName/);
  const start = home.indexOf('async function exportHomeMedia(');
  const end = home.indexOf('async function getDiagnostics(', start);
  const block = home.slice(start, end);
  assert.match(block, /showHomeDownloadReady\(blob, filename, records\.length\)/);
  assert.doesNotMatch(block, /a\.click\(\)/);
});

test('v90 home ZIP fallback provides a visible link after asynchronous generation', () => {
  const home = read('data/js/studio-home.bundle.js');
  assert.match(home, /function showHomeDownloadReady\(blob, filename, countValue\)/);
  assert.match(home, /link\.download = filename/);
  assert.match(home, /readyNode\.hidden = false/);
  assert.match(read('data/css/studio.bundle.css'), /\.pf-home-download-ready-link/);
});

test('v90 camera photo and ZIP saves expose an explicit browser download link on fallback', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /id="cameraDownloadReady"/);
  assert.match(camera, /function showCameraDownloadReady\(/);
  assert.match(camera, /showCameraDownloadReady\(blob,filename/);
  assert.match(camera, /showCameraDownloadReady\(zip,zipName/);
  assert.match(camera, /link\.download=String\(name/);
});

test('v90 infinite canvas expands its active work window to the visible stage', () => {
  const editor = read('data/js/studio-editor.bundle.js');
  assert.match(editor, /async function pfExpandInfiniteWorldToViewport\(\)/);
  assert.match(editor, /rect\.width\/zoom/);
  assert.match(editor, /rect\.height\/zoom/);
  assert.match(editor, /pfWorldTileKeysFor\(nextOriginX,nextOriginY,nextWidth,nextHeight\)/);
  assert.match(editor, /pfShiftHistoryWindow\(left,top\);pfShiftTransientState\(left,top\)/);
  assert.match(editor, /expandInfiniteCanvasToViewport:pfExpandInfiniteWorldToViewport/);
});

test('v90 editor viewport controls expose infinite-workspace expansion on touch and desktop', () => {
  const editor = read('data/js/studio-editor.bundle.js');
  const css = read('data/css/studio.bundle.css');
  assert.match(editor, /data-act="world-grow"/);
  assert.match(editor, /case 'world-grow': api\.expandInfiniteCanvasToViewport/);
  assert.match(css, /#pfV73EditorViewDock \[data-act="world-grow"\]/);
  assert.match(css, /@media\(max-width:760px\),\(pointer:coarse\)/);
});

test('v90 camera and home ZIP fallback wording does not falsely claim a download has started', () => {
  const home = read('data/js/studio-home.bundle.js');
  const camera = read('data/camera/index.html');
  assert.match(home, /表示された「ZIPを保存する」を押してください/);
  assert.match(camera, /表示された保存ボタンを押してください/);
  assert.doesNotMatch(home, /ZIPダウンロードを開始しました/);
});

test('v90 release and service-worker cache are versioned and data remains below 90 files', () => {
  const sw = read('sw.js');
  assert.match(sw, /pixel-forge-v92\.0\.0/);
  assert.match(read('data/js/studio-home.bundle.js'), /PF_APP_RELEASE='92\.0\.0'/);
  assert.match(read('data/js/studio-editor.bundle.js'), /PF_APP_RELEASE='92\.0\.0'/);
  const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).reduce((n,x)=>n+(x.isDirectory()?walk(path.join(dir,x.name)):1),0);
  assert.ok(walk(path.join(root,'data')) <= 90);
});
