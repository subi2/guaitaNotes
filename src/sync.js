// ---- sincronització amb Dropbox (0.4): OAuth PKCE en JS pur, fusió per entitat ----
const DBX = { busy: false, timer: null };
const LS = { get: k => { try { return localStorage.getItem('gn_' + k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('gn_' + k) : localStorage.setItem('gn_' + k, v); } catch (e) {} } };
const redirectURI = () => location.origin + location.pathname;
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pkcePair() {
  const v = b64url(crypto.getRandomValues(new Uint8Array(48)));
  return { verifier: v, challenge: b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))) };
}
function dbxConnected() { return !!LS.get('dbx_refresh'); }
async function dbxConnect(key) {
  if (!/^https?:$/.test(location.protocol)) { dlg('Dropbox', '<p>Per connectar Dropbox, l\'app s\'ha d\'obrir des d\'una adreça web (per exemple, GitHub Pages), no com a fitxer local.</p>', [{ t: 'Tanca', pri: true }]); return; }
  const p = await pkcePair(); LS.set('dbx_key', key); LS.set('dbx_verifier', p.verifier);
  const u = new URL('https://www.dropbox.com/oauth2/authorize');
  Object.entries({ client_id: key, response_type: 'code', code_challenge: p.challenge, code_challenge_method: 'S256', token_access_type: 'offline', redirect_uri: redirectURI() }).forEach(([k, v]) => u.searchParams.set(k, v));
  location.href = u.toString();
}
async function dbxToken(params) {
  const r = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', body: new URLSearchParams(Object.assign({ client_id: LS.get('dbx_key') }, params)) });
  if (!r.ok) throw new Error('Dropbox ha rebutjat l\'autorització (' + r.status + ')');
  const j = await r.json(); if (j.refresh_token) LS.set('dbx_refresh', j.refresh_token);
  LS.set('dbx_access', j.access_token); LS.set('dbx_exp', String(Date.now() + (j.expires_in - 60) * 1000)); return j.access_token;
}
async function dbxFinishAuth() {
  const q = new URLSearchParams(location.search), code = q.get('code'); if (!code || !LS.get('dbx_verifier')) return;
  history.replaceState(null, '', redirectURI() + (q.has('app') ? '?app' : ''));
  try { await dbxToken({ code, grant_type: 'authorization_code', code_verifier: LS.get('dbx_verifier'), redirect_uri: redirectURI() }); LS.set('dbx_verifier', null); toast('Dropbox connectat'); dbxSync(); }
  catch (e) { toast(e.message); }
}
async function dbxAccess() {
  if (LS.get('dbx_access') && +LS.get('dbx_exp') > Date.now()) return LS.get('dbx_access');
  return dbxToken({ grant_type: 'refresh_token', refresh_token: LS.get('dbx_refresh') });
}
async function dbxCall(url, arg, body) {
  const tok = await dbxAccess();
  const h = { Authorization: 'Bearer ' + tok, 'Dropbox-API-Arg': JSON.stringify(arg).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) };
  if (body !== undefined) h['Content-Type'] = 'application/octet-stream';
  return fetch(url, { method: 'POST', headers: h, body });
}
const dbxDown = path => dbxCall('https://content.dropboxapi.com/2/files/download', { path });
const dbxUp = (path, body) => dbxCall('https://content.dropboxapi.com/2/files/upload', { path, mode: 'overwrite', mute: true }, body);
async function dbxSync(quiet) {
  if (!dbxConnected() || DBX.busy) return; DBX.busy = true; $('stSync').textContent = 'Sincronitzant…';
  try {
    let remote = null;
    const r = await dbxDown('/estat.gnotes.json');
    if (r.ok) remote = Core.parseImport(await r.text()).state; else if (r.status !== 409) throw new Error('Baixada ' + r.status);
    if (remote) { const merged = Core.mergeStates(S.st, remote); if (JSON.stringify(merged) !== JSON.stringify(S.st)) { S.undo.push(JSON.stringify(S.st)); S.st = merged; afterLoad(); } }
    const up = await dbxUp('/estat.gnotes.json', Core.serialize(S.st, {})); if (!up.ok) throw new Error('Pujada ' + up.status);
    const sent = new Set(JSON.parse(LS.get('dbx_blobs') || '[]')), local = new Set(await DB.blobKeys());
    for (const e of S.st.elements) { const id = e.contingut && e.contingut.blobId; if (!id) continue;
      if (local.has(id) && !sent.has(id)) { const b = await DB.blobGet(id); const u = await dbxUp('/blobs/' + id, b); if (u.ok) sent.add(id); }
      else if (!local.has(id)) { const d = await dbxDown('/blobs/' + id); if (d.ok) { await DB.blobPut(await d.blob(), id); sent.add(id); } } }
    LS.set('dbx_blobs', JSON.stringify([...sent]));
    $('stSync').textContent = 'Dropbox ' + new Date().toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
    if (!quiet) toast('Sincronitzat amb Dropbox');
  } catch (e) { $('stSync').textContent = 'Dropbox: error'; if (!quiet) toast('No s\'ha pogut sincronitzar: ' + e.message); }
  finally { DBX.busy = false; }
}
async function dbxDlg() {
  const on = dbxConnected();
  const r = await dlg('Sincronització amb Dropbox', `<p>Sincronitza la safata i les llibretes entre el mòbil i l'ordinador a través del <b>teu</b> Dropbox. Cada canvi es fusiona per element: guanya la modificació més recent.</p>
    <p class="note">Una sola vegada: crea una app a dropbox.com/developers (tipus «Scoped access», accés «App folder»), activa els permisos files.content.read i files.content.write, i afegeix aquesta adreça de redirecció:<br><span class="mono">${esc(redirectURI())}</span></p>
    <label class="dim">App key</label><input type="text" id="dxKey" value="${esc(LS.get('dbx_key') || '')}" placeholder="p. ex. abc123def456">
    <p class="note">${on ? 'Estat: connectat.' : 'Estat: sense connectar.'} El testimoni d'accés es desa només en aquest navegador. Les dades van al teu compte de Dropbox, subjectes a les seves condicions.</p>`,
    on ? [{ t: 'Tanca', r: null }, { t: 'Desconnecta', dng: true, r: 'off' }, { t: 'Sincronitza ara', pri: true, v: () => 'sync' }]
       : [{ t: 'Tanca', r: null }, { t: 'Connecta', pri: true, v: () => ({ key: $('dxKey').value.trim() }) }]);
  if (r === 'off') { ['dbx_refresh', 'dbx_access', 'dbx_exp', 'dbx_blobs'].forEach(k => LS.set(k, null)); $('stSync').textContent = ''; toast('Dropbox desconnectat'); return; }
  if (r === 'sync') return dbxSync();
  if (r && r.key) dbxConnect(r.key); else if (r) toast('Cal l\'App key');
}
HOOKS.menus.push(M => { M.find(m => m[0] === 'Fitxer')[1].push('-', ['Sincronitza ara', () => syncAll(), 'Ctrl+S'], ['Sincronitza amb Dropbox', () => dbxConnected() ? dbxSync() : dbxDlg()], ['Configura Dropbox…', dbxDlg]); });
HOOKS.init.push(() => {
  dbxFinishAuth();
  if (dbxConnected()) { dbxSync(true); DBX.timer = setInterval(() => dbxSync(true), 180000); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dbxConnected()) dbxSync(true); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); syncAll(); } });
});
HOOKS.legal.push(() => '<p><b>Dropbox (opcional).</b> La sincronització fa servir l\'API HTTP de Dropbox amb una app que crees tu mateix, i guarda les dades a la carpeta d\'aquesta app al teu compte. Està subjecta als termes de Dropbox i de la seva API.</p>');
