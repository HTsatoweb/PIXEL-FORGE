const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
require('./bundle-test-compat.cjs');

const root = path.resolve(__dirname, '../..');
const app = fs.readFileSync(path.join(root, 'data/js/app.js'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'data/js/studio-v60.js'), 'utf8');
const uiCss = fs.readFileSync(path.join(root, 'data/css/studio-v60.css'), 'utf8');
const upgrade = fs.readFileSync(path.join(root, 'data/js/forge-upgrade-v56.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function extract(from, to) {
  const a = app.indexOf(from);
  const b = app.indexOf(to, a);
  assert.ok(a >= 0 && b > a, `helper range exists: ${from}`);
  return app.slice(a, b);
}

test('world tile keys and floor division preserve arbitrary-precision positive and negative coordinates', () => {
  const code = extract('function pfWorldInt', 'function pfShiftHistoryWindow');
  const sandbox = { PF_WORLD_CHUNK_SIZE: 256, state: { width: 768, height: 512 }, BigInt, String, Number, Math, Set, TypeError };
  vm.createContext(sandbox);
  vm.runInContext(code + '\nthis.tileKeys=pfWorldTileKeys;this.floorDiv=pfFloorDivBigInt;this.worldInt=pfWorldInt;this.worldKey=pfWorldKey;', sandbox);
  const huge = 123456789012345678901234567890n;
  const keys = [...sandbox.tileKeys(huge, -huge)].sort();
  assert.equal(keys.length, 6);
  assert.ok(keys.some(key => key.startsWith(`${huge / 256n},`)));
  assert.equal(String(sandbox.worldInt('900719925474099312345')), '900719925474099312345');
  assert.equal(String(sandbox.floorDiv(-1n, 256n)), '-1');
  assert.equal(String(sandbox.floorDiv(-257n, 256n)), '-2');
  assert.equal(String(sandbox.floorDiv(257n, 256n)), '1');
  assert.equal(sandbox.worldKey('project', 7, '-256', '99999999999999999999'), 'project|7|-256|99999999999999999999');
});

test('world tile memory cache is LRU-bounded by count and approximate UTF-16 bytes', () => {
  const code = extract('function pfWorldCacheSet', 'async function pfWorldPut');
  const sandbox = {
    pfInfiniteWorld: { memory: new Map(), cacheBytes: 0 },
    PF_WORLD_CACHE_MAX_CHUNKS: 2,
    PF_WORLD_CACHE_MAX_BYTES: 100,
    String, Math
  };
  vm.createContext(sandbox);
  vm.runInContext(code + '\nthis.cacheSet=pfWorldCacheSet;', sandbox);
  sandbox.cacheSet('a', { data: '12345' });
  sandbox.cacheSet('b', { data: '12345' });
  sandbox.cacheSet('a', { data: '12345' }); // refresh a's recency
  sandbox.cacheSet('c', { data: '12345' });
  assert.equal(sandbox.pfInfiniteWorld.memory.size, 2);
  assert.equal(sandbox.pfInfiniteWorld.memory.has('a'), true);
  assert.equal(sandbox.pfInfiniteWorld.memory.has('b'), false);
  assert.equal(sandbox.pfInfiniteWorld.memory.has('c'), true);
  assert.equal(sandbox.pfInfiniteWorld.cacheBytes, 20);
});

test('listing archived chunks does not permanently fill the render cache', () => {
  const listFn = extract('async function pfWorldList', 'async function pfWorldClearProject');
  assert.match(listFn, /index\('projectId'\)\.getAll/);
  assert.match(listFn, /new Map\(records\.map/);
  assert.doesNotMatch(listFn, /pfInfiniteWorld\.memory\.set/);
  assert.match(app, /PF_WORLD_CACHE_MAX_CHUNKS = 96/);
  assert.match(app, /PF_WORLD_CACHE_MAX_BYTES = 24 \* 1024 \* 1024/);
});

test('window roll archives outgoing tiles before replacing the working canvases', () => {
  const rollFn = extract('async function pfRollWorldWindow', 'async function pfCloneArchivedLayer');
  const archive = rollFn.indexOf('await pfWorldPut');
  const mutation = rollFn.indexOf('item.layer.canvas=item.canvas');
  const originCommit = rollFn.indexOf('pfInfiniteWorld.originX=nextOriginX');
  const staleCleanup = rollFn.indexOf('for(const key of restoredKeys)');
  assert.ok(archive >= 0 && mutation > archive && originCommit > mutation && staleCleanup > originCommit);
  assert.match(rollFn, /pfDecodeWorldImage/);
  assert.match(rollFn, /pfShiftHistoryWindow\(dx,dy\)/);
  assert.match(rollFn, /pfShiftTransientState\(dx,dy\)/);
});

test('portable project save exports archived tiles but excludes chunks currently in the active window', () => {
  const exportFn = extract('async function pfExportInfiniteWorld', '// Public, narrow bridge');
  assert.match(exportFn, /portable:true/);
  assert.match(exportFn, /pfWorldTileKeys\(pfInfiniteWorld\.originX,pfInfiniteWorld\.originY\)/);
  assert.match(exportFn, /!visible\.has\(`\$\{record\.tx\},\$\{record\.ty\}`\)/);
  assert.match(app, /const worldCanvas=await pfExportInfiniteWorld\(\)/);
  assert.match(app, /worldCanvas,/);
  assert.match(app, /worldManifest\?\.portable===true/);
  assert.match(app, /pfWorldClearProject/);
  assert.match(app, /worldManifest\?\.chunks\?\.length/);
});

test('world navigation centers the requested world coordinate in the viewport', () => {
  assert.match(app, /navigateInfiniteWorld:async\(worldX,worldY\)/);
  assert.match(app, /pfFloorDivBigInt\(x-BigInt\(Math\.floor\(state\.width\/2\)\),size\)\*size/);
  assert.match(app, /state\.panX=rect\.width\/2-localX\*state\.zoom/);
  assert.match(app, /state\.panY=rect\.height\/2-localY\*state\.zoom/);
});

test('infinite mode toggling persists state and updates the HUD without a polling timer', () => {
  assert.match(app, /pf:infinite-world-toggle/);
  assert.match(app, /requestPersistentStorage\(\)\.catch/);
  assert.match(ui, /window\.addEventListener\('pf:infinite-world-toggle'/);
  assert.doesNotMatch(ui, /setInterval\(/);
});

test('portrait phones receive an always-available reference button and closed docks are inert', () => {
  assert.match(ui, /function isPortraitPhone\(\)\{return window\.innerWidth<=760 && window\.innerHeight>=window\.innerWidth;/);
  assert.match(ui, /button\.className='pf60-reference-fab'/);
  assert.match(ui, /stage\.appendChild\(button\)/);
  assert.match(ui, /dock\.inert=!open/);
  assert.match(ui, /dock\.setAttribute\('aria-hidden',String\(!open\)\)/);
  assert.match(ui, /row\.classList\.toggle\('pf59-reference-closed',!open\)/);
  assert.match(uiCss, /\.pf60-reference-fab\{display:none/);
  assert.match(uiCss, /@media\(max-width:760px\) and \(orientation:portrait\)/);
  assert.match(uiCss, /#pf56ReferenceDock\[hidden\][\s\S]*?pointer-events:none!important/);
  assert.match(uiCss, /\.pf56-stage-row\.pf59-reference-closed/);
  assert.match(upgrade, /setReferenceDock\(!!window\.matchMedia\?\.\('\(max-width: 760px\) and \(orientation: portrait\)'\)\.matches, true\)/);
});

test('all 25 material recipes reference existing brush and control IDs', () => {
  const recipes = [...ui.matchAll(/\['([^']+)','[^']+',\{([^}]+)\}\]/g)];
  assert.equal(recipes.length, 25);
  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]));
  const brushSelect = html.slice(html.indexOf('id="brushPreset"'), html.indexOf('</select>', html.indexOf('id="brushPreset"')));
  const brushOptions = new Set([...brushSelect.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]));
  for (const [, id, body] of recipes) {
    const keys = [...body.matchAll(/([A-Za-z][\w]*)\s*:/g)].map(match => match[1]);
    for (const key of keys) assert.ok(htmlIds.has(key), `${id} references missing UI control #${key}`);
    const preset = body.match(/brushPreset\s*:\s*'([^']+)'/)?.[1];
    assert.ok(preset && brushOptions.has(preset), `${id} references missing brush preset ${preset}`);
  }
});

