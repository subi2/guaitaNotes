// ---- processos (0.2): plantilles de passos que creen cadenes de tasques ----
function isBlocked(el) { return Core.blocked(S.st, el); }
function processInstances(n) {
  const m = new Map();
  for (const e of S.st.elements) if (e.tasca && e.tasca.procesId && e.llibretaId === n.id && !m.has(e.tasca.procesId)) m.set(e.tasca.procesId, { id: e.tasca.procesId, nom: e.tasca.proces || 'Procés' });
  return [...m.values()];
}
async function startProcessDlg(at) {
  const T = S.st.plantilles;
  if (!T.length) { toast('Encara no hi ha cap plantilla de procés'); return templatesDlg(); }
  const r = await dlg('Inicia un procés', `<label class="dim">Plantilla</label><select id="pTpl">${T.map(t => `<option value="${t.id}">${esc(t.nom)} (${t.passos.length} passos)</option>`).join('')}</select>
    <label class="dim">Nom d'aquesta instància</label><input type="text" id="pNom" placeholder="p. ex. Curs BIM de primavera">
    <p class="note">Es crearan les tasques en línia al llenç, enllaçades en ordre, a la primera columna del kanban.</p>`,
    [{ t: 'Cancel·la', r: null }, { t: 'Inicia', pri: true, v: () => ({ id: $('pTpl').value, nom: $('pNom').value.trim() }) }]);
  if (!r) return;
  const tpl = T.find(t => t.id === r.id); if (!tpl) return;
  const p = at || { x: cam().x - (tpl.passos.length * 260) / 2, y: cam().y };
  const els = mutate(() => { const es = Core.startProcess(S.st, nb().id, Object.assign({}, tpl, { nom: r.nom || tpl.nom }), p); es.forEach(e => e.nou = true); S.sel = new Set(es.map(e => e.id)); S.selKind = 'el'; return es; }, true);
  setTool('sel'); setView('llenc');
  flyTo({ x: p.x - 80, y: p.y - 120, w: els.length * 260 + 160, h: 340 });
  toast(`Procés «${r.nom || tpl.nom}» iniciat: ${els.length} tasques`);
}
async function templatesDlg() {
  const T = S.st.plantilles;
  const html = `<div id="tplList">${T.map(t => `<div class="sr" data-id="${t.id}"><span class="bar" style="background:var(--accent)"></span><span>${esc(t.nom)}</span><span class="w">${t.passos.length} passos${t.sequencial ? ', en ordre' : ''}</span></div>`).join('') || '<div class="empty">Cap plantilla encara.</div>'}</div>
    <hr style="border:0;border-top:1px solid var(--line)">
    <label class="dim">Nom de la plantilla</label><input type="text" id="tNom">
    <label class="dim">Passos, un per línia (#etiqueta opcional)</label><textarea id="tPas" rows="6" placeholder="Definir temari\nPreparar material #docencia\nObrir inscripcions"></textarea>
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="tSeq" checked> Cada pas espera que l'anterior estigui fet</label>
    <input type="hidden" id="tId">`;
  const p = dlg('Plantilles de procés', html, [{ t: 'Tanca', r: null }, { t: 'Elimina', dng: true, r: 'del' }, { t: 'Desa la plantilla', pri: true, v: () => 'save' }]);
  const load = t => { $('tId').value = t ? t.id : ''; $('tNom').value = t ? t.nom : ''; $('tPas').value = t ? t.passos.map(x => x.text + (x.etiquetes.length ? ' #' + x.etiquetes.join(' #') : '')).join('\n') : ''; $('tSeq').checked = t ? t.sequencial : true; };
  $('tplList').querySelectorAll('[data-id]').forEach(d => d.onclick = () => { $('tplList').querySelectorAll('.sr').forEach(x => x.classList.toggle('on', x === d)); load(T.find(t => t.id === d.dataset.id)); });
  const vals = () => ({ id: $('tId').value, nom: $('tNom').value.trim(), pas: $('tPas').value, seq: $('tSeq').checked });
  const res = await p; const v = vals();
  if (res === 'del') { if (v.id) mutate(() => { S.st.plantilles = S.st.plantilles.filter(t => t.id !== v.id); }); return; }
  if (res !== 'save') return;
  if (!v.nom) return toast('Cal un nom per a la plantilla');
  const passos = v.pas.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const et = []; const text = l.replace(/(^|\s)#([\p{L}\d_-]+)/gu, (m, a, t) => { et.push(t.toLowerCase()); return ''; }).trim(); return { text, etiquetes: et }; });
  if (!passos.length) return toast('Cal com a mínim un pas');
  mutate(() => { const ex = S.st.plantilles.find(t => t.id === v.id);
    if (ex) Object.assign(ex, { nom: v.nom, passos, sequencial: v.seq, modificat: Date.now() }); else S.st.plantilles.push(Core.newTemplate(v.nom, passos, v.seq)); });
  toast('Plantilla desada');
}
EXTRA_TOOLS.push(['proces', 'Inicia un procés aquí (P)']);
HOOKS.menus.push(M => {
  const t = M.find(m => m[0] === 'Tasques')[1];
  t.push('-', ['Inicia un procés…', () => startProcessDlg(), 'P'], ['Plantilles de procés…', templatesDlg]);
  M.find(m => m[0] === 'Eines')[1].splice(6, 0, ['Procés', () => setTool('proces')]);
});
HOOKS.keys.push(e => { if (e.key.toLowerCase() === 'p') { setView('llenc'); setTool('proces'); return true; } });
HOOKS.keysHelp.push(() => [['P', 'Inicia un procés on cliquis']]);
HOOKS.migrate.push(st => { if (!st.opcions.plantillesSembrades) { st.opcions.plantillesSembrades = true; if (!st.plantilles.length) st.plantilles.push(Core.newTemplate('Preparar un curs', [{ text: 'Definir temari', etiquetes: [] }, { text: 'Preparar material', etiquetes: [] }, { text: 'Obrir inscripcions', etiquetes: [] }, { text: 'Fer la sessió', etiquetes: [] }, { text: 'Recollir valoracions', etiquetes: [] }], true)); } });
HOOKS.init.push(() => {
  $('stage').addEventListener('pointerdown', e => { if (S.tool !== 'proces' || e.target.closest('.fx')) return; e.stopImmediatePropagation(); startProcessDlg(s2w(evPt(e))); }, true);
});
