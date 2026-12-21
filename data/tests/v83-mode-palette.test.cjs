const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v83 exposes a separate stored paint palette for every editor mode', () => {
  const palette = read('data/js/mode-palette-v83.js');
  const modes = ['beginner','illustration','painting','photo','design','pixel','animation','full','pro'];
  for (const mode of modes) {
    assert.match(palette, new RegExp('(?:^|\\n)\\s*' + mode + ':\\s*\\{', 'm'), `missing ${mode} palette`);
    assert.match(palette, new RegExp("STORAGE_PREFIX \\+ mode"));
  }
  assert.match(palette, /localStorage\.setItem\(STORAGE_PREFIX \+ currentMode/);
  assert.match(palette, /slice\(-24\)/);
});

test('v83 paint mixer calls the existing pigment reflectance and water dilution model', () => {
  const source = read('data/js/mode-palette-v83.js');
  const calls = [];
  const sandbox = {
    window: { PF_ART_PAINT_MATH: {
      mixPigments: (a,b,r) => { calls.push(['mix',a,b,r]); return '#886644'; },
      diluteColor: (c,w,l) => { calls.push(['dilute',c,w,l]); return '#BBAA99'; }
    } },
    document: { readyState: 'loading', addEventListener() {} }
  };
  vm.runInNewContext(source, sandbox, { filename: 'mode-palette-v83.js' });
  const api = sandbox.window.PF_MODE_PALETTE_V83;
  assert.equal(api.version, '83.0.0');
  const result = api.computeMix('#FFFFFF','#181818',0.35,0.6);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { pigment:'#886644', applied:'#BBAA99' });
  assert.deepEqual(calls, [['mix','#FFFFFF','#181818',0.35],['dilute','#886644',0.6,1]]);
});

test('v83 editor mounts the palette in the right settings panel and exposes paint controls', () => {
  const editor = read('editor.html');
  const palette = read('data/js/mode-palette-v83.js');
  const css = read('data/css/mode-palette-v83.css');
  assert.match(editor, /data\/css\/mode-palette-v83\.css/);
  assert.match(editor, /data\/js\/mode-palette-v83\.js/);
  assert.match(palette, /\$\('rightbar'\)/);
  assert.match(palette, /this mode keeps its own palette|このパレットはモードごとに独立して自動保存/);
  for (const id of ['pf83ColorA','pf83ColorB','pf83Ratio','pf83Water','pf83Amount','pf83PaletteSwatches','pf83MixPreview']) assert.ok(palette.includes(id), id);
  assert.match(css, /絵の具パレット|pf83-paint-tray/);
});

test('v83 pro palette applies mixed pigment to the existing artist engine without changing pen definitions', () => {
  const palette = read('data/js/mode-palette-v83.js');
  const engine = read('data/js/mode-engines-v38.js');
  assert.match(palette, /setArtistPaintSettings\?\.\(\{colorA:current\.colorA,colorB:current\.colorB,ratio:current\.ratio,water:current\.water,batch:current\.amount,remaining:current\.amount,mixedColor:result\.pigment,enabled:true\}/);
  assert.match(palette, /data-pf-artist-pen="fine"/);
  assert.match(engine, /data-pf-artist-pen="rainbow-flow"/);
  assert.match(engine, /data-pf-artist-pen="rainbow-field"/);
  assert.match(engine, /data-pf-artist-pen="fine"/);
});


test('v83 keeps ARTIST QUEST in the settings panel and connects its palette missions', () => {
  const palette = read('data/js/mode-palette-v83.js');
  const quest = read('data/js/artist-quest-v80.js');
  const css = read('data/css/experience-v80.css');
  assert.match(palette, /pf83QuestMount/);
  assert.match(palette, /const moveQuest=\(\)=>/);
  assert.match(palette, /questAction\('slot'/);
  assert.match(palette, /questAction\('mix'/);
  assert.match(palette, /questAction\('water'/);
  assert.match(quest, /function onPaletteAction\(event\)/);
  assert.match(quest, /window\.addEventListener\('pf:artist-palette-action', onPaletteAction\)/);
  assert.match(css, /\.pf-artist-quest/);
});

test('v83 offline shell cache and release metadata include the new palette assets', () => {
  const sw = read('sw.js');
  assert.match(sw, /pixel-forge-v90\.0\.0/);
  assert.match(sw, /\.\/data\/css\/studio\.bundle\.css/);
  assert.match(sw, /\.\/data\/js\/studio-editor\.bundle\.js/);
  assert.match(read('data/js/app.js'), /PF_APP_RELEASE='90\.0\.0'/);
  assert.match(read('manifest.webmanifest'), /PIXEL FORGE STUDIO v90\.0/);
});


test('v83 pro palette restores its own A/B recipe and keeps it synchronized with the existing pigment reservoir', () => {
  const palette = read('data/js/mode-palette-v83.js');
  assert.match(palette, /if\(current\)persist\(\);[\s\S]*currentMode=mode;current=loadState\(mode\)/);
  assert.match(palette, /syncProSettings\(\{colorA:current\.colorA,colorB:current\.colorB,ratio:current\.ratio,water:current\.water,batch:current\.amount,remaining,mixedColor:current\.lastMixed\},false\)/);
  assert.match(palette, /syncProSettings\(current\.slot==='a'\?\{colorA:current\.colorA\}:\{colorB:current\.colorB\}\)/);
  assert.match(palette, /schedulePersist\(\)/);
  assert.match(palette, /visibilityState==='hidden'\)persist\(\)/);
});
