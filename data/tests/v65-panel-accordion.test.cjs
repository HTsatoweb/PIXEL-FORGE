const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const script = fs.readFileSync(path.join(root, 'data/js/panel-accordion-v65.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'data/css/panel-accordion-v65.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'data/js/app.js'), 'utf8');
const v59 = fs.readFileSync(path.join(root, 'data/js/reference-ui-repair-v59.js'), 'utf8');
const modeEngines = fs.readFileSync(path.join(root, 'data/js/mode-engines-v38.js'), 'utf8');
const uiEnhance = fs.readFileSync(path.join(root, 'data/js/ui-enhance.js'), 'utf8');
const studioExpansion = fs.readFileSync(path.join(root, 'data/js/studio-expansion-v36.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

class ClassList {
  constructor(initial = []) { this.values = new Set(initial); }
  add(...names) { names.forEach(name => this.values.add(name)); }
  remove(...names) { names.forEach(name => this.values.delete(name)); }
  contains(name) { return this.values.has(name); }
  toggle(name, force) { if (force === undefined) force = !this.contains(name); if (force) this.add(name); else this.remove(name); return force; }
}
class FakeElement {
  constructor(tagName = 'div', classes = []) {
    this.tagName = tagName.toUpperCase(); this.classList = new ClassList(classes); this.attributes = {};
    this.children = []; this.parentElement = null; this.isConnected = true; this.inert = false;
    this.dataset = {}; this.listeners = {}; this.textContent = ''; this.childNodes = [];
  }
  get parentNode() { return this.parentElement; }
  appendChild(child) { child.parentElement = this; this.children.push(child); return child; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  matches(selector) {
    return selector.split(',').some(part => {
      part = part.trim();
      if (part === '.panel') return this.classList.contains('panel');
      if (part === '.panelhead') return this.classList.contains('panelhead');
      if (part === '.panel > .panelhead') return this.classList.contains('panelhead') && this.parentElement?.classList.contains('panel');
      if (part === 'button') return this.tagName === 'BUTTON';
      if (part === 'a') return this.tagName === 'A';
      if (part === 'input') return this.tagName === 'INPUT';
      if (part === 'select') return this.tagName === 'SELECT';
      if (part === 'textarea') return this.tagName === 'TEXTAREA';
      if (part === '[data-no-panel-toggle]') return Object.hasOwn(this.dataset, 'noPanelToggle');
      return false;
    });
  }
  closest(selector) {
    let node = this;
    while (node) { if (node.matches?.(selector)) return node; node = node.parentElement; }
    return null;
  }
  querySelector(selector) {
    if (selector === ':scope > .panelhead') return this.children.find(child => child.classList.contains('panelhead')) || null;
    return null;
  }
  querySelectorAll(selector) {
    const found = [];
    const walk = node => { for (const child of node.children) { if (child.matches?.(selector)) found.push(child); walk(child); } };
    walk(this); return found;
  }
  dispatchEvent(event) { (this.listeners[event.type] || []).forEach(fn => fn(event)); return true; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
}
function boot() {
  const body = new FakeElement('body');
  const docListeners = {};
  const document = {
    body,
    addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); },
    querySelectorAll(selector) { return body.querySelectorAll(selector); },
    createElement(tag) { return new FakeElement(tag); }
  };
  const store = new Map();
  const localStorage = { getItem(key) { return store.get(key) ?? null; }, setItem(key, value) { store.set(key, String(value)); } };
  class CustomEvent { constructor(type, init = {}) { this.type = type; this.bubbles = !!init.bubbles; this.detail = init.detail; } }
  const window = {};
  const sandbox = { window, document, localStorage, CustomEvent, Node: { TEXT_NODE: 3 }, console, requestAnimationFrame(fn) { fn(); }, MutationObserver: undefined };
  vm.runInNewContext(script, sandbox, { filename: 'panel-accordion-v65.js' });
  return {
    window, document, body, localStorage,
    dispatch(type, event) { for (const fn of docListeners[type] || []) fn(event); },
    makePanel(id) {
      const panel = new FakeElement('section', ['panel']); panel.id = id;
      const head = new FakeElement('div', ['panelhead']); panel.appendChild(head);
      const control = new FakeElement('input'); panel.appendChild(control); body.appendChild(panel);
      return { panel, head, control };
    }
  };
}

test('one delegated click toggles a PC panel and synchronizes both legacy CSS states', () => {
  const env = boot(); const { panel, head, control } = env.makePanel('problemPanel');
  env.window.PF_PANEL_ACCORDION.sync();
  env.dispatch('click', { target: head });
  assert.equal(panel.classList.contains('folded'), true);
  assert.equal(panel.classList.contains('pf59-panel-collapsed'), true);
  assert.equal(head.getAttribute('aria-expanded'), 'false');
  assert.equal(control.inert, true);
  assert.equal(control.getAttribute('aria-hidden'), 'true');
  const saved = JSON.parse(env.localStorage.getItem('pf-studio-v59-panel-folds'));
  assert.equal(saved.problemPanel, false);
  env.dispatch('click', { target: head });
  assert.equal(panel.classList.contains('folded'), false);
  assert.equal(panel.classList.contains('pf59-panel-collapsed'), false);
  assert.equal(head.getAttribute('aria-expanded'), 'true');
  assert.equal(control.inert, false);
  assert.equal(control.getAttribute('aria-hidden'), null);
});

test('Enter and Space keyboard activation each toggle only once', () => {
  const env = boot(); const { panel, head } = env.makePanel('keyboardPanel');
  let prevented = false;
  env.dispatch('keydown', { target: head, key: 'Enter', repeat: false, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(panel.classList.contains('folded'), true);
  env.dispatch('keydown', { target: head, key: ' ', repeat: false, preventDefault() {} });
  assert.equal(panel.classList.contains('folded'), false);
});

test('nested controls in a panel header do not accidentally fold the panel by keyboard', () => {
  const env = boot(); const { panel, head } = env.makePanel('headerControlPanel');
  const button = new FakeElement('button'); head.appendChild(button);
  env.dispatch('keydown', { target: button, key: 'Enter', repeat: false, preventDefault() {} });
  assert.equal(panel.classList.contains('folded'), false);
});

test('panels inserted after startup are supported by delegated events', () => {
  const env = boot();
  env.dispatch('click', { target: env.makePanel('dynamicPanel').head });
  const panel = env.body.children[0];
  assert.equal(panel.classList.contains('folded'), true);
  assert.equal(env.window.PF_PANEL_ACCORDION.audit().panels, 1);
});

test('diagnostic rows and Studio+ cards have native / keyboard-accessible disclosure support', () => {
  assert.match(app, /document\.createElement\('details'\)/);
  assert.match(app, /document\.createElement\('summary'\)/);
  assert.match(app, /pf65-diagnostic-disclosure/);
  assert.match(script, /enhanceStudioCards/);
  assert.match(script, /pf65-card-collapsed/);
  assert.match(script, /event\.key !== 'Enter' && event\.key !== ' '/);
  assert.match(css, /\.pf-diagnostics-list \.pf65-diagnostic-disclosure > summary/);
  assert.match(css, /#pfV36Studio \.pf36-card\.pf65-card-collapsed > :not\(h4\)/);
  assert.match(studioExpansion, /pf65-recovery-disclosure/);
  assert.match(studioExpansion, /document\.createElement\('details'\)/);
  assert.match(studioExpansion, /pf65-recovery-disclosure/);
  assert.match(css, /#pf36RecoveryResults \.pf65-recovery-disclosure > summary/);
});

test('all programmatic open actions use the common accordion API when available', () => {
  assert.match(v59, /window\.PF_PANEL_ACCORDION/);
  assert.match(uiEnhance, /PF_PANEL_ACCORDION\?\.expand/);
  assert.match(uiEnhance, /PF_PANEL_ACCORDION\?\.collapse/);
  assert.match(modeEngines, /PF_PANEL_ACCORDION\?\.expand/);
  assert.match(modeEngines, /classList\.remove\('pf-mode-panel-hidden'\)/);
  assert.match(app, /PF_PANEL_ACCORDION\[item\.folded\?'collapse':'expand'\]/);
});

test('v65 assets are loaded once, precached, and the startup meter includes the new module', () => {
  assert.equal((html.match(/panel-accordion-v65\.css/g) || []).length, 1);
  assert.equal((html.match(/panel-accordion-v65\.js/g) || []).length, 1);
  assert.match(html, /total=1,done=false/);
  assert.match(sw, /pixel-forge-v90.0.0/);
  assert.match(sw, /\.\/data\/css\/panel-accordion-v65\.css/);
  assert.match(sw, /\.\/data\/js\/panel-accordion-v65\.js/);
  assert.match(html, /app-integration-v66\.js/);
  assert.match(sw, /app-integration-v66\.js/);
});
