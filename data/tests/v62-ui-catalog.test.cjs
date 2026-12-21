const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'data/js/app.js'), 'utf8');
const moduleSource = fs.readFileSync(path.join(root, 'data/js/studio-v62.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'data/css/studio-v62.css'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function fakeElement(id) {
  const handlers = {};
  const children = [];
  return {
    id, dataset: {}, style: {}, children, hidden: id === 'pf62CatalogModal', value: id === 'pf62DesktopDensity' ? 'balanced' : 'all',
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener(type, fn) { (handlers[type] ||= []).push(fn); },
    setAttribute() {}, focus() {},
    replaceChildren(...items) { children.splice(0, children.length, ...items); },
    appendChild(item) { children.push(item); }, append(...items) { children.push(...items); },
    click() { for (const fn of handlers.click || []) fn({ target: this, preventDefault() {} }); },
    querySelector(selector) { return selector.startsWith('option[value=') ? {} : null; },
    get handlers() { return handlers; }
  };
}
function executeStudioModule() {
  const ids = [...new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]))];
  for (const id of [
    'pf62CatalogModal','pf62CatalogOpen','pf62CatalogClose','pf62CatalogGrid','pf62CatalogSearch',
    'pf62CatalogMore','pf62CatalogTabs','pf62CatalogCategory','pf62DesktopDensity','settingTheme','brushPreset'
  ]) if (!ids.includes(id)) ids.push(id);
  const elements = Object.fromEntries(ids.map(id => [id, fakeElement(id)]));
  const classNames = new Set();
  const classList = {
    add(name) { classNames.add(name); }, remove(name) { classNames.delete(name); },
    toggle(name, force) { if (force) classNames.add(name); else classNames.delete(name); },
    contains(name) { return classNames.has(name); }
  };
  const categoryButtons = ['all','brush','palette','canvas','workspace'].map(category => { const button=fakeElement('tab-'+category);button.dataset.pf62Category=category;return button; });
  const document = {
    body: { classList }, documentElement: { dataset: { pfTheme: 'midnight' } }, activeElement: null,
    getElementById(id) { return elements[id] || null; },
    querySelectorAll(selector) { return selector === '[data-pf62-category]' ? categoryButtons : []; }, addEventListener() {}, createElement(tag) { return fakeElement(tag); }
  };
  const calls = { themes: [], scales: [], tools: [], brushes: [], controls: [], colors: [], toasts: [] };
  const window = {
    PF_STUDIO_API: {
      setAppTheme(theme) { calls.themes.push(theme); return true; }, setAppUiScale(value) { calls.scales.push(value); return true; }, setTool(value) { calls.tools.push(value); return true; },
      setBrushPreset(value) { calls.brushes.push(value); return true; }, setControl(id,value) { calls.controls.push([id,value]); return true; }, setColor(value) { calls.colors.push(value); return true; }, toast(value) { calls.toasts.push(value); }
    }
  };
  const sandbox = {
    document, window, localStorage: { getItem() { return null; }, setItem() {} },
    requestAnimationFrame(fn) { fn(); }, console, Intl
  };
  vm.createContext(sandbox);
  vm.runInContext(moduleSource, sandbox, { filename: 'studio-v62.js' });
  return { api: window.PF_STUDIO_V62, elements, classNames, calls, categoryButtons };
}

test('v62 catalog creates 520 actionable entries with the expected category totals', () => {
  const { api } = executeStudioModule();
  const result = api.audit();
  assert.equal(result.presetCount, 520);
  assert.deepEqual(JSON.parse(JSON.stringify(result.counts)), { brush: 250, palette: 120, canvas: 100, workspace: 50 });
  assert.equal(result.duplicateIds, 0);
  assert.equal(result.allBrushesExist, true);
  assert.deepEqual(JSON.parse(JSON.stringify(result.missingProfileControls)), []);
  assert.ok(result.profileControlCount >= 15);
  assert.equal(result.canvasWithinLimits, true);
});


