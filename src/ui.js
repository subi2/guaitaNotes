// ---- interfície: menús, eines, arbre, propietats, pestanyes, diàlegs, cerca, teclat, inici ----
const TOOLS_BASE = [['sel', 'Selecciona (1 o Esc)'], ['pan', 'Mou la vista (H o espai)'], ['text', 'Nota de text (doble clic al llenç)'], '|', ['regio', 'Regió: secció o pàgina (R)'], ['sing', 'Singularitat (S)'], ['enllac', 'Enllaça dos elements (L)']];
function setTool(t) {
  S.tool = t; S.linkFrom = null;
  const st = $('stage'); st.className = st.className.replace(/\btool-\w+/g, '').trim(); st.classList.add('tool-' + t);
  if (paperClar()) st.classList.add('clar');
  document.querySelectorAll('#toolbar .tb').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  const hints = { regio: 'Arrossega per dibuixar una regió. Dins d\'una secció serà una pàgina.', sing: 'Clica on vulguis posar la singularitat.', enllac: 'Clica l\'element d\'origen i després el de destí.', text: 'Clica on vulguis escriure.', proces: 'Clica on vols començar el procés.', llapis: 'Dibuixa. Els traços seguits s\'agrupen en un mateix dibuix.', goma: 'Clica un traç per esborrar-lo.' };
  $('hint').textContent = hints[t] || ''; $('hint').classList.toggle('hidden', !hints[t]);
  scheduleDraw();
}
function renderToolbar() {
  const all = [...TOOLS_BASE, ...EXTRA_TOOLS];
  $('toolbar').innerHTML = all.map(t => t === '|' ? '<div class="tbsep"></div>' : `<button class="tb${S.tool === t[0] ? ' on' : ''}" data-t="${t[0]}" title="${t[1]}" aria-label="${t[1]}">${ico(t[0])}</button>`).join('')
    + `<div class="tbsep"></div><button class="tb" id="tbFit" title="Ajusta-ho tot a pantalla (Maj+1)">${ico('ajusta')}</button><button class="tb" id="tbKan" title="Kanban">${ico('kanban')}</button>`;
  $('toolbar').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { setView('llenc'); setTool(b.dataset.t); });
  $('tbFit').onclick = () => { setView('llenc'); fitAll(); };
  $('tbKan').onclick = () => setView(S.view === 'kanban' ? 'llenc' : 'kanban');
}

