const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const countFiles = dir => fs.readdirSync(path.join(root, dir), {withFileTypes:true}).reduce((sum,item)=>sum+(item.isDirectory()?countFiles(path.posix.join(dir,item.name)):1),0);

test('v88 keeps the complete data folder at or below the 90-file target', () => {
  const count = countFiles('data');
  assert.ok(count <= 90, `data folder has ${count} files`);
});

test('v88 home/editor/camera routes load consolidated runtime bundles only once', () => {
  for (const page of ['index.html','editor.html']) {
    const html = read(page);
    const css = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(m=>m[1]).filter(x=>x.includes('studio.bundle.css'));
    const js = [...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(m=>m[1]).filter(x=>x.includes('studio-')&&x.includes('.bundle.js'));
    assert.equal(css.length,1,`${page} has one consolidated stylesheet`);
    assert.equal(js.length,1,`${page} has one consolidated script`);
  }
  const camera = read('data/camera/index.html');
  assert.match(camera,/camera\.bundle\.css/);
  assert.match(camera,/camera-prelude\.bundle\.js/);
  assert.match(camera,/camera-extensions\.bundle\.js/);
});

test('v88 exposes all editor tools and imports regardless of selected workspace', () => {
  const editor = read('data/js/studio-editor.bundle.js');
  const home = read('data/js/studio-home.bundle.js');
  assert.match(home,/function filterTools\(cfg\)\{\/\* Workspace modes may reorganize panels, but must never remove access to tools or imports\./);
  assert.match(editor,/function filterTools\(cfg\)\{\/\* Workspace modes may reorganize panels, but must never remove access to tools or imports\./);
  const filter = editor.match(/function filterTools\(cfg\)\{([\s\S]*?)\}\s*function filterPanels/)[1];
  assert.match(filter,/querySelectorAll\('#leftbar \[data-tool\],#mobileDock \[data-mobile-tool\]'\)/);
  assert.match(filter,/\$\('importBtn'\)\?\.classList\.remove/);
  assert.match(filter,/\$\('psdImportBtn'\)\?\.classList\.remove/);
  assert.doesNotMatch(filter,/\.classList\.toggle\('pf-mode-tool-hidden'/);
});

test('v88 animation workspace has timeline creation, playback and actual export handlers', () => {
  const html = read('editor.html');
  const app = read('data/js/studio-editor.bundle.js');
  for (const id of ['frameAdd','frameDuplicate','frameDelete','frameMoveLeft','frameMoveRight','animationPlay','animationFps','animationLoopMode','animationExport','animationPNGExport','animationSpriteExport']) {
    assert.match(html,new RegExp(`id="${id}"`),`${id} is present in editor UI`);
  }
  for (const fn of ['exportAnimationWebM','exportAnimationPNGSequence','exportAnimationSpriteSheet']) assert.match(app,new RegExp(`(?:async )?function ${fn}\\(`),`${fn} exists`);
  assert.match(app,/\$\('animationExport'\)\.onclick=exportAnimationWebM/);
  assert.match(app,/toolbarButton\('WebM動画を書き出し','frame-export'\)/);
  assert.doesNotMatch(app,/toolbarButton\('GIF\/WebM書き出し','frame-export'\)/, 'do not label a WebM-only action as GIF export');
  assert.match(app,/\$\('animationPNGExport'\)\?\.addEventListener\('click',exportAnimationPNGSequence\)/);
  assert.match(app,/\$\('animationSpriteExport'\)\?\.addEventListener\('click',exportAnimationSpriteSheet\)/);
  assert.match(app,/key === 'animation'|key==='animation'/);
});

test('v88 camera burst and interval capture use a timer independent of incoming camera frames', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera,/function startCaptureTicker\(session\)\{[\s\S]*?captureTimerId=setInterval\(/);
  assert.match(camera,/captureFromVideo\(session,\{source:'timer-screenshot'\}\)/);
  assert.match(camera,/タイマー連写中（カメラFPSとは独立）/);
  assert.match(camera,/function stopCaptureTicker\(\)/);
  assert.match(camera,/function stopCapture\(\)\{stopCaptureTicker\(\)/);
});

test('v88 video transform renders on input frames and throttles the fallback to requested FPS', () => {
  const camera = read('data/camera/index.html');
  assert.match(camera,/output=c\.captureStream\(0\)/);
  assert.match(camera,/outputTrack\.requestFrame\(\)/);
  assert.match(camera,/requestVideoFrameCallback/);
  assert.match(camera,/now-lastFallbackDraw>=1000\/fps/);
  assert.match(camera,/now-lastVideoFrameAt>=1000\/fps/);
  assert.match(camera,/src\.currentTime!==lastSourceTime/);
});

test('v88 camera and Home both expose single-file and full-library exports', () => {
  const camera = read('data/camera/index.html');
  const home = read('data/js/studio-home.bundle.js');
  assert.match(camera,/async function downloadItem\(item\)/);
  assert.match(camera,/save\.className='download'/);
  assert.match(home,/id="pfCameraRecentDownloadAll"|pfCameraRecentDownloadAll/);
  assert.match(home,/async function loadAllRecords\(\)/);
  assert.match(home,/shared\.readAll\(\)/);
  for (const source of [read('data/js/camera-prelude.bundle.js'),home]) {
    const readAll = source.match(/async function readAll\(\)\s*\{([\s\S]*?)\n  (?:async )?function (?:countStore|openDB|safeMediaName)/)?.[1] || '';
    assert.ok(readAll.includes('candidatesDb = descriptions.filter'), 'readAll scans compatible legacy databases');
    assert.doesNotMatch(readAll,/candidatesDb[^;]*\.slice\(0,\s*6\)/,'bulk export has no six-database scan cap');
  }
  assert.match(home,/async function exportAllHomeMedia\(\)/);
  assert.match(home,/writeHomeZipToFile\(records,writable\)/);
  assert.match(home,/function homeZipEnd\(/);
});

test('v89 camera settings shortcut opens the real camera settings drawer directly', () => {
  const js = read('data/js/camera-extensions.bundle.js');
  assert.match(js,/const api = window\.PF_CAMERA_SETTINGS_DRAWER/);
  assert.match(js,/if \(typeof api\?\.open === 'function'\) \{ api\.open\(\); return true; \}/);
  assert.match(js,/PF_CAMERA_OPEN_SETTINGS_V89/);
  assert.doesNotMatch(js,/PF_GLOBAL_SETTINGS\?\.open/);
});

test('v88 mobile and desktop layouts keep tool access and camera settings within their viewport', () => {
  const css = read('data/css/studio.bundle.css');
  const cameraCss = read('data/css/camera.bundle.css');
  assert.match(css,/@media\(max-width:760px\)/);
  assert.match(css,/#mobileDock\s*\{/);
  assert.match(css,/#leftbar\s*\{/);
  assert.match(css,/@media\(min-width:761px\)/);
  assert.match(cameraCss,/@media\(max-width:850px\)/);
  assert.match(cameraCss,/#pfGlobalPanel/);
});
