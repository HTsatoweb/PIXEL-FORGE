/* PIXEL FORGE STUDIO v84 — mode-aware UI orchestration and low-latency controls.
   The module adds navigation and presentation only; project/media schemas are untouched. */
(() => {
  'use strict';
  if (window.PF_UI_REFORM_V84) return;

  const $ = id => document.getElementById(id);
  const KEY_ALL = 'pf-v84-show-all-panels';
  const idKeys = {
    eraserSettingsPanel: 'eraser', smudgePanel: 'smudge', artistPhysicsPanel: 'material',
    microDynamicsPanel: 'micro', paperPhysicsPanel: 'paperPhysics', mobileArtistPanel: 'deviceTouch',
    transformPanel: 'transform', feelPanel: 'feel', devicePanel: 'device', pf35PrecisionPanel: 'precision',
    enginePanel: 'engine', brushLabPanel: 'brushLab', pfModePaletteV83: 'palette'
  };
  const headingRules = [
    [/^COLOR\b|カラー/, 'color'], [/^BRUSH ENGINE\b|ブラシ設定/, 'brush'],
    [/^PIXEL ERASER\b/, 'eraser'], [/^SMUDGE TOOL\b/, 'smudge'],
    [/^ANALOG BRUSH LIBRARY\b|画材プリセット/, 'preset'], [/^PAPER LAB\b|紙の質感/, 'paper'],
    [/^ARTIST PHYSICS LAB\b/, 'material'], [/^ULTRA MICRO-DYNAMICS\b/, 'micro'],
    [/^PAPER MICROSTRUCTURE\b/, 'paperPhysics'], [/^MOBILE & DEVICE CONTROL\b/, 'deviceTouch'],
    [/^TRACE \/ REFERENCE\b/, 'reference'], [/^TYPOGRAPHY\b/, 'typography'],
    [/^ANIMATION DESK\b/, 'animation'], [/^CREATIVE LAB\b/, 'creative'],
    [/^OBJECT TRANSFORM\b/, 'transform'], [/^STYLUS FEEL\b/, 'feel'],
    [/^DEVICE & PERFORMANCE\b/, 'device'], [/^LAYERS\b/, 'layers'],
    [/^PRECISION CONTROL\b/, 'precision'], [/^ENGINE STATUS\b/, 'engine'],
    [/^CANVAS\b/, 'canvas'], [/^BRUSH LAB\b/, 'brushLab'], [/^PAINT MIXER\b/, 'palette']
  ];
  const modeApi = () => window.PF_MODE_UI;
  let allPanels = false;
  let searchTerm = '';
  let currentMode = 'beginner';
  let nav = null;
  let raf = 0;

  function normalizeMode(mode) {
    const modes = modeApi()?.modes || {};
    return Object.prototype.hasOwnProperty.call(modes, mode) ? mode : 'beginner';
  }
  function modeNow() {
    return normalizeMode(modeApi()?.getSelected?.() || document.body?.dataset?.pfModeEngine || document.documentElement?.dataset?.pfWorkspaceMode || 'beginner');
  }
  function resolvePanelKey(panel) {
    if (!panel) return '';
    if (idKeys[panel.id]) return idKeys[panel.id];
    const heading = panel.querySelector?.(':scope > .panelhead');
    const raw = (heading?.textContent || panel.getAttribute?.('aria-label') || '').replace(/\s+/g, ' ').trim();
    for (const [pattern, key] of headingRules) if (pattern.test(raw)) return key;
    return panel.dataset.pfModePanel || '';
  }
  function collectPanels() {
    const right = $('rightbar');
    if (!right) return [];
    return [...right.querySelectorAll(':scope > .panel')].map(panel => {
      const key = resolvePanelKey(panel);
      if (key) {
        panel.dataset.pfModePanel = key;
        panel.dataset.pf84PanelKey = key;
      }
      const head = panel.querySelector(':scope > .panelhead');
      panel.dataset.pf84PanelLabel = (head?.textContent || panel.getAttribute('aria-label') || key || '設定').replace(/\s+/g, ' ').trim();
      const advanced = ['material','micro','paperPhysics','deviceTouch','device','precision','engine','feel','brushLab'].includes(key);
      panel.dataset.pf84Level = advanced ? 'advanced' : 'basic';
      return { panel, key, label: panel.dataset.pf84PanelLabel, searchable: (panel.textContent || '').toLocaleLowerCase() };
    });
  }
  function configFor(mode) {
    const config = modeApi()?.modes?.[normalizeMode(mode)];
    if (!config) return null;
    if (Array.isArray(config.panels) && !config.panels.includes('palette')) {
      const at = config.panels.indexOf('color');
      config.panels.splice(at >= 0 ? at + 1 : 0, 0, 'palette');
    }
    return config;
  }
  function ensureNav() {
    const right = $('rightbar');
    if (!right) return null;
    if (nav?.isConnected) return nav;
    nav = $('pf84PanelNav');
    if (nav) return nav;
    nav = document.createElement('section');
    nav.id = 'pf84PanelNav';
    nav.className = 'pf84-panel-nav';
    nav.setAttribute('aria-label', '設定パネル検索と表示');
    nav.innerHTML = `
      <div class="pf84-nav-top">
        <div class="pf84-nav-title"><span class="pf84-nav-mark">✦</span><div><strong>WORKSPACE SETTINGS</strong><small id="pf84ModeName">モード設定</small></div></div>
        <button type="button" id="pf84AllPanels" class="pf84-nav-all" aria-pressed="false">全パネル</button>
      </div>
      <label class="pf84-panel-search"><span aria-hidden="true">⌕</span><input id="pf84PanelSearch" type="search" placeholder="設定・画材・機能を検索…" autocomplete="off" aria-label="設定パネルを検索"><kbd>Esc</kbd></label>
      <div class="pf84-nav-bottom"><span id="pf84PanelCount" aria-live="polite">パネルを確認中…</span><button type="button" id="pf84ShowPalette" class="pf84-nav-palette">絵の具パレットへ</button></div>
      <div class="pf84-latency-row"><span><b>描画プレビュー</b><small id="pf84LatencyHelp">高精度表示</small></span><button type="button" id="pf84LatencyToggle" aria-pressed="false">応答優先へ</button></div>
      <div class="pf84-render-note" id="pf84GraphicsNote">実描画：Canvas 2D · 入力：Pointer Events / coalesced samples · WebGL2 / WebGPUは未接続</div>`;
    const firstPanel = right.querySelector(':scope > .panel');
    if (firstPanel) right.insertBefore(nav, firstPanel);
    else right.prepend(nav);
    nav.addEventListener('input', event => {
      if (event.target?.id === 'pf84PanelSearch') {
        searchTerm = event.target.value.trim().toLocaleLowerCase();
        applyVisibility();
      }
    });
    nav.addEventListener('click', event => {
      const all = event.target.closest?.('#pf84AllPanels');
      if (all) {
        allPanels = !allPanels;
        try { sessionStorage.setItem(KEY_ALL, allPanels ? '1' : '0'); } catch (_) {}
        applyVisibility();
        return;
      }
      if (event.target.closest?.('#pf84ShowPalette')) {
        const palette = $('pfModePaletteV83');
        palette?.classList.remove('pf84-mode-hidden', 'pf84-search-hidden', 'pf-mode-panel-hidden');
        palette?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        if (palette && window.PF_PANEL_ACCORDION?.expand) window.PF_PANEL_ACCORDION.expand(palette);
        return;
      }
      if (event.target.closest?.('#pf84LatencyToggle')) toggleLatency();
    });
    $('pf84PanelSearch')?.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); event.target.value = ''; searchTerm = ''; applyVisibility(); }
    });
    try { allPanels = sessionStorage.getItem(KEY_ALL) === '1'; } catch (_) {}
    syncLatencyButton();
    return nav;
  }
  function setHidden(panel, hidden, searchHidden = false) {
    panel.classList.remove('pf-mode-panel-hidden');
    panel.classList.toggle('pf84-mode-hidden', hidden && !searchHidden);
    panel.classList.toggle('pf84-search-hidden', searchHidden);
    panel.setAttribute('aria-hidden', String(hidden || searchHidden));
    try { panel.inert = !!(hidden || searchHidden); } catch (_) {}
  }
  function applyVisibility() {
    const mode = modeNow();
    currentMode = mode;
    const config = configFor(mode);
    const allow = config?.panels === 'all' ? null : new Set(config?.panels || []);
    const items = collectPanels();
    let visible = 0;
    for (const item of items) {
      const { panel, key, searchable } = item;
      const modeVisible = allPanels || !allow || !key || allow.has(key);
      const searchVisible = !!searchTerm && (searchable.includes(searchTerm) || item.label.toLocaleLowerCase().includes(searchTerm));
      const hiddenBySearch = !!searchTerm && !searchVisible;
      const hiddenByMode = !searchTerm && !modeVisible;
      setHidden(panel, hiddenByMode, hiddenBySearch);
      if (!(hiddenBySearch || hiddenByMode)) visible++;
    }
    const modeName = $('pf84ModeName');
    const title = config?.name || mode;
    if (modeName) modeName.textContent = title + (allPanels ? ' · 全パネル表示' : ' · モード別表示');
    const button = $('pf84AllPanels');
    if (button) { button.setAttribute('aria-pressed', String(allPanels)); button.textContent = allPanels ? '標準に戻す' : '全パネル'; }
    const count = $('pf84PanelCount');
    if (count) count.textContent = searchTerm ? `検索結果 ${visible} 件` : `${visible} / ${items.length} パネル表示`;
    const paletteButton = $('pf84ShowPalette');
    if (paletteButton) paletteButton.hidden = !items.some(x => x.key === 'palette');
    syncLatencyButton();
    document.documentElement.dataset.pf84WorkspaceMode = mode;
  }
  function syncLatencyButton() {
    const button = $('pf84LatencyToggle');
    const help = $('pf84LatencyHelp');
    const select = $('strokePreviewMode');
    if (!button) return;
    const responsive = select?.value === 'responsive';
    button.setAttribute('aria-pressed', String(responsive));
    button.textContent = responsive ? '高精度へ戻す' : '応答優先へ';
    if (help) help.textContent = responsive ? '軽量プレビュー・確定描画は維持' : '高精度表示';
  }
  function toggleLatency() {
    const select = $('strokePreviewMode');
    if (!select) { const el = $('pf84LatencyHelp'); if (el) el.textContent = '詳細設定パネルで変更できます'; return; }
    select.value = select.value === 'responsive' ? 'accurate' : 'responsive';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    syncLatencyButton();
  }
  function scheduleRefresh() {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; ensureNav(); applyVisibility(); });
  }
  function refresh() { ensureNav(); collectPanels(); applyVisibility(); }
  function install() {
    ensureNav();
    refresh();
    $('pfEditorModeSelect')?.addEventListener('change', scheduleRefresh);
    $('strokePreviewMode')?.addEventListener('change', syncLatencyButton);
    const root = document.documentElement;
    new MutationObserver(records => {
      if (records.some(r => r.attributeName === 'data-pf-workspace-mode')) scheduleRefresh();
    }).observe(root, { attributes: true, attributeFilter: ['data-pf-workspace-mode'] });
    const body = document.body;
    new MutationObserver(records => {
      if (records.some(r => r.attributeName === 'data-pf-mode-engine')) scheduleRefresh();
    }).observe(body, { attributes: true, attributeFilter: ['data-pf-mode-engine'] });
    const right = $('rightbar');
    if (right) new MutationObserver(records => {
      if (records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('.panel') || n.querySelector?.('.panel'))))) scheduleRefresh();
    }).observe(right, { childList: true });
    window.addEventListener('resize', scheduleRefresh, { passive: true });
  }

  const api = Object.freeze({
    version: '84.0.0',
    resolvePanelKey,
    normalizeMode,
    getModePanels: mode => { const p = configFor(mode)?.panels; return p === 'all' ? 'all' : [...(p || [])]; },
    audit: () => {
      const items = collectPanels();
      return { version: '84.0.0', mode: modeNow(), panelCount: items.length, mapped: items.filter(x => !!x.key).length,
        unmapped: items.filter(x => !x.key).map(x => x.label), paletteVisible: !!$('pfModePaletteV83') && !$('pfModePaletteV83').classList.contains('pf84-mode-hidden'),
        lowLatencyAvailable: !!$('strokePreviewMode'), activePreview: $('strokePreviewMode')?.value || 'unknown' };
    }, refresh, showAll(value = true) { allPanels = !!value; applyVisibility(); }
  });
  window.PF_UI_REFORM_V84 = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
