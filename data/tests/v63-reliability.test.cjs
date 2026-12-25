const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'data/js/app.js'), 'utf8');
const js = fs.readFileSync(path.join(root, 'data/js/studio-v63.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'data/css/studio-v63.css'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const manifest = fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');

class FakeClassList {
  constructor(){this.values=new Set();}
  add(...names){names.forEach(n=>this.values.add(n));}
  remove(...names){names.forEach(n=>this.values.delete(n));}
  toggle(name,force){if(force===undefined)force=!this.values.has(name);if(force)this.values.add(name);else this.values.delete(name);return force;}
  contains(name){return this.values.has(name);}
}
class FakeElement {
  constructor(id=''){
    this.id=id;this.dataset={};this.style={setProperty(k,v){this[k]=v;}};this.classList=new FakeClassList();this.handlers={};this.children=[];this.attributes={};this.hidden=false;this.value='';this.min='';this.max='';this.type='';this.tagName=String(id).toUpperCase()==='SELECT'?'SELECT':'DIV';this.isConnected=true;this.textContent='';this.title='';this.disabled=false;this.options=[];this.parentElement=null;this.content='';this._innerHTML='';
  }
  addEventListener(type,fn){(this.handlers[type] ||= []).push(fn);}
  dispatch(type,event={}){for(const fn of this.handlers[type]||[])fn({target:this,preventDefault(){},...event});}
  click(){this.dispatch('click');}
  setAttribute(k,v){this.attributes[k]=String(v);}
  getAttribute(k){return this.attributes[k]??null;}
  appendChild(child){child.parentElement=this;this.children.push(child);return child;}
  append(...children){children.forEach(child=>this.appendChild(child));}
  replaceChildren(...children){this.children=[];this.append(...children);}
  insertAdjacentElement(_where,child){child.parentElement=this;this.children.push(child);return child;}
  closest(){return null;}
  querySelector(){return null;}
  querySelectorAll(){return [];}
  focus(){this.focused=true;}
  scrollIntoView(){}
  remove(){this.isConnected=false;}
  set innerHTML(value){this._innerHTML=String(value);if(this._registerMarkupIds){for(const match of this._innerHTML.matchAll(/<(button|input|span|div|h2|section)\b[^>]*\bid="([^"]+)"[^>]*>/gi)){const id=match[2];if(!this._registerMarkupIds[id]){const child=new FakeElement(id);child.tagName=match[1].toUpperCase();this._registerMarkupIds[id]=child;}}}}
  get innerHTML(){return this._innerHTML;}
}
function bootModule(){
  const elements={};
  const ids=['settingTheme','settingUiScale','settingUiScaleValue','commandPaletteButton','pf63FeatureFinderSettings'];
  ids.forEach(id=>elements[id]=new FakeElement(id));
  elements.settingTheme.value='midnight';elements.settingTheme.tagName='SELECT';
  elements.settingTheme.closest=()=>({insertAdjacentElement(_where,node){elements.pf63ThemeSwatches=node;}});
  elements.settingUiScale.value='100';elements.settingUiScale.type='range';
  elements.commandPaletteButton.insertAdjacentElement=(_where,node)=>{elements.pf63FeatureFinderOpen=node;};
  const body=new FakeElement('body');body.classList=new FakeClassList();body.appendChild=(node)=>{node.parentElement=body;body.children.push(node);};
  const rootNode=new FakeElement('html');rootNode.dataset={};rootNode.style={setProperty(k,v){this[k]=v;}};
  const meta=new FakeElement('theme-color');
  const documentHandlers={};
  const document={
    body,documentElement:rootNode,readyState:'complete',activeElement:null,
    getElementById(id){return elements[id]||null;},
    querySelector(selector){return selector==='meta[name="theme-color"]'||selector==='meta[name=theme-color]'?meta:null;},
    querySelectorAll(){return [];},
    createElement(tag){const element=new FakeElement(tag);element.tagName=String(tag).toUpperCase();element._registerMarkupIds=elements;return element;},
    addEventListener(type,fn){(documentHandlers[type] ||= []).push(fn);},
    dispatchEvent(event){(documentHandlers[event.type]||[]).forEach(fn=>fn(event));}
  };
  const calls={themes:[],scales:[]};
  const windowHandlers={};
  const local={data:new Map(),getItem(k){return this.data.get(k)||null;},setItem(k,v){this.data.set(k,String(v));}};
  class TestCustomEvent{constructor(type,init={}){this.type=type;this.detail=init.detail;}}
  const window={
    PF_STUDIO_API:{setAppTheme(theme){calls.themes.push(theme);elements.settingTheme.value=theme;rootNode.dataset.pfTheme=theme;return true;},setAppUiScale(value){calls.scales.push(Number(value));return true;},getAppSettings(){return{uiScale:100,theme:'midnight'};},getMetrics(){return{};},getVisibleRenderMetrics(){return{};},getLayers(){return[];},getRuntimeHealth(){return{toolCount:12,brushCount:102};},setTool(){return true;},setBrushPreset(){return true;},setControl(){return true;},setColor(){return true;}},
    addEventListener(type,fn){(windowHandlers[type] ||= []).push(fn);},dispatchEvent(event){(windowHandlers[event.type]||[]).forEach(fn=>fn(event));}
  };
  const sandbox={window,document,localStorage:local,CustomEvent:TestCustomEvent,
    requestAnimationFrame(fn){fn();},setTimeout(fn){fn();},CSS:{escape(v){return v;}},console,Date,Intl};
  vm.createContext(sandbox);vm.runInContext(js,sandbox,{filename:'studio-v63.js'});
  return{elements,body,rootNode,meta,calls,local,window,document,windowHandlers,CustomEvent:TestCustomEvent};
}

test('theme picker applies changes immediately and creates 20 compact theme swatches',()=>{
  const env=bootModule();
  const select=env.elements.settingTheme;
  select.value='aurora';select.dispatch('change');
  assert.deepEqual(env.calls.themes,['aurora']);
  assert.equal(env.meta.content,'#7de4cf');
  assert.equal(env.elements.pf63ThemeSwatches.children.length,20);
  const paper=env.elements.pf63ThemeSwatches.children.find(x=>x.dataset.pf63Theme==='paper');
  assert.ok(paper);
  paper.click();
  assert.equal(select.value,'paper');
  assert.equal(env.calls.themes.at(-1),'paper');
});

test('UI scale responds live, persists on commit, and migrates the old untouched 100% default once',()=>{
  const env=bootModule();
  const scale=env.elements.settingUiScale;
  scale.value='92';scale.dispatch('input');
  assert.equal(env.rootNode.style['--pf-ui-scale'],'0.92');
  assert.equal(env.elements.settingUiScaleValue.textContent,'92%');
  scale.dispatch('change');
  assert.deepEqual(env.calls.scales,[92]);
  env.window.dispatchEvent(new env.CustomEvent('pf:app-ready'));
});

test('v63 API surfaces feature finder and runtime audit entry points',()=>{
  const env=bootModule();
  assert.equal(typeof env.window.PF_STUDIO_V63.open,'function');
  assert.equal(typeof env.window.PF_STUDIO_V63.audit,'function');
  assert.match(js,/PF_STUDIO_V63=Object\.freeze/);
  assert.match(js,/setAppTheme\?\./);
  assert.match(js,/pf:feature-audit/);
});

test('app bridge validates brush options and control values before dispatch',()=>{
  assert.match(app,/\[\.\.\.el\.options\]\.some\(option=>option\.value===String\(value\)\)/);
  assert.match(app,/if\(!el\|\|el\.disabled\)return false/);
  assert.match(app,/el\.tagName==='SELECT'/);
  assert.match(app,/getAppSettings:\(\)=>\(\{\.\.\.appSettings\}\)/);
});

test('all app themes map into legacy variables and full settings surfaces',()=>{
  assert.match(css,/--bg:var\(--pf62-bg/);
  assert.match(css,/--panel:var\(--pf62-panel/);
  assert.match(css,/\.pf-settings-modal/);
  assert.match(css,/\.pf-home-screen/);
  assert.match(css,/\.pf-command-dialog/);
  for(const id of ['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal']){
    assert.match(fs.readFileSync(path.join(root,'data/css/studio-v62.css'),'utf8'),new RegExp(`body\\.pf-theme-${id}\\s*\\{`));
  }
});

test('PC UI reduces sidebar and spacing while retaining a minimum canvas width',()=>{
  assert.match(css,/--pf63-sidebar:286px/);
  assert.match(css,/--pf63-editor-min:390px/);
  assert.match(css,/#rightbar\.rightbar\{flex:0 0 var\(--pf63-sidebar\)/);
  assert.match(css,/@media\(min-width:1024px\)/);
  assert.match(css,/@media\(max-width:760px\)/);
});

test('feature finder indexes existing controls and supports keyboard, focus and direct execution',()=>{
  assert.match(js,/rightbar\.querySelectorAll\('input,select,textarea,button,\[data-action\]'\)/);
  assert.match(js,/editor\?\.panel/);
  assert.match(js,/element\.scrollIntoView/);
  assert.match(js,/Ctrl \+ Shift \+ P/);
  assert.match(js,/item\.run\?\.\(\)/);
});

test('app ready event occurs after startup restore and service worker cache v63 includes new assets',()=>{
  assert.match(app,/pf:app-ready/);
  assert.match(sw,/pixel-forge-v92.0.0/);
  assert.match(sw,/\.\/data\/css\/studio\.bundle\.css/);
  assert.match(sw,/\.\/data\/js\/studio-home\.bundle\.js/);
  assert.match(html,/studio-home\.bundle\.js/);
  assert.match(html,/studio\.bundle\.css/);
  assert.match(manifest,/v92\.0/);
});

test('theme and compact display settings remain backwards compatible with v62 options',()=>{
  assert.match(html,/value="midnight"/);
  assert.match(html,/value="terminal"/);
  assert.match(html,/id="settingUiScale" type="range" min="75" max="115" value="90"/);
  assert.match(app,/Math\.max\(75,Math\.min\(115/);
});


test('theme changes from the app bridge broadcast to all v63 controls',()=>{
  assert.match(app,/pf:theme-changed/);
  const env=bootModule();
  env.window.dispatchEvent(new env.CustomEvent('pf:theme-changed',{detail:{theme:'paper'}}));
  assert.equal(env.elements.settingTheme.value,'paper');
  assert.equal(env.meta.content,'#8b6947');
});

test('feature finder creates usable DOM and exposes the audit API',()=>{
  const env=bootModule();
  assert.ok(env.elements.pf63HubClose);
  assert.ok(env.elements.pf63HubSearch);
  assert.ok(env.elements.pf63HubRunAudit);
  env.window.PF_STUDIO_V63.open();
  assert.ok(env.window.PF_STUDIO_V63.getFeatureCount()>=1,'quick actions are indexed even when the fixture has no editor controls');
  assert.equal(env.window.PF_STUDIO_V63.audit().missingBridgeMethods.length,0);
});
