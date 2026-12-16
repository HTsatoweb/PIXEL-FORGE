/* PIXEL FORGE v76 — resilient Home camera gallery; same-origin, legacy-readable and bfcache-safe. */
(() => {
  'use strict';
  const section = document.getElementById('pfCameraRecentSection');
  if (!section) return;
  const grid = document.getElementById('pfCameraRecentGrid');
  const count = document.getElementById('pfCameraRecentCount');
  const refreshButton = document.getElementById('pfCameraRecentRefresh');
  const storeStatus = document.getElementById('pfCameraRecentStoreStatus');
  let db = null, urls = [], renderTask = null, rerenderRequested = false, disposed = false;
  let channels = [], connectGeneration = 0;
  const getStore = () => window.PF_CAMERA_MEDIA_STORE_V76 || window.PF_CAMERA_MEDIA_STORE_V75 || null;
  const objectUrlSet = new Set();
  let previewUrl = null;

  function updateStatus(message, kind = '') {
    if (!storeStatus) return;
    storeStatus.textContent = message;
    storeStatus.dataset.state = kind;
  }
  function connectChannels() {
    connectGeneration++;
    if (typeof BroadcastChannel !== 'function' || channels.length) return;
    for (const name of ['pf-camera-media-v76', 'pf-camera-media-v75', 'pf-camera-media-v73']) {
      try {
        const channel = new BroadcastChannel(name);
        channel.addEventListener('message', event => {
          const type = event.data?.type;
          if (type === 'media-saved' || type === 'media-deleted' || type === 'media-recovered') render();
          else if (type === 'media-memory-only') updateStatus('カメラ側で一時メモリ保存が発生しました。永続保存されていないためホームには表示できません。', 'warning');
        });
        channels.push(channel);
      } catch (_) {}
    }
  }
  function disconnectChannels() { channels.forEach(channel => { try { channel.close(); } catch (_) {} }); channels = []; }
  function openDB() {
    const shared = getStore();
    if (shared) return shared.open().then(database => { db = database; return database; });
    if (!('indexedDB' in window)) return Promise.reject(new Error('このブラウザーではIndexedDBが無効です'));
    if (db) return Promise.resolve(db);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('NEO_PRO_CAMERA_MEDIA', 2);
      req.onupgradeneeded = () => { const d = req.result; if (!d.objectStoreNames.contains('media')) d.createObjectStore('media', { keyPath: 'id' }); if (!d.objectStoreNames.contains('selection')) d.createObjectStore('selection', { keyPath: 'id' }); };
      req.onsuccess = () => { db = req.result; db.onversionchange = () => { try { db?.close(); } catch (_) {} db = null; }; resolve(db); };
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      req.onblocked = () => updateStatus('別タブが撮影DBを更新中です。別タブを閉じて更新してください。', 'warning');
    });
  }
  function clearUrls() { for (const url of objectUrlSet) { try { URL.revokeObjectURL(url); } catch (_) {} } objectUrlSet.clear(); urls = []; }
  function closePreview() { const shell = document.getElementById('pfRecentPreview'); if (shell) { shell.hidden = true; shell.querySelector('.pf-recent-preview-media')?.replaceChildren(); } if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = null; } }
  function fmtDate(value) { const d = value instanceof Date ? value : new Date(value); return Number.isNaN(d.getTime()) ? '日時不明' : d.toLocaleString(); }
  async function loadRecords() {
    const shared = getStore();
    if (shared?.readRecent) return shared.readRecent(12);
    await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('media', 'readonly'), store = tx.objectStore('media'), req = store.openCursor(null, 'prev'), out = [];
      req.onsuccess = () => {
        const cur = req.result;
        if (!cur || out.length >= 12) { out.sort((a,b) => new Date(b.time || 0) - new Date(a.time || 0)); resolve(out.slice(0,12)); return; }
        const value = cur.value || {}; const blob = value.blob || value.file || value.mediaBlob || value.dataBlob || value.imageBlob || value.data;
        const mime = String(blob?.type || value.mimeType || value.mime || '');
        let type = ['photo','video'].includes(value.type) ? value.type : mime.startsWith('video/') ? 'video' : mime.startsWith('image/') ? 'photo' : '';
        if (blob && type) out.push({ ...value, type, blob, time: value.time instanceof Date ? value.time : new Date(value.time || value.createdAt || value.timestamp || 0) });
        cur.continue();
      };
      req.onerror = () => reject(req.error || new Error('Camera media read failed'));
      tx.onerror = () => reject(tx.error || new Error('Camera media transaction failed'));
    });
  }
  function mountPreview() {
    let shell = document.getElementById('pfRecentPreview'); if (shell) return shell;
    shell = document.createElement('div'); shell.id = 'pfRecentPreview'; shell.className = 'pf-recent-preview'; shell.hidden = true;
    shell.innerHTML = '<section class="pf-recent-preview-card" role="dialog" aria-modal="true" aria-label="撮影メディア"><header class="pf-recent-preview-head"><strong data-preview-name>最近の撮影</strong><button type="button" data-close-preview aria-label="閉じる">閉じる ×</button></header><div class="pf-recent-preview-media"></div><footer class="pf-recent-preview-actions"><span>端末内の保存データ</span><button type="button" data-close-preview>閉じる</button></footer></section>';
    shell.addEventListener('click', e => { if (e.target === shell || e.target.closest('[data-close-preview]')) closePreview(); });
    document.body.append(shell); return shell;
  }
  function preview(item) {
    const shell = mountPreview(), host = shell.querySelector('.pf-recent-preview-media'); host.replaceChildren();
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} }
    previewUrl = URL.createObjectURL(item.blob);
    const media = document.createElement(item.type === 'video' ? 'video' : 'img'); media.src = previewUrl;
    if (item.type === 'video') { media.controls = true; media.playsInline = true; } else media.alt = item.name || '撮影写真';
    host.append(media);
    shell.querySelector('[data-preview-name]').textContent = `${item.name || (item.type === 'video' ? '動画' : '写真')} · ${fmtDate(item.time)}`;
    shell.hidden = false;
  }
  async function renderOnce() {
    if (disposed || !grid) return;
    clearUrls(); grid.replaceChildren();
    try {
      await openDB();
      if (disposed) return;
      const items = await loadRecords();
      if (disposed) return;
      const diagnostics = await getStore()?.diagnostics?.().catch(() => null);
      if (disposed) return;
      count.textContent = items.length ? `${items.length}件・新しい順` : 'まだ撮影データはありません';
      const total = Number.isFinite(diagnostics?.count) ? diagnostics.count : null;
      const compatible = diagnostics?.compatibleSampleCount, sampled = diagnostics?.sampleCount;
      const related = (diagnostics?.relatedDatabases || []).filter(name => name !== diagnostics?.name);
      const recordText = total !== null ? ` · DB ${total}件 / Blob形式 ${compatible ?? 0}/${sampled ?? 0}件` : '';
      const originText = ` · ${location.origin}`;
      updateStatus(`撮影DB接続済み · v${db?.version || diagnostics?.version || getStore()?.version || '?'}${recordText}${originText}`, 'ok');
      if (!items.length) {
        const empty = document.createElement('p'); empty.className = 'pf-recent-camera-empty';
        if (total > 0 && sampled > 0 && Number(compatible) === 0) {
          empty.textContent = `同じ保存先のDBに${total}件ありますが、直近データから写真本体（Blob）を読み取れません。旧形式・破損・保存途中の可能性があります。`;
        } else if (related.length) {
          empty.textContent = `現在の保存先には写真がありません。関連DB候補（${related.join('、')}）を検出しましたが、表示できる画像レコードはありません。カメラとホームを同じURL・同じブラウザーで開いてください。`;
        } else if (total > 0) {
          empty.textContent = `撮影DBに${total}件ありますが、表示可能な写真・動画が見つかりません。カメラとホームを同じURL（例: http://localhost:8000/）で開いてください。`;
        } else {
          empty.textContent = '永続保存された写真・動画はまだありません。カメラの保存状態が「IndexedDBローカル保存」になっていることを確認してください。カメラとホームは同じURL・同じブラウザーを使用します。';
        }
        grid.append(empty); return;
      }
      mountPreview();
      for (const item of items) {
        if (!item.blob || typeof item.blob.slice !== 'function') continue;
        const url = URL.createObjectURL(item.blob); urls.push(url); objectUrlSet.add(url);
        const button = document.createElement('button'); button.type = 'button'; button.className = 'pf-recent-camera-card';
        const media = document.createElement(item.type === 'video' ? 'video' : 'img'); media.src = url; media.loading = 'lazy';
        if (item.type === 'video') { media.muted = true; media.playsInline = true; media.preload = 'metadata'; } else media.alt = item.name || '撮影写真';
        media.addEventListener('error', () => { button.dataset.previewError = 'true'; media.removeAttribute('src'); const failed = document.createElement('span'); failed.className = 'pf-recent-camera-media-error'; failed.textContent = 'プレビューを読み込めません（元データは保持されています）'; button.append(failed); }, { once: true });
        const label = document.createElement('span'); label.textContent = `${item.type === 'video' ? '▶ ' : '▣ '}${fmtDate(item.time)}`;
        button.append(media,label); button.addEventListener('click', () => preview(item)); grid.append(button);
      }
      if (!grid.children.length) { const empty = document.createElement('p'); empty.className = 'pf-recent-camera-empty'; empty.textContent = 'データはありますが表示可能な画像形式ではありません。'; grid.append(empty); }
    } catch (error) {
      count.textContent = 'カメラ保存データを読み込めません';
      updateStatus(`接続エラー · ${error?.message || 'unknown'} · ${location.origin}`, 'error');
      grid.replaceChildren(); const empty = document.createElement('p'); empty.className = 'pf-recent-camera-empty';
      empty.textContent = '撮影ライブラリに接続できません。ホームとカメラを同じURLで開いているか、ブラウザーのサイトデータ設定を確認してください。更新ボタンで再試行できます.';
      grid.append(empty); console.warn('[PF v76] recent capture gallery unavailable', error);
    }
  }
  function render() {
    if (disposed) return Promise.resolve();
    if (renderTask) { rerenderRequested = true; return renderTask; }
    renderTask = (async () => { do { rerenderRequested = false; await renderOnce(); } while (rerenderRequested && !disposed); })().finally(() => { renderTask = null; if (rerenderRequested && !disposed) render(); });
    return renderTask;
  }
  refreshButton?.addEventListener('click', () => render());
  window.addEventListener('pf:camera-media-saved', () => render());
  window.addEventListener('pf:camera-media-blocked', event => updateStatus(event.detail?.message || '撮影DBが別タブでロックされています。', 'warning'));
  window.addEventListener('storage', event => { if (event.key === 'PF_CAMERA_LAST_SAVE_V76' && event.newValue) { try { const saved = JSON.parse(event.newValue); if (saved?.id && saved.origin === location.origin) render(); } catch (_) {} } });
  window.addEventListener('focus', () => { if (document.visibilityState === 'visible') render(); });
  window.addEventListener('pageshow', () => { disposed = false; connectChannels(); db = null; if (document.visibilityState === 'visible') render(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') render(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePreview(); });
  window.addEventListener('pagehide', () => { disposed = true; closePreview(); clearUrls(); disconnectChannels(); const store = getStore(); if (store) store.close?.(); else { try { db?.close(); } catch (_) {} } db = null; });
  connectChannels();
  window.PF_HOME_CAMERA_RECENT_V76 = Object.freeze({ refresh: render, diagnostics: () => getStore()?.diagnostics?.() || Promise.resolve({ origin: location.origin, version: db?.version || null }) });
  window.PF_HOME_CAMERA_RECENT_V75 = window.PF_HOME_CAMERA_RECENT_V76;
  window.PF_HOME_CAMERA_RECENT_V73 = window.PF_HOME_CAMERA_RECENT_V76;
  window.PF_HOME_CAMERA_RECENT_V72 = window.PF_HOME_CAMERA_RECENT_V76;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true }); else render();
})();
