require('./bundle-test-compat.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');

test('v84 panel mapping is semantic and independent of rightbar DOM order',()=>{
 const src=read('data/js/ui-reform-v84.js');
 assert.match(src,/panel\.classList\.remove\('pf-mode-panel-hidden'\)/);
 const win={PF_MODE_UI:{modes:{beginner:{panels:['color','brush']},painting:{panels:['color','micro']},full:{panels:'all'}},getSelected:()=> 'beginner'}};
 const sandbox={window:win,document:{readyState:'loading',addEventListener(){}},requestAnimationFrame:()=>1};
 vm.runInNewContext(src,sandbox);
 const api=win.PF_UI_REFORM_V84;
 const fake=(id,head)=>({id,querySelector:()=>({textContent:head}),dataset:{}});
 assert.equal(api.resolvePanelKey(fake('artistPhysicsPanel','random title')),'material');
 assert.equal(api.resolvePanelKey(fake('','PAINT MIXER モード別・絵の具パレット')),'palette');
 assert.equal(api.resolvePanelKey(fake('','LAYERS 3 layers')),'layers');
});

test('v84 adds the mode palette to every workspace and keeps a full-panel mode',()=>{
 const src=read('data/js/ui-reform-v84.js');
 const modes={beginner:{panels:['color']},illustration:{panels:['color','brush']},painting:{panels:['color']},photo:{panels:['color']},design:{panels:['color']},pixel:{panels:['color']},animation:{panels:['color']},full:{panels:'all'},pro:{panels:['color','brush']}};
 const win={PF_MODE_UI:{modes,getSelected:()=> 'beginner'}};
 const sandbox={window:win,document:{readyState:'loading',addEventListener(){}},requestAnimationFrame:()=>1};
 vm.runInNewContext(src,sandbox);
 const api=win.PF_UI_REFORM_V84;
 for(const mode of Object.keys(modes)){const panels=api.getModePanels(mode);if(mode==='full')assert.equal(panels,'all');else assert.ok(panels.includes('palette'),mode);}
});

test('v84 editor entry points include the UI reform and copyright page',()=>{
 for(const file of ['index.html','editor.html']){const html=read(file);assert.match(html,/ui-reform-v84\.css/);assert.match(html,/ui-reform-v84\.js/);assert.match(html,/credits\.html/);assert.ok(html.indexOf('mode-palette-v83.js')<html.indexOf('ui-reform-v84.js'));}
 assert.match(read('credits.html'),/© HTsatoweb/);
 assert.match(read('credits.html'),/Canvas 2D/);
 assert.match(read('credits.html'),/WebGL2・WebGPU/);
});

test('v84 renderer scheduling uses RAF without timer double scheduling',()=>{
 const app=read('data/js/app.js');
 assert.match(app,/PF_APP_RELEASE='90\.0\.0'/);
 assert.match(app,/let renderLastAt=0,renderRafId=0,renderNextAt=0,renderTargetLast=0/);
 assert.match(app,/renderRafId=requestAnimationFrame\(tick\)/);
 assert.match(app,/renderNextAt\+=interval/);
 assert.doesNotMatch(app,/renderDelayTimer=setTimeout\(schedule,wait\)/);
 assert.match(app,/getCoalescedEvents\?\./);
});

test('v84 keeps prior data stores and modes unchanged',()=>{
 const app=read('data/js/app.js');
 const palette=read('data/js/mode-palette-v83.js');
 const media=read('data/js/camera-media-store-v76.js');
 assert.match(app,/PF_APP_RELEASE='90\.0\.0'/);
 assert.match(palette,/STORAGE_PREFIX\s*=\s*'pf-mode-palette-v83:'/);
 assert.match(media,/IndexedDB|indexedDB/i);
 assert.ok(fs.existsSync(path.join(root,'data/js/home-camera-recent-v81.js')));
 assert.ok(fs.existsSync(path.join(root,'data/js/artist-quest-v80.js')));
});
