/* PIXEL FORGE STUDIO v58.0 — reliable close handling for the reference desk. */
(() => {
  'use strict';

  function closeReferenceDesk(button) {
    const dock = document.getElementById('pf56ReferenceDock');
    if (!dock) return false;
    dock.classList.remove('is-open');
    dock.classList.add('is-closed');
    dock.hidden = true;
    dock.inert = true;
    dock.setAttribute('aria-hidden', 'true');
    dock.style.pointerEvents = 'none';
    const row = document.getElementById('pf56StageRow');
    row?.classList.add('pf59-reference-closed');
    row?.classList.remove('pf59-reference-open');
    const toggle = document.getElementById('pf56ReferenceToggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', 'false');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.classList.remove('is-active');
    }
    button?.setAttribute('aria-expanded', 'false');
    requestAnimationFrame(() => {
      try { toggle?.focus({ preventScroll: true }); } catch (_) { toggle?.focus(); }
    });
    window.dispatchEvent(new CustomEvent('pf:reference-desk-closed'));
    return true;
  }

  // Delegation is intentional: v56 mounts the reference desk dynamically.
  // Capture phase prevents a later legacy handler from reopening it immediately.
  document.addEventListener('click', event => {
    const button = event.target?.closest?.('[data-pf56-ref-hide]');
    if (!button) return;
    if (!closeReferenceDesk(button)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  }, true);

  window.PF_REFERENCE_DESK_V58 = Object.freeze({
    close: () => closeReferenceDesk(document.querySelector('[data-pf56-ref-hide]')),
    isOpen: () => !!document.getElementById('pf56ReferenceDock')?.classList.contains('is-open')
  });
})();
