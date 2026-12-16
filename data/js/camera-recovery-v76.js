/* PIXEL FORGE v76 — crash/navigation recovery for in-progress camera recordings. */
(() => {
  'use strict';
  if (window.PF_CAMERA_RECOVERY_V76) return;
  const DB_NAME = 'PF_CAMERA_RECOVERY_V76', DB_VERSION = 1;
  let db = null, opening = null;
  function open() {
    if (db) return Promise.resolve(db);
    if (opening) return opening;
    opening = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains('drafts')) d.createObjectStore('drafts', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('chunks')) { const s = d.createObjectStore('chunks', { keyPath: 'key' }); s.createIndex('draftId', 'draftId', { unique: false }); }
      };
      req.onsuccess = () => { db = req.result; db.onversionchange = () => { try { db?.close(); } catch (_) {} db = null; opening = null; }; opening = null; resolve(db); };
      req.onerror = () => { opening = null; reject(req.error || new Error('録画復旧DBを開けません')); };
      req.onblocked = () => { opening = null; reject(new Error('録画復旧DBが別タブでロックされています')); };
    });
    return opening;
  }
  function txDone(tx) { return new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error || new Error('録画復旧DBの処理に失敗しました')); tx.onabort = () => reject(tx.error || new Error('録画復旧DBの処理が中断されました')); }); }
  async function begin(meta) {
    const d = await open(), id = String(meta.id || `REC-${Date.now()}-${Math.random().toString(36).slice(2,7)}`), tx = d.transaction('drafts', 'readwrite');
    const record = { id, createdAt: Date.now(), updatedAt: Date.now(), mime: meta.mime || 'video/webm', width: meta.width || null, height: meta.height || null, name: meta.name || `RECOVERY-${id}`, chunks: 0, status: 'recording' };
    tx.objectStore('drafts').put(record); await txDone(tx); return record;
  }
  async function append(id, blob, seq) {
    if (!blob || !blob.size) return false;
    const d = await open(), tx = d.transaction(['drafts','chunks'], 'readwrite'), drafts = tx.objectStore('drafts'), chunks = tx.objectStore('chunks');
    const key = `${id}:${String(seq).padStart(10,'0')}`;
    chunks.put({ key, draftId: String(id), seq: Number(seq), blob, size: blob.size, time: Date.now() });
    const req = drafts.get(String(id)); req.onsuccess = () => { const current = req.result; if (current) { current.chunks = Math.max(Number(current.chunks)||0, Number(seq)+1); current.updatedAt = Date.now(); drafts.put(current); } };
    await txDone(tx); return true;
  }
  async function list() {
    const d = await open(); return new Promise((resolve,reject) => { const tx = d.transaction('drafts','readonly'), req=tx.objectStore('drafts').getAll(); req.onsuccess=()=>resolve((req.result||[]).sort((a,b)=>b.updatedAt-a.updatedAt)); req.onerror=()=>reject(req.error); });
  }
  async function read(id) {
    const d = await open(); return new Promise((resolve,reject) => { const tx=d.transaction(['drafts','chunks'],'readonly'), draftReq=tx.objectStore('drafts').get(String(id)), index=tx.objectStore('chunks').index('draftId'), chunksReq=index.getAll(IDBKeyRange.only(String(id))); let draft=null,chunks=[]; draftReq.onsuccess=()=>draft=draftReq.result; chunksReq.onsuccess=()=>chunks=(chunksReq.result||[]).sort((a,b)=>a.seq-b.seq); tx.oncomplete=()=>resolve({draft,chunks:chunks.map(x=>x.blob).filter(Boolean)}); tx.onerror=()=>reject(tx.error||new Error('復旧データを読み込めません')); });
  }
  async function remove(id) {
    const d = await open(); return new Promise((resolve,reject) => { const tx=d.transaction(['drafts','chunks'],'readwrite'), drafts=tx.objectStore('drafts'), chunks=tx.objectStore('chunks'), index=chunks.index('draftId'), req=index.openCursor(IDBKeyRange.only(String(id))); req.onsuccess=()=>{const c=req.result;if(c){c.delete();c.continue();}}; drafts.delete(String(id)); tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error||new Error('復旧データを削除できません')); });
  }
  async function close() { try { db?.close(); } catch (_) {} db = null; opening = null; }
  window.PF_CAMERA_RECOVERY_V76 = Object.freeze({ name: DB_NAME, version: DB_VERSION, open, begin, append, list, read, remove, close });
})();