// ---- menús en cascada ----
function menuDef() {
  const n = nb(), f = n.fons || {};
  const M = [
    ['Fitxer', [['Llibreta nova', newNotebookDlg], ['Reanomena la llibreta…', renameNotebook], ['Color de la llibreta…', colorNotebook], ['Elimina la llibreta…', deleteNotebook], '-',
      ['Exporta (.gnotes.json)', exportAll], ['Importa…', importDlg]]],
    ['Edita', [['Desfés', undo, 'Ctrl+Z'], ['Refés', redo, 'Ctrl+Y'], '-', ['Selecciona-ho tot', selectAll, 'Ctrl+A'], ['Elimina la selecció', deleteSelection, 'Supr'], '-', ['Converteix en tasca / treu-la', toggleTask, 'T'], ['Torna a la safata', unplaceSel]]],
    ['Insereix', [['Nota de text', () => focusCapture(), 'N'], ['Nota de text al llenç', () => { setView('llenc'); const el = mutate(() => newTextAt(cam())); startEdit(el.id); }], ['Nota de veu', toggleRecord, 'V'], ['Fitxers…', () => $('fileIn').click()], '-',
      ['Regió (secció o pàgina)', () => { setView('llenc'); setTool('regio'); }, 'R'], ['Singularitat', () => { setView('llenc'); setTool('sing'); }, 'S'], ['Enllaç entre elements', () => { setView('llenc'); setTool('enllac'); }, 'L']]],
    ['Vista', [['Llenç', () => setView('llenc'), '', S.view === 'llenc'], ['Kanban', () => setView('kanban'), '', S.view === 'kanban'], '-',
      ['Ajusta-ho tot a pantalla', fitAll, 'Maj+1'], ['Torna on era', camBack, 'Alt+←'], ['Endavant', camFwd, 'Alt+→'], ['Apropa', () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 1.25), '+'], ['Allunya', () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 0.8), '−'], '-',
      ['Fons del llenç', [['Net (sense referències)', () => setFons('patro', 'net'), '', !f.patro || f.patro === 'net'], ['Quadrícula', () => setFons('patro', 'quadricula'), '', f.patro === 'quadricula'], ['Línies', () => setFons('patro', 'linies'), '', f.patro === 'linies'], '-',
        ['Fosc', () => setPaper('#0E1116'), '', paperColor() === '#0E1116'], ['Blanc', () => setPaper('#FFFFFF'), '', paperColor().toUpperCase() === '#FFFFFF'], ['Color del paper…', paperDlg]]], '-',
      ['Panell de llibretes', () => togglePanel('left'), '', !$('left').classList.contains('closed')], ['Panell de safata', () => togglePanel('right'), '', !$('right').classList.contains('closed')], ['Minimapa', () => { $('mini').classList.toggle('hidden'); drawMini(); }, '', !$('mini').classList.contains('hidden')], '-',
      ['Pantalla de captura', openCapture]]],
    ['Tasques', [['Converteix en tasca / treu-la', toggleTask, 'T'], ['Obre el kanban', () => setView('kanban')]]],
    ['Eines', [['Selecciona', () => setTool('sel'), '1'], ['Mou la vista', () => setTool('pan'), 'H'], ['Nota de text', () => setTool('text')], ['Regió', () => setTool('regio'), 'R'], ['Singularitat', () => setTool('sing'), 'S'], ['Enllaç', () => setTool('enllac'), 'L'], '-', ['Reubica cap a la singularitat', relocateSel]]],
    ['Ajuda', [['Dreceres de teclat', shortcutsDlg, '?'], ['Avisos legals i de tercers', legalDlg], ['Quant a guaitaNotes', aboutDlg]]]
  ];
  HOOKS.menus.forEach(f => f(M));
  return M;
}
function renderMenus() {
  const mk = items => items.map(it => {
    if (it === '-') return '<div class="sep"></div>';
    const [label, act, key, chk] = it;
    if (Array.isArray(act)) return `<div class="mi sub" tabindex="0"><span class="mic">${typeof MENU_ICONS !== 'undefined' && MENU_ICONS[label] ? ico(MENU_ICONS[label]) : ''}</span>${esc(label)}<div class="drop">${mk(act)}</div></div>`;
    return `<button class="mi${chk !== undefined ? ' chk' + (chk ? ' on' : '') : ''}" data-a="${MI.push(act) - 1}"><span class="mic">${typeof MENU_ICONS !== 'undefined' && MENU_ICONS[label] ? ico(MENU_ICONS[label]) : ''}</span>${esc(label)}${key ? `<span class="k">${key}</span>` : ''}</button>`;
  }).join('');
  const MI = []; MENU_ACTS = MI;
  $('menubar').innerHTML = menuDef().map(([t, items]) => `<div class="menu"><button>${t}</button><div class="drop">${mk(items)}</div></div>`).join('');
}
let MENU_ACTS = [];
function initMenus() {
  const bar = $('menubar');
  bar.addEventListener('click', e => {
    const top = e.target.closest('.menu>button');
    if (top) { const m = top.parentElement, was = m.classList.contains('open'); closeMenus(); if (!was) { renderMenus(); [...bar.children].find(x => x.firstChild.textContent === top.textContent).classList.add('open'); } return; }
    const mi = e.target.closest('[data-a]'); if (mi) { const f = MENU_ACTS[+mi.dataset.a]; closeMenus(); f && f(); }
  });
  bar.addEventListener('mouseover', e => { const top = e.target.closest('.menu>button'); if (top && bar.querySelector('.menu.open') && !top.parentElement.classList.contains('open')) { closeMenus(); renderMenus(); [...bar.children].find(x => x.firstChild.textContent === top.textContent).classList.add('open'); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#menubar')) closeMenus(); });
}
function closeMenus() { document.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open')); }
function togglePanel(id) { $(id).classList.toggle('closed'); $(id).classList.toggle('hidden', $(id).classList.contains('closed') && innerWidth > 700); setTimeout(resizeCanvas, 0); }
function setFons(k, v) { mutate(() => { const n = nb(); n.fons = Object.assign({ patro: 'net', to: 'fosc' }, n.fons, { [k]: v }); }, true); setTool(S.tool); }

// ---- arbre ----
function renderTree() {
  const T = $('tree'), cur = nb(); let h = '';
  for (const n of S.st.llibretes) {
    const open = n.id === cur.id, cnt = S.st.elements.filter(e => e.llibretaId === n.id).length;
    h += `<div class="tn${open ? ' on' : ''}" data-nb="${n.id}"><span class="tw">${open ? '▾' : '▸'}</span><span class="sw" style="background:${esc(n.color)}"></span><span>${esc(n.nom)}</span><span class="cnt">${cnt}</span></div>`;
    if (!open) continue;
    const regs = S.st.regions.filter(r => r.llibretaId === n.id);
    const rec = (pid, lvl) => regs.filter(r => (r.pareId || null) === pid).sort((a, b) => a.forma.y - b.forma.y || a.forma.x - b.forma.x).forEach(r => {
      const c = S.st.elements.filter(e => e.llibretaId === n.id && e.pos && Core.regionAt(S.st, n.id, { x: e.pos.x + 1, y: e.pos.y + 1 }) === r).length;
      h += `<div class="tn${S.selKind === 'reg' && S.sel.has(r.id) ? ' on' : ''}" data-reg="${r.id}" style="padding-left:${10 + lvl * 14}px"><span class="sw" style="background:${esc(r.color)}"></span><span>${esc(r.nom)}</span><span class="cnt">${c || ''}</span></div>`;
      rec(r.id, lvl + 1);
    });
    rec(null, 1);
    const sg = S.st.singularitats.filter(s => s.llibretaId === n.id);
    if (sg.length) { h += `<div class="tlbl" style="padding-left:24px">${Core.hasGravity(n) ? 'Singularitats' : 'Singularitats (sense gravetat)'}</div>`; sg.forEach(s => h += `<div class="tn sg${S.selKind === 'sing' && S.sel.has(s.id) ? ' on' : ''}" data-sing="${s.id}" style="padding-left:24px"><span class="sw" style="background:${esc(s.color)}"></span><span>${esc(s.nom)}</span></div>`); }
    h += HOOKS.tree.map(f => f(n)).join('');
  }
  T.innerHTML = h;
  T.querySelectorAll('[data-nb]').forEach(d => d.onclick = () => { if (S.nbId !== d.dataset.nb) { S.nbId = d.dataset.nb; S.sel.clear(); S.selKind = null; clearLayer(); persist(); refresh(); applyCam(); } else fitAll(); });
  T.querySelectorAll('[data-reg]').forEach(d => d.onclick = () => { const r = regById(d.dataset.reg); setView('llenc'); setSel('reg', [r.id], false); flyTo(r.forma); });
  T.querySelectorAll('[data-sing]').forEach(d => d.onclick = () => { const s = singById(d.dataset.sing); setView('llenc'); setSel('sing', [s.id], false); flyTo({ x: s.pos.x - s.radi, y: s.pos.y - s.radi, w: s.radi * 2, h: s.radi * 2 }); });
  T.querySelectorAll('[data-vista]').forEach(d => d.onclick = () => setView('vista:' + d.dataset.vista));
}

// ---- propietats ----
function renderProps() {
  const P = $('props'), sel = selected();
  if (!sel.length) { P.innerHTML = '<div class="ph">Propietats</div><div class="empty">Selecciona un element, una regió o una singularitat per veure\'n les propietats.</div>'; return; }
  if (sel.length > 1) { P.innerHTML = `<div class="ph">Propietats</div><div class="pf"><span class="full">${sel.length} seleccionats</span><button class="btn full" id="pTask">Converteix en tasca / treu-la</button><button class="btn full" id="pRel">Reubica cap a la singularitat</button><button class="btn dng full" id="pDel">Elimina</button></div>`;
    $('pTask').onclick = toggleTask; $('pRel').onclick = relocateSel; $('pDel').onclick = deleteSelection; return; }
  const o = sel[0];
  if (S.selKind === 'reg') return propsRegion(P, o);
  if (S.selKind === 'sing') return propsSing(P, o);
  propsElement(P, o);
}
function bindInputs(P, o, map) {
  for (const [id, fn] of Object.entries(map)) { const i = P.querySelector('#' + id); if (!i) continue;
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && i.tagName !== 'TEXTAREA') i.blur(); };
    i.onchange = () => mutate(() => { fn(i.type === 'checkbox' ? i.checked : i.value); touch(o); }, true); }
}
function propsElement(P, e) {
  const n = S.st.llibretes.find(x => x.id === e.llibretaId) || nb(), c = e.contingut, t = e.tasca;
  const reg = e.pos ? Core.regionAt(S.st, n.id, { x: e.pos.x + 1, y: e.pos.y + 1 }) : null;
  let h = `<div class="ph">${TIPUS[e.tipus]}<span class="sp"></span><span class="dim mono" style="font-weight:400">${e.pos ? esc(reg ? reg.nom : n.nom) : 'safata'}</span></div><div class="pf">`;
  if (e.tipus === 'text') h += `<textarea id="pMd" class="full" rows="5">${esc(c.md)}</textarea>`;
  if (['video', 'enllac', 'veu', 'fitxer', 'imatge', 'tinta'].includes(e.tipus)) h += `<label>Títol</label><input type="text" id="pTit" value="${esc(c.titol || (e.tipus === 'fitxer' || e.tipus === 'imatge' ? c.nom : '') || '')}">`;
  if (e.tipus === 'video') h += `<label>Comença a</label><input type="number" id="pIni" min="0" value="${+c.inici || 0}" title="Segons">`;
  if (e.tipus === 'video' || e.tipus === 'enllac') h += `<label>URL</label><input type="text" id="pUrl" value="${esc(c.url)}">`;
  if (e.tipus === 'veu') h += `<label>Transcripció</label><textarea id="pTr" rows="3" placeholder="${typeof transcribeEl === 'function' ? 'Encara no hi ha transcripció' : ''}">${esc(c.transcripcio || '')}</textarea>${typeof transcribeEl === 'function' ? '<button class="btn full" id="pTrBtn">Transcriu amb Whisper</button>' : ''}`;
  h += `<label>Etiquetes</label><input type="text" id="pTags" value="${esc(e.etiquetes.join(', '))}" placeholder="separades per comes">`;
  h += `<label>Tasca</label><label style="color:var(--txt)"><input type="checkbox" id="pIsT"${t ? ' checked' : ''}> és una tasca</label>`;
  if (t) {
    h += `<label>Estat</label><select id="pEst">${n.columnes.map(col => `<option value="${col.id}"${col.id === t.estat ? ' selected' : ''}>${esc(col.nom)}</option>`).join('')}</select>`;
    h += `<label>Data</label><input type="date" id="pData" value="${t.data ? new Date(t.data).toISOString().slice(0, 10) : ''}">`;
    h += `<label>Subtasques</label><div>${t.subtasques.map((s, i) => `<label style="display:flex;gap:6px;align-items:center;color:var(--txt)"><input type="checkbox" data-sub="${i}"${s.fet ? ' checked' : ''}>${esc(s.text)}</label>`).join('')}<input type="text" id="pSub" placeholder="+ subtasca" style="width:100%;margin-top:3px"></div>`;
  }
  h += `<div class="row full" style="margin-top:6px">${e.pos ? '<button class="btn" id="pUnp">A la safata</button>' : '<button class="btn pri" id="pPlace">Col·loca</button>'}<button class="btn dng" id="pDel">Elimina</button></div></div>`;
  P.innerHTML = h;
  bindInputs(P, e, {
    pMd: v => { e.contingut.md = v; }, pTit: v => { if (e.tipus === 'fitxer' || e.tipus === 'imatge') e.contingut.nom = v; else e.contingut.titol = v; },
    pIni: v => { e.contingut.inici = Math.max(0, parseInt(v) || 0); },
    pUrl: v => { e.contingut.url = v.trim(); if (e.tipus === 'video') { const y = Core.ytParse(v); if (y) e.contingut.videoId = y.id; } },
    pTr: v => { e.contingut.transcripcio = v; },
    pTags: v => { e.etiquetes = [...new Set(v.split(',').map(s => s.trim().replace(/^#/, '').toLowerCase()).filter(Boolean))]; },
    pIsT: v => { if (v) Core.makeTask(e, n); else e.tasca = null; },
    pEst: v => { if (isDoneCol(n, v) && typeof isBlocked === 'function' && isBlocked(e)) { toast('Aquest pas espera que l\'anterior estigui fet'); return; } Core.setTaskState(S.st, e, v); },
    pData: v => { e.tasca.data = v ? new Date(v + 'T12:00:00').getTime() : null; },
    pSub: v => { if (v.trim()) e.tasca.subtasques.push({ text: v.trim(), fet: false }); }
  });
  P.querySelectorAll('[data-sub]').forEach(i => i.onchange = () => mutate(() => { e.tasca.subtasques[+i.dataset.sub].fet = i.checked; touch(e); }, true));
  if ($('pTrBtn')) $('pTrBtn').onclick = () => transcribeEl(e);
  if ($('pUnp')) $('pUnp').onclick = unplaceSel;
  if ($('pPlace')) $('pPlace').onclick = () => placeOne(e.id);
  $('pDel').onclick = deleteSelection;
}
function propsRegion(P, r) {
  const cols = ['#0E7C86', '#5B6B7D', '#A3157F', '#B7791F', '#3F7D4E', '#4F6BD8', '#9A4B3C', '#6E5BA8'];
  P.innerHTML = `<div class="ph">${r.tipus === 'seccio' ? 'Secció' : 'Pàgina'}</div><div class="pf"><label>Nom</label><input type="text" id="rNom" value="${esc(r.nom)}">
    <label>Tipus</label><select id="rTip"><option value="seccio"${r.tipus === 'seccio' ? ' selected' : ''}>Secció</option><option value="pagina"${r.tipus === 'pagina' ? ' selected' : ''}>Pàgina</option></select>
    <label>Color</label><div class="row">${cols.map(c => `<button class="btn" data-c="${c}" style="background:${c};min-width:0;padding:0;${c === r.color ? 'outline:2px solid var(--accent)' : ''}" aria-label="Color ${c}"></button>`).join('')}</div>
    <label>Posició</label><div class="row"><input type="number" id="rX" value="${r.forma.x}"><input type="number" id="rY" value="${r.forma.y}"></div>
    <label>Mida</label><div class="row"><input type="number" id="rW" value="${r.forma.w}"><input type="number" id="rH" value="${r.forma.h}"></div>
    <span class="full note dim" style="font-size:12px">Arrossega el nom per moure-la. Amb Maj, s'hi mou també el contingut. El quadradet de la cantonada la redimensiona.</span>
    <div class="row full"><button class="btn" id="rFly">Ajusta a pantalla</button><button class="btn dng" id="rDel">Elimina</button></div></div>`;
  bindInputs(P, r, { rNom: v => r.nom = v, rTip: v => r.tipus = v, rX: v => r.forma.x = +v || 0, rY: v => r.forma.y = +v || 0, rW: v => r.forma.w = Math.max(80, +v || 80), rH: v => r.forma.h = Math.max(60, +v || 60) });
  P.querySelectorAll('[data-c]').forEach(b => b.onclick = () => mutate(() => { r.color = b.dataset.c; touch(r); }, true));
  $('rFly').onclick = () => flyTo(r.forma); $('rDel').onclick = deleteSelection;
}
function propsSing(P, s) {
  const cols = ['#A3157F', '#0E7C86', '#B7791F', '#4F6BD8', '#3F7D4E', '#FF5E5E'];
  P.innerHTML = `<div class="ph">Singularitat</div><div class="pf"><label>Nom</label><input type="text" id="sNom" value="${esc(s.nom)}">
    <label>Atrau</label><input type="text" id="sEt" value="${esc(s.criteri.etiquetes.join(', '))}" placeholder="etiquetes">
    <label>Radi</label><input type="range" id="sRad" min="120" max="1600" step="20" value="${s.radi}">
    <label>Intensitat</label><input type="range" id="sInt" min="0.3" max="1.6" step="0.1" value="${s.intensitat}">
    <label>Color</label><div class="row">${cols.map(c => `<button class="btn" data-c="${c}" style="background:${c};min-width:0;padding:0;${c === s.color ? 'outline:2px solid var(--accent)' : ''}" aria-label="Color ${c}"></button>`).join('')}</div>
    <label>Isolínies</label><div class="row"><input type="color" id="sIso" value="${esc(s.colorIso || s.color)}" title="Color de les isolínies" style="flex:0 0 44px;height:26px;padding:1px;border:1px solid var(--line);border-radius:6px;background:var(--panel-2)"><button class="btn" id="sIsoR">Com el punt</button></div>
    <span class="full dim" style="font-size:12px">${Core.hasGravity(nb()) ? 'Atrau les idees amb aquestes etiquetes quan les col·loques. Un cop col·locades, no les mou mai.' : 'Aquesta llibreta és de disposició lliure: la singularitat no atrau. Activa la gravetat al menú Vista.'}</span>
    <div class="row full"><button class="btn" id="sGo">Reubica-hi les seleccionades</button><button class="btn dng" id="sDel">Elimina</button></div></div>`;
  bindInputs(P, s, { sNom: v => s.nom = v, sEt: v => s.criteri.etiquetes = v.split(',').map(x => Core.norm(x.trim())).filter(Boolean), sRad: v => s.radi = +v, sInt: v => s.intensitat = +v });
  $('sIso').oninput = e => { s.colorIso = e.target.value; scheduleDraw(); }; $('sIso').onchange = e => mutate(() => { s.colorIso = e.target.value; touch(s); }, true);
  $('sIsoR').onclick = () => mutate(() => { delete s.colorIso; touch(s); }, true);
  $('sRad').oninput = e => { s.radi = +e.target.value; scheduleDraw(); }; $('sInt').oninput = e => { s.intensitat = +e.target.value; scheduleDraw(); };
  P.querySelectorAll('[data-c]').forEach(b => b.onclick = () => mutate(() => { s.color = b.dataset.c; touch(s); }, true));
  $('sGo').onclick = () => { const els = nbEls().filter(e => Core.bestSingularity(S.st, e) === s); if (!els.length) return toast('No hi ha cap element amb aquestes etiquetes'); setSel('el', els.map(e => e.id), false); relocateSel(); };
  $('sDel').onclick = deleteSelection;
}
function relocateSel() {
  const els = S.selKind === 'el' ? selected().filter(e => e.pos) : []; if (!els.length) return toast('Selecciona elements del llenç');
  let n = 0;
  mutate(() => { for (const e of els) { const s = Core.bestSingularity(S.st, e); if (!s) continue; e.pos = null; e.pos = Core.freeSpotNear(S.st, e.llibretaId, s.pos, e.mida); touch(e); n++; } }, true);
  toast(n ? `${n} reubicats` : 'Cap element coincideix amb una singularitat');
}
function unplaceSel() { const els = S.selKind === 'el' ? selected() : []; if (!els.length) return; mutate(() => els.forEach(e => { e.pos = null; touch(e); }), true); toast('Tornat a la safata'); }
function selectAll() { if (S.view !== 'llenc') return; setSel('el', nbEls().map(e => e.id), false); }

// ---- vistes i pestanyes ----
function setView(v) {
  if (S.editing) finishEdit();
  S.view = v;
  $('stage').classList.toggle('hidden', v !== 'llenc'); $('kwrap').classList.toggle('hidden', v !== 'kanban'); $('vwrap').classList.toggle('hidden', !v.startsWith('vista:'));
  refresh(); if (v === 'llenc') setTimeout(resizeCanvas, 0);
}
function renderTabs() {
  const vs = typeof openVistes === 'function' ? openVistes() : [];
  $('tabs').innerHTML = `<button class="tab${S.view === 'llenc' ? ' on' : ''}" data-v="llenc">Llenç</button><button class="tab${S.view === 'kanban' ? ' on' : ''}" data-v="kanban">Kanban</button>` +
    vs.map(v => `<button class="tab${S.view === 'vista:' + v.id ? ' on' : ''}" data-v="vista:${v.id}">${esc(v.nom)}<span class="x" data-close="${v.id}" title="Tanca">×</span></button>`).join('');
  $('tabs').querySelectorAll('[data-v]').forEach(b => b.onclick = e => { if (e.target.dataset.close) { closeVista(e.target.dataset.close); return; } setView(b.dataset.v); });
}
function status() {
  if (!S.st) return; const c = cam(), r = Core.regionAt(S.st, nb().id, { x: c.x, y: c.y });
  $('stZoom').textContent = 'zoom ' + Math.round(c.z * 100) + ' %'; $('stReg').textContent = r ? r.nom : nb().nom;
  $('stCount').textContent = nbEls().length + ' al llenç · ' + trayEls().length + ' a la safata';
}
function refresh() {
  renderTree(); renderTray(); renderProps(); renderTabs();
  if (S.view === 'llenc') { syncLayer(); scheduleDraw(); }
  else if (S.view === 'kanban') renderKanban();
  else if (S.view.startsWith('vista:') && typeof renderVista === 'function') renderVista(S.view.slice(6));
  for (const el of S.st.elements) if (el.nou) { const d = $('layer').querySelector(`.fx[data-id="${el.id}"]`); delete el.nou; if (d && !reduceMotion()) d.animate([{ transform: 'scale(1.08)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
  status();
}

// ---- llibretes ----
async function newNotebookDlg() { const nom = await askText('Llibreta nova', 'Nom', ''); if (!nom) return; mutate(() => { const n = Core.newNotebook(nom); S.st.llibretes.push(n); S.nbId = n.id; }); clearLayer(); applyCam(); }
async function renameNotebook() { const n = nb(), nom = await askText('Reanomena la llibreta', 'Nom', n.nom); if (nom) mutate(() => { n.nom = nom; }); }
async function colorNotebook() { const n = nb(), c = await askText('Color de la llibreta', 'Color (hex)', n.color); if (c && /^#[0-9a-f]{6}$/i.test(c)) mutate(() => { n.color = c; }); }
async function deleteNotebook() {
  if (S.st.llibretes.length <= 1) return toast('Cal com a mínim una llibreta');
  const n = nb(), k = S.st.elements.filter(e => e.llibretaId === n.id).length;
  if (!await confirmDlg('Eliminar la llibreta', `S'eliminarà «${esc(n.nom)}» amb ${k} elements, les seves regions i singularitats. Es pot desfer amb Ctrl+Z mentre l'app estigui oberta.`, 'Elimina')) return;
  mutate(() => { const ids = new Set(S.st.elements.filter(e => e.llibretaId === n.id).map(e => e.id));
    S.st.elements = S.st.elements.filter(e => !ids.has(e.id)); S.st.enllacos = S.st.enllacos.filter(l => !ids.has(l.origen) && !ids.has(l.desti));
    S.st.regions = S.st.regions.filter(r => r.llibretaId !== n.id); S.st.singularitats = S.st.singularitats.filter(s => s.llibretaId !== n.id);
    S.st.llibretes = S.st.llibretes.filter(x => x !== n); tomb(n.id); S.nbId = S.st.llibretes[0].id; });
  clearLayer(); applyCam();
}

// ---- diàlegs ----
function dlg(title, html, buttons) {
  return new Promise(res => {
    $('dlgBox').innerHTML = `<h3>${esc(title)}</h3><div class="db">${html}</div><div class="df">${buttons.map((b, i) => `<button class="btn${b.pri ? ' pri' : ''}${b.dng ? ' dng' : ''}" data-i="${i}">${esc(b.t)}</button>`).join('')}</div>`;
    $('dlg').classList.remove('hidden');
    const close = v => { $('dlg').classList.add('hidden'); document.removeEventListener('keydown', kd, true); res(v); };
    const kd = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } else if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { const p = buttons.findIndex(b => b.pri); if (p >= 0) { e.preventDefault(); e.stopPropagation(); close(buttons[p].v ? buttons[p].v() : true); } } else e.stopPropagation(); };
    document.addEventListener('keydown', kd, true);
    $('dlgBox').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const B = buttons[+b.dataset.i]; close(B.v ? B.v() : B.r === undefined ? true : B.r); });
    $('dlg').onclick = e => { if (e.target === $('dlg')) close(null); };
    const f = $('dlgBox').querySelector('input,textarea,select'); if (f) { f.focus(); f.select && f.select(); }
  });
}
function askText(title, label, val) { return dlg(title, `<label class="dim">${esc(label)}</label><input type="text" id="dIn" value="${esc(val || '')}">`, [{ t: 'Cancel·la', r: null }, { t: 'D\'acord', pri: true, v: () => $('dIn').value.trim() }]); }
function askForm(title, fields, note) {
  return dlg(title, fields.map(f => `<label class="dim">${esc(f.l)}</label><input type="text" id="dF_${f.k}" value="${esc(f.v || '')}" placeholder="${esc(f.ph || '')}">`).join('') + (note ? `<p class="note">${esc(note)}</p>` : ''),
    [{ t: 'Cancel·la', r: null }, { t: 'D\'acord', pri: true, v: () => Object.fromEntries(fields.map(f => [f.k, $('dF_' + f.k).value.trim()])) }]);
}
function confirmDlg(title, html, okText) { return dlg(title, `<p>${html}</p>`, [{ t: 'Cancel·la', r: false }, { t: okText || 'D\'acord', pri: true, dng: true, r: true }]); }
function aboutDlg() {
  dlg('Quant a guaitaNotes', `<p><b>guaitaNotes ${VERSION}</b>. Organitza idees, notes, tasques, fitxers i processos en un llenç continu per llibreta, amb captura ràpida i tauler de tasques.</p>
  <p class="note">© SBS BiM Consulting, Jordi Subirós. Programari lliure sota llicència AGPL-3.0-only. Forma part de la suite Guaita Apps.</p>
  <p class="note">Les dades es desen només en aquest navegador (IndexedDB). Fes servir Fitxer › Exporta per tenir-ne còpia.</p>`, [{ t: 'Tanca', pri: true }]);
}
function legalDlg() {
  dlg('Avisos legals i de tercers', `<p><b>YouTube.</b> Els vídeos es mostren amb el reproductor oficial incrustat (youtube-nocookie.com) i la miniatura pública de YouTube. guaitaNotes no descarrega vídeos ni àudio. L'ús del reproductor està subjecte a les Condicions del servei de YouTube.</p>
  <p><b>Fonts.</b> IBM Plex Sans i IBM Plex Mono (SIL Open Font License 1.1), si estan instal·lades al sistema.</p>
  ${HOOKS.legal.map(f => f()).join('')}
  <p class="note">guaitaNotes és una aplicació independent. Les marques d'altres productes de notes o de tauler de tasques pertanyen als seus titulars i no s'hi fa referència.</p>`, [{ t: 'Tanca', pri: true }]);
}
function shortcutsDlg() {
  const K = [['N', 'Escriu una idea (safata)'], ['V', 'Comença o atura una nota de veu'], ['Ctrl+V', 'Enganxa text, enllaç, vídeo, imatge o fitxer'], ['Doble clic', 'Nota de text al llenç'], ['T', 'Converteix en tasca'], ['Ctrl+K', 'Cerca'], ['1 / Esc', 'Selecciona'], ['H o espai', 'Mou la vista'], ['R', 'Regió'], ['S', 'Singularitat'], ['L', 'Enllaç'], ['Maj+arrossega', 'Selecció per àrea'], ['Alt+deixa anar', 'Sense imant de singularitat'], ['Maj+1', 'Ajusta-ho tot'], ['Alt+← / →', 'Historial de vista'], ['Supr', 'Elimina'], ['Ctrl+Z / Ctrl+Y', 'Desfés / refés'], ...HOOKS.keysHelp.flatMap(f => f())];
  dlg('Dreceres de teclat', `<div class="pf" style="padding:0;grid-template-columns:150px 1fr">${K.map(k => `<span class="mono">${k[0]}</span><span>${k[1]}</span>`).join('')}</div>`, [{ t: 'Tanca', pri: true }]);
}
function focusCapture() { if ($('right').classList.contains('closed')) togglePanel('right'); $('capText').focus(); }

// ---- cerca ----
function searchDlg() {
  dlg('Cerca', `<input type="search" id="sQ" placeholder="Paraules, #etiqueta, URL…"><div id="sres"></div>${typeof saveSearchAsVista === 'function' ? '<button class="btn" id="sVista" style="align-self:flex-start">Obre com a vista</button>' : ''}`, [{ t: 'Tanca', r: null }]);
  const q = $('sQ'); let sel = 0, res = [];
  const draw = () => {
    res = Core.search(S.st, q.value).slice(0, 60);
    $('sres').innerHTML = res.length ? res.map((e, i) => { const n = S.st.llibretes.find(x => x.id === e.llibretaId); const r = n && e.pos ? Core.regionAt(S.st, n.id, { x: e.pos.x + 1, y: e.pos.y + 1 }) : null;
      return `<div class="sr${i === sel ? ' on' : ''}" data-i="${i}"><span class="bar" style="background:${TCOL[e.tipus]}"></span><span>${esc(elTitle(e))}</span><span class="w">${e.pos ? esc(n ? n.nom : '') + (r ? ' › ' + esc(r.nom) : '') : 'safata'}</span></div>`; }).join('')
      : (q.value.trim() ? '<div class="empty">Cap resultat. Prova amb menys paraules.</div>' : '');
    $('sres').querySelectorAll('.sr').forEach(d => d.onclick = () => go(+d.dataset.i));
  };
  const go = i => { const e = res[i]; if (!e) return; $('dlg').classList.add('hidden'); showOnCanvas(e.id); };
  q.oninput = () => { sel = 0; draw(); };
  q.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, res.length - 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') { e.preventDefault(); go(sel); } };
  if ($('sVista')) $('sVista').onclick = () => { $('dlg').classList.add('hidden'); saveSearchAsVista(q.value); };
}

// ---- exportar / importar ----
async function collectBlobs(st) {
  const ids = new Set(st.elements.map(e => e.contingut && e.contingut.blobId).filter(Boolean)), out = {};
  for (const id of ids) { const b = await DB.blobGet(id); if (b) out[id] = await b64FromBlob(b); }
  return out;
}
async function exportAll() {
  const txt = Core.serialize(S.st, await collectBlobs(S.st));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
  a.download = `guaitaNotes_${new Date().toISOString().slice(0, 10)}.gnotes.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Exportat');
}
function importDlg() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,.gnotes.json,application/json';
  i.onchange = async () => { const f = i.files[0]; if (!f) return; await importText(await f.text()); };
  i.click();
}
async function importText(txt) {
  let r; try { r = Core.parseImport(txt); } catch (e) { dlg('No s\'ha pogut importar', `<p>El fitxer no és una còpia de guaitaNotes vàlida. Les teves dades actuals no han canviat.</p><p class="note">${esc(e.message)}</p>`, [{ t: 'Tanca', pri: true }]); return false; }
  const ok = await confirmDlg('Importar', `El fitxer té ${r.state.llibretes.length} llibretes i ${r.state.elements.length} elements. Substituirà tot el contingut actual. Es pot desfer amb Ctrl+Z.`, 'Substitueix');
  if (!ok) return false;
  for (const [id, d] of Object.entries(r.blobs)) await DB.blobPut(await blobFromB64(d), id);
  S.undo.push(JSON.stringify(S.st)); S.st = r.state; S.nbId = S.st.llibretes[0].id; afterLoad(); applyCam(); toast('Importat'); return true;
}

// ---- teclat ----
function initKeys() {
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true]')) return;
    if (!$('dlg').classList.contains('hidden')) return;
    const k = e.key, ctrl = e.ctrlKey || e.metaKey;
    if (k === ' ' && S.view === 'llenc') { S.space = true; $('stage').classList.add('pan'); e.preventDefault(); return; }
    if (ctrl && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (ctrl && k.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (ctrl && k.toLowerCase() === 'k') { e.preventDefault(); searchDlg(); return; }
    if (ctrl && k.toLowerCase() === 'a') { e.preventDefault(); selectAll(); return; }
    if (ctrl || e.altKey && !['ArrowLeft', 'ArrowRight'].includes(k)) return;
    if (e.altKey && k === 'ArrowLeft') { camBack(); return; } if (e.altKey && k === 'ArrowRight') { camFwd(); return; }
    if (HOOKS.keys.some(f => f(e))) return;
    const map = { n: focusCapture, v: toggleRecord, t: toggleTask, h: () => setTool('pan'), r: () => setTool('regio'), s: () => setTool('sing'), l: () => setTool('enllac'), '1': () => setTool('sel'), '?': shortcutsDlg, '+': () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 1.25), '-': () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 0.8), '!': fitAll };
    if (k === 'Escape') { setTool('sel'); clearSel(); S.linkFrom = null; return; }
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); deleteSelection(); return; }
    if (e.shiftKey && e.code === 'Digit1') { fitAll(); return; }
    const f = map[k.toLowerCase()]; if (f) { e.preventDefault(); f(); }
  });
  document.addEventListener('keyup', e => { if (e.key === ' ') { S.space = false; $('stage').classList.remove('pan'); } });
}

// ---- inici ----
function seedState() {
  const st = Core.newState(), n = st.llibretes[0];
  const en = LANG === 'en'; if (en) n.nom = 'First notebook';
  const s = Core.newRegion(n.id, null, 'seccio', en ? 'Start here' : 'Comença aquí', { x: -520, y: -300, w: 1040, h: 600 }); st.regions.push(s);
  const g = Core.newSingularity(n.id, en ? 'Ideas' : 'Idees', { x: 260, y: 40 }, ['idea']); g.radi = 300; st.singularitats.push(g);
  const t = Core.newElement('text', { md: en ? '## Welcome to guaitaNotes\n- Press N to capture an idea: it goes to the inbox.\n- Place it on the canvas. Ideas tagged #idea land near the «Ideas» singularity.\n- [ ] Double-click the canvas to write directly.' : '## Benvingut a guaitaNotes\n- Prem N per capturar una idea: va a la safata.\n- Col·loca-la al llenç. Les etiquetes #idea cauen a prop de la singularitat «Idees».\n- [ ] Doble clic al llenç per escriure-hi directament.' }, { x: -480, y: -240 });
  t.llibretaId = n.id; t.mida = { w: 330, h: 150 }; st.elements.push(t);
  return st;
}
async function init() {
  $('verBtn').textContent = 'v' + VERSION; $('verBtn').onclick = aboutDlg; $('sbsBtn').onclick = aboutDlg; $('searchBtn').onclick = searchDlg;
  await DB.open();
  let st = null; try { const raw = await DB.load(); if (raw) st = Core.parseImport(JSON.stringify({ format: Core.FORMAT, state: JSON.parse(raw) })).state; } catch (e) { st = null; }
  S.st = st || seedState(); S.nbId = S.st.llibretes[0].id; S.st.versio = VERSION;
  HOOKS.migrate.forEach(f => f(S.st));
  renderToolbar(); initMenus(); renderMenus(); initStage(); initCapture(); initKeys(); setTool('sel');
  $('addNb').onclick = newNotebookDlg;
  HOOKS.init.forEach(f => f());
  if (innerWidth < 700) { $('left').classList.add('closed'); $('right').classList.add('closed'); }
  resizeCanvas(); refresh(); persist();
  if (/[?&]captura\b/.test(location.search) || (innerWidth < 700 && !/[?&]app\b/.test(location.search))) openCapture();
}
window.addEventListener('DOMContentLoaded', init);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && document.querySelector('link[rel=manifest]')) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
