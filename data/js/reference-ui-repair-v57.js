/* PIXEL FORGE STUDIO v57.0 — direct pointer/touch control for the reference desk. */
(() => {
  'use strict';
  const STORE_KEY = 'pf-studio-v57-reference-position';
  const $ = (id) => document.getElementById(id);
  let drag = null;
  let position = { x: 0, y: 0 };

  function readPosition() {
    try {
      const value = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return {
        x: Number.isFinite(Number(value.x)) ? Number(value.x) : 0,
        y: Number.isFinite(Number(value.y)) ? Number(value.y) : 0
      };
    } catch (_) { return { x: 0, y: 0 }; }
  }
  function savePosition() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(position)); } catch (_) { /* optional */ }
  }
  function applyPosition() {
    const image = $('pf56ReferenceImage');
    if (!image) return;
    image.style.setProperty('--pf57-ref-x', `${position.x}px`);
    image.style.setProperty('--pf57-ref-y', `${position.y}px`);
    image.setAttribute('aria-label', 'お手本画像。画像をドラッグまたはタップして移動できます');
  }
  function resetPosition() {
    position = { x: 0, y: 0 };
    applyPosition();
    savePosition();
  }
  function startDrag(event) {
    const image = $('pf56ReferenceImage');
    if (!image || image.hidden || !image.naturalWidth || drag) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: position.x, y: position.y };
    image.classList.add('pf57-is-dragging');
    try { image.setPointerCapture(event.pointerId); } catch (_) { /* pointer capture may be unavailable */ }
  }
  function moveDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    event.preventDefault();
    const view = $('pf56ReferenceView');
    const bounds = view?.getBoundingClientRect();
    const limitX = Math.max(320, (bounds?.width || 320) * 2.5);
    const limitY = Math.max(320, (bounds?.height || 320) * 2.5);
    position = {
      x: Math.max(-limitX, Math.min(limitX, drag.x + event.clientX - drag.startX)),
      y: Math.max(-limitY, Math.min(limitY, drag.y + event.clientY - drag.startY))
    };
    applyPosition();
  }
  function endDrag(event) {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    drag = null;
    $('pf56ReferenceImage')?.classList.remove('pf57-is-dragging');
    savePosition();
  }
  function mount() {
    const view = $('pf56ReferenceView');
    const image = $('pf56ReferenceImage');
    if (!view || !image || view.dataset.pf57Ready) return false;
    view.dataset.pf57Ready = '1';
    position = readPosition();
    image.draggable = false;
    dockWidthControl()?.classList.add('pf57-desktop-only');
    image.addEventListener('pointerdown', startDrag, { passive: false });
    image.addEventListener('pointermove', moveDrag, { passive: false });
    image.addEventListener('pointerup', endDrag);
    image.addEventListener('pointercancel', endDrag);
    image.addEventListener('lostpointercapture', endDrag);
    image.addEventListener('dragstart', event => event.preventDefault());
    image.addEventListener('load', applyPosition);
    $('pf56ReferenceFit')?.addEventListener('click', resetPosition);
    $('pf56ReferenceReset')?.addEventListener('click', resetPosition);
    $('pf56ReferenceClear')?.addEventListener('click', resetPosition);

    const actions = dockActions();
    const stage = $('stage');
    if (stage && !$('pf57ReferenceJumpDown')) {
      const down = document.createElement('button');
      down.type = 'button';
      down.id = 'pf57ReferenceJumpDown';
      down.className = 'pf57-stage-reference-jump';
      down.textContent = '↓ お手本';
      down.setAttribute('aria-label', 'ここを上下にスワイプ、またはタップしてお手本パネルへ移動');
      down.setAttribute('title', '上下にスワイプしてお手本へスクロール');
      down.addEventListener('click', () => scrollToReference());
      stage.appendChild(down);
    }
    const headActions = document.querySelector('#pf56ReferenceDock .pf56-reference-head-actions');
    if (headActions && !$('pf57ReferenceJumpUp')) {
      const up = document.createElement('button');
      up.type = 'button';
      up.id = 'pf57ReferenceJumpUp';
      up.className = 'pf57-reference-jump-up';
      up.textContent = '↑ 描画へ';
      up.setAttribute('aria-label', '描画キャンバスへ戻る');
      up.addEventListener('click', scrollToStage);
      headActions.insertBefore(up, headActions.firstChild);
    }
    if (actions && !$('pf57ReferenceCenter')) {
      const center = document.createElement('button');
      center.type = 'button';
      center.id = 'pf57ReferenceCenter';
      center.className = 'pf56-toolbar-button pf57-center-reference';
      center.textContent = '画像を中央へ';
      center.addEventListener('click', resetPosition);
      actions.appendChild(center);
    }
    applyPosition();
    return true;
  }
  function dockActions() { return document.querySelector('#pf56ReferenceDock .pf56-reference-bottom-actions'); }
  function dockWidthControl() { return $('pf56Width')?.closest('.pf56-setting-pair') || null; }
  function scrollToReference() {
    const row = $('pf56StageRow'), dock = $('pf56ReferenceDock');
    if (!row || !dock) return;
    if (dock.classList.contains('is-closed')) $('pf56ReferenceToggle')?.click();
    requestAnimationFrame(() => {
      const rowRect = row.getBoundingClientRect(), targetRect = dock.getBoundingClientRect();
      row.scrollTo({ top: row.scrollTop + targetRect.top - rowRect.top, behavior: 'smooth' });
    });
  }
  function scrollToStage() {
    const row = $('pf56StageRow');
    row?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!mount()) {
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('load', () => { mount(); observer.disconnect(); }, { once: true });
  }
  window.PF_REFERENCE_UI_V57 = Object.freeze({ resetPosition });
})();
