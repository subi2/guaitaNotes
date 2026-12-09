// ---- persistència: IndexedDB (estat + blobs), amb reserva en memòria ----
const DB = (() => {
  let db = null, mem = { kv: new Map(), blobs: new Map() }, timer = null;
  function open() {
    return new Promise(res => {
      try {
        const rq = indexedDB.open('guaitaNotes', 1);
        rq.onupgradeneeded = () => { const d = rq.result; d.createObjectStore('kv'); d.createObjectStore('blobs'); };
        rq.onsuccess = () => { db = rq.result; res(true); };
        rq.onerror = () => res(false);
      } catch (e) { res(false); }
    });
  }
  function tx(store, mode, fn) {
    if (!db) return Promise.resolve(fn(null));
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode), s = t.objectStore(store); let out;
      const r = fn(s); if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  }
  async function load() { if (!db) return mem.kv.get('state') || null; return tx('kv', 'readonly', s => s.get('state')); }
  async function saveNow(st) { const j = JSON.stringify(st); if (!db) { mem.kv.set('state', j); return; } await tx('kv', 'readwrite', s => s.put(j, 'state')); }
  function save(st) { clearTimeout(timer); timer = setTimeout(() => saveNow(st).catch(e => toast('No s\'ha pogut desar: ' + e.message)), 400); }
  async function blobPut(blob, id) { id = id || Core.uid(); if (!db) mem.blobs.set(id, blob); else await tx('blobs', 'readwrite', s => s.put(blob, id)); return id; }
  async function blobGet(id) { if (!db) return mem.blobs.get(id) || null; return (await tx('blobs', 'readonly', s => s.get(id))) || null; }
  async function blobDel(id) { if (!db) mem.blobs.delete(id); else await tx('blobs', 'readwrite', s => s.delete(id)); }
  async function blobKeys() { if (!db) return [...mem.blobs.keys()]; return tx('blobs', 'readonly', s => s.getAllKeys()); }
  return { open, load, save, saveNow, blobPut, blobGet, blobDel, blobKeys };
})();
const blobURLs = new Map();
async function blobURL(id) {
  if (!id) return '';
  if (blobURLs.has(id)) return blobURLs.get(id);
  const b = await DB.blobGet(id); if (!b) return '';
  const u = URL.createObjectURL(b); blobURLs.set(id, u); return u;
}
function b64FromBlob(b) { return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }
async function blobFromB64(d) { return (await fetch(d)).blob(); }
