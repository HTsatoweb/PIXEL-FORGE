/* PIXEL FORGE v66.0 — independent editor route, NEO camera launch and theme bridge. */
(() => {
  'use strict';
  const PF_THEME_NAMES = ['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal'];
  function applySharedTheme(value) {
    if (!PF_THEME_NAMES.includes(value)) return;
    document.documentElement.dataset.pfTheme = value;
    document.body.classList.remove(...PF_THEME_NAMES.map(name => 'pf-theme-' + name));
    document.body.classList.add('pf-theme-' + value);
    const select = document.getElementById('settingTheme');
    if (select) select.value = value;
  }
  window.addEventListener('storage', event => {
    if (event.key !== 'pf-app-settings-v1' || !event.newValue) return;
    try {
      const settings = JSON.parse(event.newValue);
      applySharedTheme(settings && settings.theme);
      if (typeof window.loadAppSettings === 'function') window.loadAppSettings();
    } catch (error) { console.warn('Shared theme update could not be read', error); }
  });
  function makeDialog() {
    let overlay = document.getElementById('pfCameraConfirmDialog');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'pfCameraConfirmDialog';
    overlay.className = 'pf-v66-dialog-backdrop';
    overlay.hidden = true;
    overlay.setAttribute('role', 'presentation');
    overlay.innerHTML = '<section class="pf-v66-dialog" role="dialog" aria-modal="true" aria-labelledby="pfCameraConfirmTitle" aria-describedby="pfCameraConfirmText"><h2 id="pfCameraConfirmTitle">NEO PRO CAMERAを開きますか？</h2><p id="pfCameraConfirmText">このモードはPIXEL-FORGEと関係がありません。独立したカメラアプリへ移動します。</p><div class="pf-v66-dialog-actions"><button type="button" data-camera-cancel>キャンセル</button><button type="button" class="primary" data-camera-ok>OK</button></div></section>';
    document.body.appendChild(overlay);
    const cancel = overlay.querySelector('[data-camera-cancel]');
    const ok = overlay.querySelector('[data-camera-ok]');
    function close() { overlay.hidden = true; }
    cancel.addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    overlay.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    ok.addEventListener('click', () => { location.href = './data/camera/index.html'; });
    return overlay;
  }
  function init() {
    document.addEventListener('click', event => {
      const launch = event.target.closest('[data-pf-camera-launch]');
      if (!launch) return;
      event.preventDefault();
      const dialog = makeDialog();
      dialog.hidden = false;
      dialog.querySelector('[data-camera-cancel]')?.focus();
    });
    // Make editor route discovery explicit without reworking the legacy in-page engine.
    document.documentElement.dataset.pfEditorRoute = window.PF_EDITOR_STANDALONE ? 'standalone' : 'home';
    window.PF_V66_INTEGRATION = Object.freeze({
      cameraUrl: './data/camera/index.html',
      editorUrl: './editor.html?pf-editor=1',
      separateEditorRoute: true,
      sharedThemeKey: 'pf-app-settings-v1'
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
