// ---- vistes per criteri (0.3): lectures dels mateixos elements, mai còpies ----
const ESTATS = [['pendent', 'Pendent'], ['en-curs', 'En curs'], ['fet', 'Fet']];
function openVistes() { return S.st.vistes.filter(v => v.oberta); }
function vistaById(id) { return S.st.vistes.find(v => v.id === id); }
function closeVista(id) { const v = vistaById(id); if (!v) return; v.oberta = false; persist(); if (S.view === 'vista:' + id) setView('llenc'); else refresh(); }
function openVista(id) { const v = vistaById(id); if (!v) return; v.oberta = true; persist(); setView('vista:' + id); }
function saveSearchAsVista(q) { newVistaDlg({ q: q || '' }); }
async function newVistaDlg(crit) {
  const nom = await askText('Vista nova', 'Nom de la vista', crit && crit.q ? crit.q : '');
  if (!nom) return;
  const v = mutate(() => { const v = Core.newVista(nom, crit || {}, 'grups', 'etiqueta'); S.st.vistes.push(v); return v; }, true);
  setView('vista:' + v.id);
}
function renderVista(id) {
  const v = vistaById(id); if (!v) { setView('llenc'); return; }
  const c = v.criteri, tipus = Object.keys(TIPUS), regs = S.st.regions;
  $('vbar').innerHTML = `<b>${esc(v.nom)}</b>
    <input type="search" id="vQ" placeholder="text" value="${esc(c.q)}" style="width:130px">
    <input type="text" id="vEt" placeholder="etiquetes" value="${esc(c.etiquetes.join(', '))}" style="width:120px">
    <select id="vTip"><option value="">Tots els tipus</option>${tipus.map(t => `<option value="${t}"${c.tipus[0] === t ? ' selected' : ''}>${TIPUS[t]}</option>`).join('')}</select>
    <select id="vEst"><option value="">Qualsevol estat</option>${ESTATS.map(([k, l]) => `<option value="${k}"${c.estat[0] === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <select id="vNb"><option value="">Totes les llibretes</option>${S.st.llibretes.map(n => `<option value="${n.id}"${c.llibreta === n.id ? ' selected' : ''}>${esc(n.nom)}</option>`).join('')}</select>
    <select id="vReg"><option value="">Qualsevol regió</option>${regs.filter(r => !c.llibreta || r.llibretaId === c.llibreta).map(r => `<option value="${r.id}"${c.regio === r.id ? ' selected' : ''}>${esc(r.nom)}</option>`).join('')}</select>
    <span class="dim">Disposició</span><select id="vDisp">${[['grups', 'Grups'], ['kanban', 'Kanban'], ['llista', 'Llista']].map(([k, l]) => `<option value="${k}"${v.disposicio === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <span class="dim">Agrupa per</span><select id="vAgr"${v.disposicio !== 'grups' ? ' disabled' : ''}>${[['etiqueta', 'Etiqueta'], ['tipus', 'Tipus'], ['estat', 'Estat'], ['regio', 'Regió'], ['llibreta', 'Llibreta']].map(([k, l]) => `<option value="${k}"${v.agruparPer === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <span style="flex:1"></span><button class="btn" id="vRen">Reanomena</button><button class="btn dng" id="vDel">Elimina la vista</button>`;
  const upd = f => { f(); v.modificat = Date.now(); persist(); renderVista(id); };
  $('vQ').oninput = e => { clearTimeout(v._t); v._t = setTimeout(() => upd(() => c.q = e.target.value), 250); };
  $('vEt').onchange = e => upd(() => c.etiquetes = e.target.value.split(',').map(s => s.trim().replace(/^#/, '')).filter(Boolean));
  $('vTip').onchange = e => upd(() => c.tipus = e.target.value ? [e.target.value] : []);
  $('vEst').onchange = e => upd(() => c.estat = e.target.value ? [e.target.value] : []);
  $('vNb').onchange = e => upd(() => { c.llibreta = e.target.value; c.regio = ''; });
  $('vReg').onchange = e => upd(() => c.regio = e.target.value);
  $('vDisp').onchange = e => upd(() => v.disposicio = e.target.value);
  $('vAgr').onchange = e => upd(() => v.agruparPer = e.target.value);
  $('vbar').querySelectorAll('input').forEach(i => i.onkeydown = e => e.stopPropagation());
  $('vRen').onclick = async () => { const n = await askText('Reanomena la vista', 'Nom', v.nom); if (n) mutate(() => { v.nom = n; }, true); };
  $('vDel').onclick = async () => { if (await confirmDlg('Eliminar la vista', `S'eliminarà la vista «${esc(v.nom)}». Els elements no s'eliminen.`, 'Elimina')) { mutate(() => { S.st.vistes = S.st.vistes.filter(x => x !== v); }); setView('llenc'); } };
  const els = Core.filterVista(S.st, v), V = $('vista'); V.innerHTML = '';
  V.style.flexWrap = v.disposicio === 'grups' ? 'wrap' : 'nowrap'; V.style.flexDirection = v.disposicio === 'llista' ? 'column' : 'row';
  if (!els.length) { V.innerHTML = '<div class="empty">Cap element compleix aquest criteri. Afluixa algun filtre de la barra.</div>'; return; }
  if (v.disposicio === 'llista') {
    V.innerHTML = `<div class="col" style="width:100%;max-width:980px"><div class="cl" style="gap:0;padding:0">${els.map(e => { const n = S.st.llibretes.find(x => x.id === e.llibretaId), r = e.pos && n ? Core.regionAt(S.st, n.id, { x: e.pos.x + 1, y: e.pos.y + 1 }) : null;
      return `<div class="sr${S.selKind === 'el' && S.sel.has(e.id) ? ' on' : ''}" data-id="${e.id}"><span class="bar" style="background:${TCOL[e.tipus]}"></span><span>${esc(elTitle(e))}</span><span class="dim mono" style="font-size:11px">${esc(e.etiquetes.map(t => '#' + t).join(' '))}</span><span class="w">${e.tasca ? esc(colName(n || nb(), e.tasca.estat)) + ' · ' : ''}${e.pos ? esc((n ? n.nom : '') + (r ? ' › ' + r.nom : '')) : 'safata'}</span></div>`; }).join('')}</div></div>`;
    V.querySelectorAll('.sr').forEach(d => { d.onclick = ev => setSel('el', [d.dataset.id], ev.shiftKey); d.ondblclick = () => showOnCanvas(d.dataset.id); });
    return;
  }
  let groups;
  if (v.disposicio === 'kanban') { const n = c.llibreta ? S.st.llibretes.find(x => x.id === c.llibreta) : nb(); groups = new Map(n.columnes.map(k => [k.nom, els.filter(e => e.tasca && e.tasca.estat === k.id)])); }
  else groups = Core.groupBy(S.st, els, v.agruparPer);
  const label = k => v.agruparPer === 'tipus' && TIPUS[k] ? TIPUS[k] : v.agruparPer === 'etiqueta' && !k.startsWith('(') ? '#' + k : k;
  for (const [k, list] of [...groups.entries()].sort((a, b) => b[1].length - a[1].length)) {
    const g = document.createElement('div'); g.className = 'col'; if (v.disposicio === 'grups') g.style.width = '300px';
    g.innerHTML = `<div class="ch"><span>${esc(label(k))}</span><span class="n">${list.length}</span></div><div class="cl"></div>`;
    const cl = g.querySelector('.cl');
    for (const e of list) { const d = document.createElement('div'); d.dataset.id = e.id; fillFx(d, e, true); if (S.selKind === 'el' && S.sel.has(e.id)) d.classList.add('sel');
      d.onclick = ev => { if (ev.target.closest('button,a,audio')) return; setSel('el', [e.id], ev.shiftKey); }; d.ondblclick = () => showOnCanvas(e.id); cl.appendChild(d); }
    V.appendChild(g);
  }
}
HOOKS.menus.push(M => {
  const vm = M.find(m => m[0] === 'Vista')[1];
  const list = S.st.vistes.map(v => [v.nom, () => openVista(v.id), '', S.view === 'vista:' + v.id]);
  vm.splice(2, 0, ['Vistes desades', list.length ? list : [['(cap)', () => {}]]], ['Vista nova…', () => newVistaDlg()]);
});
HOOKS.tree.push(n => {
  if (!S.st.vistes.length || n.id !== nb().id) return '';
  return '<div class="tlbl" style="padding-left:24px">Vistes</div>' + S.st.vistes.map(v => `<div class="tn${S.view === 'vista:' + v.id ? ' on' : ''}" data-vista="${v.id}" style="padding-left:24px"><span class="tw">▤</span><span>${esc(v.nom)}</span><span class="cnt">${Core.filterVista(S.st, v).length}</span></div>`).join('');
});
HOOKS.init.push(() => { const t = $('tree'); t.addEventListener('click', e => { const d = e.target.closest('[data-vista]'); if (d) { e.stopPropagation(); openVista(d.dataset.vista); } }, true); });
