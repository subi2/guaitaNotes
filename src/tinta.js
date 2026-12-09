// ---- tinta (0.5): llapis amb pressió, goma; cada grup de traços és un element ----
const INK = { cur: null, last: null };
function inkOpts() { const clar = nb().fons && nb().fons.to === 'clar'; return Object.assign({ color: clar ? '#1b1f24' : '#E7EAEE', gruix: 2.5, llapisAuto: true }, S.st.opcions.tinta || {}); }
function inkDown(e, wp) {
  const auto = e.pointerType === 'pen' && S.tool === 'sel' && inkOpts().llapisAuto && !e.target.closest('.fx');
  if (S.tool === 'goma') { const fx = e.target.closest('.fx.t-tinta'); if (fx) mutate(() => { S.st.elements = S.st.elements.filter(x => x.id !== fx.dataset.id); tomb(fx.dataset.id); }); return true; }
  if (S.tool !== 'llapis' && !auto) return false;
  INK.cur = [[wp.x, wp.y, e.pressure || 0.5]]; CV.drag = { kind: 'ink' }; return true;
}
function inkMove(e, wp) { if (!INK.cur) return; const l = INK.cur[INK.cur.length - 1]; if (Math.hypot(wp.x - l[0], wp.y - l[1]) * cam().z < 1.5) return; INK.cur.push([wp.x, wp.y, e.pressure || 0.5]); scheduleDraw(); }
function inkHover() {}
function inkUp() {
  const pts = INK.cur; INK.cur = null; if (!pts) return;
  if (pts.length === 1) pts.push([pts[0][0] + 0.5, pts[0][1] + 0.5, pts[0][2]]);
  const sp = Core.simplify(pts, 0.6 / cam().z).map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10, Math.round(p[2] * 100) / 100]);
  const o = inkOpts(), pad = o.gruix * 2 + 4;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const p of sp) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  const last = INK.last && elById(INK.last.id);
  const near = last && last.llibretaId === nb().id && Date.now() - INK.last.t < 2000 && Core.overlaps({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, Core.rectOf(last), 80) && last.contingut.color === o.color;
  mutate(() => {
    let el = near ? last : null;
    if (!el) { el = Core.newElement('tinta', { tracos: [], color: o.color, gruix: o.gruix }, { x: x0 - pad, y: y0 - pad }); el.llibretaId = nb().id; el.mida = { w: 1, h: 1 }; S.st.elements.push(el); }
    const abs = el.contingut.tracos.map(t => t.map(p => [p[0] + el.pos.x, p[1] + el.pos.y, p[2]])); abs.push(sp);
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const t of abs) for (const p of t) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    el.pos = { x: Math.floor(a - pad), y: Math.floor(b - pad) }; el.mida = { w: Math.ceil(c - a + pad * 2), h: Math.ceil(d - b + pad * 2) };
    el.contingut.tracos = abs.map(t => t.map(p => [Math.round((p[0] - el.pos.x) * 10) / 10, Math.round((p[1] - el.pos.y) * 10) / 10, p[2]]));
    touch(el); INK.last = { id: el.id, t: Date.now() };
  }, true);
}
function inkPath(t) { return t.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(''); }
function inkSVG(el) {
  const c = el.contingut, w = el.mida.w, h = el.mida.h;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="display:block;overflow:visible" aria-label="Dibuix">${(c.tracos || []).map(t => { const pr = t.reduce((s, p) => s + p[2], 0) / t.length;
    return `<path d="${inkPath(t)}" fill="none" stroke="${esc(c.color)}" stroke-width="${(c.gruix * (0.6 + pr * 0.8)).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('')}</svg>`;
}
function drawInk(ctx) {
  if (!INK.cur || INK.cur.length < 2) return;
  const o = inkOpts(), z = cam().z; ctx.strokeStyle = o.color; ctx.lineCap = ctx.lineJoin = 'round';
  for (let i = 1; i < INK.cur.length; i++) { const a = w2s({ x: INK.cur[i - 1][0], y: INK.cur[i - 1][1] }), b = w2s({ x: INK.cur[i][0], y: INK.cur[i][1] });
    ctx.lineWidth = o.gruix * (0.6 + INK.cur[i][2] * 0.8) * z; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
}
async function inkDlg() {
  const o = inkOpts(), cols = ['#E7EAEE', '#1b1f24', '#D6FB41', '#FF5E5E', '#4FA3D9', '#FFB546', '#A3157F'];
  const r = await dlg('Llapis', `<label class="dim">Color</label><div class="row" style="display:flex;gap:6px">${cols.map(c => `<label style="display:flex;align-items:center;gap:4px"><input type="radio" name="ic" value="${c}"${o.color === c ? ' checked' : ''}><span style="width:18px;height:18px;border-radius:3px;background:${c};border:1px solid var(--line)"></span></label>`).join('')}</div>
    <label class="dim">Gruix</label><input type="range" id="iG" min="1" max="10" step="0.5" value="${o.gruix}">
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="iA"${o.llapisAuto ? ' checked' : ''}> Amb un llapis digital, dibuixa sense canviar d'eina</label>`,
    [{ t: 'Cancel·la', r: null }, { t: 'D\'acord', pri: true, v: () => ({ color: (document.querySelector('input[name=ic]:checked') || {}).value || o.color, gruix: +$('iG').value, llapisAuto: $('iA').checked }) }]);
  if (r) { S.st.opcions.tinta = r; persist(); }
}
EXTRA_TOOLS.push(['llapis', 'Llapis (D)'], ['goma', 'Goma: esborra dibuixos (E)']);
HOOKS.menus.push(M => {
  M.find(m => m[0] === 'Eines')[1].splice(7, 0, ['Llapis', () => setTool('llapis'), 'D'], ['Goma', () => setTool('goma'), 'E'], ['Opcions del llapis…', inkDlg]);
  M.find(m => m[0] === 'Insereix')[1].push(['Dibuix a mà', () => { setView('llenc'); setTool('llapis'); }]);
});
HOOKS.keys.push(e => { const k = e.key.toLowerCase(); if (k === 'd') { setView('llenc'); setTool('llapis'); return true; } if (k === 'e') { setView('llenc'); setTool('goma'); return true; } });
HOOKS.keysHelp.push(() => [['D', 'Llapis'], ['E', 'Goma'], ['Llapis digital', 'Dibuixa directament amb l\'eina Selecciona']]);
