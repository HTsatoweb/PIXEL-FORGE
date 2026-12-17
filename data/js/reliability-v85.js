/* PIXEL FORGE STUDIO v85 — safe origin guidance and save-before-route navigation. */
(() => {
  'use strict';
  if (window.PF_RELIABILITY_V85) return;
  const page = document.documentElement.dataset.pfGlobalPage || (location.pathname.endsWith('editor.html') ? 'editor' : 'home');
  function showFileProtocolNotice() {
    if (location.protocol !== 'file:' || document.getElementById('pf85OriginNotice')) return;
    const mount = () => {
      if (!document.body || document.getElementById('pf85OriginNotice')) return;
      const node = document.createElement('aside');
      node.id = 'pf85OriginNotice';
      node.setAttribute('role','status');
      node.innerHTML = '<strong>保存を安定させるための起動方法</strong><span>HTMLを直接開く file:// では、写真・作品DBの共有がブラウザーによって制限されます。フォルダー内の <code>run_local_server.bat</code> を起動し、表示された localhost URL からホーム・カメラ・エディターを開いてください。</span><button type="button" aria-label="閉じる">×</button>';
      node.querySelector('button').addEventListener('click',()=>node.remove());
      document.body.append(node);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
  }
  function installEditorNavigationSave() {
    if (page !== 'editor') return;
    document.addEventListener('click', event => {
      const link = event.target?.closest?.('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      let target; try { target = new URL(link.href, location.href); } catch (_) { return; }
      if (target.origin !== location.origin || target.href === location.href || target.hash && target.pathname === location.pathname) return;
      if (!/\.html?$/i.test(target.pathname) && !target.pathname.endsWith('/')) return;
      const api = window.PF_STUDIO_API;
      if (!api?.saveNow) return;
      event.preventDefault();
      if (link.dataset.pf85Saving === '1') return;
      link.dataset.pf85Saving = '1';
      const oldText = link.getAttribute('aria-label');
      link.setAttribute('aria-label','作品を保存して移動しています');
      Promise.resolve().then(() => api.saveNow()).then(() => {
        location.assign(target.href);
      }).catch(error => {
        console.error('[PF v85] save-before-navigation failed',error);
        link.dataset.pf85Saving = '0';
        if (oldText == null) link.removeAttribute('aria-label'); else link.setAttribute('aria-label',oldText);
        window.PF_STUDIO_API?.toast?.('保存に失敗しました。移動する前に保存状態を確認してください。');
      });
    }, true);
  }
  showFileProtocolNotice();
  installEditorNavigationSave();
  window.PF_RELIABILITY_V85 = Object.freeze({version:'85.0.0',page,protocol:location.protocol,saveBeforeRoute:page==='editor'});
})();
