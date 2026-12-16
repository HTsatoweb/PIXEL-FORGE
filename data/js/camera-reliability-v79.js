/* PIXEL FORGE v79 — reliably persist every camera setting control. */
(() => {
  'use strict';
  if (window.PF_CAMERA_RELIABILITY_V79) return;
  const isSettingControl = target => {
    if (!(target instanceof Element)) return false;
    if (!target.matches('input:not([type="file"]):not([type="search"]),select,textarea')) return false;
    if (target.disabled || target.hasAttribute('data-no-persist')) return false;
    return !!target.closest('main.app');
  };
  const api = () => window.PF_CAMERA_PREFS_V75 || null;
  function saveSoon(event) {
    if (window.PF_CAMERA_BATCH_APPLY_V72 || !isSettingControl(event.target)) return;
    try { api()?.save?.(); } catch (error) { console.warn('[PF v79] setting save scheduling failed', error); }
  }
  function saveNow(event) {
    if (window.PF_CAMERA_BATCH_APPLY_V72 || !isSettingControl(event.target)) return;
    try {
      const prefs = api();
      prefs?.save?.();
      const ok = prefs?.flush?.();
      if (ok === false) console.warn('[PF v79] setting save failed', window.PF_CAMERA_PREFS_STORAGE_ERROR_V75 || 'unknown');
    } catch (error) { console.warn('[PF v79] setting save failed', error); }
  }
  document.addEventListener('input', saveSoon, true);
  document.addEventListener('change', saveNow, true);
  window.addEventListener('pagehide', () => { try { api()?.flush?.(); } catch (_) {} }, { capture: true });
  window.PF_CAMERA_RELIABILITY_V79 = Object.freeze({
    version: '79.0.0',
    flushSettings: () => api()?.flush?.() ?? true,
    sameOriginStorage: () => ({ origin: location.origin, database: 'NEO_PRO_CAMERA_MEDIA', databaseVersion: 2 })
  });
})();
