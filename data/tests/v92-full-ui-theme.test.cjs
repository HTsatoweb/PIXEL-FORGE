const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
require('./bundle-test-compat.cjs');
const root=path.resolve(__dirname,'../..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

test('v92 full creation mode is first-class in both editor bundles and responsive mode registries',()=>{
  for(const file of ['data/js/studio-home.bundle.js','data/js/studio-editor.bundle.js']){
    const js=read(file);
    assert.match(js,/full:\{name:'全機能モード'/);
    assert.match(js,/const MODES=\['beginner','illustration','painting','photo','design','pixel','animation','full','pro'\]/);
    assert.match(js,/full:'全機能'/);
    assert.match(js,/id:'full',name:'全機能表示'/);
    assert.match(js,/UI_MODE_MAP = \{[^}]*full:'full'/);
    assert.match(js,/pf-full-workspace-grid/);
    assert.match(js,/if\(mode==='full'\)return `.*WORKSPACE CONTROL CENTRE/s);
  }
});

test('v92 full workspace has dedicated controls and shows every panel without deleting tool UI',()=>{
  for(const file of ['data/js/studio-home.bundle.js','data/js/studio-editor.bundle.js']){
    const js=read(file);
    assert.match(js,/full:'全機能'/);
    assert.match(js,/function collapsedModes\(\)\{[\s\S]*?const defaults=/);
    assert.doesNotMatch(js.match(/function collapsedModes\(\)\{[\s\S]*?const defaults=\[([^\]]+)\]/)[1],/'full'/);
    assert.match(js,/allPanels = window\.PF_STUDIO_V64\?\.getMode\?\.\(\) === 'full'/);
    assert.match(js,/root\.classList\.add\('pf-engine-'\+mode\)/);
    assert.match(js,/event\.detail\?\.mode === 'full'/);
    assert.match(js,/full:\{name:'全機能モード'[\s\S]*?panels:'all',tools:'all',mobileTools:'all'/);
    assert.match(js,/config\?\.panels === 'all' \? null/);
  }
});

test('v92 rigger hair renderer keeps subpixel lines visible in the Canvas 2D material path',()=>{
  for(const file of ['data/js/studio-home.bundle.js','data/js/studio-editor.bundle.js']){
    const js=read(file);
    assert.match(js,/hairWidth=Math\.max\(isRigger\?\.85/);
    assert.match(js,/Math\.min\(\.88,alpha\*\(\.42\+thickness\*\.32\)/);
    assert.match(js,/traceBristleMicroPath\(ctx,ribbon\.points,k,count/);
  }
});

test('v92 shared theme CSS covers legacy editor modules and camera app surfaces',()=>{
  const studio=read('data/css/studio.bundle.css'),camera=read('data/css/camera.bundle.css');
  assert.match(studio,/body\[class\*="pf-theme-"\] :is\(\.topbar,\.leftbar,\.rightbar,\.contextbar,\.bottombar\)/);
  assert.match(studio,/body\.pf-engine-full/);
  assert.match(camera,/data-pf-global-page="camera"/);
  assert.match(camera,/\.pf-v92-settings-search-results/);
  assert.match(camera,/\.subtabs button\.active/);
});

test('v92 camera settings search navigates existing settings and does not clone controls',()=>{
  const ext=read('data/js/camera-extensions.bundle.js'),camera=read('data/camera/index.html');
  assert.match(ext,/id="pfV92SettingsSearch"/);
  assert.match(ext,/function renderSettingsSearch\(\)/);
  assert.match(ext,/function searchTarget\(node\)/);
  assert.match(ext,/Object\.values\(button\.dataset \|\| \{\}\)\.includes\(suffix\)/);
  assert.match(ext,/target\.scrollIntoView/);
  assert.match(camera,/id="pfCameraUniversalSettings"/);
  assert.match(ext,/pfV92SettingsSearchResults/);
});

test('v92 preserves project and camera IndexedDB versions, service worker references and increments cache',()=>{
  const sw=read('sw.js'),home=read('data/js/studio-home.bundle.js'),camera=read('data/camera/index.html');
  assert.match(sw,/pixel-forge-v92\.0\.0/);
  assert.match(sw,/PROJECT_DOCUMENTATION_v92\.md/);
  assert.match(sw,/FILE_MANIFEST_v92\.json/);
  assert.match(home,/indexedDB\.open\('PixelForgeDB',3\)/);
  assert.match(camera,/NEO_PRO_CAMERA_MEDIA/);
  assert.match(camera,/camera-media-store-v76/);
});
