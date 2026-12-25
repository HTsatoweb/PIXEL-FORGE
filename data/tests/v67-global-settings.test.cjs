const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');

test('all four HTML entry points load the same global settings layer',()=>{
  const refs=[['index.html','./data/css/global-settings-v72.css','./data/js/global-settings-v72.js'],['editor.html','./data/css/global-settings-v72.css','./data/js/global-settings-v72.js'],['help.html','./data/css/global-settings-v72.css','./data/js/global-settings-v72.js'],['data/camera/index.html','../css/global-settings-v72.css','../js/global-settings-v72.js']];
  for(const [file,css,js] of refs){const html=read(file);assert.ok(html.includes(css),file+' missing shared css');assert.ok(html.includes(js),file+' missing shared js');}
});

test('shared controller offers twenty themes, shared controls and all page routes',()=>{
  const js=read('data/js/global-settings-v72.js');
  for(const name of ['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal']) assert.ok(js.includes(name));
  for(const route of ['index.html','editor.html?pf-editor=1','data/camera/index.html','help.html']) assert.ok(js.includes(route));
  for(const control of ['pfGlobalTheme','pfGlobalScale','pfGlobalDensity','pfGlobalReducedMotion','pfGlobalAudit']) assert.ok(js.includes(control));
});

test('creation mode cards navigate directly and route mode is restored before new document setup',()=>{
  const js=read('data/js/global-settings-v72.js');
  const modes=read('data/js/mode-workspaces-v37.js');
  assert.doesNotMatch(js,/\[data-pf-mode-select\]/);
  assert.match(modes,/\[data-pf-mode-select\]/);
  assert.match(modes,/searchParams\.set\('pf-mode',mode\)/);
  assert.match(modes,/editor\.html/);
  assert.match(js,/editor\.html\?pf-editor=1&new=1&pf-mode=/);
  assert.match(modes,/get\('pf-mode'\)/);
  assert.match(modes,/cards\[next\]\.focus/);
  assert.doesNotMatch(modes,/cards\[next\]\.click\(\)/);
});

test('service worker has new shared assets and unique cache version',()=>{
  const sw=read('sw.js');assert.ok(sw.includes("pixel-forge-v92.0.0"));assert.ok(sw.includes('./data/css/global-settings-v72.css'));assert.ok(sw.includes('./data/js/global-settings-v72.js'));
  assert.ok(fs.existsSync(path.join(root,'data/css/global-settings-v72.css')));assert.ok(fs.existsSync(path.join(root,'data/js/global-settings-v72.js')));
});

test('shared global script exposes an integrity audit and broadcasts same-origin updates',()=>{
  const js=read('data/js/global-settings-v72.js');
  for(const token of ['BroadcastChannel','storage','pf:global-settings-changed','duplicateIds','brokenAnchors','missingApi','PF_STUDIO_API']) assert.ok(js.includes(token),token);
});

test('rendering mode links does not mutate the saved mode; navigation persists only on activation',()=>{
  const js=read('data/js/global-settings-v72.js');
  const builder=js.match(/function modeUrl\(mode\) \{([\s\S]*?)\n  \}/)?.[1]||'';
  assert.doesNotMatch(builder,/storageSet/);
  assert.match(js,/function launchMode\(mode\)/);
  assert.match(js,/storageSet\(MODE_KEY,mode\)/);
  assert.match(js,/storageSet\(UI_MODE_KEY,UI_MODE_MAP\[mode\]\|\|'standard'\)/);
});

test('shared theme values override legacy per-page variables and density is applied to editor layout variables',()=>{
  const js=read('data/js/global-settings-v72.js');
  assert.match(js,/body\.style\.setProperty\('--pf62-bg',colors\.bg\)/);
  assert.match(js,/body\.style\.setProperty\('--pf62-accent',colors\.accent\)/);
  assert.match(js,/setProperty\('--pf-user-ui-gap',gap\)/);
  assert.match(js,/setProperty\('--pf64-panel-gap',gap\)/);
});

test('integrity audit counts unavailable editor APIs and missing page route links',()=>{
  const js=read('data/js/global-settings-v72.js');
  assert.match(js,/!api\?\['PF_STUDIO_API \(未起動\)'\]/);
  assert.match(js,/missingRoutes\.length\+missingApi\.length/);
});

test('editor settings form and shared controller synchronize the complete preference object',()=>{
  const app=read('data/js/app.js'),global=read('data/js/global-settings-v72.js');
  assert.match(app,/syncSharedSettings:\(settings\)=>/);
  assert.match(app,/pf:app-settings-saved/);
  assert.match(global,/pf:app-settings-saved/);
  assert.match(global,/syncEditorSettings\(next\)/);
  assert.match(global,/pf:ui-mode-changed/);
});

test('legacy theme controls re-apply the shared palette even after localStorage has already changed',()=>{
  const js=read('data/js/global-settings-v72.js');
  assert.match(js,/saveSettings has already applied this palette/);
  assert.match(js,/if \(event\.detail\?\.source === 'pf-global-v72'\) return/);
  assert.match(js,/applySettings\(next\)/);
  assert.match(js,/syncEditorSettings/);
  assert.doesNotMatch(js,/cameraTheme\.dispatchEvent\(new Event\('change'/);
});

test('editor integrity audit checks workspace methods as well as drawing methods',()=>{
  const js=read('data/js/global-settings-v72.js');
  assert.match(js,/syncSharedSettings/);
  assert.match(js,/missingModeApi/);
  assert.match(js,/prepareNewDialog/);
});
