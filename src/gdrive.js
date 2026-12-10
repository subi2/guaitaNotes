// ---- sincronització amb Google Drive (0.11): OAuth al navegador sense scripts externs, permís drive.file ----
// L'app només veu els fitxers que ella mateixa crea: carpeta «guaitaNotes» amb estat.gnotes.json i fitxers/.
const GD = { busy: false, timer: null, api: 'https://www.googleapis.com' };
const gdLS = { get: k => { try { return localStorage.getItem('gn_gd_' + k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('gn_gd_' + k) : localStorage.setItem('gn_gd_' + k, v); } catch (e) {} } };
const gdValid = () => !!gdLS.get('access') && +gdLS.get('exp') > Date.now();
const gdConfigured = () => !!gdLS.get('client');
function gdLogin(client) {
  if (!/^https?:$/.test(location.protocol)) { dlg('Google Drive', '<p>Per connectar Google Drive, l\'app s\'ha d\'obrir des d\'una adreça web (per exemple, GitHub Pages), no com a fitxer local.</p>', [{ t: 'Tanca', pri: true }]); return; }
  client = client || gdLS.get('client'); gdLS.set('client', client);
  const st = Core.uid(); gdLS.set('state', st);
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  Object.entries({ client_id: client, redirect_uri: redirectURI(), response_type: 'token', scope: 'https://www.googleapis.com/auth/drive.file', include_granted_scopes: 'true', state: st, prompt: gdLS.get('folder') ? '' : 'consent' })
    .forEach(([k, v]) => v && u.searchParams.set(k, v));
  location.href = u.toString();
}
function gdFinishAuth(hash) {
  hash = hash == null ? location.hash : hash;
  if (!/access_token=/.test(hash)) return false;
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (!p.get('state') || p.get('state') !== gdLS.get('state')) { toast('Google Drive: resposta d\'autorització no vàlida'); return false; }
  gdLS.set('state', null); gdLS.set('access', p.get('access_token')); gdLS.set('exp', String(Date.now() + ((+p.get('expires_in') || 3600) - 60) * 1000));
  toast('Google Drive connectat'); gdSync(); return true;
}
async function gdFetch(path, opt) {
  if (!gdValid()) { const e = new Error('cal tornar a entrar'); e.reauth = true; throw e; }
  const r = await fetch(path.startsWith('http') ? path : GD.api + path, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + gdLS.get('access') }, (opt || {}).headers) }));
  if (r.status === 401) { gdLS.set('access', null); const e = new Error('cal tornar a entrar'); e.reauth = true; throw e; }
  if (!r.ok) throw new Error('Google Drive ' + r.status);
  return r;
}
const q = s => encodeURIComponent(s);
async function gdFind(name, parent, folder) {
  const cond = [`name='${name.replace(/'/g, "\\'")}'`, 'trashed=false', parent ? `'${parent}' in parents` : null, folder ? "mimeType='application/vnd.google-apps.folder'" : null].filter(Boolean).join(' and ');
  const j = await (await gdFetch(`/drive/v3/files?q=${q(cond)}&fields=files(id,name,modifiedTime)&spaces=drive`)).json();
  return (j.files || [])[0] || null;
}
async function gdFolder(name, parent) {
  const f = await gdFind(name, parent, true); if (f) return f.id;
  const j = await (await gdFetch('/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', parents: parent ? [parent] : undefined }) })).json();
  return j.id;
}
async function gdUpload(id, name, parent, body, mime) {
  if (id) return gdFetch(`/upload/drive/v3/files/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': mime }, body });
  const b = 'gn' + Core.uid(), meta = JSON.stringify({ name, parents: [parent] });
  const blob = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: ${mime}\r\n\r\n`, body, `\r\n--${b}--`]);
  return gdFetch('/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body: blob });
}
async function gdSync(quiet) {
  if (!gdConfigured() || GD.busy) return;
  if (!gdValid()) { $('stSync').textContent = tr('Google Drive: torna a entrar'); if (!quiet) gdLogin(); return; }
  GD.busy = true; $('stSync').textContent = tr('Sincronitzant…');
  try {
    const root = gdLS.get('folder') || await gdFolder('guaitaNotes'); gdLS.set('folder', root);
    const fdir = await gdFolder('fitxers', root);
    const f = await gdFind('estat.gnotes.json', root);
    if (f) { const remote = Core.parseImport(await (await gdFetch(`/drive/v3/files/${f.id}?alt=media`)).text()).state;
      const m = Core.mergeStates(S.st, remote); if (JSON.stringify(m) !== JSON.stringify(S.st)) { S.undo.push(JSON.stringify(S.st)); S.st = m; afterLoad(); applyCam(); } }
    await gdUpload(f && f.id, 'estat.gnotes.json', root, Core.serialize(S.st, {}), 'application/json');
    const list = (await (await gdFetch(`/drive/v3/files?q=${q(`'${fdir}' in parents and trashed=false`)}&fields=files(id,name)&pageSize=1000`)).json()).files || [];
    const remoteIds = new Map(list.map(x => [Core.blobIdFromFileName(x.name), x.id])), local = new Set(await DB.blobKeys());
    for (const e of S.st.elements) { const c = e.contingut || {}; if (!c.blobId) continue;
      if (local.has(c.blobId) && !remoteIds.has(c.blobId)) { const b = await DB.blobGet(c.blobId); await gdUpload(null, Core.blobFileName(c.blobId, b.type || c.mime), fdir, b, b.type || 'application/octet-stream'); }
      else if (!local.has(c.blobId) && remoteIds.has(c.blobId)) await DB.blobPut(await (await gdFetch(`/drive/v3/files/${remoteIds.get(c.blobId)}?alt=media`)).blob(), c.blobId); }
    $('stSync').textContent = 'Google Drive ' + new Date().toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'ca-ES', { hour: '2-digit', minute: '2-digit' });
    if (!quiet) toast('Sincronitzat amb Google Drive');
  } catch (e) {
    if (e.reauth) { $('stSync').textContent = tr('Google Drive: torna a entrar'); if (!quiet) toast('La sessió de Google Drive ha caducat: torna a entrar'); }
    else { $('stSync').textContent = tr('Google Drive: error'); if (!quiet) toast('No s\'ha pogut sincronitzar amb Google Drive: ' + e.message); }
  } finally { GD.busy = false; }
}
async function gdDlg() {
  const on = gdConfigured(), live = gdValid();
  const r = await dlg('Sincronització amb Google Drive', `<p>Sincronitza les llibretes amb el <b>teu</b> Google Drive, a la carpeta <b>guaitaNotes</b>. L'app només pot veure els fitxers que ella mateixa crea (permís <span class="mono">drive.file</span>). Cada canvi es fusiona per element: guanya la modificació més recent.</p>
    <p class="note">Una sola vegada, a console.cloud.google.com: crea un projecte, activa la «Google Drive API», configura la pantalla de consentiment (tipus «External», i afegeix-te com a usuari de prova) i crea un «ID de client OAuth» de tipus «Aplicació web» amb aquest origen i aquesta adreça de redirecció:<br><span class="mono">${esc(location.origin)}</span><br><span class="mono">${esc(redirectURI())}</span></p>
    <label class="dim">ID de client</label><input type="text" id="gdKey" value="${esc(gdLS.get('client') || '')}" placeholder="…apps.googleusercontent.com">
    <p class="note">${live ? 'Estat: connectat.' : on ? 'Estat: cal tornar a entrar (el permís dura una hora).' : 'Estat: sense connectar.'} El permís es desa només en aquest navegador. Les dades van al teu compte de Google, subjectes a les seves condicions.</p>`,
    on ? [{ t: 'Tanca', r: null }, { t: 'Desconnecta', dng: true, r: 'off' }, live ? { t: 'Sincronitza ara', pri: true, v: () => 'sync' } : { t: 'Entra', pri: true, v: () => ({ key: $('gdKey').value.trim() }) }]
       : [{ t: 'Tanca', r: null }, { t: 'Connecta', pri: true, v: () => ({ key: $('gdKey').value.trim() }) }]);
  if (r === 'off') { ['access', 'exp', 'folder', 'client', 'state'].forEach(k => gdLS.set(k, null)); $('stSync').textContent = ''; toast('Google Drive desconnectat'); return; }
  if (r === 'sync') return gdSync();
  if (r && r.key) { if (!/\.apps\.googleusercontent\.com$/.test(r.key)) return toast('L\'ID de client ha d\'acabar en .apps.googleusercontent.com'); gdLogin(r.key); } else if (r) toast('Cal l\'ID de client');
}
HOOKS.menus.push(M => { const f = M.find(m => m[0] === 'Fitxer')[1]; f.push(['Sincronitza amb Google Drive', () => gdConfigured() ? gdSync() : gdDlg()], ['Configura Google Drive…', gdDlg]); });
HOOKS.init.push(() => {
  gdFinishAuth();
  if (gdConfigured() && gdValid()) { gdSync(true); GD.timer = setInterval(() => gdValid() && gdSync(true), 180000); }
  else if (gdConfigured()) $('stSync').textContent = tr('Google Drive: torna a entrar');
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && gdConfigured() && gdValid()) gdSync(true); });
});
HOOKS.legal.push(() => '<p><b>Google Drive (opcional).</b> La sincronització fa servir l\'API de Google Drive amb un ID de client que crees tu mateix i el permís mínim drive.file: l\'app només accedeix als fitxers que ella crea, a la carpeta guaitaNotes del teu Drive. L\'ús està subjecte a les Condicions de les API de Google i a la Google API Services User Data Policy. guaitaNotes no envia les dades a cap altre lloc.</p>');
function syncAll() {
  const d = typeof dbxConnected === 'function' && dbxConnected(), g = gdConfigured();
  if (d) dbxSync(); if (g) gdSync();
  if (!d && !g) dlg('Sincronització', '<p>Tria on vols sincronitzar les llibretes.</p><p class="note">També pots desar en una carpeta de Dropbox, OneDrive o Google Drive d\'escriptori des de Fitxer › Desa en una carpeta.</p>', [{ t: 'Tanca', r: null }, { t: 'Dropbox', r: 'd' }, { t: 'Google Drive', pri: true, v: () => 'g' }]).then(r => r === 'd' ? dbxDlg() : r === 'g' ? gdDlg() : 0);
}
