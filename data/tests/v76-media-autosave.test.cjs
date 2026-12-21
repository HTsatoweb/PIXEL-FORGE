const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('camera and home load the same v76 store without changing legacy DB v2', () => {
  const home=read('index.html'), camera=read('data/camera/index.html'), store=read('data/js/camera-media-store-v76.js');
  assert.ok(home.indexOf('camera-media-store-v76.js') < home.indexOf('home-camera-recent-v81.js'));
  assert.ok(camera.indexOf('camera-media-store-v76.js') < camera.indexOf('const pfCameraMediaChannelV75'));
  assert.ok(camera.indexOf('camera-recovery-v76.js') < camera.indexOf('const pfCameraMediaChannelV75'));
  assert.match(store,/DB_NAME = 'NEO_PRO_CAMERA_MEDIA'/);
  assert.match(store,/DB_VERSION = 2/);
  assert.match(store,/window\.PF_CAMERA_MEDIA_STORE_V75 = api/);
  assert.match(store,/window\.PF_CAMERA_MEDIA_STORE_V76 = api/);
});

test('home dynamically resolves the shared API and reconnects channels after bfcache restore',()=>{
 const home=read('data/js/home-camera-recent-v76.js');
 assert.match(home,/const getStore = \(\) => window\.PF_CAMERA_MEDIA_STORE_V76 \|\| window\.PF_CAMERA_MEDIA_STORE_V75/);
 assert.match(home,/function connectChannels\(\)/);
 assert.match(home,/window\.addEventListener\('pageshow',[\s\S]*?connectChannels\(\)/);
 assert.match(home,/window\.addEventListener\('pagehide',[\s\S]*?disconnectChannels\(\)/);
 assert.match(home,/rerenderRequested\s*=\s*true/);
});

test('home media compatibility scans same-origin related DBs read-only when current library is short',()=>{
 const store=read('data/js/camera-media-store-v76.js');
 assert.match(store,/indexedDB\.databases\(\)/);
 assert.match(store,/LEGACY_STORE_NAMES/);
 assert.match(store,/readLegacyRecent/);
 assert.match(store,/if \(rows\.length < take\)/);
 assert.doesNotMatch(store,/legacy\.transaction\([^,]+,\s*['"]readwrite/);
});

test('photo commit precedes broadcast and storage-origin checkpoint',()=>{
 const camera=read('data/camera/index.html');
 const store=read('data/js/camera-media-store-v76.js');
 assert.match(store,/tx\.oncomplete = \(\) => resolve\(record\)/);
 const add=camera.slice(camera.indexOf('async function addMedia'),camera.indexOf('function scheduleLibraryStats'));
 assert.ok(add.indexOf('await persistMedia') < add.indexOf("type:'media-saved'"));
 assert.match(add,/PF_CAMERA_LAST_SAVE_V76/);
 assert.match(add,/type:'media-memory-only'/);
});

test('camera settings checkpoint is scheduled every three seconds',()=>{
 const camera=read('data/camera/index.html');
 assert.match(camera,/cameraAutosaveTimerV76=setInterval\(\(\)=>\{saveCameraCheckpointV76\(true\)/);
 assert.match(camera,/localStorage\.setItem\('PF_CAMERA_CHECKPOINT_V76'/);
 assert.match(camera,/writePrefsNowV75\(\)/);
 assert.match(camera,/3000\)/);
});

test('recording chunks are saved to a separate recovery database in ordered transactions',()=>{
 const camera=read('data/camera/index.html'), recovery=read('data/js/camera-recovery-v76.js');
 assert.match(recovery,/PF_CAMERA_RECOVERY_V76/);
 assert.match(recovery,/createObjectStore\('drafts'/);
 assert.match(recovery,/createObjectStore\('chunks'/);
 assert.match(recovery,/createIndex\('draftId'/);
 assert.match(recovery,/async function append\(id, blob, seq\)/);
 assert.match(camera,/requestData\(\)/);
 assert.match(camera,/flushRecordingRecoveryV76\(false\)/);
 assert.match(camera,/type:'video',blob,name,meta:/);
});

test('camera exposes recovery UI and only deletes recovery data after durable media save',()=>{
 const camera=read('data/camera/index.html');
 assert.match(camera,/未完了の録画を復元/);
 assert.match(camera,/復元してライブラリへ/);
 assert.match(camera,/savedRecord\.storageMode==='indexeddb'/);
 assert.match(camera,/PF_CAMERA_RECOVERY_V76\?\.remove/);
});

test('internal same-origin HTML navigation saves settings and finalizes active video first',()=>{
 const camera=read('data/camera/index.html');
 assert.match(camera,/function bindCameraNavigationSaveV76\(\)/);
 assert.match(camera,/target\.origin!==location\.origin/);
 assert.match(camera,/prepareCameraNavigationV76\(\)\.then\(\(\)=>location\.assign\(target\.href\)\)\.catch\(/);
 assert.match(camera,/async function prepareCameraNavigationV76\(\)/);
 assert.match(camera,/await stopCamera\(\)/);
 assert.match(camera,/pfCameraHome[\s\S]*?await prepareCameraNavigationV76\(\)/);
});

test('visibility, beforeunload and pagehide request final checkpoint without conflating photos with timed snapshots',()=>{
 const camera=read('data/camera/index.html'),help=read('help.html');
 assert.match(camera,/visibilitychange[\s\S]*?saveCameraCheckpointV76\(true\)/);
 assert.match(camera,/beforeunload[\s\S]*?writePrefsNowV75\(\)[\s\S]*?requestData/);
 assert.match(camera,/pagehide[\s\S]*?writePrefsNowV75\(\)[\s\S]*?flushRecordingRecoveryV76/);
 assert.match(camera,/3秒ごとに復旧データを保存/);
 assert.match(help,/写真は撮影直後に保存されます/);
});

test('camera tune overlay dynamically respects quick-control row and viewport sizes',()=>{
 const camera=read('data/camera/index.html'),css=read('data/css/experience-v76.css');
 assert.match(camera,/function updateCameraOverlaySpacingV76\(\)/);
 assert.match(camera,/new ResizeObserver\(updateCameraOverlaySpacingV76\)/);
 assert.match(camera,/visualViewport\?\.addEventListener\('resize',updateCameraOverlaySpacingV76/);
 assert.match(css,/--pf-v76-tune-bottom/);
 assert.match(css,/--pf-v76-popover-max-height/);
});

test('HELP explains same-origin media storage and the difference between autosave and interval photography',()=>{
 const help=read('help.html');
 assert.match(help,/id="release-v77-media-recovery"/);
 assert.match(help,/静止画を3秒ごとに自動撮影する機能ではありません/);
 assert.match(help,/localhost:8000/);
});


test('home media store reads legacy object stores and repairs missing blob MIME without writes',()=>{
 const store=read('data/js/camera-media-store-v76.js');
 assert.match(store,/LEGACY_STORE_NAMES = \['media', 'photos', 'photo', 'images', 'gallery'/);
 assert.match(store,/const candidates = \['media', \.\.\.LEGACY_STORE_NAMES/);
 assert.match(store,/sourceStore/);
 assert.match(store,/resolvedMime/);
 assert.match(store,/new Blob\(\[blob\], \{ type: resolvedMime \}\)/);
 assert.match(store,/readLegacyRecent/);
 assert.match(store,/req\.onupgradeneeded = \(\) => \{ try \{ req\.transaction\?\.abort\(\)/);
});

test('camera startup remains usable when a legacy v2 database has no selection store',()=>{
 const camera=read('data/camera/index.html');
 assert.match(camera,/const hasSelection=mediaDb\.objectStoreNames\.contains\('selection'\)/);
 assert.match(camera,/mediaDb\.transaction\(hasSelection\?\['media','selection'\]:'media','readonly'\)/);
 assert.match(camera,/if\(!mediaDb\|\|!mediaDb\.objectStoreNames\.contains\('selection'\)\)\{resolve\(\);return\}/);
 assert.match(camera,/value\.selected=!!selected;cursor\.update\(value\)/);
});

test('home performs one initial gallery render and preview URLs survive background refreshes',()=>{
 const home=read('data/js/home-camera-recent-v76.js');
 assert.equal((home.match(/DOMContentLoaded', render/g)||[]).length,1);
 assert.match(home,/function closePreview\(\)/);
 assert.match(home,/previewUrl = URL\.createObjectURL\(item\.blob\)/);
 assert.match(home,/URL\.revokeObjectURL\(previewUrl\)/);
 assert.match(home,/button\.addEventListener\('click', \(\) => preview\(item\)\)/);
});


test('v77 camera rows use a flex layout rather than competing legacy grid rows',()=>{
 const css=read('data/css/experience-v77.css');
 assert.match(css,/\.pf-v68-camera-overlay\s*\{[\s\S]*?display:flex!important;flex-direction:column!important;justify-content:space-between!important/);
 assert.match(css,/\.pf-v68-camera-toprow\s*\{[\s\S]*?order:0/);
 assert.match(css,/\.pf-v69-tune-launcher\s*\{[\s\S]*?order:1/);
 assert.match(css,/\.pf-v68-camera-bottomrow\s*\{[\s\S]*?order:2/);
 assert.match(css,/\.pf-v69-tune-popover\s*\{[\s\S]*?bottom:var\(--pf-v74-tune-popover-bottom/);
});

test('home can normalize data-url and plain base64 legacy image records',()=>{
 const store=read('data/js/camera-media-store-v76.js');
 assert.ok(store.includes("String(value.type || '')"));
 assert.match(store,/raw\.startsWith\('data:'\)/);
 assert.match(store,/raw.length > 64/);
 assert.match(store,/new Blob\(\[bytes\], \{ type: mime \}\)/);
});

test('legacy object-store lookup is case-insensitive for camel-case galleryItems',()=>{
 const store=read('data/js/camera-media-store-v76.js');
 assert.match(store,/LEGACY_STORE_LOOKUP = new Set\(LEGACY_STORE_NAMES\.map\(name => name\.toLowerCase\(\)\)\)/);
 assert.match(store,/LEGACY_STORE_LOOKUP\.has\(String\(n\)\.toLowerCase\(\)\)/);
});

test('camera selection persistence falls back to the media record when the selection store is absent',()=>{
 const camera=read('data/camera/index.html');
 assert.match(camera,/function dbSetSelected\(id,selected\)[\s\S]*?contains\('selection'\)[\s\S]*?value\.selected=!!selected;store\.put\(value\)/);
});

test('shared media normalizer converts legacy data URLs, base64 and MIME-less image blobs',()=>{
 const vm=require('node:vm'),source=read('data/js/camera-media-store-v76.js');
 const context={window:{dispatchEvent(){}},CustomEvent:class CustomEvent{constructor(type,init){this.type=type;this.detail=init?.detail}},Blob,ArrayBuffer,Uint8Array,TextEncoder,atob,Date,Math,Number,String,Set,Promise,setTimeout,clearTimeout,console};
 vm.runInNewContext(source,context,{timeout:1000});
 const store=context.window.PF_CAMERA_MEDIA_STORE_V76;
 assert.ok(store,'shared media API is exposed');
 const pngBytes=Buffer.alloc(128,7); pngBytes.set([137,80,78,71,13,10,26,10],0);
 const dataUrl=`data:image/png;base64,${pngBytes.toString('base64')}`;
 const fromDataUrl=store.normalizeRecord({type:'photo',name:'legacy.png',dataUrl,createdAt:1700000000});
 assert.equal(fromDataUrl?.blob.type,'image/png');
 assert.equal(fromDataUrl?.type,'photo');
 const fromBase64=store.normalizeRecord({type:'image/png',name:'raw.png',mimeType:'image/png',data:pngBytes.toString('base64')});
 assert.equal(fromBase64?.blob.type,'image/png');
 const mimeLessBlob=store.normalizeRecord({type:'photo',name:'old.png',blob:new Blob([pngBytes])});
 assert.equal(mimeLessBlob?.blob.type,'image/png');
});
