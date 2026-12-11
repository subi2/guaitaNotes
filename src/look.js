// ---- aspecte (0.6): tema clar/fosc de la interfície, barra d'icones, ideogrames als menús, pantalla d'inici ----
const MENU_ICONS = { 'Llibreta nova': 'llibreta', 'Reanomena la llibreta…': 'text', 'Color de la llibreta…': 'color', 'Elimina la llibreta…': 'paperera', 'Exporta (.gnotes.json)': 'exporta', 'Desa en una carpeta…': 'llibreta', 'Carpeta de llibretes…': 'llibreta', 'Reconnecta la carpeta': 'sync', 'Importa…': 'importa',
  'Desfés': 'desfes', 'Refés': 'refes', 'Selecciona-ho tot': 'sel', 'Elimina la selecció': 'paperera', 'Converteix en tasca / treu-la': 'tasca', 'Torna a la safata': 'safata',
  'Nota de text': 'text', 'Nota de text al llenç': 'text', 'Nota de veu': 'veu', 'Fitxers…': 'fitxer', 'Regió (secció o pàgina)': 'regio', 'Singularitat': 'sing', 'Enllaç entre elements': 'enllac', 'Dibuix a mà': 'llapis',
  'Llenç': 'mapa', 'Kanban': 'kanban', 'Ajusta-ho tot a pantalla': 'ajusta', 'Torna on era': 'desfes', 'Endavant': 'refes', 'Apropa': 'zin', 'Allunya': 'zout', 'Fons del llenç': 'quad', 'Minimapa': 'mapa', 'Pantalla de captura': 'foto', 'Tema de la interfície': 'sol', 'Pantalla d\'inici': 'marca', 'Interfície': 'menu', 'Clàssica (menús)': 'menu', 'Moderna (cinta d\'eines)': 'kanban', 'Vistes desades': 'vista', 'Vista nova…': 'vista',
  'Obre el kanban': 'kanban', 'Inicia un procés…': 'proces', 'Plantilles de procés…': 'proces', 'Selecciona': 'sel', 'Mou la vista': 'pan', 'Regió': 'regio', 'Enllaç': 'enllac', 'Procés': 'proces', 'Llapis': 'llapis', 'Goma': 'goma', 'Opcions del llapis…': 'opcions', 'Reubica cap a la singularitat': 'sing',
  'Transcriu la nota de veu seleccionada': 'veu', 'Opcions de transcripció…': 'opcions', 'Sincronitza amb Dropbox': 'sync', 'Sincronitza ara': 'sync', 'Sincronitza amb Google Drive': 'sync', 'Configura Google Drive…': 'opcions', 'Configura Dropbox…': 'opcions', 'Dreceres de teclat': 'ajuda', 'Avisos legals i de tercers': 'ajuda', 'Quant a guaitaNotes': 'marca',
  'Net (sense referències)': 'net', 'Gravetat de les singularitats': 'sing', 'Isolínies': 'iso', 'Quadrícula': 'quad', 'Línies': 'ratlles', 'Fosc': 'lluna', 'Clar (paper blanc)': 'sol', 'Blanc': 'sol', 'Color del paper…': 'color', 'Text solt al llenç': 'text', 'Text solt / en caixa': 'text', 'Imprimeix la regió seleccionada': 'exporta' };
