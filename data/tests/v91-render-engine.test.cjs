const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

test('v91 renderer exposes manual and automatic engine modes with safe 2D fallback', () => {
  const renderer = read('data/js/render-engine-v91.js');
  for (const mode of ['auto', 'webgpu', 'webgl2', 'canvas2d']) assert.ok(renderer.includes(`'${mode}'`));
  assert.match(renderer, /restoreCanvas2D\(/);
  assert.match(renderer, /webglcontextlost/);
  assert.match(renderer, /device\.lost/);
});

test('v91 never hides the original display canvas before the first GPU frame', () => {
  const renderer = read('data/js/render-engine-v91.js');
  const make = renderer.indexOf('function makeCanvas');
  const present = renderer.indexOf('function notePresented');
  assert.ok(make >= 0 && present > make);
  assert.match(renderer.slice(make, present), /display\.style\.opacity = '1'/);
  assert.match(renderer.slice(present, present + 500), /display\.style\.opacity = '0'/);
});

test('v91 reuses WebGL texture storage instead of reallocating every frame', () => {
  const renderer = read('data/js/render-engine-v91.js');
  assert.match(renderer, /texSubImage2D\(/);
  assert.match(renderer, /texImage2D\(gl\.TEXTURE_2D, 0, gl\.RGBA, width, height, 0, gl\.RGBA, gl\.UNSIGNED_BYTE, null\)/);
});

test('both entry points expose the same detailed render and theme settings', () => {
  for (const file of ['index.html', 'editor.html']) {
    const html = read(file);
    for (const id of ['settingTheme', 'settingRenderEngine', 'settingRenderFps', 'settingRenderPowerPreference', 'settingRenderMaxGpuMB', 'pfRenderEngineStatus', 'pfRenderEngineRecheck']) assert.ok(html.includes(`id="${id}"`), `${file}: ${id}`);
    assert.match(html, /render-engine-v91\.js/);
  }
});

test('home and editor notify the active renderer after every complete frame', () => {
  for (const file of ['data/js/studio-home.bundle.js', 'data/js/studio-editor.bundle.js']) {
    const js = read(file);
    assert.match(js, /PF_RENDER_ENGINE_V91\|\|window\.PF_GPU_RENDERER_V89/);
    assert.match(js, /renderEngine:'auto'/);
    assert.match(js, /settingRenderMaxGpuMB/);
  }
});

test('rigger brush hair strands have visible width and opacity while other brush math remains intact', () => {
  for (const file of ['data/js/studio-home.bundle.js', 'data/js/studio-editor.bundle.js']) {
    const js = read(file);
    assert.match(js, /isRigger=preset==='riggerBrush'/);
    assert.match(js, /Math\.min\(\.88,alpha\*\(\.42\+thickness\*\.32\)/);
    assert.match(js, /Math\.min\(\.24,alpha\*\(\.018\+thickness\*\.052\)/);
  }
});

test('autosave has a single in-flight guard and capped retry backoff', () => {
  for (const file of ['data/js/studio-home.bundle.js', 'data/js/studio-editor.bundle.js']) {
    const js = read(file);
    assert.match(js, /autosaveInFlight=null, autosaveFailures=0/);
    assert.match(js, /function scheduleAutosave\(\{retry=false\}=\{\}\)/);
    assert.match(js, /Math\.min\(60000,base\*Math\.pow\(2/);
    assert.match(js, /Autosave failed; retry scheduled/);
  }
});

test('v91 offline cache includes renderer v91 and keeps the old IndexedDB schema unchanged', () => {
  const sw = read('sw.js');
  const home = read('data/js/studio-home.bundle.js');
  assert.match(sw, /pixel-forge-v92\.0\.0/);
  assert.match(sw, /render-engine-v91\.js/);
  assert.match(home, /indexedDB\.open\('PixelForgeDB',3\)/);
});

test('v91 GPU presentation preserves upright WebGPU image orientation', () => {
  const engine = read('data/js/render-engine-v91.js');
  assert.match(engine, /source: display, flipY: false/);
  assert.match(engine, /WebGPU texture coordinates use a top-left origin/);
});

test('v91 graphics capability probe is cached and avoids per-frame synchronous GL error polling', () => {
  const engine = read('data/js/render-engine-v91.js');
  assert.match(engine, /if \(supportCache\) return supportCache/);
  assert.match(engine, /supportCache = Object\.freeze/);
  assert.doesNotMatch(engine, /gl\.getError\(\)/);
  assert.match(engine, /gl\.isContextLost\(\)/);
});