test('catalog search and category selector update the rendered result list', () => {
  const { api, elements } = executeStudioModule();
  api.openCatalog();
  assert.equal(elements.pf62CatalogModal.hidden, false);
  assert.equal(elements.pf62CatalogGrid.children.length, 72);
  elements.pf62CatalogSearch.handlers.input[0]({ target: { value: 'gpen' } });
  assert.equal(elements.pf62CatalogGrid.children.length, 10);
  elements.pf62CatalogCategory.value = 'palette';
  elements.pf62CatalogCategory.handlers.change[0]({ target: elements.pf62CatalogCategory });
  assert.equal(elements.pf62CatalogCategory.value, 'palette');
  assert.equal(elements.pf62CatalogGrid.children.length, 0, 'brush search should not leak into palette results');
  elements.pf62CatalogSearch.handlers.input[0]({ target: { value: 'モノクローム' } });
  assert.equal(elements.pf62CatalogGrid.children.length, 12);
  elements.pf62CatalogClose.click();
  assert.equal(elements.pf62CatalogModal.hidden, true);
});

test('selecting a brush recipe calls the real brush and tool bridge methods', () => {
  const { api, elements, calls } = executeStudioModule();
  api.openCatalog();
  elements.pf62CatalogSearch.handlers.input[0]({ target: { value: 'Gペン · 細密' } });
  assert.equal(elements.pf62CatalogGrid.children.length, 1);
  const card=elements.pf62CatalogGrid.children[0];
  const action=card.children[2].children[0];
  elements.pf62CatalogGrid.handlers.click[0]({target:{closest(){return action;}}});
  assert.equal(calls.brushes.length, 1);
  assert.equal(calls.tools.at(-1), 'brush');
  assert.ok(calls.controls.length >= 15);
});

test('selecting a workspace preset synchronizes the theme and display density', () => {
  const { api, elements, calls, classNames } = executeStudioModule();
  api.openCatalog();
  elements.pf62CatalogSearch.handlers.input[0]({ target: { value: 'Aurora · タッチ優先' } });
  assert.equal(elements.pf62CatalogGrid.children.length, 1);
  const action=elements.pf62CatalogGrid.children[0].children[2].children[0];
  elements.pf62CatalogGrid.handlers.click[0]({target:{closest(){return action;}}});
  assert.deepEqual(calls.themes, ['aurora']);
  assert.ok(classNames.has('pf62-density-touch'));
  assert.equal(elements.pf62DesktopDensity.value, 'touch');
});


