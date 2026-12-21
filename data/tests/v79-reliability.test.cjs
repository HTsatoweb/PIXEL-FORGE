const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
require('./bundle-test-compat.cjs');

const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const app = read('data/js/app.js');
const camera = read('data/camera/index.html');
const reliability = read('data/js/camera-reliability-v79.js');
const css = read('data/css/experience-v79.css');
const home = read('data/js/home-camera-recent-v76.js');
const homeV81 = read('data/js/home-camera-recent-v81.js');
const interop = read('data/js/interop-precision-v72.js');
const store = read('data/js/camera-media-store-v76.js');
const sw = read('sw.js');

test('infinite-world Fit View fits the active work window without changing world data', () => {
  const start = app.indexOf('function setViewCenter(){');
  const end = app.indexOf('\nfunction displayDpr()', start);
  assert.ok(start >= 0 && end > start, 'setViewCenter helper exists');
  const sandbox = {
    stage: { getBoundingClientRect: () => ({ width: 800, height: 600 }), clientWidth: 800, clientHeight: 600 },
    state: { width: 1600, height: 1000, zoom: .2, panX: 0, panY: 0 },
    pfInfiniteWorld: { enabled: true, initialized: true },
    isPixelWorkspace: () => false,
    updateZoom: () => {}, Math, Number
  };
  vm.createContext(sandbox);
  vm.runInContext(app.slice(start, end) + '\nthis.fit = setViewCenter;', sandbox);
  assert.equal(sandbox.fit(), true);
  assert.ok(Math.abs(sandbox.state.zoom - .48125) < 1e-9);
  assert.ok(Math.abs(sandbox.state.panX - 15) < 1e-9);
  assert.ok(Math.abs(sandbox.state.panY - 59.375) < 1e-9);
  assert.match(app, /active working window to the full stage/);
});

test('camera quick readouts wrap into a compact two-row grid instead of clipping horizontally', () => {
  assert.match(css, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(css, /max-height:66px/);
  assert.match(css, /overflow:hidden!important/);
  assert.match(css, /LENS|pf-v69-tune-launcher/);
  assert.match(interop, /LENS <b id="pfV69ZoomValue">1\.0×<\/b>/);
  assert.match(interop, /D-ZOOM/);
  assert.match(interop, /AF-C FAST/);
  assert.match(interop, /FOCUS/);
  assert.match(interop, /SCENE 500/);
});

test('photo preview and Home thumbnails preserve all corners with contain sizing', () => {
  assert.match(css, /\.pf-recent-camera-card img[\s\S]*?object-fit:contain!important/);
  assert.match(css, /\.media-card img[\s\S]*?object-fit:contain!important/);
  assert.match(home, /createObjectURL\(item\.blob\)/);
});

test('camera controls schedule saves while editing and flush immediately on change/navigation', () => {
  assert.match(reliability, /document\.addEventListener\('input', saveSoon, true\)/);
  assert.match(reliability, /document\.addEventListener\('change', saveNow, true\)/);
  assert.match(reliability, /prefs\?\.flush\?\./);
  assert.match(reliability, /window\.addEventListener\('pagehide'/);
  assert.match(camera, /cameraAutosaveTimerV76=setInterval\(\(\)=>\{saveCameraCheckpointV76\(true\)/);
  assert.match(camera, /location\.href='\.\.\/\.\.\/index\.html'/);
});

test('capture is persisted before gallery insertion and Home reads the shared database', () => {
  const persist = camera.indexOf('async function persistMedia(item,blob)');
  const add = camera.indexOf('async function addMedia(item,options={})', persist);
  assert.ok(persist >= 0 && add > persist);
  const insertion = camera.indexOf('gallery.unshift(record)', add);
  const persisted = camera.indexOf('await persistMedia(record,item.blob)', add);
  assert.ok(persisted >= 0 && insertion > persisted);
  assert.match(store, /const DB_NAME = 'NEO_PRO_CAMERA_MEDIA'/);
  assert.match(homeV81, /shared\.readRecent\(HOME_RECENT_LIMIT\)/);
  assert.match(homeV81, /location\.origin/);
});

test('all runtime pages load the v79 override and service worker caches the new runtime assets', () => {
  assert.match(read('index.html'), /data\/css\/experience-v79\.css/);
  assert.match(read('editor.html'), /data\/css\/experience-v79\.css/);
  assert.match(camera, /\.\.\/css\/experience-v79\.css/);
  assert.match(camera, /camera-reliability-v79\.js/);
  assert.match(sw, /pixel-forge-v90\.0\.0/);
  assert.match(sw, /data\/css\/experience-v79\.css/);
  assert.match(sw, /data\/js\/camera-reliability-v79\.js/);
  for (const rel of ['data/css/experience-v79.css', 'data/js/camera-reliability-v79.js']) {
    assert.ok(fs.existsSync(path.join(root, rel)), `${rel} exists`);
  }
});

test('camera three-second checkpoint does not automatically take photographs', () => {
  assert.match(camera, /saveCameraCheckpointV76\(true\)/);
  assert.doesNotMatch(camera, /setInterval\([^\n]*(?:capturePhoto|takePhoto|shutter)/i);
  assert.match(camera, /3-second camera autosave failed/);
});