function theme() { try { return localStorage.getItem('gn_tema') || 'fosc'; } catch (e) { return 'fosc'; } }
function setTheme(t, alsoCanvas) {
  try { localStorage.setItem('gn_tema', t); } catch (e) {}
  document.body.classList.toggle('light', t === 'clar');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'clar' ? '#F3F4F6' : '#0E1116');
  if (alsoCanvas && S.st) { S.st.llibretes.forEach(n => { if (!(n.fons && n.fons.color)) n.fons = Object.assign({ patro: 'net' }, n.fons, { to: t }); }); persist(); setTool(S.tool); }
  const b = $('themeBtn'); if (b) { b.innerHTML = ico(t === 'clar' ? 'lluna' : 'sol'); b.title = t === 'clar' ? 'Tema fosc' : 'Tema clar'; }
  scheduleDraw && CV.ctx && scheduleDraw();
}
const IBAR = () => [
  ['Captura', [['text', 'Escriu una idea (N)', focusCapture], ['veu', 'Nota de veu (V)', toggleRecord], ['foto', 'Foto o imatge', () => pickFiles('image/*')], ['fitxer', 'Fitxers', () => $('fileIn').click()]]],
  ['Organitza', [['tasca', 'Converteix en tasca (T)', toggleTask], ['etiqueta', 'Etiqueta la selecció', tagSelDlg], ['safata', 'Torna a la safata', unplaceSel], ['sing', 'Reubica cap a la singularitat', relocateSel], ['paperera', 'Elimina (Supr)', deleteSelection]]],
  ['Vista', [['mapa', 'Llenç', () => setView('llenc'), () => S.view === 'llenc'], ['kanban', 'Kanban', () => setView('kanban'), () => S.view === 'kanban'], ['vista', 'Vista nova', () => newVistaDlg()], ['ajusta', 'Ajusta-ho tot (Maj+1)', () => { setView('llenc'); fitAll(); }], ['zout', 'Allunya (−)', () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 0.8)], ['zin', 'Apropa (+)', () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 1.25)]]],
  ['Fons', [['net', 'Fons net', () => setFons('patro', 'net'), () => (nb().fons || {}).patro === 'net' || !(nb().fons || {}).patro], ['quad', 'Quadrícula', () => setFons('patro', 'quadricula'), () => (nb().fons || {}).patro === 'quadricula'], ['ratlles', 'Línies', () => setFons('patro', 'linies'), () => (nb().fons || {}).patro === 'linies'], ['color', 'Color del paper del llenç', paperDlg]]],
  ['Singularitats', [['sing', 'Gravetat: activa o desactiva l\'atracció', toggleGravity, () => Core.hasGravity(nb())], ['iso', 'Mostra o amaga les isolínies', toggleIso, () => Core.showIso(nb())]]],
  ['Edició', [['desfes', 'Desfés (Ctrl+Z)', undo], ['refes', 'Refés (Ctrl+Y)', redo], ['cerca', 'Cerca (Ctrl+K)', searchDlg]]]
];
function renderIconbar() {
  const bar = $('ibar'); if (!bar) return;
  const groups = IBAR(); const acts = [];
  bar.innerHTML = groups.map(([g, items]) => `<div class="ig"><span class="il">${esc(g)}</span>${items.map(([k, t, f, on]) => `<button class="tb sm${on && on() ? ' on' : ''}" data-i="${acts.push(f) - 1}" title="${esc(t)}" aria-label="${esc(t)}">${ico(k)}</button>`).join('')}</div>`).join('')
    + `<span style="flex:1"></span><button class="tb sm" id="syncBtn" title="Sincronitza (Ctrl+S)">${ico('sync')}</button><button class="tb sm" id="startBtn" title="Pantalla d'inici">${ico('marca')}</button>`;
  bar.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { acts[+b.dataset.i](); renderIconbar(); });
  $('syncBtn').onclick = () => syncAll();
  $('startBtn').onclick = startScreen;
  setTheme(theme());
}
function toggleGravity() { const n = nb(); mutate(() => { n.gravetat = !Core.hasGravity(n); }, true); toast(Core.hasGravity(n) ? 'Gravetat activada: les singularitats atrauen les idees' : 'Disposició lliure: les singularitats no atrauen'); }
function toggleIso() { const n = nb(); mutate(() => { n.isolinies = n.isolinies === false; }, true); toast(n.isolinies === false ? 'Isolínies amagades' : (Core.hasGravity(n) ? 'Isolínies visibles' : 'Isolínies activades: es veuran quan hi hagi gravetat')); }
function pickFiles(accept) { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; if (accept) i.accept = accept; i.onchange = () => i.files.length && captureFiles([...i.files]); i.click(); }
async function tagSelDlg() {
  const els = S.selKind === 'el' ? selected() : []; if (!els.length) return toast('Selecciona un element');
  const t = await askText('Etiqueta la selecció', 'Etiquetes a afegir (separades per comes)', '');
  if (!t) return; const tags = t.split(',').map(s => s.trim().replace(/^#/, '').toLowerCase()).filter(Boolean);
  mutate(() => els.forEach(e => { e.etiquetes = [...new Set([...e.etiquetes, ...tags])]; touch(e); }), true);
}
function startScreen() {
  const c = (k, t, d, f, pri) => `<button class="stc${pri ? ' pri' : ''}" data-k="${k}">${ico(k)}<span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>`;
  const show = S.st.opcions.inici !== false;
  dlg('guaitaNotes', `<div class="start"><div class="sb"><span class="cells"><i></i><i></i><i></i><i></i></span>GUAITA <small>NOTES ${VERSION}</small></div>
    <h2>Captura idees, organitza-les en un llenç i fes avançar les tasques.</h2><p class="dim">Tot es desa en aquest navegador: res no surt de l'ordinador si no ho demanes.</p>
    <div class="stg">${c('text', 'Captura ràpida', 'Escriu, grava o enganxa. Va a la safata.', 0, 1)}${c('llibreta', 'Llibreta nova', 'Un territori continu per a un projecte.')}${c('importa', 'Importa una còpia', 'Recupera un fitxer .gnotes.json.')}${c('sync', 'Connecta Dropbox', 'Mòbil i ordinador, sincronitzats.')}</div>
    <div class="stg sm">${c('mapa', 'Llenç', 'Regions, singularitats i enllaços.')}${c('kanban', 'Kanban', 'Les tasques avancen per columnes.')}${c('proces', 'Processos', 'Plantilles de passos encadenats.')}${c('vista', 'Vistes', 'Els elements agrupats per criteri.')}</div>
    <div class="sf"><label><input type="checkbox" id="stShow"${show ? ' checked' : ''}> Mostra-la en obrir</label><span class="mono dim">offline · 0 CDN · AGPL-3.0-only</span></div></div>`, [{ t: 'Comença', pri: true }]);
  $('dlgBox').classList.add('wide');
  const acts = { text: focusCapture, llibreta: newNotebookDlg, importa: importDlg, sync: () => typeof dbxDlg === 'function' && dbxDlg(), mapa: () => { setView('llenc'); fitAll(); }, kanban: () => setView('kanban'), proces: () => templatesDlg(), vista: () => newVistaDlg() };
  $('dlgBox').querySelectorAll('.stc').forEach(b => b.onclick = () => { $('dlg').classList.add('hidden'); $('dlgBox').classList.remove('wide'); setTimeout(() => acts[b.dataset.k](), 0); });
  $('stShow').onchange = e => { S.st.opcions.inici = e.target.checked; persist(); };
  const o = new MutationObserver(() => { if ($('dlg').classList.contains('hidden')) { $('dlgBox').classList.remove('wide'); o.disconnect(); } }); o.observe($('dlg'), { attributes: true });
}
HOOKS.menus.push(M => {
  const v = M.find(m => m[0] === 'Vista')[1];
  v.splice(v.findIndex(x => Array.isArray(x) && x[0] === 'Fons del llenç') + 1, 0, ['Gravetat de les singularitats', toggleGravity, '', Core.hasGravity(nb())], ['Isolínies', toggleIso, '', nb().isolinies !== false]);
  v.push('-', ['Tema de la interfície', [['Fosc', () => setTheme('fosc', true), '', theme() !== 'clar'], ['Clar', () => setTheme('clar', true), '', theme() === 'clar']]], ['Pantalla d\'inici', startScreen]);
});
HOOKS.init.push(() => {
  const h = document.querySelector('header'); const bar = document.createElement('div'); bar.id = 'ibar'; h.after(bar);
  renderIconbar();
  const _r = refresh; refresh = function () { _r(); renderIconbar(); };
  if (S.st.opcions.inici !== false && !/[?&]noinici\b/.test(location.search)) setTimeout(() => { if ($('capt').classList.contains('hidden')) startScreen(); }, 50);
});