test('palette cards apply the selected chip as the foreground color', () => {
  const { api, elements, calls } = executeStudioModule();
  api.openCatalog();
  elements.pf62CatalogCategory.value = 'palette';
  elements.pf62CatalogCategory.handlers.change[0]({ target: elements.pf62CatalogCategory });
  elements.pf62CatalogSearch.handlers.input[0]({ target: { value: 'ネオン' } });
  assert.equal(elements.pf62CatalogGrid.children.length, 12);
  const chip=elements.pf62CatalogGrid.children[0].children[2].children[0];
  elements.pf62CatalogGrid.handlers.click[0]({target:{closest(){return chip;}}});
  assert.equal(calls.colors.length, 1);
  assert.match(calls.colors[0], /^#[0-9a-f]{6}$/i);
});

test('canvas profiles populate the existing new-document dialog without auto-creating a document', () => {
  const { api, elements } = executeStudioModule();
  api.openCatalog();
  elements.pf62CatalogCategory.value = 'canvas';
  elements.pf62CatalogCategory.handlers.change[0]({ target: elements.pf62CatalogCategory });
  elements.pf62CatalogSearch.handlers.input[0]({ target: { value: 'ポスター' } });
  assert.equal(elements.pf62CatalogGrid.children.length, 10);
  const action=elements.pf62CatalogGrid.children[0].children[2].children[0];
  elements.pf62CatalogGrid.handlers.click[0]({target:{closest(){return action;}}});
  assert.ok(Number(elements.newWidth.value) >= 64);
  assert.ok(Number(elements.newHeight.value) >= 64);
  assert.equal(elements.newPreset.value, 'custom');
});

test('v62 adds ten themes while retaining the ten original themes', () => {
  const themeBlock = app.match(/const knownThemes=\[(.*?)\];/)?.[1] || '';
  const themes = [...themeBlock.matchAll(/'([^']+)'/g)].map(match => match[1]);
  const { api } = executeStudioModule();
  const result = api.audit();
  assert.equal(themes.length, 20);
  assert.equal(new Set(themes).size, 20);
  assert.equal(result.themeCount, 10, 'ten newly added selectable themes');
  for (const theme of api.themes) assert.match(css, new RegExp(`body\\.pf-theme-${theme}\\s*\\{`));
});

test('desktop workspace reserves inspector width and prevents canvas compression', () => {
  assert.match(css, /@media\s*\(min-width:\s*1024px\)/);
  assert.match(css, /#rightbar\.rightbar\{flex:\s*0\s*0\s*var\(--pf62-sidebar-width\)/);
  assert.match(css, /--pf62-sidebar-width:\s*324px/);
  assert.match(css, /--pf62-editor-min:\s*420px/);
  assert.match(css, /#rightbar\.rightbar\{flex:\s*0\s*0\s*258px/);
});

test('mobile controls use a separate compact layout with touch-sized buttons', () => {
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /#rightbar\.rightbar\{max-width:min\(92vw,390px\)/);
  assert.match(css, /\.rightbar button,\.rightbar select,\.rightbar input:not\(\[type=range\]\)\{min-height:40px/);
  assert.match(css, /\.topbar \.topbtn\{min-width:38px;min-height:40px/);
});

test('catalog remains modal-based and does not add a permanent sidebar', () => {
  assert.match(html, /id="pf62CatalogModal"[^>]*role="dialog"/);
  assert.match(html, /id="pf62CatalogCategory"/);
  assert.match(moduleSource, /pf62CatalogCategory.*addEventListener\('change'/);
  assert.match(moduleSource, /bridge\.setTool\?\.\('brush'\)/);
  assert.doesNotMatch(moduleSource, /setControl\('tool','brush'\)/);
});

test('twenty app themes are included in theme switch and persisted through settings', () => {
  const apply = app.match(/function applyAppSettings\(\)\{([^}]+)\}/)?.[1] || '';
  assert.match(apply, /'aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal'/);
  assert.match(app, /setAppTheme:\(theme\)=>\{const known=\[/);
  assert.match(app, /if\(\$\('settingTheme'\)\)\$\('settingTheme'\)\.value=theme/);
  assert.match(app, /if\(\$\('settingUiScale'\)\)\$\('settingUiScale'\)\.value=String\(appSettings\.uiScale\)/);
  for (const theme of ['aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal']) {
    assert.match(html, new RegExp(`<option value="${theme}"`));
  }
});

test('v62 styles and scripts are loaded once and precached with a fresh cache name', () => {
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match => match[1]);
  const styles = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(scripts).size, scripts.length);
  assert.equal(new Set(styles).size, styles.length);
  assert.match(html, /studio-home\.bundle\.js/);
  assert.match(html, /studio\.bundle\.css/);
  assert.match(sw, /pixel-forge-v90.0.0/);
  assert.match(sw, /\.\/data\/css\/studio\.bundle\.css/);
  assert.match(sw, /\.\/data\/js\/studio-home\.bundle\.js/);
  assert.match(html, /total=1,done=false/);
  assert.equal([...html.matchAll(/<script\b(?=[^>]*\bsrc=)[^>]*\bdata-pf-boot-module/g )].length, 1, 'one consolidated external bundle is counted in the startup meter');
});
