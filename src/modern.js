// ---- interfície moderna de prova (0.7): cinta d'eines, moll flotant, barra contextual, menú radial, paleta d'ordres ----
let UI_MODE = (() => { const q = location.search.match(/[?&]ui=(classica|moderna)\b/); if (q) return q[1]; try { const v = localStorage.getItem('gn_ui'); if (v) return v; } catch (e) {} return (typeof GN_UI !== 'undefined' && GN_UI) || 'classica'; })();
const isModern = () => UI_MODE === 'moderna';
function setUI(m) {
  UI_MODE = m === 'moderna' ? 'moderna' : 'classica'; try { localStorage.setItem('gn_ui', UI_MODE); } catch (e) {}
  document.body.classList.toggle('modern', isModern()); $('menubar').classList.toggle('hidden', isModern());
  closeRadial(); closeMenus(); renderUISwitch(); refresh(); setTimeout(resizeCanvas, 0);
}
function renderUISwitch() {
  const w = $('uiSwitch'); if (!w) return;
  w.innerHTML = `<button data-ui="classica" class="${!isModern() ? 'on' : ''}" title="Interfície clàssica amb menús">Clàssica</button><button data-ui="moderna" class="${isModern() ? 'on' : ''}" title="Interfície moderna amb cinta d'eines">Moderna</button>`;
  w.querySelectorAll('[data-ui]').forEach(b => b.onclick = () => setUI(b.dataset.ui));
  const t = $('themeHdr'); if (t) { t.innerHTML = ico(theme() === 'clar' ? 'lluna' : 'sol'); t.title = theme() === 'clar' ? 'Tema fosc' : 'Tema clar'; }
}
const MOD = { tab: 'inici', radial: null };
function ribbonDef() {
  const sel = S.selKind === 'el' ? selected() : [];
  return {
    inici: ['Inici', [
      ['Captura', [['text', 'Escriu', focusCapture, 'N'], ['veu', REC.mr ? 'Atura' : 'Grava', toggleRecord, 'V'], ['foto', 'Imatge', () => pickFiles('image/*')], ['fitxer', 'Fitxers', () => $('fileIn').click()]]],
      ['Safata', [['col', 'Col·loca-ho tot', () => $('placeAll').click()], ['safata', 'Torna-hi', unplaceSel]]],
      ['Edició', [['desfes', 'Desfés', undo, 'Ctrl+Z'], ['refes', 'Refés', redo, 'Ctrl+Y'], ['paperera', 'Elimina', deleteSelection, 'Supr']]]]],
    insereix: ['Insereix', [
      ['Al llenç', [['text', 'Nota', () => { setView('llenc'); setTool('text'); }], ['head', 'Text solt', () => { setView('llenc'); newLooseText(); }], ['llapis', 'Dibuix', () => { setView('llenc'); setTool('llapis'); }, 'D'], ['enllac', 'Enllaç', () => { setView('llenc'); setTool('enllac'); }, 'L']]],
      ['Espai', [['regio', 'Regió', () => { setView('llenc'); setTool('regio'); }, 'R'], ['sing', 'Singularitat', () => { setView('llenc'); setTool('sing'); }, 'S']]],
      ['Procés', [['proces', 'Inicia', () => startProcessDlg(), 'P'], ['opcions', 'Plantilles', templatesDlg]]]]],
    organitza: ['Organitza', [
      ['Selecció', [['tasca', sel.length && sel.every(e => e.tasca) ? 'Treu tasca' : 'Fes tasca', toggleTask, 'T'], ['etiqueta', 'Etiqueta', tagSelDlg], ['sing', 'Reubica', relocateSel]]],
      ['Llibreta', [['llibreta', 'Nova', newNotebookDlg], ['text', 'Reanomena', renameNotebook], ['color', 'Color', colorNotebook]]],
      ['Troba', [['cerca', 'Cerca', searchDlg, 'Ctrl+K'], ['vista', 'Vista nova', () => newVistaDlg()]]]]],
    vista: ['Vista', [
      ['Mode', [['mapa', 'Llenç', () => setView('llenc'), '', () => S.view === 'llenc'], ['kanban', 'Kanban', () => setView('kanban'), '', () => S.view === 'kanban']]],
      ['Zoom', [['ajusta', 'Ajusta', () => { setView('llenc'); fitAll(); }, 'Maj+1'], ['zin', 'Apropa', () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 1.25)], ['zout', 'Allunya', () => zoomAt({ x: CV.W / 2, y: CV.H / 2 }, 0.8)], ['desfes', 'On era', camBack]]],
      ['Fons', [['color', 'Paper', paperDlg], ['net', 'Net', () => setFons('patro', 'net'), '', () => !(nb().fons || {}).patro || nb().fons.patro === 'net'], ['quad', 'Quadrícula', () => setFons('patro', 'quadricula'), '', () => (nb().fons || {}).patro === 'quadricula'], ['ratlles', 'Línies', () => setFons('patro', 'linies'), '', () => (nb().fons || {}).patro === 'linies']]],
      ['Singularitats', [['sing', 'Gravetat', toggleGravity, '', () => Core.hasGravity(nb())], ['iso', 'Isolínies', toggleIso, '', () => Core.showIso(nb())]]],
      ['Aspecte', [[theme() === 'clar' ? 'lluna' : 'sol', theme() === 'clar' ? 'Fosc' : 'Clar', () => setTheme(theme() === 'clar' ? 'fosc' : 'clar', true)], ['mapa', 'Minimapa', () => { $('mini').classList.toggle('hidden'); drawMini(); }], ['llibreta', 'Panells', () => { togglePanel('left'); togglePanel('right'); }], ['menu', 'UI clàssica', () => setUI('classica')]]]]],
    comparteix: ['Comparteix', [
      ['Còpia', [['llibreta', 'Carpeta', () => DISC.dir && DISC.estat !== 'ok' ? discReconnect() : discDlg()], ['exporta', 'Exporta', exportAll], ['importa', 'Importa', importDlg]]],
      ['Núvol', [['sync', 'Sincronitza', syncAll, 'Ctrl+S'], ['opcions', 'Dropbox', dbxDlg], ['opcions', 'Google Drive', gdDlg]]],
      ['Veu', [['veu', 'Transcriu', () => { const e = selected()[0]; e && e.tipus === 'veu' ? transcribeEl(e) : toast('Selecciona una nota de veu'); }], ['opcions', 'Whisper', whisperConsent]]],
      ['Ajuda', [['marca', 'Inici', startScreen], ['ajuda', 'Dreceres', shortcutsDlg], ['ajuda', 'Avisos', legalDlg]]]]]
  };
}
function renderRibbon() {
  const R = ribbonDef(), rb = $('ribbon'); if (!rb) return;
  const acts = [];
  rb.innerHTML = `<div class="rtabs">${Object.entries(R).map(([k, [t]]) => `<button class="rtab${MOD.tab === k ? ' on' : ''}" data-tab="${k}">${esc(t)}</button>`).join('')}<span class="sp"></span><button class="rtab ghost" id="rCmd" title="Paleta d'ordres (Ctrl+K)">${ico('cerca')}<span>Què vols fer?</span><span class="k">Ctrl+K</span></button></div>
    <div class="rbody">${R[MOD.tab][1].map(([g, items]) => `<div class="rg"><div class="rgi">${items.map(([k, t, f, key, on]) => `<button class="rb${on && on() ? ' on' : ''}" data-i="${acts.push(f) - 1}" title="${esc(t + (key ? ' (' + key + ')' : ''))}">${ico(k)}<span>${esc(t)}</span></button>`).join('')}</div><div class="rgl">${esc(g)}</div></div>`).join('')}</div>`;
  rb.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { MOD.tab = b.dataset.tab; renderRibbon(); });
  rb.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { acts[+b.dataset.i](); renderRibbon(); });
  $('rCmd').onclick = searchDlg;
}
const DOCK = [['sel', 'Selecciona (1)'], ['pan', 'Mou (H)'], ['text', 'Nota'], ['llapis', 'Dibuix (D)'], ['goma', 'Goma (E)'], ['regio', 'Regió (R)'], ['sing', 'Singularitat (S)'], ['enllac', 'Enllaç (L)'], ['proces', 'Procés (P)']];
function renderDock() { const d = $('dock'); if (!d) return; d.innerHTML = DOCK.map(([k, t]) => `<button class="dkb${S.tool === k ? ' on' : ''}" data-t="${k}" title="${esc(t)}" aria-label="${esc(t)}">${ico(k)}</button>`).join('') + `<span class="dsep"></span><button class="dkb" id="dKan" title="Kanban">${ico('kanban')}</button>`;
  d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { setView('llenc'); setTool(b.dataset.t); renderDock(); }); $('dKan').onclick = () => setView(S.view === 'kanban' ? 'llenc' : 'kanban'); }
