/* PIXEL FORGE STUDIO v65 — single-source panel accordion and expandable diagnostics. */
(() => {
  'use strict';
  if (window.__PF_PANEL_ACCORDION_V65__) return;
  window.__PF_PANEL_ACCORDION_V65__ = true;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const FOLD_KEY = 'pf-studio-v59-panel-folds';
  const LEGACY_PREFIX = 'pf-v6-panel:';

  function readFoldMap() {
    try {
      const value = JSON.parse(localStorage.getItem(FOLD_KEY) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (_) { return {}; }
  }
  let foldMap = readFoldMap();

  function panelKey(panel) {
    if (panel.id) return panel.id;
    const right = $('#rightbar');
    const siblings = right ? $$('#rightbar > .panel') : [];
    const index = siblings.indexOf(panel);
    return index >= 0 ? `pf59Panel${index + 1}` : `pf-panel-${Math.max(0, [...(panel.parentElement?.children || [])].indexOf(panel)) + 1}`;
  }

  function syncPanel(panel, expanded, { persist = false } = {}) {
    if (!panel || !panel.matches?.('.panel')) return false;
    const head = $(':scope > .panelhead', panel);
    if (!head) return false;
    const collapsed = !expanded;
    panel.classList.toggle('folded', collapsed);
    panel.classList.toggle('pf59-panel-collapsed', collapsed);
    head.setAttribute('role', 'button');
    head.setAttribute('tabindex', '0');
    head.setAttribute('aria-expanded', String(!!expanded));
    head.setAttribute('title', expanded ? 'クリックして折りたたむ' : 'クリックして展開する');
    for (const child of panel.children) {
      if (child === head) continue;
      try { child.inert = collapsed; } catch (_) { /* older browser fallback */ }
      if (collapsed) child.setAttribute('aria-hidden', 'true');
      else child.removeAttribute('aria-hidden');
    }
    if (persist) {
      const key = panelKey(panel);
      foldMap[key] = !!expanded;
      try { localStorage.setItem(FOLD_KEY, JSON.stringify(foldMap)); } catch (_) { /* optional */ }
      try { localStorage.setItem(LEGACY_PREFIX + key, expanded ? 'open' : 'closed'); } catch (_) { /* optional */ }
    }
    panel.dispatchEvent(new CustomEvent('pf:panel-expanded', { bubbles: true, detail: { expanded: !!expanded } }));
    return true;
  }

  function togglePanel(panel) {
    if (!panel) return false;
    const head = $(':scope > .panelhead', panel);
    const currentlyExpanded = head?.getAttribute('aria-expanded') === 'true'
      || (!panel.classList.contains('folded') && !panel.classList.contains('pf59-panel-collapsed'));
    return syncPanel(panel, !currentlyExpanded, { persist: true });
  }

  function initializePanels(root = document) {
    $$('.panel', root).forEach(panel => {
      const head = $(':scope > .panelhead', panel);
      if (!head) return;
      const key = panelKey(panel);
      const legacy = foldMap[key];
      const oldV6 = (() => { try { return localStorage.getItem(LEGACY_PREFIX + key); } catch (_) { return null; } })();
      let expanded;
      if (typeof legacy === 'boolean') expanded = legacy;
      else if (oldV6 === 'open' || oldV6 === 'closed') expanded = oldV6 === 'open';
      else expanded = !panel.classList.contains('folded') && !panel.classList.contains('pf59-panel-collapsed');
      syncPanel(panel, expanded);
    });
  }

  // Single delegated path: it also supports panels added after app startup.
  document.addEventListener('click', event => {
    const head = event.target?.closest?.('.panelhead');
    if (!head || !head.isConnected) return;
    if (event.target?.closest?.('button,a,input,select,textarea,[data-no-panel-toggle]')) return;
    const panel = head.closest('.panel');
    if (!panel || head.parentElement !== panel) return;
    togglePanel(panel);
  });
  document.addEventListener('keydown', event => {
    const head = event.target?.closest?.('.panelhead');
    if (!head || !head.isConnected || (event.key !== 'Enter' && event.key !== ' ')) return;
    if (event.target?.closest?.('button,a,input,select,textarea,[data-no-panel-toggle]')) return;
    if (event.repeat) return;
    const panel = head.closest('.panel');
    if (!panel || head.parentElement !== panel) return;
    event.preventDefault();
    togglePanel(panel);
  });

  // Recovery diagnostics: make each result's detail an actual disclosure row.
  function enhanceDiagnosticRows(root = document) {
    $$('.pf-diagnostic-row:not(.pf65-diagnostic-disclosure)', root).forEach(oldRow => {
      const status = $('[data-status]', oldRow);
      const detail = [...oldRow.children].find(child => child !== status);
      if (!status || !detail) return;
      const small = $('small', detail);
      const label = document.createElement('span');
      label.className = 'pf-diagnostic-name';
      const textNode = [...detail.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      label.textContent = textNode?.textContent?.trim() || detail.textContent.replace(small?.textContent || '', '').trim() || '診断項目';
      const disclosure = document.createElement('details');
      disclosure.className = 'pf-diagnostic-row pf65-diagnostic-disclosure';
      const summary = document.createElement('summary');
      const chevron = document.createElement('span');
      chevron.className = 'pf65-disclosure-chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.textContent = '⌄';
      summary.append(status, label, chevron);
      disclosure.appendChild(summary);
      if (small) disclosure.appendChild(small);
      else {
        const note = document.createElement('small');
        note.textContent = '詳細情報はありません。';
        disclosure.appendChild(note);
      }
      oldRow.replaceWith(disclosure);
    });
  }

  // The Recovery / Integrity Diagnostic pane has cards with useful inner UI.
  // Make each card heading a real keyboard-accessible disclosure without
  // removing or reparenting any existing feature control.
  function enhanceStudioCards(root = document) {
    $$('#pfV36Studio .pf36-pane .pf36-card > h4', root).forEach(head => {
      if (head.dataset.pf65DisclosureReady === '1') return;
      const card = head.parentElement;
      if (!card) return;
      head.dataset.pf65DisclosureReady = '1';
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-expanded', String(!card.classList.contains('pf65-card-collapsed')));
      head.title = 'クリックまたはEnterで内容を開閉';
    });
  }
  function toggleStudioCard(head) {
    const card = head?.parentElement;
    if (!card?.matches('.pf36-card')) return false;
    const collapsed = !card.classList.contains('pf65-card-collapsed');
    card.classList.toggle('pf65-card-collapsed', collapsed);
    head.setAttribute('aria-expanded', String(!collapsed));
    for (const child of card.children) {
      if (child === head) continue;
      try { child.inert = collapsed; } catch (_) {}
      if (collapsed) child.setAttribute('aria-hidden', 'true');
      else child.removeAttribute('aria-hidden');
    }
    return true;
  }
  document.addEventListener('click', event => {
    const head = event.target?.closest?.('#pfV36Studio .pf36-pane .pf36-card > h4');
    if (head) toggleStudioCard(head);
  });
  document.addEventListener('keydown', event => {
    const head = event.target?.closest?.('#pfV36Studio .pf36-pane .pf36-card > h4');
    if (!head || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    toggleStudioCard(head);
  });

  function scanDynamicUi() {
    initializePanels(document);
    enhanceDiagnosticRows(document);
    enhanceStudioCards(document);
  }
  scanDynamicUi();
  if (typeof MutationObserver === 'function') {
    let queued = false;
    const observer = new MutationObserver(records => {
      if (!records.some(record => [...record.addedNodes].some(node => node.nodeType === 1))) return;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; scanDynamicUi(); });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.PF_PANEL_ACCORDION = Object.freeze({
    version: '65.0.0',
    expand: panel => syncPanel(panel, true, { persist: true }),
    collapse: panel => syncPanel(panel, false, { persist: true }),
    toggle: togglePanel,
    sync: scanDynamicUi,
    audit: () => ({
      panels: $$('.panel > .panelhead').length,
      panelsWithExpandedState: $$('.panel > .panelhead[aria-expanded]').length,
      cards: $$('#pfV36Studio .pf36-pane .pf36-card > h4[data-pf65-disclosure-ready="1"]').length,
      diagnosticRows: $$('.pf-diagnostic-row.pf65-diagnostic-disclosure').length,
      diagnosticExpandable: $$('.pf-diagnostic-row.pf65-diagnostic-disclosure > summary').length
    })
  });
})();
