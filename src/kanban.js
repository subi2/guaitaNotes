// ---- vista kanban: els mateixos elements, per estat ----
const KB = { reg: '', tag: '', proc: '' };
function kanbanEls(n) {
  return S.st.elements.filter(e => e.tasca && e.llibretaId === n.id || e.tasca && !e.llibretaId && !e.pos && KB.reg === '').filter(e => {
    if (KB.reg) { const r = regById(KB.reg); if (!r || !e.pos || !Core.regionContains(r, { x: e.pos.x + 1, y: e.pos.y + 1 })) return false; }
    if (KB.tag && !(e.etiquetes || []).map(Core.norm).includes(Core.norm(KB.tag))) return false;
    if (KB.proc && e.tasca.procesId !== KB.proc) return false;
    return true;
  });
}
function renderKanban() {
  const n = nb();
  const regs = S.st.regions.filter(r => r.llibretaId === n.id);
  const procs = typeof processInstances === 'function' ? processInstances(n) : [];
  $('kbar').innerHTML = `<b>${esc(n.nom)}</b><span class="dim">Regió</span><select id="kReg"><option value="">Totes</option>${regs.map(r => `<option value="${r.id}"${KB.reg === r.id ? ' selected' : ''}>${esc(r.nom)}</option>`).join('')}</select>
    <span class="dim">Etiqueta</span><input type="text" id="kTag" value="${esc(KB.tag)}" placeholder="totes" style="width:110px">
    ${procs.length ? `<span class="dim">Procés</span><select id="kProc"><option value="">Tots</option>${procs.map(p => `<option value="${p.id}"${KB.proc === p.id ? ' selected' : ''}>${esc(p.nom)}</option>`).join('')}</select>` : ''}
    <span style="flex:1"></span><button class="btn" id="kAddCol">+ Columna</button>`;
  $('kReg').onchange = e => { KB.reg = e.target.value; renderKanban(); };
  $('kTag').oninput = e => { KB.tag = e.target.value.trim(); clearTimeout(KB.t); KB.t = setTimeout(renderKanban, 250); };
  $('kTag').onkeydown = e => e.stopPropagation();
  if ($('kProc')) $('kProc').onchange = e => { KB.proc = e.target.value; renderKanban(); };
  $('kAddCol').onclick = async () => { const nom = await askText('Columna nova', 'Nom', ''); if (nom) mutate(() => n.columnes.push({ id: Core.uid(), nom })); };
  const els = kanbanEls(n), K = $('kanban'); K.innerHTML = '';
  for (const col of n.columnes) {
    const list = els.filter(e => e.tasca.estat === col.id).sort((a, b) => a.tasca.ordre - b.tasca.ordre);
    const c = document.createElement('div'); c.className = 'col'; c.dataset.col = col.id;
    c.innerHTML = `<div class="ch"><span class="cn" title="Doble clic per reanomenar">${esc(col.nom)}</span><span class="n">${list.length}</span><span class="sp"></span><button class="ib" data-done title="${col.fet ? 'Columna de tasques fetes' : 'Marca com a columna de fetes'}" style="${col.fet ? 'color:var(--accent)' : ''}">✓</button><button class="ib" data-del title="Elimina la columna">×</button></div><div class="cl"></div>`;
    const cl = c.querySelector('.cl');
    for (const e of list) { const d = document.createElement('div'); d.dataset.id = e.id; fillFx(d, e, true); d.draggable = true; if (S.selKind === 'el' && S.sel.has(e.id)) d.classList.add('sel'); cl.appendChild(d); }
    if (!list.length) cl.innerHTML = '<div class="dim" style="padding:6px 4px;font-size:12px">Arrossega tasques aquí</div>';
    c.querySelector('.cn').ondblclick = async () => { const nom = await askText('Reanomena la columna', 'Nom', col.nom); if (nom) mutate(() => { col.nom = nom; }); };
    c.querySelector('[data-done]').onclick = () => mutate(() => { n.columnes.forEach(x => x.fet = x === col ? !col.fet : x.fet); });
    c.querySelector('[data-del]').onclick = async () => {
      if (n.columnes.length <= 1) return toast('Cal com a mínim una columna');
      const ok = !list.length || await confirmDlg('Eliminar la columna', `Les ${list.length} tasques de «${esc(col.nom)}» passaran a «${esc(n.columnes.find(x => x !== col).nom)}».`, 'Elimina');
      if (ok) mutate(() => Core.removeColumn(S.st, n, col.id));
    };
    K.appendChild(c);
  }
  const add = document.createElement('button'); add.className = 'btn addcol'; add.textContent = '+ Columna'; add.onclick = () => $('kAddCol').click(); K.appendChild(add);
  wireKanbanDnD(K, n);
}
function wireKanbanDnD(K, n) {
  let dragId = null; const mark = document.createElement('div'); mark.className = 'drophere';
  K.querySelectorAll('.card').forEach(d => {
    d.ondragstart = e => { dragId = d.dataset.id; e.dataTransfer.setData('text/gn-id', dragId); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => d.classList.add('ghost'), 0); };
    d.ondragend = () => { d.classList.remove('ghost'); mark.remove(); K.querySelectorAll('.col').forEach(c => c.classList.remove('over')); };
    d.onclick = e => { if (e.target.closest('button,a,audio')) return; setSel('el', [d.dataset.id], e.shiftKey); };
    d.ondblclick = () => showOnCanvas(d.dataset.id);
  });
  K.querySelectorAll('.col').forEach(c => {
    const cl = c.querySelector('.cl');
    const idxAt = y => { const cards = [...cl.querySelectorAll('.card:not(.ghost)')]; let i = 0; for (const k of cards) { const r = k.getBoundingClientRect(); if (y > r.top + r.height / 2) i++; } return i; };
    c.ondragover = e => { if (!dragId) return; e.preventDefault(); c.classList.add('over');
      const i = idxAt(e.clientY), cards = [...cl.querySelectorAll('.card:not(.ghost)')]; if (cards[i]) cl.insertBefore(mark, cards[i]); else cl.appendChild(mark); };
    c.ondragleave = e => { if (!c.contains(e.relatedTarget)) { c.classList.remove('over'); mark.remove(); } };
    c.ondrop = e => { e.preventDefault(); const id = dragId; dragId = null; if (!id) return; const el = elById(id); if (!el) return;
      const i = idxAt(e.clientY);
      if (typeof isBlocked === 'function' && isDoneCol(n, c.dataset.col) && isBlocked(el)) { toast('Aquest pas espera que l\'anterior estigui fet'); renderKanban(); return; }
      mutate(() => Core.setTaskState(S.st, el, c.dataset.col, i)); };
  });
}
function toggleTask() {
  const els = S.selKind === 'el' ? selected() : []; if (!els.length) return toast('Selecciona un element');
  const allTask = els.every(e => e.tasca);
  mutate(() => els.forEach(e => { if (allTask) e.tasca = null; else Core.makeTask(e, S.st.llibretes.find(x => x.id === e.llibretaId) || nb()); touch(e); }), true);
  toast(allTask ? 'Ja no és una tasca' : 'Convertit en tasca');
}
