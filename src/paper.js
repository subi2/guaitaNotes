// ---- paper del llenç, text solt, formats ISO i impressió de regions (0.12) ----
const PAPERS = [['#0E1116', 'Fosc'], ['#171B21', 'Grafit'], ['#1E2A38', 'Blau nit'], ['#FFFFFF', 'Blanc'], ['#F3F4F6', 'Gris clar'], ['#FBF7EE', 'Paper']];
function setPaper(hex) { mutate(() => { const n = nb(); n.fons = Object.assign({ patro: 'net' }, n.fons, { color: hex, to: Core.luminance(hex) > 0.35 ? 'clar' : 'fosc' }); }, true); setTool(S.tool); }
function paperDlg() {
  const cur = paperColor();
  dlg('Color del paper', `<div class="row sw" style="display:flex;gap:8px;flex-wrap:wrap">${PAPERS.map(([h, l]) => `<button class="btn" data-pp="${h}" title="${l}" style="width:64px;height:44px;background:${h};color:${Core.luminance(h) > 0.35 ? '#1b1f24' : '#E7EAEE'};${cur.toUpperCase() === h.toUpperCase() ? 'outline:2px solid var(--accent)' : ''}">${l}</button>`).join('')}</div>
    <label class="dim">Un altre color</label><input type="color" id="ppC" value="${esc(cur)}" style="width:80px;height:36px;padding:2px;border:1px solid var(--line);border-radius:6px;background:var(--panel-2)">
    <p class="note">El paper és de cada llibreta i és independent del tema de la interfície: pots tenir la interfície fosca amb el llenç blanc.</p>`, [{ t: 'Tanca', pri: true }]);
  $('dlgBox').querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { setPaper(b.dataset.pp); $('dlgBox').querySelectorAll('[data-pp]').forEach(x => x.style.outline = x === b ? '2px solid var(--accent)' : ''); });
  $('ppC').oninput = e => { nb().fons = Object.assign({}, nb().fons, { color: e.target.value }); scheduleDraw(); setTool(S.tool); };
  $('ppC').onchange = e => setPaper(e.target.value);
}
// text solt
function newLooseText(wp) {
  const el = mutate(() => { const e = newTextAt(wp || cam()); e.solt = true; e.fs = 22; e.mida = { w: 320, h: 60 }; return e; }); startEdit(el.id); return el;
}
function toggleLoose() {
  const els = (S.selKind === 'el' ? selected() : []).filter(e => e.tipus === 'text'); if (!els.length) return toast('Selecciona una nota de text');
  const on = !els.every(e => e.solt);
  mutate(() => els.forEach(e => { e.solt = on; if (on && !e.fs) e.fs = 22; touch(e); }), true); toast(on ? 'Text solt, sense caixa' : 'Text en caixa');
}
// formats ISO
function setRegionFormat(r, paper, orient, k) {
  mutate(() => { if (!paper) { delete r.format; touch(r); return; }
    const iso = Core.isoPx(paper, orient); k = k || (r.format && r.format.k) || 1;
    r.format = { paper, orient, k }; r.forma.w = Math.round(iso.w * k); r.forma.h = Math.round(iso.h * k); touch(r); }, true);
}
function regionFormatHTML(r) {
  const f = r.format || {};
  return `<label>Format</label><div class="row"><select id="rFmt"><option value="">Lliure</option>${Object.keys(Core.ISO).map(p => `<option${f.paper === p ? ' selected' : ''}>${p}</option>`).join('')}</select>
    <select id="rOri"${f.paper ? '' : ' disabled'}><option value="H"${f.orient !== 'V' ? ' selected' : ''}>Horitzontal</option><option value="V"${f.orient === 'V' ? ' selected' : ''}>Vertical</option></select></div>
    ${f.paper ? `<label>Escala</label><select id="rK">${[0.5, 1, 2, 4].map(k => `<option value="${k}"${Math.abs((f.k || 1) - k) < 1e-6 ? ' selected' : ''}>${k * 100} %</option>`).join('')}${[0.5, 1, 2, 4].some(k => Math.abs((f.k || 1) - k) < 1e-6) ? '' : `<option selected>${Math.round((f.k || 1) * 100)} %</option>`}</select>` : ''}
    <label></label><button class="btn" id="rPrint">${ico('exporta')} Imprimeix la regió</button>`;
}
// impressió
function printRegion(r) {
  if (!r) return;
  const f = r.format || { paper: 'A4', orient: r.forma.w >= r.forma.h ? 'H' : 'V' }, mm = Core.isoSize(f.paper, f.orient);
  const c = cam(), saved = { x: c.x, y: c.y, z: c.z }, sel = { k: S.selKind, s: new Set(S.sel) };
  S.sel.clear(); S.selKind = null;
  const css = document.createElement('style'); css.id = 'printCss';
  css.textContent = `@page{size:${mm.w}mm ${mm.h}mm;margin:0}body.printing #stage{width:${mm.w}mm!important;height:${mm.h}mm!important}`;
  document.head.appendChild(css); document.body.classList.add('printing'); CV.printDpr = 2;
  resizeCanvas();
  c.x = r.forma.x + r.forma.w / 2; c.y = r.forma.y + r.forma.h / 2; c.z = Math.min(CV.W / r.forma.w, CV.H / r.forma.h);
  refresh(); applyCam(); cancelAnimationFrame(CV.raf); CV.raf = 0; draw(); drawMini();
  const done = () => { window.removeEventListener('afterprint', done); css.remove(); document.body.classList.remove('printing'); CV.printDpr = 0;
    c.x = saved.x; c.y = saved.y; c.z = saved.z; S.selKind = sel.k; S.sel = sel.s; resizeCanvas(); refresh(); };
  window.addEventListener('afterprint', done);
  setTimeout(() => { window.print(); if (!('onafterprint' in window)) done(); }, 120);
}
HOOKS.menus.push(M => {
  const ins = M.find(m => m[0] === 'Insereix')[1]; ins.splice(2, 0, ['Text solt al llenç', () => { setView('llenc'); newLooseText(); }]);
  M.find(m => m[0] === 'Edita')[1].push(['Text solt / en caixa', toggleLoose]);
  M.find(m => m[0] === 'Fitxer')[1].push('-', ['Imprimeix la regió seleccionada', () => { const r = S.selKind === 'reg' ? selected()[0] : null; r ? printRegion(r) : toast('Selecciona una regió'); }, 'Ctrl+P']);
});
HOOKS.init.push(() => {
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p' && S.selKind === 'reg') { e.preventDefault(); printRegion(selected()[0]); } });
  const _pr = propsRegion; propsRegion = function (P, r) { _pr(P, r);
    const pf = P.querySelector('.pf'), row = pf.querySelector('.row.full:last-child'); const t = document.createElement('template'); t.innerHTML = regionFormatHTML(r); [...t.content.childNodes].forEach(n => pf.insertBefore(n, row));
    $('rFmt').onchange = e => setRegionFormat(r, e.target.value, $('rOri').value || 'H');
    $('rOri').onchange = e => setRegionFormat(r, r.format && r.format.paper, e.target.value);
    if ($('rK')) $('rK').onchange = e => setRegionFormat(r, r.format.paper, r.format.orient, parseFloat(e.target.value));
    $('rPrint').onclick = () => printRegion(r);
    if (r.format) { ['rW', 'rH'].forEach(id => $(id) && ($(id).disabled = true)); }
  };
  const _pe = propsElement; propsElement = function (P, e) { _pe(P, e); if (e.tipus !== 'text') return;
    const pf = P.querySelector('.pf'), tags = [...pf.children].find(x => x.tagName === 'LABEL' && x.textContent === 'Etiquetes'); const t = document.createElement('template');
    t.innerHTML = `<label>Caixa</label><label style="color:var(--txt);display:flex;gap:6px;align-items:center"><input type="checkbox" id="eSolt"${e.solt ? ' checked' : ''}> text solt, sense caixa</label>${e.solt ? `<label>Mida</label><select id="eFs">${[14, 18, 22, 28, 36, 48, 64].map(v => `<option value="${v}"${(e.fs || 22) === v ? ' selected' : ''}>${v} px</option>`).join('')}</select>` : ''}`;
    [...t.content.childNodes].forEach(n => pf.insertBefore(n, tags));
    $('eSolt').onchange = ev => mutate(() => { e.solt = ev.target.checked; if (e.solt && !e.fs) e.fs = 22; touch(e); }, true);
    if ($('eFs')) $('eFs').onchange = ev => mutate(() => { e.fs = +ev.target.value; touch(e); }, true); };
});
HOOKS.keysHelp.push(() => [['Ctrl+P', 'Imprimeix la regió seleccionada'], ['Alt+doble clic', 'Text solt al llenç']]);
