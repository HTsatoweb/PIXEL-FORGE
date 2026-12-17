/* PIXEL FORGE v76 — shared, read-compatible camera media storage.
   Keeps NEO_PRO_CAMERA_MEDIA schema v2 unchanged; never migrates or deletes user media. */
(() => {
  'use strict';
  if (window.PF_CAMERA_MEDIA_STORE_V76) return;
  const DB_NAME = 'NEO_PRO_CAMERA_MEDIA';
  const DB_VERSION = 2;
  const LEGACY_STORE_NAMES = ['media', 'photos', 'photo', 'images', 'gallery', 'galleryItems', 'captures', 'capture', 'files', 'records'];
  const LEGACY_STORE_LOOKUP = new Set(LEGACY_STORE_NAMES.map(name => name.toLowerCase()));
  let db = null;
  let opening = null;
  let lastBlockedAt = 0;
  const clampLimit = value => Math.max(1, Math.min(200, Number(value) || 12));

  function emit(type, detail = {}) {
    try { window.dispatchEvent(new CustomEvent(`pf:camera-media-${type}`, { detail: { dbName: DB_NAME, ...detail } })); } catch (_) {}
  }
  function ensureStores(database) {
    if (!database.objectStoreNames.contains('media')) database.createObjectStore('media', { keyPath: 'id' });
    if (!database.objectStoreNames.contains('selection')) database.createObjectStore('selection', { keyPath: 'id' });
  }
  function validBlob(blob) {
    return !!blob && typeof blob.size === 'number' && blob.size >= 0 && typeof blob.slice === 'function';
  }
  function coerceBlob(value) {
    const candidates = [value.blob, value.file, value.mediaBlob, value.dataBlob, value.imageBlob, value.videoBlob, value.fileData, value.blobData, value.media, value.data, value.dataUrl, value.dataURL, value.src, value.content];
    let raw = candidates.find(candidate => candidate != null);
    if (raw && typeof raw === 'object' && !validBlob(raw)) raw = raw.blob || raw.file || raw.data || raw.content || raw.buffer || raw;
    if (validBlob(raw)) return raw;
    const mime = String(value.mimeType || value.mime || value.contentType || value.format || raw?.type || (/^(?:image|video)\//i.test(String(value.type || '')) ? value.type : '') || '').toLowerCase().replace(/^jpeg$/, 'image/jpeg').replace(/^jpg$/, 'image/jpeg').replace(/^png$/, 'image/png').replace(/^webp$/, 'image/webp');
    if (raw instanceof ArrayBuffer || ArrayBuffer.isView(raw)) {
      try { return new Blob([raw], { type: mime }); } catch (_) { return null; }
    }
    if (typeof raw === 'string' && raw.startsWith('data:')) {
      try {
        const comma = raw.indexOf(','); if (comma < 0) return null;
        const header = raw.slice(0, comma), payload = raw.slice(comma + 1), type = header.match(/^data:([^;,]+)/i)?.[1] || mime;
        let bytes;
        if (/;base64/i.test(header)) { const binary = atob(payload.replace(/\s/g, '')); bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i); }
        else bytes = new TextEncoder().encode(decodeURIComponent(payload));
        return new Blob([bytes], { type });
      } catch (_) { return null; }
    }
    if (typeof raw === 'string' && mime && /^(?:image|video)\//i.test(mime) && /^[A-Za-z0-9+/=\s]+$/.test(raw) && raw.length > 64) {
      try { const binary = atob(raw.replace(/\s/g, '')); const bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i); return new Blob([bytes], { type: mime }); }
      catch (_) { return null; }
    }
    return null;
  }
  function normalizeRecord(value, sourceDB = DB_NAME, sourceStore = 'media') {
    if (!value || typeof value !== 'object') return null;
    let blob = coerceBlob(value); if (!validBlob(blob)) return null;
    const rawType = String(value.type || value.mediaType || value.kind || value.category || '').toLowerCase();
    const mime = String(blob.type || value.mimeType || value.mime || value.contentType || '').toLowerCase();
    const filename = String(value.name || value.fileName || value.filename || value.title || '').toLowerCase();
    let type = ['photo', 'image', 'still', 'picture', 'jpeg', 'jpg', 'png', 'webp'].includes(rawType) || rawType.startsWith('image/') ? 'photo'
      : ['video', 'movie', 'clip', 'recording'].includes(rawType) || rawType.startsWith('video/') ? 'video' : '';
    if (!type) type = mime.startsWith('video/') || /\.(?:mp4|webm|mov|m4v)$/i.test(filename) ? 'video'
      : mime.startsWith('image/') || /\.(?:jpe?g|png|webp|gif|avif|heic)$/i.test(filename) ? 'photo' : '';
    if (!type) return null;
    const extMime = /\.png$/i.test(filename) ? 'image/png' : /\.(?:webp)$/i.test(filename) ? 'image/webp' : /\.(?:mp4|m4v)$/i.test(filename) ? 'video/mp4' : /\.(?:webm)$/i.test(filename) ? 'video/webm' : type === 'photo' ? 'image/jpeg' : 'video/webm';
    const resolvedMime = mime && mime !== 'application/octet-stream' ? mime : extMime;
    if (!blob.type || blob.type === 'application/octet-stream') { try { blob = new Blob([blob], { type: resolvedMime }); } catch (_) {} }
    const timeValue = value.time ?? value.createdAt ?? value.capturedAt ?? value.created_at ?? value.timestamp ?? value.dateTime ?? value.date ?? value.lastModified ?? 0;
    let time;
    if (timeValue instanceof Date) time = timeValue;
    else if (typeof timeValue === 'number' && timeValue > 0 && timeValue < 1e12) time = new Date(timeValue * 1000);
    else time = new Date(timeValue || 0);
    if (Number.isNaN(time.getTime())) time = new Date(0);
    return { ...value, id: value.id ?? value.key ?? value.mediaId ?? `${time.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      type, name: String(value.name || value.fileName || value.filename || value.title || `${type === 'video' ? 'VIDEO' : 'PHOTO'}`),
      time, size: Number(value.size ?? blob.size) || blob.size, blob, sourceDB, sourceStore };
  }
  function open() {
    if (db) return Promise.resolve(db);
    if (opening) return opening;
    if (!('indexedDB' in window)) return Promise.reject(new Error('このブラウザーではIndexedDBを利用できません'));
    opening = new Promise((resolve, reject) => {
      let request, settled = false, blockedTimer = 0;
      const finishError = error => { if (settled) return; settled = true; if (blockedTimer) clearTimeout(blockedTimer); opening = null; reject(error || new Error('撮影データベースを開けません')); };
      const finishSuccess = database => {
        if (settled) { try { database.close(); } catch (_) {} return; }
        settled = true; if (blockedTimer) clearTimeout(blockedTimer); db = database; opening = null;
        db.onversionchange = () => { try { db?.close(); } catch (_) {} db = null; opening = null; emit('version-change'); };
        resolve(db);
      };
      try { request = indexedDB.open(DB_NAME, DB_VERSION); } catch (error) { finishError(error); return; }
      request.onupgradeneeded = () => ensureStores(request.result);
      request.onsuccess = () => finishSuccess(request.result);
      request.onerror = () => {
        const error = request.error || new Error('撮影DBを開けません');
        if (error.name === 'VersionError') {
          try { const latest = indexedDB.open(DB_NAME); latest.onsuccess = () => finishSuccess(latest.result); latest.onerror = () => finishError(latest.error || error); latest.onblocked = () => emit('blocked', { message: '別タブが撮影DBを更新しています。' }); }
          catch (fallbackError) { finishError(fallbackError); }
          return;
        }
        finishError(error);
      };
      request.onblocked = () => { lastBlockedAt = Date.now(); emit('blocked', { message: '別タブが撮影DBを更新しています。別タブを閉じて再試行してください。' }); if (!blockedTimer) blockedTimer = setTimeout(() => finishError(new Error('撮影DBが別タブでロックされています。')), 12000); };
    });
    return opening;
  }
  function close() { try { db?.close(); } catch (_) {} db = null; opening = null; }
  async function reopen() { close(); return open(); }
  async function write(record) {
    const database = await open(); if (!database.objectStoreNames.contains('media')) throw new Error('撮影DBにmediaストアがありません');
    return new Promise((resolve, reject) => {
      let tx; try { tx = database.transaction('media', 'readwrite'); tx.objectStore('media').put(record); }
      catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(record); tx.onerror = () => reject(tx.error || new Error('撮影データの保存に失敗しました')); tx.onabort = () => reject(tx.error || new Error('撮影データの保存が中断されました'));
    });
  }
  async function remove(id) {
    const database = await open(); return new Promise((resolve, reject) => {
      const tx = database.transaction('media', 'readwrite'); tx.objectStore('media').delete(id);
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error || new Error('撮影データの削除に失敗しました')); tx.onabort = () => reject(tx.error || new Error('撮影データの削除が中断されました'));
    });
  }
  async function readFromStore(database, storeName, limit) {
    return new Promise((resolve, reject) => {
      let tx; try { tx = database.transaction(storeName, 'readonly'); } catch (error) { reject(error); return; }
      const req = tx.objectStore(storeName).openCursor(null, 'prev'), rows = []; let finished = false;
      const done = () => { if (finished) return; finished = true; rows.sort((a,b) => b.time.getTime() - a.time.getTime()); resolve(rows.slice(0, limit)); };
      req.onsuccess = () => { const cursor = req.result; if (!cursor || rows.length >= Math.max(limit * 4, 48)) { done(); return; } const item = normalizeRecord(cursor.value, database.name, storeName); if (item) rows.push(item); cursor.continue(); };
      req.onerror = () => reject(req.error || new Error(`撮影データ読み込み失敗: ${storeName}`)); tx.oncomplete = done; tx.onerror = () => reject(tx.error || new Error('撮影DB読み込みに失敗しました')); tx.onabort = () => reject(tx.error || new Error('撮影DB読み込みが中断されました'));
    });
  }
  async function readLegacyRecent(limit) {
    if (typeof indexedDB.databases !== 'function') return [];
    let descriptions = []; try { descriptions = await indexedDB.databases(); } catch (_) { return []; }
    const candidates = descriptions.filter(x => x.name && x.name !== DB_NAME && !/PF_CAMERA_RECOVERY/i.test(x.name) && /(camera|media|capture|neo.?pro)/i.test(x.name)).slice(0, 6);
    const found = [];
    for (const descriptor of candidates) {
      let legacy; try { legacy = await new Promise((resolve, reject) => { const req = indexedDB.open(descriptor.name); req.onupgradeneeded = () => { try { req.transaction?.abort(); } catch (_) {} reject(new Error('Legacy DB disappeared during read-only discovery; creation blocked')); }; req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error || new Error('Legacy DB open failed')); req.onblocked = () => reject(new Error('Legacy DB blocked')); }); } catch (_) { continue; }
      try {
        const storeNames = Array.from(legacy.objectStoreNames || []).filter(n => LEGACY_STORE_LOOKUP.has(String(n).toLowerCase()));
        for (const name of storeNames) {
          try { const rows = await readFromStore(legacy, name, limit); for (const row of rows) found.push(row); } catch (_) {}
        }
      } finally { try { legacy.close(); } catch (_) {} }
    }
    return found.sort((a,b) => b.time.getTime() - a.time.getTime()).slice(0, limit);
  }
  async function readRecent(limit = 12) {
    const take = clampLimit(limit), database = await open(), storeNames = Array.from(database.objectStoreNames || []);
    let rows = [];
    const candidates = ['media', ...LEGACY_STORE_NAMES.filter(name => name !== 'media')].filter((name, index, list) => storeNames.includes(name) && list.indexOf(name) === index);
    for (const storeName of candidates) {
      if (rows.length >= take) break;
      const remaining = Math.max(take - rows.length, 1);
      try { rows.push(...await readFromStore(database, storeName, remaining)); } catch (error) { if (storeName === 'media' && !candidates.some(name => name !== 'media')) throw error; }
    }
    if (rows.length < take) {
      const ids = new Set(rows.map(x => `${x.sourceDB}:${x.sourceStore}:${x.id}`));
      const legacy = await readLegacyRecent(take);
      for (const item of legacy) if (!ids.has(`${item.sourceDB}:${item.sourceStore}:${item.id}`)) rows.push(item);
    }
    rows.sort((a,b) => b.time.getTime() - a.time.getTime());
    return rows.slice(0, take);
  }
  async function countStore(database, storeName, sampleLimit = 32) {
    return new Promise((resolve, reject) => {
      const tx = database.transaction(storeName, 'readonly'), store = tx.objectStore(storeName), countRequest = store.count(), cursorRequest = store.openCursor(null, 'prev');
      let total = null, compatible = 0, sampled = 0, keyPath = store.keyPath;
      countRequest.onsuccess = () => { total = countRequest.result; }; countRequest.onerror = () => reject(countRequest.error || new Error('撮影件数を確認できません'));
      cursorRequest.onsuccess = () => { const cursor = cursorRequest.result; if (!cursor || sampled >= sampleLimit) { resolve({ total, compatible, sampled, keyPath }); return; } sampled++; if (normalizeRecord(cursor.value, database.name, storeName)) compatible++; cursor.continue(); };
      cursorRequest.onerror = () => reject(cursorRequest.error || new Error('撮影形式を確認できません')); tx.onerror = () => reject(tx.error || new Error('撮影DB診断に失敗しました'));
    });
  }
  async function diagnostics() {
    const database = await open(), storeNames = Array.from(database.objectStoreNames || []);
    let count = 0, compatibleSampleCount = 0, sampleCount = 0, keyPath = null;
    const stores = ['media', ...LEGACY_STORE_NAMES.filter(name => name !== 'media')].filter((name, index, list) => storeNames.includes(name) && list.indexOf(name) === index);
    const storeCounts = {};
    for (const name of stores) {
      try {
        const stats = await countStore(database, name, Math.max(0, 32 - sampleCount));
        storeCounts[name] = stats.total; count += stats.total || 0;
        compatibleSampleCount += stats.compatible; sampleCount += stats.sampled;
        if (name === 'media') keyPath = stats.keyPath;
      } catch (_) { storeCounts[name] = null; }
    }
    let relatedDatabases = [];
    try { relatedDatabases = (await indexedDB.databases()).map(x => x.name).filter(name => name && /(camera|media|capture|neo.?pro)/i.test(name)); } catch (_) {}
    return { name: database.name, version: database.version, stores: storeNames, keyPath, storeCounts, count, compatibleSampleCount, sampleCount, origin: location.origin, blockedAt: lastBlockedAt || null, relatedDatabases };
  }
  const api = Object.freeze({ name: DB_NAME, version: DB_VERSION, open, reopen, close, write, remove, readRecent, diagnostics, normalizeRecord,
    get connection() { return db; } });
  window.PF_CAMERA_MEDIA_STORE_V76 = api;
  window.PF_CAMERA_MEDIA_STORE_V75 = api;
})();
