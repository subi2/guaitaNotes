// ---- carpeta de llibretes (0.10): còpia pròpia en disc, desada automàticament ----
// IndexedDB és la còpia de treball; la carpeta (nom.gnotes.json + fitxers/) és la còpia de l'usuari.
const DISC = { dir: null, nom: '', estat: 'off', timer: null, written: new Set(), lastWrite: 0, busy: false, pending: false };
const discSupported = () => typeof window.showDirectoryPicker === 'function';
const discKV = { async get() { try { return await new Promise(r => { const t = indexedDB.open('guaitaNotes', 1); t.onsuccess = () => { const q = t.result.transaction('kv').objectStore('kv').get('carpeta'); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); }; t.onerror = () => r(null); }); } catch (e) { return null; } },
  async set(v) { try { await new Promise(r => { const t = indexedDB.open('guaitaNotes', 1); t.onsuccess = () => { const x = t.result.transaction('kv', 'readwrite'); v ? x.objectStore('kv').put(v, 'carpeta') : x.objectStore('kv').delete('carpeta'); x.oncomplete = r; x.onerror = r; }; t.onerror = r; }); } catch (e) {} } };
function discStatus(txt) { const el = $('stDisc'); if (el) { el.textContent = txt || ''; el.classList.toggle('warn', DISC.estat === 'permis'); } }
const jsonName = () => DISC.nom + '.gnotes.json';
async function perm(h, ask) {
  if (!h.queryPermission) return true;
  const o = { mode: 'readwrite' };
  if (await h.queryPermission(o) === 'granted') return true;
  return ask ? (await h.requestPermission(o)) === 'granted' : false;
}
async function discChoose() {
  if (!discSupported()) { dlg('Desar en una carpeta', `<p>Aquest navegador no permet desar automàticament en una carpeta de l'ordinador. Funciona amb Chrome, Edge i Opera d'escriptori.</p><p class="note">Les dades continuen desades en aquest navegador. Fes servir Fitxer › Exporta per tenir-ne una còpia.</p>`, [{ t: 'Tanca', pri: true }]); return; }
  let dir; try { dir = await window.showDirectoryPicker({ id: 'guaitanotes', mode: 'readwrite' }); } catch (e) { return; }
  const nom = await askText('Nom de la còpia', 'Nom del fitxer (sense extensió)', DISC.nom || nb().nom || 'guaitaNotes');
  if (nom == null) return;
  await discConnect(dir, Core.safeFileName(nom), true);
}
async function discConnect(dir, nom, fresh) {
  DISC.dir = dir; DISC.nom = nom; DISC.written = new Set();
  await discKV.set({ dir, nom });
  if (!await perm(dir, true)) { DISC.estat = 'permis'; discStatus(tr('Carpeta: cal permís')); return false; }
  DISC.estat = 'ok';
  try {
    const fdir = await dir.getDirectoryHandle('fitxers', { create: true });
    for await (const [n] of fdir.entries()) { const id = Core.blobIdFromFileName(n); if (id) DISC.written.add(id); }
    const remote = await discReadState();
    if (remote) { const m = Core.mergeStates(S.st, remote); if (JSON.stringify(m) !== JSON.stringify(S.st)) { S.undo.push(JSON.stringify(S.st)); S.st = m; afterLoad(); applyCam(); } }
    await discPullBlobs();
    await discWrite();
    toast(fresh ? `Desant a «${jsonName()}»` : 'Carpeta reconnectada');
    return true;
  } catch (e) { DISC.estat = 'error'; discStatus(tr('Carpeta: error')); toast('No s\'ha pogut fer servir la carpeta: ' + e.message); return false; }
}
async function discReadState() {
  let fh; try { fh = await DISC.dir.getFileHandle(jsonName()); } catch (e) { return null; }
  const f = await fh.getFile(); if (!f.size) return null;
  try { return Core.parseImport(await f.text()).state; } catch (e) { toast('El fitxer de la carpeta no és vàlid: es manté la còpia del navegador'); throw e; }
}
async function discPullBlobs() {
  const local = new Set(await DB.blobKeys()), need = S.st.elements.map(e => e.contingut && e.contingut.blobId).filter(id => id && !local.has(id));
  if (!need.length) return;
  const fdir = await DISC.dir.getDirectoryHandle('fitxers', { create: true });
  for await (const [n, h] of fdir.entries()) { const id = Core.blobIdFromFileName(n); if (id && need.includes(id) && h.kind === 'file') await DB.blobPut(await h.getFile(), id); }
}
async function writeFile(dir, name, data) { const fh = await dir.getFileHandle(name, { create: true }); const w = await fh.createWritable(); await w.write(data); await w.close(); return fh; }
async function discWrite() {
  if (DISC.estat !== 'ok' || !DISC.dir) return;
  if (DISC.busy) { DISC.pending = true; return; }
  DISC.busy = true;
  try {
    const fdir = await DISC.dir.getDirectoryHandle('fitxers', { create: true });
    for (const e of S.st.elements) { const c = e.contingut || {}; if (!c.blobId || DISC.written.has(c.blobId)) continue;
      const b = await DB.blobGet(c.blobId); if (!b) continue; await writeFile(fdir, Core.blobFileName(c.blobId, b.type || c.mime), b); DISC.written.add(c.blobId); }
    await writeFile(DISC.dir, jsonName(), Core.serialize(S.st, {}));
    DISC.lastWrite = Date.now();
    discStatus(`${tr('Desat a')} ${jsonName()} · ${new Date().toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'ca-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
  } catch (e) {
    if (e && e.name === 'NotAllowedError') { DISC.estat = 'permis'; discStatus(tr('Carpeta: cal permís')); }
    else { discStatus(tr('Carpeta: error')); toast('No s\'ha pogut desar a la carpeta: ' + (e.message || e)); }
  } finally { DISC.busy = false; if (DISC.pending) { DISC.pending = false; discWrite(); } }
}
function discSchedule() { if (DISC.estat !== 'ok') return; clearTimeout(DISC.timer); DISC.timer = setTimeout(discWrite, 2000); discStatus(tr('Canvis pendents de desar…')); }
async function discReconnect() { if (!DISC.dir) return discChoose(); return discConnect(DISC.dir, DISC.nom, false); }
async function discDisconnect() {
  if (!DISC.dir) return; await discWrite();
  DISC.dir = null; DISC.estat = 'off'; DISC.nom = ''; await discKV.set(null); discStatus(''); toast('Carpeta desconnectada. Les dades continuen en aquest navegador.');
}
async function discCheckExternal() {
  if (DISC.estat !== 'ok' || DISC.busy) return;
  try { const fh = await DISC.dir.getFileHandle(jsonName()); const f = await fh.getFile();
    if (f.lastModified > DISC.lastWrite + 1500) { const r = Core.parseImport(await f.text()).state; const m = Core.mergeStates(S.st, r);
      if (JSON.stringify(m) !== JSON.stringify(S.st)) { S.undo.push(JSON.stringify(S.st)); S.st = m; afterLoad(); applyCam(); await discPullBlobs(); toast('S\'han incorporat canvis fets en un altre lloc'); }
      discWrite(); } } catch (e) {}
}
function discDlg() {
  const on = DISC.estat === 'ok';
  dlg('Carpeta de llibretes', `<p>${on ? `Les dades es desen automàticament a <b>${esc(jsonName())}</b> i els adjunts a la subcarpeta <b>fitxers</b>.` : DISC.dir ? `La carpeta <b>${esc(jsonName())}</b> necessita permís per tornar-hi a escriure.` : 'Tria una carpeta de l\'ordinador i un nom. guaitaNotes hi desarà automàticament un fitxer .gnotes.json i els adjunts.'}</p>
    <p class="note">Les dades també es continuen desant en aquest navegador. Si la carpeta és dins de Dropbox, OneDrive o Google Drive d'escriptori, se sincronitzarà sola amb altres ordinadors.</p>`,
    on ? [{ t: 'Tanca', r: null }, { t: 'Desconnecta', dng: true, r: 'off' }, { t: 'Desa ara', pri: true, v: () => 'save' }]
       : DISC.dir ? [{ t: 'Tanca', r: null }, { t: 'Tria una altra carpeta', r: 'new' }, { t: 'Reconnecta', pri: true, v: () => 're' }] : [{ t: 'Tanca', r: null }, { t: 'Tria la carpeta', pri: true, v: () => 'new' }])
    .then(r => { if (r === 'off') discDisconnect(); else if (r === 'save') { clearTimeout(DISC.timer); discWrite().then(() => toast('Desat a la carpeta')); } else if (r === 're') discReconnect(); else if (r === 'new') discChoose(); });
}
HOOKS.save.push(discSchedule);
HOOKS.menus.push(M => { const f = M.find(m => m[0] === 'Fitxer')[1]; f.splice(f.findIndex(x => Array.isArray(x) && x[0] === 'Exporta (.gnotes.json)'), 0,
  [DISC.estat === 'ok' ? 'Carpeta de llibretes…' : DISC.dir ? 'Reconnecta la carpeta' : 'Desa en una carpeta…', () => DISC.dir && DISC.estat !== 'ok' ? discReconnect() : discDlg()]); });
HOOKS.legal.push(() => '<p><b>Carpeta de llibretes.</b> Fa servir l\'API File System Access del navegador. Les dades només es desen a la carpeta que triïs, al teu ordinador.</p>');
HOOKS.init.push(async () => {
  const f = document.querySelector('footer'); const s = document.createElement('button'); s.id = 'stDisc'; s.className = 'stdisc'; s.onclick = () => DISC.dir && DISC.estat !== 'ok' ? discReconnect() : discDlg(); f.insertBefore(s, $('stSync'));
  window.addEventListener('focus', discCheckExternal);
  const v = await discKV.get(); if (!v || !v.dir) return;
  DISC.dir = v.dir; DISC.nom = v.nom;
  if (await perm(v.dir, false)) discConnect(v.dir, v.nom, false);
  else { DISC.estat = 'permis'; discStatus(tr('Reconnecta la carpeta')); }
});
