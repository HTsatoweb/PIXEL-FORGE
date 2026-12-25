const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v81 home loads the incremental gallery after the shared v2 camera store', () => {
  const html = read('index.html');
  const storeAt = html.indexOf('camera-media-store-v76.js');
  const galleryAt = html.indexOf('home-camera-recent-v81.js');
  assert.ok(storeAt >= 0 && galleryAt > storeAt);
  const gallery = read('data/js/home-camera-recent-v81.js');
  assert.match(gallery, /PF_CAMERA_MEDIA_STORE_V76\s*\|\|\s*window\.PF_CAMERA_MEDIA_STORE_V75/);
  assert.match(gallery, /readRecent\(HOME_RECENT_LIMIT\)/);
  assert.match(gallery, /const cards = new Map\(\)/);
  assert.match(gallery, /URL\.createObjectURL\(item\.blob\)/);
  assert.match(gallery, /URL\.revokeObjectURL\(record\.url\)/);
  assert.match(gallery, /for \(const node of orderedNodes\) grid\.append\(node\)/);
  assert.doesNotMatch(gallery, /function clearUrls\(/);
  assert.match(gallery, /render\(true\)/);
});

test('v81 camera autosave flushes only dirty preferences while preserving the 3-second recovery checkpoint', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /const prefsSaved=typeof flushCameraPrefsV75==='function'\?flushCameraPrefsV75\(\)/);
  assert.match(camera, /cameraAutosaveTimerV76=setInterval\(\(\)=>\{saveCameraCheckpointV76\(true\)/);
  assert.match(camera, /localStorage\.setItem\('PF_CAMERA_CHECKPOINT_V76'/);
  assert.match(camera, /flushCameraPrefsV75\(\)===false/);
});

test('v81 camera visual analytics are reduced in hidden tabs without stopping capture/recovery', () => {
  const camera = read('data/camera/index.html');
  const frame = camera.slice(camera.indexOf('function onVideoFrame(now)'), camera.indexOf('function drawHistogram()'));
  assert.match(frame, /const pageVisible=document\.visibilityState!=='hidden'/);
  assert.match(frame, /pageVisible&&\$\('histogramToggle'\)/);
  assert.match(frame, /pageVisible&&\$\('zebraToggle'\)/);
  assert.match(frame, /capturePreRollFrame\(now\)/);
  assert.match(frame, /checkMotionRelease\(now\)/);
  assert.match(camera, /PF_CAMERA_ZEBRA_SOURCE_V81/);
  assert.match(camera, /zc\.putImageData\(overlay,0,0\)/);
  assert.doesNotMatch(camera.slice(camera.indexOf('function drawZebra()'), camera.indexOf('function makeBlob(')), /zc\.stroke\(\)/);
});

test('v81 editor reports subpixel coordinates without throttling stylus stroke samples', () => {
  const app = read('data/js/app.js');
  assert.match(app, /function scheduleCoordinateReadoutV81\(point\)/);
  assert.match(app, /requestAnimationFrame\(\(\)=>\{/);
  assert.match(app, /toFixed\(2\)/);
  assert.match(app, /const minSampleGap=Math\.max\(\.035,Math\.min\(\.8,/);
  assert.match(app, /getCoalescedEvents\?\.\(\)/);
  assert.match(app, /PF_APP_RELEASE='92\.0\.0'/);
});

test('v81 service worker precaches the new home runtime and uses a new cache namespace', () => {
  const sw = read('sw.js');
  assert.match(sw, /CACHE_NAME = 'pixel-forge-v92\.0\.0'/);
  assert.match(sw, /\.\/data\/js\/home-camera-recent-v81\.js/);
  assert.ok(fs.existsSync(path.join(root, 'data/js/home-camera-recent-v81.js')));
});
