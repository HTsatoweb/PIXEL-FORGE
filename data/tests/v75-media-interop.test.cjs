const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const pages = ['index.html', 'editor.html', 'help.html', 'data/camera/index.html'];

test('home and camera load one shared IndexedDB media contract before consumers', () => {
  const home = read('index.html');
  const camera = read('data/camera/index.html');
  assert.ok(home.indexOf('camera-media-store-v76.js') < home.indexOf('home-camera-recent-v81.js'));
  assert.ok(camera.indexOf('camera-media-store-v76.js') < camera.indexOf('const pfCameraMediaChannelV75'));
  assert.match(read('data/js/camera-media-store-v76.js'), /const DB_NAME = 'NEO_PRO_CAMERA_MEDIA'/);
  assert.match(read('data/js/camera-media-store-v76.js'), /const DB_VERSION = 2/);
  assert.match(read('data/js/camera-media-store-v76.js'), /createObjectStore\('media', \{ keyPath: 'id' \}\)/);
});

test('shared media adapter normalizes legacy Blob, File, ArrayBuffer and data-URL fields', () => {
  const source = read('data/js/camera-media-store-v76.js');
  for (const field of ['blob','file','mediaBlob','dataBlob','imageBlob','videoBlob','fileData','blobData','dataUrl','dataURL','src']) assert.ok(source.includes(`value.${field}`), field);
  assert.match(source, /raw instanceof ArrayBuffer \|\| ArrayBuffer\.isView\(raw\)/);
  assert.match(source, /raw\.startsWith\('data:'\)/);
  assert.match(source, /value\.capturedAt \?\? value\.created_at/);
});

test('shared media writes resolve only after the IndexedDB transaction commits', () => {
  const source = read('data/js/camera-media-store-v76.js');
  assert.match(source, /tx\.oncomplete = \(\) => resolve\(record\)/);
  assert.match(source, /tx\.onabort = \(\) => reject/);
  assert.match(source, /tx\.onerror = \(\) => reject/);
});

test('camera broadcasts media-saved only after persistent commit and marks memory-only captures separately', () => {
  const camera = read('data/camera/index.html');
  const add = camera.slice(camera.indexOf('async function addMedia'), camera.indexOf('function scheduleLibraryStats'));
  assert.match(add, /if\(persistenceMode==='indexeddb'\)/);
  assert.match(add, /type:'media-saved'/);
  assert.match(add, /type:'media-memory-only'/);
  const memoryBranch = add.slice(add.indexOf("type:'media-memory-only'"));
  assert.doesNotMatch(memoryBranch, /type:'media-saved'/);
});

test('camera retries IndexedDB persistence and gives a clear temporary-memory warning', () => {
  const camera = read('data/camera/index.html');
  const persist = camera.slice(camera.indexOf('async function persistMedia'), camera.indexOf('async function readMediaBlob'));
  assert.match(persist, /for\(let attempt=0;attempt<2;attempt\+\+\)/);
  assert.match(persist, /mediaPersistence='memory-fallback'/);
  assert.match(persist, /一時メモリ保存/);
  assert.match(camera, /gallery\.some\(item=>item\.storageMode==='memory'\|\|item\.meta\?\.storageWarning==='memory-only'\)/);
});

test('home renders the gallery above the artwork library and exposes IndexedDB diagnostics', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('id="pfCameraRecentSection"') < html.indexOf('id="librarySection"'));
  assert.match(html, /id="pfCameraRecentStoreStatus"/);
  const home = read('data/js/home-camera-recent-v76.js');
  assert.match(home, /shared\.readRecent\(12\)/);
  assert.match(home, /getStore\(\)\?\.diagnostics\?\.\(\)/);
  assert.match(home, /DB \$\{total\}件/);
  assert.match(home, /Blob形式/);
});

test('home queues another render if a camera-save notification arrives during the current read', () => {
  const home = read('data/js/home-camera-recent-v76.js');
  assert.match(home, /rerenderRequested\s*=\s*true/);
  assert.match(home, /while\s*\(rerenderRequested\s*&&\s*!disposed\)/);
  assert.match(home, /media-saved/);
});

test('home reconnects the shared database after a bfcache page restore', () => {
  const home = read('data/js/home-camera-recent-v76.js');
  assert.match(home, /window.addEventListener\('pagehide',[\s\S]*?store.close/);
  assert.match(home, /window.addEventListener\('pageshow',[\s\S]*?connectChannels\(\)/);
});

test('camera settings are debounced, flushed on lifecycle transitions and report failed persistence', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /setTimeout\(flushCameraPrefsV75,80\)/);
  assert.match(camera, /visibilitychange.*flushCameraPrefsV75/s);
  assert.match(camera, /pagehide.*flushCameraPrefsV75/s);
  assert.match(camera, /PF_CAMERA_PREFS_STORAGE_ERROR_V75/);
  assert.match(camera, /撮影設定の保存に失敗しました/);
});

test('camera UI remains separated into independent top, adjustment and shutter rows', () => {
  const css = read('data/css/experience-v75.css');
  const css76 = read('data/css/experience-v76.css');
  assert.match(css, /grid-template-rows:minmax\(34px,auto\) minmax\(0,1fr\) minmax\(36px,auto\) minmax\(62px,auto\)/);
  assert.match(css, /\.pf-v68-camera-toprow[\s\S]*?\.pf-v69-tune-launcher[\s\S]*?\.pf-v68-camera-bottomrow/);
  assert.match(css, /@media \(max-height:600px\)/);
  assert.match(css76, /--pf-v76-tune-bottom/);
  assert.match(css76, /--pf-v76-popover-bottom/);
});

test('editor full-view fitting resizes the infinite-world active window to the stage', () => {
  const editor = read('data/js/app.js');
  const dock = read('data/js/editor-recipes-v73.js');
  assert.match(editor, /active working window to the full stage/);
  assert.match(editor, /state\.zoom=Math\.max\(\.02,Math\.min\(limit,fitZoom\)\)/);
  assert.doesNotMatch(editor, /pfInfiniteWorld\.enabled&&pfInfiniteWorld\.initialized/);
  assert.match(dock, /new ResizeObserver/);
  assert.match(dock, /visualViewport\?\.addEventListener\('resize'/);
  assert.match(dock, /fitViewToScreen/);
});

test('service worker caches the current media contract and release documentation', () => {
  const sw = read('sw.js');
  assert.match(sw, /pixel-forge-v90\.0\.0/);
  assert.match(sw, /\.\/data\/js\/camera-media-store-v76\.js/);
  assert.match(sw, /\.\/data\/js\/camera-recovery-v76\.js/);
  assert.match(sw, /\.\/data\/docs\/FILE_MANIFEST_v83\.json/);
  assert.doesNotMatch(sw, /FILE_MANIFEST_v74\.json/);
});

test('all entry HTML files include the v75 repair stylesheet', () => {
  for (const page of pages) assert.match(read(page), /experience-v76\.css/, page);
});
