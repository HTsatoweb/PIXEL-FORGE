const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const js = fs.readFileSync(path.join(root, 'data/js/studio-v64.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'data/css/studio-v64.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));

class ClassList {
  constructor(){this.set=new Set();}
  add(...v){v.forEach(x=>this.set.add(x));}
  remove(...v){v.forEach(x=>this.set.delete(x));}
  toggle(v,force){if(force===undefined)force=!this.set.has(v);if(force)this.set.add(v);else this.set.delete(v);return force;}
  contains(v){return this.set.has(v);}
}
class El {
  constructor(tag='div',registry=null){this.tagName=tag.toUpperCase();this.registry=registry;this.dataset={};this.style={setProperty(k,v){this[k]=v;}};this.classList=new ClassList();this.handlers={};this.children=[];this.attributes={};this.hidden=false;this.value='';this.isConnected=true;this.options=[];this.textContent='';this._html='';}
  addEventListener(type,fn){(this.handlers[type] ||= []).push(fn);}
  dispatch(type,event={}){for(const fn of this.handlers[type]||[])fn({target:this,preventDefault(){},...event});}
  click(){this.dispatch('click');}
  appendChild(child){child.parentElement=this;this.children.push(child);return child;}
  append(...items){items.forEach(item=>this.appendChild(item));}
  setAttribute(k,v){this.attributes[k]=String(v);}
  getAttribute(k){return this.attributes[k]??null;}
  insertAdjacentElement(_pos,child){this.appendChild(child);return child;}
  closest(){return null;}
  querySelector(){return null;}
  querySelectorAll(){return [];}
  focus(){this.focused=true;}
  remove(){this.isConnected=false;}
  set innerHTML(value){this._html=String(value);for(const m of this._html.matchAll(/\bid="([^"]+)"/g)){const id=m[1];if(this.registry&&!this.registry[id])this.registry[id]=new El('div',this.registry);}}
  get innerHTML(){return this._html;}
}
function boot(){
  const elements={};
  const body=new El('body',elements);const htmlEl=new El('html',elements);htmlEl.dataset={};
  const handlers={};
  const meta=new El('meta',elements);
  const document={body,documentElement:htmlEl,activeElement:null,readyState:'complete',
    getElementById(id){return elements[id]||null;},
    querySelector(s){if(s.includes('theme-color'))return meta;return null;},querySelectorAll(){return [];},
    createElement(tag){return new El(tag,elements);},addEventListener(type,fn){(handlers[type] ||= []).push(fn);},
  };
  const windowHandlers={};
  const window={innerWidth:1365,PF_STUDIO_API:{setAppTheme(theme){htmlEl.dataset.pfTheme=theme;return true;},getAppSettings(){return{theme:'midnight'};}},
    addEventListener(type,fn){(windowHandlers[type] ||= []).push(fn);},dispatchEvent(event){(windowHandlers[event.type]||[]).forEach(fn=>fn(event));}};
  const storage={values:new Map(),getItem(k){return this.values.get(k)||null;},setItem(k,v){this.values.set(k,String(v));}};
  class CE{constructor(type,init={}){this.type=type;this.detail=init.detail;}}
  const sandbox={window,document,localStorage:storage,CustomEvent:CE,console,Date,Intl,requestAnimationFrame(fn){fn();},setTimeout(fn){fn();},clearTimeout(){}};
  vm.createContext(sandbox);vm.runInContext(js,sandbox,{filename:'studio-v64.js'});
  return{window,document,body,htmlEl,meta,elements,storage};
}

test('v64 exposes twenty themes and eleven selectable UI modes',()=>{
  const env=boot();const api=env.window.PF_STUDIO_V64;
  assert.ok(api);assert.equal(api.themes.length,20);assert.equal(api.modes.length,11);
  assert.deepEqual(Array.from(api.modes,m=>m.id),['standard','compact','minimal','canvas','illustration','painting','photo','animation','full','typography','touch']);
});

test('theme application updates root, body theme class and browser theme color',()=>{
  const env=boot();
  assert.equal(env.window.PF_STUDIO_V64.applyTheme('paper'),true);
  assert.equal(env.htmlEl.dataset.pfTheme,'paper');
  assert.equal(env.htmlEl.dataset.pf64Theme,'paper');
  assert.equal(env.body.classList.contains('pf-theme-paper'),true);
  assert.equal(env.meta.content,'#8b6947');
  assert.equal(env.window.PF_STUDIO_V64.applyTheme('not-a-theme'),false);
});

test('UI mode changes persist and update layout variables without hiding any tools or panels',()=>{
  const env=boot();const api=env.window.PF_STUDIO_V64;
  const selected=api.setMode('compact');
  assert.equal(selected.id,'compact');
  assert.equal(env.body.dataset.pf64UiMode,'compact');
  assert.equal(env.htmlEl.dataset.pf64UiMode,'compact');
  assert.equal(env.htmlEl.style['--pf64-rightbar-width'],'226px');
  assert.equal(env.storage.getItem('pf64-ui-mode-v1'),'compact');
  api.setMode('touch');
  assert.equal(env.htmlEl.style['--pf64-control-height'],'44px');
});

test('mode picker creates eleven working cards and closes after a selection',()=>{
  const env=boot();const api=env.window.PF_STUDIO_V64;
  api.openModes();
  const grid=env.elements.pf64ModeGrid;
  assert.ok(grid);assert.equal(grid.children.length,11);
  const card=grid.children.find(item=>item.dataset.pf64Mode==='painting');
  assert.ok(card);card.click();
  assert.equal(env.body.dataset.pf64UiMode,'painting');
  assert.equal(env.body.children.at(-1).hidden,true);
});

test('v64 stylesheet themes dialogs, home screens and menus while preserving palette swatches',()=>{
  for(const selector of ['.pf-settings-modal','.pf62-catalog-dialog','.pf63-hub-dialog','.pf64-mode-dialog','.pf-home-screen','.dropdown-menu','.context-menu','#pfStartupProgress']) assert.ok(css.includes(selector),`missing ${selector}`);
  assert.match(css,/button:not\(\.pf62-palette-chip\):not\(\.pf63-theme-swatch\)/);
  assert.doesNotMatch(css,/\.pf62-palette-chip\{background-color:initial!important\}/);
  assert.match(css,/\.pf63-theme-swatch\{background:var\(--pf63-swatch\)!important\}/);
});

test('eleven UI modes have responsive variants and retain all panel content',()=>{
  assert.match(css,/@media\(min-width:1024px\)/);assert.match(css,/@media\(max-width:760px\)/);
  assert.match(css,/body\[data-pf64-ui-mode="touch"\]/);
  assert.doesNotMatch(css,/body\[data-pf64-ui-mode=[^\]]+\][^\n]*display:\s*none/);
  assert.match(js,/用途に合わせて11種類/);
});