test('world-aware edit limitations warn before active-window-only filters and merges', () => {
  assert.match(app, /const worldLimited=pfInfiniteWorld\.enabled[\s\S]*toast\(worldLimited\?'フィルターを作業窓に適用しました。画面外チャンクは未変更です'/);
  assert.match(app, /画面外の絵を失わないよう、全ワールド結合はまだ実行できません/);
  assert.match(app, /function applyCanvasPreset[\s\S]*pfInfiniteWorld\.enabled/);
  assert.match(app, /expandCanvas:\(extraW,extraH\)=>\{if\(pfInfiniteWorld\.enabled\)/);
});

test('service worker only lists existing core and optional resources', () => {
  const core = sw.match(/const CORE_FILES = \[(.*?)\];/s)?.[1] || '';
  const optional = sw.match(/const OPTIONAL_FILES = \[(.*?)\];/s)?.[1] || '';
  const refs = [...core.matchAll(/\"(\.\/[^\"]+)\"/g), ...optional.matchAll(/\"(\.\/[^\"]+)\"/g)].map(match => match[1]);
  assert.ok(refs.length >= 15, `expected consolidated offline app shell, got ${refs.length}`);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(root, ref.slice(2))), `missing service worker resource ${ref}`);
});


test('all 22 new brushes are present in the runtime registry and have material defaults', () => {
  const v61 = fs.readFileSync(path.join(root, 'data/js/studio-v61.js'), 'utf8');
  const list = v61.match(/const NEW_BRUSHES = \[([\s\S]*?)\];/)?.[1] || '';
  const ids = [...list.matchAll(/\['([^']+)'/g)].map(m => m[1]);
  assert.equal(ids.length, 22);
  const smooth = new Set([...app.match(/const SMOOTH_INK_PRESETS=new Set\(\[([\s\S]*?)\]\);/)?.[1].matchAll(/'([^']+)'/g) || []].map(m => m[1]));
  for (const id of ids) assert.ok(smooth.has(id), `${id} has a smooth material renderer`);
  for (const id of ids) assert.match(v61, new RegExp(`${id}:\\{`), `${id} has a material profile`);
  assert.match(v61, /Alt \+ 1〜8/);
});

test('infinite canvas coordinates stay as decimal strings through the navigator UI', () => {
  assert.match(ui, /BigInt\(m\.worldOriginX\)\+BigInt\(Math\.floor\(m\.width\/2\)\)/);
  assert.match(ui, /navigateInfiniteWorld\?\.\(x\.trim\(\),y\.trim\(\)\)/);
  assert.match(ui, /BigInt\(m\.worldOriginX\)\.toLocaleString\(\)/);
  assert.match(app, /pfWorldInt\(value\)/);
  assert.match(app, /version:2,portable:true/);
});

test('edge expansion no longer runs from pointerdown and pen samples are normalized', () => {
  assert.match(upgrade, /function maybeGrowForPointer\(event\) \{\s*if \(event\.type !== 'pointermove'/);
  assert.match(upgrade, /display\?\.addEventListener\('pointermove'/);
  assert.doesNotMatch(upgrade, /display\?\.addEventListener\('pointerdown',[^;]*maybeGrowForPointer/);
  assert.match(app, /if\(pfInfiniteWorld\.busy\)\{if\(\(state\.pointerDown\|\|state\.panning\)\&\&e\.pointerId===state\.activePointerId\)\{pfQueueWorldPointerEvent\('move',e\)/);
  assert.match(app, /function normalizePenPressure\(rawValue\)/);
  assert.match(app, /\.sort\(\(a,b\)=>/);
  assert.match(app, /strokeHistoryPartial/);
});

test('portrait reference dock CSS removes the hidden panel from both layout and hit testing', () => {
  const v61css = fs.readFileSync(path.join(root, 'data/css/studio-v61.css'), 'utf8');
  const v61js = fs.readFileSync(path.join(root, 'data/js/studio-v61.js'), 'utf8');
  assert.match(v61css, /#pf56ReferenceDock\[hidden\],#pf56ReferenceDock\.is-closed\{display:none!important/);
  assert.match(v61css, /\.pf56-stage-row\.pf61-reference-closed>\.stage/);
  assert.match(v61css, /max-height:36dvh/);
  assert.match(v61js, /dock\.inert=!open/);
  assert.match(v61js, /stage\.classList\.toggle\('pf61-reference-stage-expanded',!open\)/);
});


test('v61 exposes 103 distinct brushes without replacing the 81 original options', () => {
  const v61 = fs.readFileSync(path.join(root, 'data/js/studio-v61.js'), 'utf8');
  const brushSelect = html.slice(html.indexOf('id="brushPreset"'), html.indexOf('</select>', html.indexOf('id="brushPreset"')));
  const originalIds = [...brushSelect.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
  const addedBlock = v61.match(/const NEW_BRUSHES = \[([\s\S]*?)\];/)?.[1] || '';
  const addedIds = [...addedBlock.matchAll(/\['([^']+)'/g)].map(m => m[1]);
  assert.equal(originalIds.length, 81);
  assert.equal(new Set(originalIds).size, 81);
  assert.equal(addedIds.length, 22);
  assert.equal(new Set(addedIds).size, 22);
  assert.equal(addedIds.filter(id => originalIds.includes(id)).length, 0);
  assert.equal(originalIds.length + addedIds.length, 103);
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const profileBlock = v61.match(/const PROFILES = \{([\s\S]*?)\n  \};/)?.[1] || '';
  for (const [, body] of profileBlock.matchAll(/\w+:\{([^}]+)\}/g)) {
    for (const [, control] of body.matchAll(/([A-Za-z][\w]*):/g)) assert.ok(ids.has(control), `material profile references missing #${control}`);
  }
});


test('HTML IDs and loaded script/stylesheet paths have no duplicates', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const scriptPaths = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1]);
  const cssPaths = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML id attributes are unique');
  assert.equal(new Set(scriptPaths).size, scriptPaths.length, 'script paths are loaded once');
  assert.equal(new Set(cssPaths).size, cssPaths.length, 'stylesheet paths are loaded once');
});

test('HTML and service worker include the v61 modules and bump the cache name', () => {
  assert.match(html, /studio-v60\.css/);
  assert.match(html, /studio-v61\.css/);
  assert.match(html, /studio-v60\.js/);
  assert.match(html, /studio-v61\.js/);
  assert.match(html, /studio-v62\.js/);
  assert.match(sw, /pixel-forge-v92.0.0/);
  assert.match(html, /Web Studio Edition v92\.0/);
  assert.ok(fs.existsSync(path.join(root, 'data/docs/CHANGELOG_v78_JA.md')));
  assert.ok(!fs.existsSync(path.join(root, 'data/docs/CHANGELOG_v68_JA.md')));
  assert.match(sw, /\.\/data\/css\/studio-v60\.css/);
  assert.match(sw, /\.\/data\/css\/studio-v61\.css/);
  assert.match(sw, /\.\/data\/js\/studio-v60\.js/);
  assert.match(sw, /\.\/data\/js\/studio-v61\.js/);
  assert.match(sw, /\.\/data\/css\/studio-v62\.css/);
  assert.match(sw, /\.\/data\/js\/studio-v62\.js/);
  for (const rel of ['./data/css/studio-v60.css','./data/js/studio-v60.js','./data/css/studio-v61.css','./data/js/studio-v61.js','./data/css/studio-v62.css','./data/js/studio-v62.js','./data/js/app.js','./data/js/forge-upgrade-v56.js']) {
    assert.ok(fs.existsSync(path.join(root, rel)), `${rel} exists`);
  }
});