function ctxItems() {
  if (S.selKind === 'el') { const els = selected(), one = els.length === 1 ? els[0] : null;
    return [one && one.tipus === 'text' ? ['text', 'Edita', () => startEdit(one.id)] : null, one && one.tipus === 'text' ? ['head', one.solt ? 'En caixa' : 'Solt', toggleLoose] : null, ['tasca', els.every(e => e.tasca) ? 'Treu tasca' : 'Tasca', toggleTask], ['etiqueta', 'Etiqueta', tagSelDlg], ['color', 'Color', colorPop], ['enllac', 'Enllaça', () => { S.linkFrom = els[0].id; setTool('enllac'); S.linkFrom = els[0].id; toast('Ara clica l\'element de destí'); }], ['safata', 'A la safata', unplaceSel], ['paperera', 'Elimina', deleteSelection]].filter(Boolean); }
  if (S.selKind === 'reg') { const r = selected()[0]; return r ? [['text', 'Reanomena', () => renameRegion(r)], ['ajusta', 'Ajusta', () => flyTo(r.forma)], ['exporta', 'Imprimeix', () => printRegion(r)], ['kanban', 'Kanban', () => { KB.reg = r.id; setView('kanban'); }], ['paperera', 'Elimina', deleteSelection]] : []; }
  if (S.selKind === 'sing') return [['sing', 'Reubica-hi', () => $('sGo') && $('sGo').click()], ['paperera', 'Elimina', deleteSelection]];
  return [];
}
function placeCtxBar() {
  const bar = $('ctxbar'); if (!bar) return;
  const items = S.view === 'llenc' && !CV.drag ? ctxItems() : [];
  if (!items.length || S.editing) { bar.classList.add('hidden'); return; }
  let box = null;
  for (const o of selected()) { const r = S.selKind === 'el' ? (o.pos ? Core.rectOf(o) : null) : S.selKind === 'reg' ? o.forma : { x: o.pos.x - 10, y: o.pos.y - 10, w: 20, h: 20 }; if (!r) continue;
    box = box ? { x0: Math.min(box.x0, r.x), y0: Math.min(box.y0, r.y), x1: Math.max(box.x1, r.x + r.w), y1: Math.max(box.y1, r.y + r.h) } : { x0: r.x, y0: r.y, x1: r.x + r.w, y1: r.y + r.h }; }
  if (!box) { bar.classList.add('hidden'); return; }
  const acts = [];
  bar.innerHTML = items.map(([k, t, f]) => `<button data-i="${acts.push(f) - 1}" title="${esc(t)}">${ico(k)}<span>${esc(t)}</span></button>`).join('');
  bar.querySelectorAll('[data-i]').forEach(b => b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); acts[+b.dataset.i](); });
  bar.classList.remove('hidden');
  const a = w2s({ x: (box.x0 + box.x1) / 2, y: box.y0 }), bw = bar.offsetWidth;
  let top = a.y - bar.offsetHeight - (S.selKind === 'reg' ? 44 : 12); if (top < 8) top = w2s({ x: 0, y: box.y1 }).y + 12;
  bar.style.left = Math.max(8, Math.min(CV.W - bw - 8, a.x - bw / 2)) + 'px'; bar.style.top = Math.max(8, Math.min(CV.H - 120, top)) + 'px';
}
function colorPop() {
  const els = selected(); if (!els.length) return;
  dlg('Color de la fitxa', `<div class="row sw" style="display:flex;gap:8px;flex-wrap:wrap">${SWATCH.map(k => `<button class="btn" data-k="${k}" style="width:34px;height:34px;background:${k || 'transparent'}" aria-label="${k || 'per defecte'}">${k ? '' : '∅'}</button>`).join('')}</div>`, [{ t: 'Cancel·la', r: null }]);
  $('dlgBox').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; $('dlgBox').querySelector('.df .btn').click(); mutate(() => els.forEach(o => { o.color = k || undefined; touch(o); }), true); });
}
// menú radial
function openRadial(sx, sy, items) {
  closeRadial(); sx = Math.max(130, Math.min(CV.W - 130, sx)); sy = Math.max(120, Math.min(CV.H - 120, sy)); const R = document.createElement('div'); R.id = 'radial'; R.style.left = sx + 'px'; R.style.top = sy + 'px';
  const n = items.length, rad = 86;
  R.innerHTML = `<div class="rc" title="Tanca">×</div>` + items.map(([k, t], i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return `<button class="rs" data-i="${i}" style="left:${Math.cos(a) * rad}px;top:${Math.sin(a) * rad}px;animation-delay:${i * 18}ms" title="${esc(t)}">${ico(k)}<span>${esc(t)}</span></button>`; }).join('');
  $('stage').appendChild(R); MOD.radial = R;
  R.querySelectorAll('.rs').forEach(b => b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); const f = items[+b.dataset.i][2]; closeRadial(); f(); });
  R.querySelector('.rc').onpointerdown = e => { e.stopPropagation(); closeRadial(); };
}
function closeRadial() { if (MOD.radial) { MOD.radial.remove(); MOD.radial = null; } }
function radialFor(e) {
  const sp = evPt(e), wp = s2w(sp), fx = e.target.closest('.fx');
  if (fx) { if (!S.sel.has(fx.dataset.id)) setSel('el', [fx.dataset.id], false); return ctxItems().map(([k, t, f]) => [k, t, f]); }
  return [['text', 'Nota aquí', () => { const el = mutate(() => newTextAt(wp)); startEdit(el.id); }], ['regio', 'Regió', () => setTool('regio')], ['sing', 'Singularitat', () => newSingAt(wp)], ['proces', 'Procés aquí', () => startProcessDlg(wp)],
    ['llapis', 'Dibuixa', () => setTool('llapis')], ['ajusta', 'Ajusta-ho tot', fitAll], ['kanban', 'Kanban', () => setView('kanban')], ['cerca', 'Cerca', searchDlg]];
}
// paleta d'ordres: la cerca també troba accions del programa
function commandList() {
  const out = []; const walk = (items, path) => items.forEach(it => { if (it === '-') return; const [l, a] = it; if (Array.isArray(a)) walk(a, path.concat(l)); else if (typeof a === 'function') out.push({ l: tr(l), p: path.map(tr).join(' › '), f: a }); });
  menuDef().forEach(([t, items]) => walk(items, [t])); return out;
}
HOOKS.init.push(() => {
  document.body.classList.toggle('modern', isModern());
  const rb = document.createElement('div'); rb.id = 'ribbon'; (($('ibar')) || document.querySelector('header')).after(rb);
  const st = $('stage'); const dock = document.createElement('div'); dock.id = 'dock'; st.appendChild(dock);
  const cb = document.createElement('div'); cb.id = 'ctxbar'; cb.className = 'hidden'; st.appendChild(cb);
  const _r = refresh; refresh = function () { _r(); renderUISwitch(); if (!isModern()) { $('ctxbar').classList.add('hidden'); return; } renderRibbon(); renderDock(); placeCtxBar(); };
  const _a = applyCam; applyCam = function () { _a(); if (isModern()) placeCtxBar(); };
  const _t = setTool; setTool = function (t) { _t(t); if (isModern()) renderDock(); };
  st.addEventListener('contextmenu', e => { e.preventDefault(); if (S.view !== 'llenc' || !isModern()) return; const sp = evPt(e); openRadial(sp.x, sp.y, radialFor(e)); });
  st.addEventListener('pointerdown', e => { if (MOD.radial && !e.target.closest('#radial')) closeRadial(); if (e.button === 2) e.stopImmediatePropagation(); }, true);
  st.addEventListener('pointerup', () => setTimeout(placeCtxBar, 0));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRadial(); });
  // la cerca mostra ordres a més d'elements
  const _s = searchDlg; searchDlg = function () { _s(); if (!isModern()) return; const q = $('sQ'); q.placeholder = tr('Cerca idees o escriu una acció: «procés», «fons», «exporta»…');
    const box = document.createElement('div'); box.id = 'scmd'; q.after(box);
    const draw = () => { const v = Core.norm(q.value.trim()); const cs = v ? commandList().filter(c => Core.norm(c.l + ' ' + c.p).includes(v)).slice(0, 6) : [];
      box.innerHTML = cs.length ? `<div class="tlbl">${esc(tr('Accions'))}</div>` + cs.map((c, i) => `<div class="sr" data-c="${i}"><span class="bar" style="background:var(--accent)"></span><span>${esc(c.l)}</span><span class="w">${esc(c.p)}</span></div>`).join('') : '';
      box.querySelectorAll('[data-c]').forEach(d => d.onclick = () => { $('dlg').classList.add('hidden'); cs[+d.dataset.c].f(); }); const em = $('sres').querySelector('.empty'); if (em) em.style.display = cs.length ? 'none' : ''; };
    q.addEventListener('input', draw); };
  $('menubar').classList.toggle('hidden', isModern()); $('searchBtn').onclick = () => searchDlg();
  const sw = document.createElement('div'); sw.id = 'uiSwitch'; sw.className = 'seg'; const th = document.createElement('button'); th.id = 'themeHdr'; th.className = 'tb sm';
  th.onclick = () => { setTheme(theme() === 'clar' ? 'fosc' : 'clar', true); renderUISwitch(); refresh(); };
  $('sbsBtn').before(sw, th); $('sbsBtn').style.marginLeft = '10px'; sw.style.marginLeft = 'auto';
  renderUISwitch(); if (isModern()) { renderRibbon(); renderDock(); } setTimeout(resizeCanvas, 0);
});
HOOKS.menus.push(M => { M.find(m => m[0] === 'Vista')[1].push(['Interfície', [['Clàssica (menús)', () => setUI('classica'), '', !isModern()], ['Moderna (cinta d\'eines)', () => setUI('moderna'), '', isModern()]]]); });
HOOKS.keysHelp.push(() => UI_MODE === 'moderna' ? [['Clic dret', 'Menú radial al llenç o sobre un element'], ['Ctrl+K', 'Cerca idees i accions']] : []);