test('feature finder indexes top, context, left, mobile and home controls',()=>{
  for(const selector of ["document.querySelector('.topbar')","document.querySelector('.contextbar')","document.querySelector('.leftbar')","$('mobileDock')","document.querySelector('.pf-home-screen')"]) assert.ok(fs.readFileSync(path.join(root,'data/js/studio-v63.js'),'utf8').includes(selector));
  assert.match(fs.readFileSync(path.join(root,'data/js/studio-v63.js'),'utf8'),/a\[href\]/);
  assert.match(fs.readFileSync(path.join(root,'data/js/studio-v63.js'),'utf8'),/role=/);
});

test('v64 base runtime and v65 panel repair are loaded once, service worker and PWA metadata are versioned',()=>{
  assert.equal((html.match(/<link[^>]+href="[^"]*studio\.bundle\.css"/g)||[]).length,1);
  assert.equal([...html.matchAll(/<script\b[^>]*src="[^"]*studio-home\.bundle\.js"/g)].length,1);
  assert.match(html,/total=1/);assert.match(html,/Web Studio Edition v92\.0/);
  assert.match(sw,/pixel-forge-v92.0.0/);assert.match(sw,/\.\/data\/css\/studio\.bundle\.css/);assert.match(sw,/\.\/data\/js\/studio-home\.bundle\.js/);
  assert.equal(manifest.name,'PIXEL FORGE STUDIO v92.0');
  assert.match(fs.readFileSync(path.join(root,'data/js/app.js'),'utf8'),/PF_APP_RELEASE='92\.0\.0'/);
});

test('service worker precache list contains only resources that exist',()=>{
  const cacheBody=[...(sw.match(/const CORE_FILES = \[(.*?)\];/s)||[])[1]||'', ...(sw.match(/const OPTIONAL_FILES = \[(.*?)\];/s)||[])[1]||''].join('\n');
  const paths=[...cacheBody.matchAll(/"\.\/([^"\n]+)"/g)].map(m=>m[1]);
  const missing=[...new Set(paths)].filter(p=>!fs.existsSync(path.join(root,p)));
  assert.deepEqual(missing,[]);
});
