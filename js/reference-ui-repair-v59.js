/* PIXEL FORGE STUDIO v59.0 — reference desk hit-area cleanup and panel organizer. */
(() => {
  'use strict';

  const STORAGE_KEY = 'pf-studio-v59-panel-folds';
  const $ = id => document.getElementById(id);
  const isMobile = () => window.matchMedia?.('(max-width: 760px), (max-width: 900px) and (any-pointer: coarse), (max-height: 520px) and (any-pointer: coarse)').matches;

  function syncReferenceDesk() {
    const dock = $('pf56ReferenceDock');
    const row = $('pf56StageRow');
    const toggle = $('pf56ReferenceToggle');
    if (!dock) return false;
    const open = !dock.hidden && !dock.classList.contains('is-closed') &&
      (isMobile() ? dock.classList.contains('is-open') : true);
    dock.hidden = !open;
    dock.inert = !open;
    dock.setAttribute('aria-hidden', String(!open));
    dock.style.pointerEvents = open ? '' : 'none';
    if (row) {
      row.classList.toggle('pf59-reference-closed', !open);
      row.classList.toggle('pf59-reference-open', open);
    }
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.classList.toggle('is-active', open);
    }
    return open;
  }

  function repairReferenceHitArea() {
    const dock = $('pf56ReferenceDock');
    if (!dock) return;
    if (dock.classList.contains('is-closed')) {
      dock.hidden = true;
      dock.inert = true;
      dock.setAttribute('aria-hidden', 'true');
      dock.style.pointerEvents = 'none';
    } else {
      dock.hidden = false;
      dock.inert = false;
      dock.setAttribute('aria-hidden', 'false');
      dock.style.pointerEvents = '';
    }
    syncReferenceDesk();
  }

  function loadFolds() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (_) { return {}; }
  }

  function saveFolds(folds) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(folds)); } catch (_) { /* optional */ }
  }

  function panelTitle(panel) {
    const head = panel.querySelector(':scope > .panelhead');
    return (head?.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function classifyPanel(title) {
    const value = title.toUpperCase();
    if (value.includes('COLOR')) return 'color';
    if (value.includes('BRUSH ENGINE') || value.includes('ERASER') || value.includes('SMUDGE')) return 'brush';
    if (value.includes('ANALOG BRUSH')) return 'media';
    if (value.includes('PAPER')) return 'paper';
    if (value.includes('LAYERS')) return 'layers';
    if (value.includes('ANIMATION')) return 'animation';
    if (value.includes('CANVAS')) return 'canvas';
    if (value.includes('DEVICE') || value.includes('ENGINE STATUS') || value.includes('MOBILE')) return 'performance';
    if (value.includes('TRACE') || value.includes('REFERENCE')) return 'reference';
    if (value.includes('TYPOGRAPHY')) return 'text';
    if (value.includes('CREATIVE') || value.includes('TRANSFORM')) return 'edit';
    if (value.includes('ARTIST PHYSICS') || value.includes('BRUSH LAB') || value.includes('PRECISION') || value.includes('MICRO') || value.includes('STYLUS')) return 'advanced';
    return 'other';
  }

  function makePanelNav(rightbar, panels) {
    if (rightbar.querySelector('.pf59-panel-nav')) return;
    const nav = document.createElement('nav');
    nav.className = 'pf59-panel-nav';
    nav.setAttribute('aria-label', '設定パネルのカテゴリ移動');
    const title = document.createElement('span');
    title.className = 'pf59-panel-nav-title';
    title.textContent = 'パネル';
    nav.appendChild(title);
    const groups = [
      ['カラー', 'color'], ['筆', 'brush'], ['画材', 'media'], ['紙', 'paper'],
      ['レイヤー', 'layers'], ['編集', 'edit'], ['文字', 'text'], ['アニメ', 'animation'],
      ['キャンバス', 'canvas'], ['参照', 'reference'], ['性能', 'performance'], ['詳細', 'advanced']
    ];
    for (const [label, category] of groups) {
      const target = panels.find(panel => panel.dataset.pf59Category === category);
      if (!target) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.pf59Target = category;
      button.addEventListener('click', () => {
        const panel = panels.find(item => item.dataset.pf59Category === category);
        if (!panel) return;
        if (panel.dataset.pf59Collapsible === 'true') setPanelExpanded(panel, true);
        panel.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        nav.querySelectorAll('button').forEach(node => node.setAttribute('aria-current', String(node === button)));
      });
      nav.appendChild(button);
    }
    rightbar.insertBefore(nav, rightbar.firstChild);
  }

  function setPanelExpanded(panel, expanded) {
    const shared = window.PF_PANEL_ACCORDION;
    if (shared && typeof shared[expanded ? 'expand' : 'collapse'] === 'function') {
      shared[expanded ? 'expand' : 'collapse'](panel);
      return;
    }
    // v65 owns the single delegated accordion event path. Keep both legacy
    // classes synchronized so old CSS and saved v59 layouts remain compatible.
    panel.classList.toggle('folded', !expanded);
    panel.classList.toggle('pf59-panel-collapsed', !expanded);
    const head = panel.querySelector(':scope > .panelhead');
    if (head) {
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-expanded', String(expanded));
      head.setAttribute('title', expanded ? 'クリックして折りたたむ' : 'クリックして展開する');
    }
    try {
      const key = panel.id || `pf59Panel${[...panel.parentElement.children].indexOf(panel)+1}`;
      const raw = localStorage.getItem(STORAGE_KEY) || '{}';
      const folds = JSON.parse(raw);
      folds[key] = !!expanded;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(folds));
    } catch (_) { /* private browsing can disable preference persistence */ }
  }

  function organizeDesktopPanels() {
    const rightbar = $('rightbar');
    if (!rightbar || isMobile()) return false;
    const panels = [...rightbar.querySelectorAll(':scope > .panel')];
    if (!panels.length) return false;
    const folds = loadFolds();
    panels.forEach((panel, index) => {
      const head = panel.querySelector(':scope > .panelhead');
      if (!head || panel.id === 'pf35PrecisionPanel') return;
      const title = panelTitle(panel);
      const category = classifyPanel(title);
      panel.dataset.pf59Category = category;
      if (!panel.id) panel.id = `pf59Panel${index + 1}`;
      panel.dataset.pf59Collapsible = 'true';
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      const defaultExpanded = ['color', 'brush', 'media', 'layers'].includes(category);
      const expanded = Object.prototype.hasOwnProperty.call(folds, panel.id) ? !!folds[panel.id] : defaultExpanded;
      setPanelExpanded(panel, expanded);
      // Click and keyboard behavior is delegated once by panel-accordion-v65.js.
    });
    makePanelNav(rightbar, panels.filter(panel => panel.dataset.pf59Category));
    rightbar.classList.add('pf59-organized');
    return true;
  }

  function enhanceMobilePanel() {
    const rightbar = $('rightbar');
    if (!rightbar) return;
    rightbar.classList.add('pf59-mobile-organized');
    // Keep the v39 mode tabs and every existing panel. Only normalize touch and
    // scrolling behaviour; no panel is removed or reparented.
    rightbar.querySelectorAll('.panel').forEach(panel => {
      panel.style.scrollMarginTop = '12px';
    });
  }

  function syncLayout() {
    repairReferenceHitArea();
    if (isMobile()) enhanceMobilePanel();
    else organizeDesktopPanels();
  }

  document.addEventListener('click', event => {
    const target = event.target;
    if (target?.closest?.('#pf56ReferenceToggle, .pf57-stage-reference-jump, #pf57ReferenceJumpUp')) {
      requestAnimationFrame(syncReferenceDesk);
    }
  });
  // v56 dispatches these lifecycle events on window, not document.
  window.addEventListener('pf:reference-desk-closed', () => requestAnimationFrame(syncReferenceDesk));
  window.addEventListener('pf:reference-desk-opened', () => requestAnimationFrame(syncReferenceDesk));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const dock = $('pf56ReferenceDock');
    if (dock && !dock.hidden && !dock.classList.contains('is-closed')) {
      if (window.PF_REFERENCE_DESK_V58?.close) window.PF_REFERENCE_DESK_V58.close();
      else $('pf56ReferenceDock')?.classList.add('is-closed');
    }
  });
  window.addEventListener('resize', () => requestAnimationFrame(syncLayout), { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(syncLayout, 80), { passive: true });

  function mount() {
    syncLayout();
    if (!$('rightbar') || !$('pf56ReferenceDock')) return false;
    return true;
  }

  if (!mount()) {
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('load', () => { mount(); observer.disconnect(); }, { once: true });
  }

  window.PF_UI_ORGANIZER_V59 = Object.freeze({
    sync: syncLayout,
    syncReferenceDesk: syncReferenceDesk,
    diagnostics: () => {
      const dock = $('pf56ReferenceDock'), row = $('pf56StageRow'), rightbar = $('rightbar');
      return {
        referenceHidden: !!dock?.hidden,
        referenceInert: !!dock?.inert,
        referencePointerEvents: dock?.style.pointerEvents || 'auto',
        stageExpandedWhenClosed: !!row?.classList.contains('pf59-reference-closed'),
        desktopPanelNav: !!rightbar?.querySelector('.pf59-panel-nav'),
        panelCount: rightbar?.querySelectorAll(':scope > .panel').length || 0
      };
    }
  });
})();
