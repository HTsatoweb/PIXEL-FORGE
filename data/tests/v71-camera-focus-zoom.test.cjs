const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('D-ZOOM is clamped, persisted and restored before camera controls initialize', () => {
  const interop = read('data/js/interop-precision-v72.js');
  assert.match(interop, /localStorage\.getItem\('neoProDigitalZoomV72'\) \?\? localStorage\.getItem\('neoProDigitalZoomV71'\) \?\? localStorage\.getItem\('neoProDigitalZoomV70'\)/);
  assert.match(interop, /window\.PF_DIGITAL_ZOOM_V72\s*=\s*Number\.isFinite\(savedZoom\)/);
  assert.match(interop, /Math\.max\(1, Math\.min\(6, Math\.round\(Number\(value\) \* 10\) \/ 10\)\)/);
  assert.match(interop, /\[1, 1\.5, 2, 3, 4, 6\]/);
  assert.match(interop, /localStorage\.setItem\('neoProDigitalZoomV72'/);
});

test('electronic zoom affects the live preview and the saved photo, not native unprocessed capture', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /function applyPreviewTransform\(\)[\s\S]*PF_DIGITAL_ZOOM_V72[\s\S]*scale\(\$\{digitalZoom\}\)/);
  assert.match(camera, /function imageEffectState\(\)\{return Number\(window\.PF_DIGITAL_ZOOM_V72\|\|1\)>1\.001/);
  assert.match(camera, /imageCapture&&\$\('nativePhotoToggle'\)\?\.checked&&!imageEffectState\(\)/);
  assert.match(camera, /const outputCropW=sw,outputCropH=sh/);
  assert.match(camera, /outputCropW\*sizeScale/);
  assert.match(camera, /digitalZoom:Number\(window\.PF_DIGITAL_ZOOM_V72\)\|\|1/);
});

test('video aspect and digital zoom both use a protected Canvas stream path', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /if\(aspect==='source'&&initialDigitalZoom<=1\.001\)return sourceStream/);
  assert.match(camera, /const liveDigitalZoom=Math\.max\(1,Math\.min\(6,Number\(window\.PF_DIGITAL_ZOOM_V72\)\|\|1\)\)/);
  assert.match(camera, /x\.drawImage\(src,sx,sy,cw,ch,0,0,c\.width,c\.height\)/);
  assert.match(camera, /let output=null,outputTrack=null,manualFrames=false;[\s\S]*output=c\.captureStream\(0\);outputTrack=output\.getVideoTracks\(\)\[0\];manualFrames=typeof outputTrack\?\.requestFrame==='function'/);
  assert.match(camera, /requestVideoFrameCallback|cancelVideoFrameCallback/);
  assert.match(camera, /requestFrame\(\)/);
  assert.match(camera, /if\(\$\('videoOutputAspect'\)\.value!=='source'\|\|Number\(window\.PF_DIGITAL_ZOOM_V72\|\|1\)>1\.001\)\{try\{videoSourceStream=await videoCreateAspectStream\(videoSourceStream\)/);
  assert.match(camera, /const target=aspect==='source'\?sourceAspect:\(aspect==='16:9'\?16\/9/);
});

test('AF-C FAST really shortens the outer analysis loop and inner AF tracking cadence', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera, /now-lastAFAnalysisAt>\(pageVisible\?\(window\.PF_CAMERA_FAST_AF_ACTIVE\?160:520\):1400\)/);
  assert.match(camera, /analysisInterval=window\.PF_CAMERA_FAST_AF_ACTIVE\?140:500/);
  assert.match(camera, /minInterval=window\.PF_CAMERA_FAST_AF_ACTIVE\?220:700/);
});

test('AF-S, AF-C and manual focus are connected to available camera constraints and report limits', () => {
  const interop = read('data/js/interop-precision-v72.js');
  const camera = read('data/camera/index.html');
  for (const label of ['AF-C','AF-S','MF']) assert.ok(interop.includes(label));
  assert.match(interop, /sourceFocus\?\.disabled/);
  assert.match(interop, /手動フォーカス距離を公開していません/);
  assert.match(camera, /focusMode:native/);
  assert.match(camera, /focusDistance:v/);
  assert.match(camera, /このカメラはfocusModeを公開していません/);
});

test('bottom quick controls remain compact, responsive and close on preview tap', () => {
  const interop = read('data/js/interop-precision-v72.js');
  const css = read('data/css/precision-camera-ui-v72.css');
  for (const key of ['zoom','dzoom','focus','ev','iso','wb']) assert.ok(interop.includes(`data-pf-v69-tune="${key}"`));
  assert.match(interop, /data-pf-v70-action="af-once"/);
  assert.match(interop, /data-pf-v70-action="af-fast"/);
  assert.match(interop, /stage\.addEventListener\('click',[\s\S]*closeTune\(\)/);
  assert.match(css, /\.pf-v69-tune-launcher \{[\s\S]*overflow-x:auto/);
  assert.match(css, /@media \(max-width:820px\), \(pointer:coarse\)/);
  assert.match(css, /@media \(min-width:821px\)/);
});

test('v72 release documentation and service worker all point to the current shared modules', () => {
  const sw = read('sw.js');
  const help = read('help.html');
  assert.match(sw, /pixel-forge-v92.0.0/);
  for (const asset of ['./data/css/precision-camera-ui-v72.css','./data/js/interop-precision-v72.js','./data/docs/CHANGELOG_v78_JA.md','./data/docs/IMPLEMENTATION_SCOPE_v78_JA.md','./data/docs/TEST_RESULTS_v78_JA.md','./data/docs/FILE_MANIFEST_v78.json']) {
    assert.ok(sw.includes(asset), `service worker lists ${asset}`);
    assert.ok(fs.existsSync(path.join(root, asset.slice(2))), `exists ${asset}`);
  }
  assert.match(help, /id="release-v74"/);
  assert.match(help, /D-ZOOM/);
  assert.match(help, /AF-C FAST/);
});
