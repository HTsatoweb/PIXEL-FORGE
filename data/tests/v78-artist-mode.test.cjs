const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v78 separates Full Features mode from the new Artist mode and migrates old Pro once', () => {
  const workspaces = read('data/js/mode-workspaces-v37.js');
  const engine = read('data/js/mode-engines-v38.js');
  const global = read('data/js/global-settings-v72.js');
  assert.match(workspaces, /full:\{name:'全機能モード'/);
  assert.match(workspaces, /pro:\{name:'上級者モード'/);
  assert.match(engine, /full:\{title:'全機能モード'/);
  assert.match(engine, /pro:\{title:'上級者モード'/);
  assert.match(global, /\['full','全機能モード'/);
  assert.match(global, /\['pro','上級者モード'/);
  assert.match(workspaces, /stored==='pro'&&!migrated/);
  assert.match(workspaces, /stored='full'/);
  assert.match(workspaces, /pf-workspace-mode-v78-migrated/);
});

test('Artist workspace exposes exactly three drawing pens and the specified 12 basic pigment colors', () => {
  const engine = read('data/js/mode-engines-v38.js');
  const markup = engine.slice(engine.indexOf('function artistMarkup'), engine.indexOf('let currentMode'));
  assert.equal((markup.match(/data-pf-artist-pen=/g) || []).length, 3);
  for (const color of ['#FFFFFF','#FFD928','#B78928','#E64A2E','#D51F3B','#A8CF35','#1A9B53','#2475D5','#18294F','#7842A5','#7A4A2B','#181818']) assert.ok(engine.includes(color), `missing ${color}`);
  for (const id of ['pfArtistHue','pfArtistSat','pfArtistLight','pfArtistRatio','pfArtistWater','pfArtistBatch']) assert.ok(engine.includes(id));
  assert.match(engine, /data-pf-artist-pen="fine"/);
  assert.match(engine, /data-pf-artist-pen="rainbow-flow"/);
  assert.match(engine, /data-pf-artist-pen="rainbow-field"/);
});

test('technical pen is a selectable ink profile with subpixel size range', () => {
  const app = read('data/js/app.js');
  const engine = read('data/js/mode-engines-v38.js');
  for (const html of ['index.html','editor.html']) {
    const source = read(html);
    assert.match(source, /value="technicalPen"/);
    assert.match(source, /id="sizeRange"[^>]*min="0\.05"/);
    assert.match(source, /<option value="pro">上級者モード<\/option>/);
  }
  assert.match(engine, /technicalPen:\{brushTipShape:'round'/);
  assert.match(engine, /min="0\.05" max="3" step="0\.05"/);
  assert.match(app, /'technicalPen'/);
  assert.match(app, /state\.brushPreset==='technicalPen'\?\.025/);
  assert.match(app, /technicalPen:1/);
});

test('artist paint state uses one consistent enabled and render-override property', () => {
  const app = read('data/js/app.js');
  assert.doesNotMatch(app, /state\.artPaintEnabled|state\.artPaintRenderOverride/);
  assert.match(app, /artistPaintEnabled:false/);
  assert.match(app, /getArtistPaintState:\(\)=>\(\{enabled:!!state\.artistPaintEnabled/);
  assert.match(app, /if\(patch\.enabled!==undefined\)state\.artistPaintEnabled=!!patch\.enabled/);
  assert.match(app, /paintActive=!!\(state\.artistPaintEnabled/);
  assert.match(app, /state\.artistPaintRenderOverride=\{color:visualColor,alpha:/);
  assert.match(app, /state\.artistPaintRenderOverride\?\.color/);
  assert.match(app, /Number\(state\.artistPaintRenderOverride\?\.alpha/);
});

test('pigment math mixes in reflectance space, water dilutes, and width/length increase consumption', () => {
  const app = read('data/js/app.js');
  const start = app.indexOf('const PF_ART_PAINT_MATH=');
  const end = app.indexOf('let nextLayerId=', start);
  assert.ok(start >= 0 && end > start);
  const sandbox = { window: {} };
  vm.runInNewContext(app.slice(start, end) + '\nglobalThis.__math=PF_ART_PAINT_MATH;', sandbox);
  const math = sandbox.__math;
  const mixed = math.mixPigments('#FFFFFF','#181818',.5);
  assert.match(mixed,/^#[0-9A-F]{6}$/);
  const dry = math.diluteColor('#202020',0,1);
  const wet = math.diluteColor('#202020',.8,1);
  const luminance = hex => parseInt(hex.slice(1,3),16)+parseInt(hex.slice(3,5),16)+parseInt(hex.slice(5,7),16);
  assert.ok(luminance(wet) > luminance(dry));
  const shortThin = math.strokeUsage([{x:0,y:0,p:1},{x:40,y:0,p:1}],.25,.2,1);
  const longThick = math.strokeUsage([{x:0,y:0,p:1},{x:400,y:0,p:1}],3,.2,1);
  assert.ok(longThick > shortThin);
});

test('artist pigment mix stores undiluted mixture and applies water once during rendering', () => {
  const engine = read('data/js/mode-engines-v38.js');
  const app = read('data/js/app.js');
  assert.match(engine, /mixedColor:mixed,enabled:true/);
  assert.match(engine, /diluteColor\?\.\(mixed,water,1\)/);
  assert.match(app, /const visualColor=PF_ART_PAINT_MATH\.diluteColor\(mixed,water/);
  assert.match(engine, /api\(\)\?\.setBrushPreset\?\.\('technicalPen'\)/);
  assert.match(engine, /api\(\)\?\.setTool\?\.\('brush'\)/);
});

test('artist color/paint preferences persist locally and project state includes pigment quantities', () => {
  const app = read('data/js/app.js');
  assert.match(app, /pf-artist-paint-prefs-v78/);
  assert.match(app, /function loadArtistPaintPrefs\(\)/);
  assert.match(app, /function saveArtistPaintPrefs\(\)/);
  assert.match(app, /'artistPaintColorA','artistPaintColorB','artistPaintRatio','artistPaintWater','artistPaintBatch','artistPaintRemaining','artistPaintMixedColor'/);
  assert.match(app, /if\(options\.persist!==false\)saveArtistPaintPrefs\(\)/);
});

test('v78 stylesheet and app assets are linked and available offline', () => {
  const sw = read('sw.js');
  assert.match(sw, /pixel-forge-v90\.0\.0/);
  assert.match(sw, /\.\/data\/css\/artist-paint-v78\.css/);
  for (const html of ['index.html','editor.html']) assert.match(read(html), /data\/css\/artist-paint-v78\.css/);
  assert.ok(fs.existsSync(path.join(root,'data/css/artist-paint-v78.css')));
});
