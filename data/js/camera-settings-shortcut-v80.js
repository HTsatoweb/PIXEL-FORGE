/* PIXEL FORGE STUDIO v80 — one-tap access to shared camera settings. */
(() => {
  'use strict';
  const button = document.getElementById('pfCameraSettingsQuick');
  if (!button || button.dataset.pfBound === '1') return;
  button.dataset.pfBound = '1';
  button.addEventListener('click', () => {
    if (typeof window.PF_GLOBAL_SETTINGS?.open === 'function') {
      window.PF_GLOBAL_SETTINGS.open();
      return;
    }
    document.getElementById('pfGlobalToggle')?.click();
  });
})();
