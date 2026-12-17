/* PIXEL FORGE v81 — stable, incremental home camera gallery.
 * Keeps existing IndexedDB v2 data and v75/v76 event/channel compatibility.
 */
(() => {
  'use strict';
  if (window.PF_HOME_CAMERA_RECENT_V81) return;
  const section = document.getElementById('pfCameraRecentSection');
  if (!section) return;
  const grid = document.getElementById('pfCameraRecentGrid');
  const count = document.getElementById('pfCameraRecentCount');
  const refreshButton = document.getElementById('pfCameraRecentRefresh');
  const moreButton = document.getElementById('pfCameraRecentMore');
  const storeStatus = document.getElementById('pfCameraRecentStoreStatus');
  if (!grid) return;

  let db = null;
  let disposed = false;
  let channels = [];
  let renderTask = null;
  let renderRequested = false;
  let diagnosticsRequested = true;
  let lastDiagnostics = null;
  let lastDiagnosticsAt = 0;
  let previewUrl = null;
  const cards = new Map();
  const channelNames = ['pf-camera-media-v76', 'pf-camera-media-v75', 'pf-camera-media-v73'];
  const HOME_RECENT_STEP = 48;
  const HOME_RECENT_MAX = 200;
  let HOME_RECENT_LIMIT = HOME_RECENT_STEP;
  const getStore = () => window.PF_CAMERA_MEDIA_STORE_V76 || window.PF_CAMERA_MEDIA_STORE_V75 || null;

  function updateStatus(message, kind = '') {
    if (!storeStatus) return;
    storeStatus.textContent = message;
    storeStatus.dataset.state = kind;
  }
  function closeDatabase() {
    try { db?.close(); } catch (_) {}
    db = null;
  }
  function connectChannels() {
    if (disposed || typeof BroadcastChannel !== 'function' || channels.length) return;
    for (const name of channelNames) {
      try {
        const channel = new BroadcastChannel(name);
        channel.addEventListener('message', event => {
          const type = event.data?.type;
          if (type === 'media-saved' || type === 'media-deleted' || type === 'media-recovered') render(false);
          else if (type === 'media-memory-only') updateStatus('カメラ側で一時メモリ保存になりました。ホームに残すには永続保存が必要です。', 'warning');
        });
        channels.push(channel);
      } catch (_) {}
    }
  }
  function disconnectChannels() {
    for (const channel of channels) { try { channel.close(); } catch (_) {} }
    channels = [];
  }
  async function openDB() {
    const shared = getStore();
    if (shared?.open) {
      db = await shared.open();
      return db;
    }
    if (!('indexedDB' in window)) throw new Error('このブラウザーではIndexedDBが無効です');
    if (db) return db;
    db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('NEO_PRO_CAMERA_MEDIA', 2);
      req.onupgradeneeded = () => {
        const database = req.result;
        if (!database.objectStoreNames.contains('media')) database.createObjectStore('media', { keyPath: 'id' });
        if (!database.objectStoreNames.contains('selection')) database.createObjectStore('selection', { keyPath: 'id' });
      };
      req.onsuccess = () => {
        const database = req.result;
        database.onversionchange = () => { try { database.close(); } catch (_) {} if (db === database) db = null; };
        resolve(database);
      };
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      req.onblocked = () => updateStatus('別タブが撮影DBを更新中です。別タブを閉じて再試行してください。', 'warning');
    });
    return db;
  }
  function toDate(value) {
    const stamp = typeof value === 'number' && value > 0 && value < 1e12 ? value * 1000 : value;
    const date = stamp instanceof Date ? stamp : new Date(stamp || 0);
    return Number.isNaN(date.getTime()) ? new Date(0) : date;
  }
  function formatDate(value) {
    const date = toDate(value);
    return date.getTime() ? date.toLocaleString() : '日時不明';
  }
  function coerceHomeBlob(value) {
    if (!value || typeof value !== 'object') return null;
    const candidates = [value.blob, value.file, value.mediaBlob, value.dataBlob, value.imageBlob, value.videoBlob, value.fileData, value.blobData, value.media, value.data, value.dataUrl, value.dataURL, value.src, value.content];
    let raw = candidates.find(item => item != null);
    if (raw && typeof raw === 'object' && typeof raw.slice !== 'function') raw = raw.blob || raw.file || raw.data || raw.content || raw.buffer || raw;
    if (raw && typeof raw.slice === 'function' && typeof raw.size === 'number') return raw;
    const rawType = String(value.type || value.mediaType || value.kind || value.category || '').toLowerCase();
    const mime = String(value.mimeType || value.mime || value.contentType || value.format || raw?.type || (/^(?:image|video)\//i.test(rawType) ? rawType : '') || '').toLowerCase();
    try {
      if (raw instanceof ArrayBuffer || ArrayBuffer.isView(raw)) return new Blob([raw], { type: mime || 'application/octet-stream' });
      if (typeof raw === 'string' && /^data:/i.test(raw)) {
        const comma = raw.indexOf(','); if (comma < 0) return null;
        const header = raw.slice(0, comma), payload = raw.slice(comma + 1), kind = header.match(/^data:([^;,]+)/i)?.[1] || mime || 'application/octet-stream';
        if (/;base64/i.test(header)) { const binary = atob(payload.replace(/\s/g, '')); const bytes = new Uint8Array(binary.length); for (let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i); return new Blob([bytes], { type: kind }); }
        return new Blob([decodeURIComponent(payload)], { type: kind });
      }
      if (typeof raw === 'string' && mime && /^(?:image|video)\//i.test(mime) && raw.length > 64 && /^[A-Za-z0-9+/=\s]+$/.test(raw)) {
        const binary = atob(raw.replace(/\s/g, '')); const bytes = new Uint8Array(binary.length); for (let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i); return new Blob([bytes], { type: mime });
      }
    } catch (_) {}
    return null;
  }
  function normalizeRecord(value) {
    if (!value || typeof value !== 'object') return null;
    const blob = coerceHomeBlob(value);
    if (!blob) return null;
    const mime = String(blob.type || value.mimeType || value.mime || value.contentType || '').toLowerCase();
    const rawType = String(value.type || value.mediaType || value.kind || value.category || '').toLowerCase();
    const filename = String(value.name || value.fileName || value.filename || value.title || '').toLowerCase();
    const type = ['video','movie','clip','recording'].includes(rawType) || rawType.startsWith('video/') || mime.startsWith('video/') || /\.(?:mp4|webm|mov|m4v)$/i.test(filename)
      ? 'video' : ['photo','image','still','picture','jpeg','jpg','png','webp'].includes(rawType) || rawType.startsWith('image/') || mime.startsWith('image/') || /\.(?:jpe?g|png|webp|gif|avif|heic)$/i.test(filename) ? 'photo' : '';
    if (!type) return null;
    const resolvedMime = mime && mime !== 'application/octet-stream' ? mime : type === 'video' ? 'video/webm' : /\.png$/i.test(filename) ? 'image/png' : /\.webp$/i.test(filename) ? 'image/webp' : 'image/jpeg';
    const mediaBlob = !blob.type || blob.type === 'application/octet-stream' ? new Blob([blob], { type: resolvedMime }) : blob;
    return { ...value, id: value.id ?? value.key ?? value.mediaId, type, blob: mediaBlob, name: String(value.name || value.fileName || value.filename || (type === 'video' ? 'VIDEO' : 'PHOTO')), time: toDate(value.time ?? value.createdAt ?? value.capturedAt ?? value.created_at ?? value.timestamp ?? value.dateTime ?? value.date ?? value.lastModified) };
  }
  async function readDirectDatabase(limit = HOME_RECENT_LIMIT) {
    if (!('indexedDB' in window)) return [];
    const database = await new Promise((resolve, reject) => {
      let request;
      try { request = indexedDB.open('NEO_PRO_CAMERA_MEDIA'); } catch (error) { reject(error); return; }
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('撮影DBを直接開けません'));
      request.onblocked = () => reject(new Error('撮影DBが別タブで使用中です'));
    });
    try {
      const names = Array.from(database.objectStoreNames || []);
      const preferred = ['media','photos','photo','images','gallery','galleryItems','captures','capture','files','records'];
      const stores = preferred.filter(name => names.includes(name));
      const found = [];
      for (const storeName of stores) {
        const rows = await new Promise((resolve, reject) => {
          let tx; try { tx = database.transaction(storeName, 'readonly'); } catch (error) { reject(error); return; }
          const result = [], request = tx.objectStore(storeName).openCursor(null, 'prev');
          request.onsuccess = () => { const cursor = request.result; if (!cursor || result.length >= 200) { resolve(result); return; } const item = normalizeRecord(cursor.value); if (item) result.push(item); cursor.continue(); };
          request.onerror = () => reject(request.error || new Error('写真レコードを読み込めません'));
          tx.onerror = () => reject(tx.error || new Error('写真DBの読み込みに失敗しました'));
        });
        found.push(...rows);
      }
      return found.sort((a,b) => b.time - a.time).slice(0, limit);
    } finally { try { database.close(); } catch (_) {} }
  }
  async function loadRecords() {
    const shared = getStore();
    if (shared?.readRecent) {
      try {
        const records = await shared.readRecent(HOME_RECENT_LIMIT);
        const normalized = (Array.isArray(records) ? records : []).map(normalizeRecord).filter(Boolean).sort((a, b) => b.time - a.time).slice(0, HOME_RECENT_LIMIT);
        if (normalized.length) return normalized;
      } catch (error) { console.warn('[PF v85] shared media adapter failed; trying direct read', error); }
    }
    try {
      const direct = await readDirectDatabase(HOME_RECENT_LIMIT);
      if (direct.length) return direct;
    } catch (error) { console.warn('[PF v85] direct camera DB fallback failed', error); }
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction('media', 'readonly');
      const request = tx.objectStore('media').openCursor(null, 'prev');
      const out = [];
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor || out.length >= HOME_RECENT_LIMIT) {
          out.sort((a, b) => b.time - a.time);
          resolve(out.slice(0, HOME_RECENT_LIMIT));
          return;
        }
        const record = normalizeRecord(cursor.value);
        if (record) out.push(record);
        cursor.continue();
      };
      request.onerror = () => reject(request.error || new Error('Camera media read failed'));
      tx.onerror = () => reject(tx.error || new Error('Camera media transaction failed'));
    });
  }
  async function getDiagnostics(force) {
    const now = Date.now();
    if (!force && lastDiagnostics && now - lastDiagnosticsAt < 30000) return lastDiagnostics;
    const shared = getStore();
    if (!shared?.diagnostics) return null;
    try {
      lastDiagnostics = await shared.diagnostics();
      lastDiagnosticsAt = now;
      return lastDiagnostics;
    } catch (_) { return lastDiagnostics; }
  }
  function identity(item, index) {
    const id = item.id ?? item.uuid ?? item.key;
    if (id !== undefined && id !== null && String(id)) return String(id);
    return [item.time?.getTime?.() || 0, item.name || '', item.blob?.size || 0, item.blob?.type || '', index].join(':');
  }
  function signature(item) {
    return [item.blob?.size || 0, item.blob?.type || '', item.blob?.lastModified || 0, item.time?.getTime?.() || 0, item.name || '', item.type].join('|');
  }
  function makeEmpty(message, className = 'pf-recent-camera-empty') {
    const node = document.createElement('p');
    node.className = className;
    node.textContent = message;
    return node;
  }
  function releaseCard(key) {
    const record = cards.get(key);
    if (!record) return;
    try { URL.revokeObjectURL(record.url); } catch (_) {}
    record.button?.remove?.();
    cards.delete(key);
  }
  function releaseAllCards() {
    for (const key of [...cards.keys()]) releaseCard(key);
  }
  function openPreview(item) {
    let shell = document.getElementById('pfRecentPreview');
    if (!shell) {
      shell = document.createElement('div');
      shell.id = 'pfRecentPreview';
      shell.className = 'pf-recent-preview';
      shell.hidden = true;
      shell.innerHTML = '<section class="pf-recent-preview-card" role="dialog" aria-modal="true" aria-label="撮影メディア"><header class="pf-recent-preview-head"><strong data-preview-name>最近の撮影</strong><button type="button" data-close-preview aria-label="閉じる">閉じる ×</button></header><div class="pf-recent-preview-media"></div><footer class="pf-recent-preview-actions"><span>端末内の保存データ</span><button type="button" data-close-preview>閉じる</button></footer></section>';
      shell.addEventListener('click', event => { if (event.target === shell || event.target.closest('[data-close-preview]')) closePreview(); });
      document.body.append(shell);
    }
    const host = shell.querySelector('.pf-recent-preview-media');
    host.replaceChildren();
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} }
    previewUrl = URL.createObjectURL(item.blob);
    const media = document.createElement(item.type === 'video' ? 'video' : 'img');
    media.src = previewUrl;
    media.decoding = 'async';
    if (item.type === 'video') { media.controls = true; media.playsInline = true; media.preload = 'metadata'; }
    else media.alt = item.name || '撮影写真';
    host.append(media);
    shell.querySelector('[data-preview-name]').textContent = `${item.name || (item.type === 'video' ? '動画' : '写真')} · ${formatDate(item.time)}`;
    shell.hidden = false;
  }
  function closePreview() {
    const shell = document.getElementById('pfRecentPreview');
    if (shell) { shell.hidden = true; shell.querySelector('.pf-recent-preview-media')?.replaceChildren(); }
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = null; }
  }
  function createCard(key, item, sig) {
    const url = URL.createObjectURL(item.blob);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pf-recent-camera-card';
    const media = document.createElement(item.type === 'video' ? 'video' : 'img');
    media.src = url;
    media.loading = 'lazy';
    media.decoding = 'async';
    media.draggable = false;
    if (item.type === 'video') { media.muted = true; media.playsInline = true; media.preload = 'metadata'; }
    else media.alt = item.name || '撮影写真';
    const label = document.createElement('span');
    button.append(media, label);
    button.addEventListener('click', () => { const current = button._pfItem; if (current) openPreview(current); });
    media.addEventListener('error', () => {
      if (media.dataset.errorShown) return;
      media.dataset.errorShown = '1';
      const failed = document.createElement('span');
      failed.className = 'pf-recent-camera-media-error';
      failed.textContent = 'プレビューを読み込めません（元データは保持されています）';
      button.append(failed);
    }, { once: true });
    button._pfItem = item;
    label.textContent = `${item.type === 'video' ? '▶ ' : '▣ '}${formatDate(item.time)}`;
    return { key, signature: sig, url, button, media, label, item };
  }
  function updateCard(record, item, sig) {
    record.item = item;
    record.button._pfItem = item;
    record.label.textContent = `${item.type === 'video' ? '▶ ' : '▣ '}${formatDate(item.time)}`;
    if (record.signature !== sig) {
      const nextUrl = URL.createObjectURL(item.blob);
      try { URL.revokeObjectURL(record.url); } catch (_) {}
      record.url = nextUrl;
      record.signature = sig;
      record.media.src = nextUrl;
      record.media.dataset.errorShown = '';
      record.button.querySelector('.pf-recent-camera-media-error')?.remove();
    }
    return record;
  }
  async function renderOnce(forceDiagnostics) {
    if (disposed) return;
    try {
      await openDB();
      const items = await loadRecords();
      if (disposed) return;
      const diagnostics = await getDiagnostics(forceDiagnostics);
      if (disposed) return;
      if (count) count.textContent = items.length ? `${items.length}件表示・新しい順` : 'まだ撮影データはありません';
      if (moreButton) { moreButton.hidden = items.length < HOME_RECENT_LIMIT || HOME_RECENT_LIMIT >= HOME_RECENT_MAX; moreButton.textContent = `さらに${Math.min(HOME_RECENT_STEP, HOME_RECENT_MAX-HOME_RECENT_LIMIT)}件表示`; }
      const total = Number.isFinite(diagnostics?.count) ? diagnostics.count : null;
      const compatible = diagnostics?.compatibleSampleCount;
      const sampled = diagnostics?.sampleCount;
      const related = (diagnostics?.relatedDatabases || []).filter(name => name !== diagnostics?.name);
      const recordText = total !== null ? ` · DB ${total}件 / Blob形式 ${compatible ?? 0}/${sampled ?? 0}件` : '';
      const originText = ` · ${location.origin}`;
      updateStatus(`撮影DB接続済み · v${db?.version || diagnostics?.version || getStore()?.version || '?'}${recordText}${originText}`, 'ok');

      if (!items.length) {
        releaseAllCards();
        const message = location.protocol === 'file:'
          ? 'file:// で開いています。写真DBはHTMLファイル直開きだと共有・永続化が不安定です。run_local_server.bat を起動し、ホームとカメラを同じ http://localhost のURLで開いてください。'
          : total > 0 && sampled > 0 && Number(compatible) === 0
          ? `同じ保存先のDBに${total}件ありますが、写真本体（Blob）を読み取れません。旧形式・破損・保存途中の可能性があります。`
          : related.length
            ? `現在の保存先に写真がありません。関連DB候補（${related.join('、')}）があります。カメラとホームを同じURL・同じブラウザーで開いてください。`
            : total > 0
              ? `撮影DBに${total}件ありますが、表示可能な写真・動画がありません。同じURL（例: http://localhost:8000/）を使用してください。`
              : '永続保存された写真・動画はまだありません。カメラの保存状態がIndexedDBローカル保存であることと、ホーム・カメラが同じURLであることを確認してください。';
        grid.replaceChildren(makeEmpty(message));
        return;
      }

      const keep = new Set();
      const orderedNodes = [];
      items.forEach((item, index) => {
        const key = identity(item, index);
        const sig = signature(item);
        keep.add(key);
        let card = cards.get(key);
        if (!card) {
          card = createCard(key, item, sig);
          cards.set(key, card);
        } else card = updateCard(card, item, sig);
        orderedNodes.push(card.button);
      });
      for (const key of [...cards.keys()]) if (!keep.has(key)) releaseCard(key);
      // Move existing nodes to the right order without blanking the gallery or recreating URLs.
      grid.querySelectorAll('.pf-recent-camera-empty').forEach(node => node.remove());
      for (const node of orderedNodes) grid.append(node);
    } catch (error) {
      if (count) count.textContent = 'カメラ保存データを読み込めません';
      updateStatus(`接続エラー · ${error?.message || 'unknown'} · ${location.origin}`, 'error');
      // Keep existing thumbnails visible after transient IndexedDB errors.
      if (!grid.children.length) grid.append(makeEmpty('撮影ライブラリに接続できません。ホームとカメラを同じURLで開いているか確認し、更新ボタンで再試行してください。'));
      console.warn('[PF v81] recent capture gallery refresh failed', error);
    }
  }
  function render(forceDiagnostics = false) {
    if (disposed) return Promise.resolve(false);
    diagnosticsRequested ||= !!forceDiagnostics;
    renderRequested = true;
    if (renderTask) return renderTask;
    renderTask = new Promise(resolve => {
      const run = async () => {
        if (disposed) { renderTask = null; resolve(false); return; }
        renderRequested = false;
        const force = diagnosticsRequested;
        diagnosticsRequested = false;
        await renderOnce(force);
        if (renderRequested && !disposed) {
          requestAnimationFrame(run);
          return;
        }
        renderTask = null;
        resolve(true);
      };
      requestAnimationFrame(run);
    });
    return renderTask;
  }

  refreshButton?.addEventListener('click', () => { HOME_RECENT_LIMIT = HOME_RECENT_STEP; render(true); });
  moreButton?.addEventListener('click', () => { if (HOME_RECENT_LIMIT >= HOME_RECENT_MAX) return; HOME_RECENT_LIMIT = Math.min(HOME_RECENT_MAX, HOME_RECENT_LIMIT + HOME_RECENT_STEP); render(false); });
  window.addEventListener('pf:camera-media-saved', () => render(false));
  window.addEventListener('pf:camera-media-blocked', event => updateStatus(event.detail?.message || '撮影DBが別タブでロックされています。', 'warning'));
  window.addEventListener('storage', event => {
    if (event.key === 'PF_CAMERA_LAST_SAVE_V76' && event.newValue) {
      try { const saved = JSON.parse(event.newValue); if (saved?.id && saved.origin === location.origin) render(false); } catch (_) {}
    }
  });
  window.addEventListener('focus', () => { if (document.visibilityState === 'visible') render(false); });
  window.addEventListener('pageshow', () => {
    disposed = false;
    closeDatabase();
    connectChannels();
    if (document.visibilityState === 'visible') render(true);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') render(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closePreview(); });
  window.addEventListener('pagehide', () => {
    disposed = true;
    closePreview();
    releaseAllCards();
    grid.replaceChildren();
    disconnectChannels();
    const shared = getStore();
    if (shared?.close) shared.close(); else closeDatabase();
  });

  connectChannels();
  const api = Object.freeze({ version: '87.0.0', refresh: () => { HOME_RECENT_LIMIT = HOME_RECENT_STEP; return render(true); }, diagnostics: async () => ({ ...(await getDiagnostics(true) || {}), origin: location.origin, protocol: location.protocol, adapter: !!getStore(), galleryCards: cards.size }) });
  window.PF_HOME_CAMERA_RECENT_V81 = api;
  window.PF_HOME_CAMERA_RECENT_V76 = api;
  window.PF_HOME_CAMERA_RECENT_V75 = api;
  window.PF_HOME_CAMERA_RECENT_V73 = api;
  window.PF_HOME_CAMERA_RECENT_V72 = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => render(true), { once: true });
  else render(true);
})();
