const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v80 mode cards are selected first and the explicit start action preserves mode in the editor URL', () => {
  const modes = read('data/js/mode-workspaces-v37.js');
  const globals = read('data/js/global-settings-v72.js');
  assert.match(modes, /function editorUrl\(mode\)/);
  assert.match(modes, /searchParams\.set\('pf-mode',mode\)/);
  assert.match(modes, /function enterMode\(mode\)/);
  assert.match(modes, /location\.assign\(target\)/);
  assert.match(modes, /localStorage\.setItem\(KEY,mode\)/);
  assert.match(modes, /function onModeSelected\(mode\)\{if\(!modes\[mode\]\)return false;apply\(mode,\{persist:true,notify:true\}\);return true;\}/);
  assert.doesNotMatch(modes.match(/function onModeSelected[\s\S]*?\n \/\//)?.[0] || '', /enterMode\(/);
  assert.match(modes, /function beginNew\(\)\{return enterMode\(selected\);\}/);
  assert.match(modes, /document\.addEventListener\('click',[\s\S]*?\[data-pf-mode-select\]/);
  assert.doesNotMatch(globals, /\[data-pf-mode-select\]/);
});

test('v80 advanced workspace is a persistent six-mission Artist Quest with 150 XP', () => {
  const quest = read('data/js/artist-quest-v80.js');
  const engine = read('data/js/mode-engines-v38.js');
  assert.match(quest, /pf-artist-quest-v80/);
  assert.match(quest, /pens:[\s\S]*palette:[\s\S]*mix:[\s\S]*dilute:[\s\S]*micro:[\s\S]*strokes:/);
  assert.match(quest, /150 XP/);
  assert.match(quest, /ARTIST LEGEND/);
  assert.match(engine, /data-pf-artist-pen="fine"/);
  assert.match(engine, /data-pf-artist-pen="rainbow-flow"/);
  assert.match(engine, /data-pf-artist-pen="rainbow-field"/);
  for (const label of ['白','黄色','黄土色','朱色','赤','黄緑','緑','青','紺色','紫','茶色','黒']) assert.ok(engine.includes(`['${label}'`), `palette includes ${label}`);
});

test('v80 camera settings shortcut and responsive quick-control grid are wired', () => {
  const camera = read('data/camera/index.html');
  const css = read('data/css/camera.bundle.css');
  const js = read('data/js/camera-extensions.bundle.js');
  assert.match(camera, /id="pfCameraSettingsQuick"/);
  assert.match(camera, /camera-prelude\.bundle\.js/);
  assert.match(read('data/js/camera-extensions.bundle.js'), /PF_CAMERA_OPEN_SETTINGS_V87/);
  assert.match(js, /typeof api\?\.open === 'function'/);
  assert.match(css, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(css, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /max-height:none!important/);
  assert.match(camera, /setInterval\(\(\)=>\{saveCameraCheckpointV76\(true\)/);
});

test('v80 release pages, offline cache and docs include the new modules', () => {
  for (const page of ['index.html','editor.html']) {
    const html = read(page);
    assert.match(html, /studio\.bundle\.css/);
    assert.match(html, /studio-(?:home|editor)\.bundle\.js/);
  }
  const sw = read('sw.js');
  assert.match(sw, /CACHE_NAME = 'pixel-forge-v90\.0\.0'/);
  for (const asset of ['./data/css/studio.bundle.css','./data/js/studio-home.bundle.js','./data/js/studio-editor.bundle.js','./data/js/camera-extensions.bundle.js','./data/docs/PROJECT_DOCUMENTATION_v88.md']) {
    assert.ok(sw.includes(asset), `service worker includes ${asset}`);
    assert.ok(fs.existsSync(path.join(root, asset.slice(2))), `${asset} exists`);
  }
  assert.match(read('data/js/app.js'), /PF_APP_RELEASE='90\.0\.0'/);
});
