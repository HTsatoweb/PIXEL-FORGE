const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const countFiles = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).reduce((n, entry) => n + (entry.isDirectory() ? countFiles(path.posix.join(dir, entry.name)) : 1), 0);

test('v89 camera startup does not require a rear/environment camera and has an unconstrained fallback', () => {
  const camera = read('data/camera/index.html');
  const start = camera.slice(camera.indexOf('async function startCamera(){'), camera.indexOf('\nfunction updateStabNativeStatus'));
  assert.match(start, /facingMode:\{ideal:facing\}/);
  assert.match(start, /constraints:true/);
  assert.match(start, /deviceId:\{exact:selectedDeviceId\}/);
  assert.doesNotMatch(start, /facingMode:\s*\{\s*exact\s*:/);
  assert.match(start, /name==='NotFoundError'/);
  assert.match(start, /カメラ入力が見つかりません/);
  assert.match(start, /name==='NotAllowedError'/);
  assert.match(start, /name==='NotReadableError'/);
  assert.match(start, /stream\.getTracks\(\)\.forEach\(t=>t\.stop\(\)\)/);
});

test('v89 camera settings button opens the camera settings drawer, not the global theme settings', () => {
  const html = read('data/camera/index.html');
  const js = read('data/js/camera-extensions.bundle.js');
  const css = read('data/css/camera.bundle.css');
  assert.match(html, /id="pfCameraSettingsQuick"[^>]*aria-label="カメラ設定"/);
  assert.match(js, /window\.PF_CAMERA_SETTINGS_DRAWER = Object\.freeze/);
  assert.match(js, /const api = window\.PF_CAMERA_SETTINGS_DRAWER/);
  assert.match(js, /api\.open\(\)/);
  assert.doesNotMatch(js, /PF_GLOBAL_SETTINGS\?\.open/);
  assert.match(css, /\.pf-v69-camera-drawer:not\(\[hidden\]\)[\s\S]*?display:block!important/);
  assert.match(css, /\.pf-v69-drawer-scroll>aside>:is\(\.panel,\.workflow-panel,\.studio-box\)[\s\S]*?display:block!important/);
  assert.match(css, /#pfCameraSettingsQuick[\s\S]*?display:inline-flex!important/);
});

test('v89 burst capture remains timer-driven and does not depend on camera frame callbacks', () => {
  const camera = read('data/camera/index.html');
  const ticker = camera.slice(camera.indexOf('function startCaptureTicker'), camera.indexOf('function stopCapture(){'));
  assert.match(ticker, /setInterval\(/);
  assert.match(ticker, /captureFromVideo\(session,\{source:'timer-screenshot'\}\)/);
  assert.doesNotMatch(ticker, /requestVideoFrameCallback\s*\(/);
});

test('v89 video processing is FPS-throttled and requests output frames only when a source frame is available', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /requestVideoFrameCallback/);
  assert.match(camera, /now-lastFallbackDraw>=1000\/fps/);
  assert.match(camera, /now-lastVideoFrameAt>=1000\/fps/);
  assert.match(camera, /outputTrack\.requestFrame\(\)/);
});

test('v89 GPU renderer uses WebGPU and WebGL2 presentation with Canvas 2D fallback and a visible settings panel', () => {
  const gpu = read('data/js/gpu-renderer-v89.js');
  const editor = read('editor.html');
  const css = read('data/css/studio.bundle.css');
  const sw = read('sw.js');
  assert.match(gpu, /navigator\.gpu\?\.requestAdapter/);
  assert.match(gpu, /getContext\('webgpu'/);
  assert.match(gpu, /getContext\('webgl2'/);
  assert.match(gpu, /restoreCanvas2D/);
  assert.match(gpu, /copyExternalImageToTexture/);
  assert.match(gpu, /function mountPanel\(/);
  assert.match(gpu, /pf89GpuMode/);
  assert.match(editor, /gpu-renderer-v89\.js/);
  assert.match(css, /\.pf89-gpu-panel\{/);
  assert.match(sw, /\.\/data\/js\/gpu-renderer-v89\.js/);
});

test('v89 metadata and data folder size are internally consistent', () => {
  assert.match(read('manifest.webmanifest'), /PIXEL FORGE STUDIO v90\.0/);
  assert.match(read('data/js/studio-editor.bundle.js'), /PF_APP_RELEASE='90\.0\.0'/);
  assert.ok(countFiles('data') <= 90, `data folder has ${countFiles('data')} files`);
});
