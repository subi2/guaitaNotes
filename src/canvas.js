// ---- llenç: càmera, dibuix (fons, regions, isolínies, enllaços), interacció ----
const CV = { W: 0, H: 0, dpr: 1, ctx: null, ptrs: new Map(), drag: null, raf: 0, anim: null };

function cam() { return nb().camera; }
function w2s(p) { const c = cam(); return { x: (p.x - c.x) * c.z + CV.W / 2, y: (p.y - c.y) * c.z + CV.H / 2 }; }
function s2w(p) { const c = cam(); return { x: (p.x - CV.W / 2) / c.z + c.x, y: (p.y - CV.H / 2) / c.z + c.y }; }
function evPt(e) { const r = $('stage').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function zoomClass(z) { return z < 0.3 ? 'z-far' : z < 0.65 ? 'z-mid' : 'z-near'; }

function resizeCanvas() {
  const st = $('stage'), cv = $('cv'); CV.dpr = CV.printDpr || window.devicePixelRatio || 1;
  CV.W = st.clientWidth; CV.H = st.clientHeight;
  cv.width = Math.max(1, CV.W * CV.dpr); cv.height = Math.max(1, CV.H * CV.dpr);
  CV.ctx = cv.getContext('2d'); applyCam();
}
function applyCam() {
  const c = cam(), L = $('layer');
  L.style.transform = `translate(${CV.W / 2 - c.x * c.z}px,${CV.H / 2 - c.y * c.z}px) scale(${c.z})`;
  const zc = zoomClass(c.z); if (!L.classList.contains(zc)) { L.classList.remove('z-far', 'z-mid', 'z-near'); L.classList.add(zc); }
  scheduleDraw(); status();
}
function scheduleDraw() { if (CV.raf) return; CV.raf = requestAnimationFrame(() => { CV.raf = 0; draw(); drawMini(); }); }
function setCam(x, y, z, noHist) { const c = cam(); if (!noHist) pushCamHist(); c.x = x; c.y = y; c.z = Math.max(0.05, Math.min(4, z)); applyCam(); persist(); }
function pushCamHist() { const c = cam(); S.camHist.push({ nb: nb().id, x: c.x, y: c.y, z: c.z }); if (S.camHist.length > 60) S.camHist.shift(); S.camFut = []; }
function camBack() { const h = S.camHist.pop(); if (!h) return; const c = cam(); S.camFut.push({ nb: nb().id, x: c.x, y: c.y, z: c.z }); goCam(h); }
function camFwd() { const h = S.camFut.pop(); if (!h) return; const c = cam(); S.camHist.push({ nb: nb().id, x: c.x, y: c.y, z: c.z }); goCam(h); }
function goCam(h) { if (h.nb !== nb().id) { S.nbId = h.nb; clearLayer(); refresh(); } const c = cam(); c.x = h.x; c.y = h.y; c.z = h.z; applyCam(); }

function zoomAt(sp, f) {
  const c = cam(), before = s2w(sp);
  c.z = Math.max(0.05, Math.min(4, c.z * f));
  const after = s2w(sp); c.x += before.x - after.x; c.y += before.y - after.y; applyCam(); persist();
}
function flyTo(rect, pad) {
  pad = pad == null ? 60 : pad;
  const W = Math.max(100, CV.W - pad * 2), H = Math.max(100, CV.H - pad * 2);
  const z = Math.max(0.05, Math.min(1.5, Math.min(W / Math.max(rect.w, 1), H / Math.max(rect.h, 1))));
  const tx = rect.x + rect.w / 2, ty = rect.y + rect.h / 2;
  pushCamHist();
  const c = cam(), from = { x: c.x, y: c.y, z: c.z };
  if (reduceMotion() || !CV.W) { c.x = tx; c.y = ty; c.z = z; applyCam(); persist(); return; }
  const t0 = performance.now(), dur = 380;
  cancelAnimationFrame(CV.anim);
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    c.x = from.x + (tx - from.x) * e; c.y = from.y + (ty - from.y) * e; c.z = from.z * Math.pow(z / from.z, e); applyCam();
    if (k < 1) CV.anim = requestAnimationFrame(step); else persist(); };
  CV.anim = requestAnimationFrame(step);
}
function contentBounds(n) {
  n = n || nb();
  const rs = [...S.st.regions.filter(r => r.llibretaId === n.id).map(r => r.forma),
    ...S.st.elements.filter(e => e.llibretaId === n.id && e.pos).map(Core.rectOf),
    ...S.st.singularitats.filter(s => s.llibretaId === n.id).map(s => ({ x: s.pos.x - s.radi, y: s.pos.y - s.radi, w: s.radi * 2, h: s.radi * 2 }))];
  if (!rs.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of rs) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function fitAll() { const b = contentBounds(); if (b) flyTo(b); else setCam(0, 0, 1); }

// ---- dibuix ----
function hashSeed(id) { let h = 7; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973 * Math.PI * 2; }
function sField(s, x, y) {
  const dx = x - s.pos.x, dy = y - s.pos.y, a = Math.atan2(dy, dx), sd = hashSeed(s.id);
  const r = s.radi * (1 + 0.08 * Math.sin(3 * a + sd) + 0.05 * Math.sin(5 * a + sd * 2.3));
  return s.intensitat * Math.exp(-((dx * dx + dy * dy) / (r * r)) * 2.2);
}
function draw() {
  const ctx = CV.ctx; if (!ctx) return;
  const n = nb(), c = n.camera, clar = paperClar(n);
  ctx.setTransform(CV.dpr, 0, 0, CV.dpr, 0, 0);
  ctx.fillStyle = paperColor(n); ctx.fillRect(0, 0, CV.W, CV.H);
  $('stage').classList.toggle('clar', clar);
  drawPattern(ctx, n, clar);
  const regs = S.st.regions.filter(r => r.llibretaId === n.id).sort((a, b) => Core.regionContains(a, { x: b.forma.x, y: b.forma.y }) ? -1 : 0);
  for (const r of regs) drawRegion(ctx, r, clar);
  if (Core.showIso(n)) drawIso(ctx, n, clar);
  drawLinks(ctx, n, clar);
  if (typeof drawInk === 'function') drawInk(ctx, n, clar);
  for (const s of S.st.singularitats.filter(s => s.llibretaId === n.id)) drawSingCenter(ctx, s, clar);
  if (CV.drag && CV.drag.kind === 'newreg') { const a = w2s(CV.drag.a), b = w2s(CV.drag.b); ctx.strokeStyle = '#D6FB41'; ctx.setLineDash([5, 4]); ctx.strokeRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y)); ctx.setLineDash([]); }
  if (S.linkFrom && CV.mouse) { const e = elById(S.linkFrom); if (e) { const a = w2s({ x: e.pos.x + e.mida.w / 2, y: e.pos.y + e.mida.h / 2 }); ctx.strokeStyle = '#D6FB41'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(CV.mouse.x, CV.mouse.y); ctx.stroke(); ctx.setLineDash([]); } }
}
function drawPattern(ctx, n, clar) {
  const p = (n.fons && n.fons.patro) || 'net'; if (p === 'net') return;
  const c = n.camera; let step = p === 'linies' ? 32 : 40;
  while (step * c.z < 14) step *= 5;
  const o = s2w({ x: 0, y: 0 }), e = s2w({ x: CV.W, y: CV.H });
  ctx.lineWidth = 1; ctx.strokeStyle = clar ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.065)';
  ctx.beginPath();
  for (let y = Math.floor(o.y / step) * step; y <= e.y; y += step) { const sy = Math.round(w2s({ x: 0, y }).y) + 0.5; ctx.moveTo(0, sy); ctx.lineTo(CV.W, sy); }
  if (p === 'quadricula') for (let x = Math.floor(o.x / step) * step; x <= e.x; x += step) { const sx = Math.round(w2s({ x, y: 0 }).x) + 0.5; ctx.moveTo(sx, 0); ctx.lineTo(sx, CV.H); }
  ctx.stroke();
  if (p === 'linies') { const mx = Math.round(w2s({ x: Math.floor(o.x / 2000) * 2000, y: 0 }).x); ctx.strokeStyle = clar ? '#F0B8B8' : '#3A2228'; ctx.beginPath(); for (let x = mx; x < CV.W; x += 2000 * c.z) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, CV.H); } ctx.stroke(); }
}
function hexA(hex, a) { const h = hex.replace('#', ''); const v = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return `rgba(${v >> 16 & 255},${v >> 8 & 255},${v & 255},${a})`; }
function regionLabelBox(r) {
  const a = w2s({ x: r.forma.x, y: r.forma.y }), z = cam().z;
  const fs = Math.max(11, Math.min(r.tipus === 'seccio' ? 34 : 24, (r.tipus === 'seccio' ? 30 : 20) * z));
  return { x: a.x, y: a.y - fs - 8, w: Math.max(40, fs * 0.6 * (r.nom || '').length + 16), h: fs + 8, fs };
}
function drawRegion(ctx, r, clar) {
  const a = w2s({ x: r.forma.x, y: r.forma.y }), w = r.forma.w * cam().z, h = r.forma.h * cam().z;
  const sel = S.selKind === 'reg' && S.sel.has(r.id);
  ctx.fillStyle = hexA(r.color, clar ? 0.07 : 0.06); ctx.fillRect(a.x, a.y, w, h);
  ctx.lineWidth = r.tipus === 'seccio' ? 1.5 : 1; ctx.strokeStyle = sel ? '#D6FB41' : hexA(r.color, r.tipus === 'seccio' ? 0.9 : 0.7);
  if (r.tipus === 'pagina') ctx.setLineDash([6, 4]);
  ctx.strokeRect(Math.round(a.x) + 0.5, Math.round(a.y) + 0.5, Math.round(w), Math.round(h)); ctx.setLineDash([]);
  const lb = regionLabelBox(r);
  ctx.font = `600 ${lb.fs}px 'IBM Plex Sans','Segoe UI',system-ui,sans-serif`; ctx.textBaseline = 'bottom';
  ctx.fillStyle = sel ? '#D6FB41' : (clar ? '#2b3139' : hexA(r.color === '#5B6B7D' ? '#C5CCD5' : r.color, 1));
  ctx.fillText(r.nom || '', a.x + 2, a.y - 5);
  if (sel) { ctx.fillStyle = '#D6FB41'; ctx.fillRect(a.x + w - 5, a.y + h - 5, 10, 10); }
}
function drawIso(ctx, n, clar) {
  const sings = S.st.singularitats.filter(s => s.llibretaId === n.id); if (!sings.length) return;
  const cell = 12, cols = Math.ceil(CV.W / cell) + 1, rows = Math.ceil(CV.H / cell) + 1;
  const F = new Float32Array(cols * rows), D = new Int16Array(cols * rows);
  // descarta camps fora de pantalla
  const vis = sings.filter(s => { const p = w2s(s.pos), r = s.radi * 1.4 * cam().z; return p.x > -r && p.x < CV.W + r && p.y > -r && p.y < CV.H + r; });
  if (!vis.length) return;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const w = s2w({ x: i * cell, y: j * cell }); let tot = 0, best = 0, bi = 0;
    for (let k = 0; k < vis.length; k++) { const v = sField(vis[k], w.x, w.y); tot += v; if (v > best) { best = v; bi = k; } }
    F[j * cols + i] = tot; D[j * cols + i] = bi;
  }
  const levels = [0.1, 0.22, 0.38, 0.58, 0.82];
  ctx.lineWidth = 1;
  levels.forEach((lv, li) => {
    const paths = vis.map(() => new Path2D());
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const k = j * cols + i, a = F[k], b = F[k + 1], c2 = F[k + cols + 1], d = F[k + cols];
      const code = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c2 > lv ? 2 : 0) | (d > lv ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const x = i * cell, y = j * cell, t = (p, q) => (lv - p) / (q - p || 1e-9);
      const T = [x + cell * t(a, b), y], R = [x + cell, y + cell * t(b, c2)], B = [x + cell * t(d, c2), y + cell], L = [x, y + cell * t(a, d)];
      const segs = { 1: [L, B], 2: [B, R], 3: [L, R], 4: [T, R], 5: [L, T, B, R], 6: [T, B], 7: [L, T], 8: [L, T], 9: [T, B], 10: [T, R, L, B], 11: [T, R], 12: [L, R], 13: [B, R], 14: [L, B] }[code];
      const p = paths[D[k]];
      for (let s = 0; s < segs.length; s += 2) { p.moveTo(segs[s][0], segs[s][1]); p.lineTo(segs[s + 1][0], segs[s + 1][1]); }
    }
    vis.forEach((s, k) => { ctx.strokeStyle = hexA(s.colorIso || s.color, (clar ? 0.35 : 0.28) + li * 0.13); ctx.stroke(paths[k]); });
  });
}
function drawSingCenter(ctx, s, clar) {
  const p = w2s(s.pos), sel = S.selKind === 'sing' && S.sel.has(s.id), grav = Core.hasGravity(nb());
  ctx.globalAlpha = grav || sel ? 1 : 0.45; if (!grav) ctx.setLineDash([3, 3]);
  ctx.fillStyle = sel ? '#D6FB41' : s.color; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = sel ? '#D6FB41' : hexA(s.color, 0.9); ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.stroke();
  const fs = Math.max(11, Math.min(22, 18 * cam().z));
  ctx.font = `600 ${fs}px 'IBM Plex Sans','Segoe UI',system-ui,sans-serif`; ctx.textBaseline = 'middle';
  ctx.fillStyle = sel ? '#D6FB41' : (clar ? '#2b3139' : '#E7EAEE'); ctx.fillText(s.nom, p.x + 15, p.y);
  ctx.setLineDash([]); ctx.globalAlpha = 1;
}
function drawLinks(ctx, n, clar) {
  const z = cam().z;
  for (const l of S.st.enllacos) {
    const a = elById(l.origen), b = elById(l.desti);
    if (!a || !b || !a.pos || !b.pos || a.llibretaId !== n.id || b.llibretaId !== n.id) continue;
    const ca = { x: a.pos.x + a.mida.w / 2, y: a.pos.y + a.mida.h / 2 }, cb = { x: b.pos.x + b.mida.w / 2, y: b.pos.y + b.mida.h / 2 };
    const pa = edgePoint(a, cb), pb = edgePoint(b, ca), sa = w2s(pa), sb = w2s(pb);
    ctx.strokeStyle = l.tipus === 'sequencia' ? (clar ? '#6a8a00' : '#9DB83A') : (clar ? '#9aa3ad' : '#4B5563');
    ctx.lineWidth = l.tipus === 'sequencia' ? 1.6 : 1.2;
    ctx.beginPath(); ctx.moveTo(sa.x, sa.y); ctx.lineTo(sb.x, sb.y); ctx.stroke();
    const ang = Math.atan2(sb.y - sa.y, sb.x - sa.x), L = Math.max(6, 9 * Math.min(1, z));
    ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(sb.x, sb.y);
    ctx.lineTo(sb.x - L * Math.cos(ang - 0.4), sb.y - L * Math.sin(ang - 0.4)); ctx.lineTo(sb.x - L * Math.cos(ang + 0.4), sb.y - L * Math.sin(ang + 0.4)); ctx.fill();
  }
}
function edgePoint(e, toward) {
  const cx = e.pos.x + e.mida.w / 2, cy = e.pos.y + e.mida.h / 2, dx = toward.x - cx, dy = toward.y - cy;
  const sx = dx ? (e.mida.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (e.mida.h / 2) / Math.abs(dy) : Infinity, k = Math.min(sx, sy, 1);
  return { x: cx + dx * k, y: cy + dy * k };
}
function drawMini() {
  const m = $('mini'); if (!m || m.classList.contains('hidden')) return;
  const ctx = m.getContext('2d'), W = m.width, H = m.height, n = nb(), clar = paperClar(n);
  ctx.clearRect(0, 0, W, H);
  const b = contentBounds(); const vw = { x: s2w({ x: 0, y: 0 }).x, y: s2w({ x: 0, y: 0 }).y, w: CV.W / cam().z, h: CV.H / cam().z };
  let box = b ? { x: Math.min(b.x, vw.x), y: Math.min(b.y, vw.y) } : { x: vw.x, y: vw.y };
  box.w = (b ? Math.max(b.x + b.w, vw.x + vw.w) : vw.x + vw.w) - box.x; box.h = (b ? Math.max(b.y + b.h, vw.y + vw.h) : vw.y + vw.h) - box.y;
  const k = Math.min((W - 10) / box.w, (H - 10) / box.h), ox = 5 - box.x * k + ((W - 10) - box.w * k) / 2, oy = 5 - box.y * k + ((H - 10) - box.h * k) / 2;
  CV.miniT = { k, ox, oy };
  for (const r of S.st.regions.filter(r => r.llibretaId === n.id)) { ctx.strokeStyle = hexA(r.color, 0.9); ctx.strokeRect(r.forma.x * k + ox, r.forma.y * k + oy, r.forma.w * k, r.forma.h * k); }
  for (const s of S.st.singularitats.filter(s => s.llibretaId === n.id)) { ctx.fillStyle = hexA(s.color, 0.5); ctx.beginPath(); ctx.arc(s.pos.x * k + ox, s.pos.y * k + oy, Math.max(2, s.radi * k * 0.5), 0, 7); ctx.fill(); }
  ctx.fillStyle = clar ? '#6b7480' : '#8B939F';
  for (const e of nbEls()) ctx.fillRect(e.pos.x * k + ox, e.pos.y * k + oy, Math.max(1.5, e.mida.w * k), Math.max(1.5, e.mida.h * k));
  ctx.strokeStyle = '#D6FB41'; ctx.strokeRect(vw.x * k + ox, vw.y * k + oy, vw.w * k, vw.h * k);
}

// ---- tests d'impacte ----
function hitSing(sp) { for (const s of S.st.singularitats.filter(s => s.llibretaId === nb().id)) { const p = w2s(s.pos); if (Math.hypot(p.x - sp.x, p.y - sp.y) < 12) return s; } return null; }
function hitRegionHandle(sp) {
  if (S.selKind !== 'reg') return null;
  for (const id of S.sel) { const r = regById(id); if (!r) continue; const b = w2s({ x: r.forma.x + r.forma.w, y: r.forma.y + r.forma.h }); if (Math.abs(b.x - sp.x) < 9 && Math.abs(b.y - sp.y) < 9) return r; }
  return null;
}
function hitRegionLabel(sp) {
  const rs = S.st.regions.filter(r => r.llibretaId === nb().id);
  for (let i = rs.length - 1; i >= 0; i--) { const b = regionLabelBox(rs[i]); if (sp.x >= b.x && sp.x <= b.x + b.w && sp.y >= b.y && sp.y <= b.y + b.h) return rs[i]; }
  return null;
}

// ---- interacció ----
function initStage() {
  const st = $('stage');
  new ResizeObserver(resizeCanvas).observe(st);
  st.addEventListener('wheel', e => { e.preventDefault(); const sp = evPt(e);
    if (e.ctrlKey || !e.shiftKey && Math.abs(e.deltaX) < 1 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50) zoomAt(sp, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * (e.ctrlKey ? 0.006 : 0.0006)));
    else { const c = cam(); c.x += e.deltaX / c.z; c.y += e.deltaY / c.z; applyCam(); persist(); } }, { passive: false });
  st.addEventListener('pointerdown', onDown);
  st.addEventListener('pointermove', onMove);
  st.addEventListener('pointerup', onUp);
  st.addEventListener('pointercancel', onUp);
  st.addEventListener('dblclick', onDbl);
  st.addEventListener('contextmenu', e => e.preventDefault());
  $('mini').addEventListener('pointerdown', e => { e.stopPropagation(); const t = CV.miniT; if (!t) return; const r = $('mini').getBoundingClientRect();
    setCam((e.clientX - r.left - t.ox) / t.k, (e.clientY - r.top - t.oy) / t.k, cam().z); });
}
function onDown(e) {
  if (S.editing && e.target.closest('[contenteditable=true]')) return;
  if (e.target.closest('#mini')) return;
  const sp = evPt(e); CV.ptrs.set(e.pointerId, sp);
  if (CV.ptrs.size === 2) { const [a, b] = [...CV.ptrs.values()]; CV.drag = { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }; return; }
  if (S.editing) finishEdit();
  if (e.target.closest('iframe,audio,a,button,input,.vthumb')) return;
  $('stage').setPointerCapture(e.pointerId);
  const wp = s2w(sp);
  if (e.button === 1 || S.space || S.tool === 'pan') return startPan(sp);
  if (typeof inkDown === 'function' && inkDown(e, wp)) return;
  const fx = e.target.closest('.fx');
  if (fx) {
    const el = elById(fx.dataset.id); if (!el) return;
    if (S.tool === 'enllac') return linkClick(el);
    if (e.target.classList.contains('rz')) { CV.drag = { kind: 'resize', el, sp, w: el.mida.w, h: el.mida.h, snap: JSON.stringify(S.st) }; return; }
    if (!S.sel.has(el.id) || S.selKind !== 'el') setSel('el', [el.id], e.shiftKey);
    else if (e.shiftKey) { setSel('el', [el.id], true); return; }
    CV.drag = { kind: 'move', sp, start: selected().map(o => ({ o, x: o.pos.x, y: o.pos.y })), snap: JSON.stringify(S.st), moved: false };
    return;
  }
  const sg = hitSing(sp);
  if (sg && S.tool !== 'regio') { setSel('sing', [sg.id], e.shiftKey); CV.drag = { kind: 'sing', s: sg, sp, x: sg.pos.x, y: sg.pos.y, snap: JSON.stringify(S.st) }; return; }
  const rh = hitRegionHandle(sp);
  if (rh) { CV.drag = { kind: 'regsize', r: rh, sp, w: rh.forma.w, h: rh.forma.h, snap: JSON.stringify(S.st) }; return; }
  const rl = hitRegionLabel(sp);
  if (rl && S.tool === 'sel') {
    setSel('reg', [rl.id], false);
    const inside = e.shiftKey ? S.st.elements.filter(x => x.llibretaId === rl.llibretaId && x.pos && Core.regionContains(rl, { x: x.pos.x + 1, y: x.pos.y + 1 })) : [];
    const subs = e.shiftKey ? S.st.regions.filter(x => x !== rl && x.llibretaId === rl.llibretaId && Core.regionContains(rl, { x: x.forma.x, y: x.forma.y })) : [];
    CV.drag = { kind: 'reg', r: rl, sp, x: rl.forma.x, y: rl.forma.y, carry: inside.map(o => ({ o, x: o.pos.x, y: o.pos.y })), subs: subs.map(o => ({ o, x: o.forma.x, y: o.forma.y })), snap: JSON.stringify(S.st) };
    return;
  }
  if (S.tool === 'regio') { CV.drag = { kind: 'newreg', a: wp, b: wp }; return; }
  if (S.tool === 'sing') { newSingAt(wp); return; }
  if (S.tool === 'text') { const el = mutate(() => newTextAt(wp)); startEdit(el.id); setTool('sel'); return; }
  if (S.tool === 'enllac') { S.linkFrom = null; scheduleDraw(); return; }
  if (e.shiftKey) { CV.drag = { kind: 'marq', a: sp, b: sp }; const m = document.createElement('div'); m.id = 'marq'; $('stage').appendChild(m); return; }
  startPan(sp, true);
}
function startPan(sp, clickClears) { const c = cam(); CV.drag = { kind: 'pan', sp, x: c.x, y: c.y, clickClears, moved: false }; $('stage').classList.add('panning'); }
function onMove(e) {
  const sp = evPt(e); CV.mouse = sp;
  if (CV.ptrs.has(e.pointerId)) CV.ptrs.set(e.pointerId, sp);
  const d = CV.drag;
  if (!d) { if (S.linkFrom) scheduleDraw(); if (typeof inkHover === 'function') inkHover(e); return; }
  const c = cam();
  if (d.kind === 'pinch') { if (CV.ptrs.size < 2) return; const [a, b] = [...CV.ptrs.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    c.x -= (m.x - d.m.x) / c.z; c.y -= (m.y - d.m.y) / c.z; zoomAt(m, dd / (d.d || 1)); d.d = dd; d.m = m; return; }
  if (d.kind === 'ink') return inkMove(e, s2w(sp));
  const dx = (sp.x - d.sp?.x) / c.z, dy = (sp.y - d.sp?.y) / c.z;
  if (d.kind === 'pan') { if (Math.abs(sp.x - d.sp.x) + Math.abs(sp.y - d.sp.y) > 3) d.moved = true; c.x = d.x - (sp.x - d.sp.x) / c.z; c.y = d.y - (sp.y - d.sp.y) / c.z; applyCam(); return; }
  if (d.kind === 'move') { if (Math.abs(dx) + Math.abs(dy) > 2 / c.z) d.moved = true; for (const s of d.start) { s.o.pos.x = Math.round(s.x + dx); s.o.pos.y = Math.round(s.y + dy); placeFx(s.o); } scheduleDraw(); return; }
  if (d.kind === 'resize') { d.el.mida.w = Math.max(120, Math.round(d.w + dx)); d.el.mida.h = Math.max(44, Math.round(d.h + dy)); placeFx(d.el); scheduleDraw(); return; }
  if (d.kind === 'sing') { d.s.pos.x = Math.round(d.x + dx); d.s.pos.y = Math.round(d.y + dy); scheduleDraw(); return; }
  if (d.kind === 'regsize') { d.r.forma.w = Math.max(80, Math.round(d.w + dx)); d.r.forma.h = Math.max(60, Math.round(d.h + dy)); if (d.r.format) { const iso = Core.isoPx(d.r.format.paper, d.r.format.orient); d.r.format.k = Math.round(d.r.forma.w / iso.w * 1000) / 1000; d.r.forma.h = Math.round(iso.h * d.r.format.k); } scheduleDraw(); return; }
  if (d.kind === 'reg') { d.r.forma.x = Math.round(d.x + dx); d.r.forma.y = Math.round(d.y + dy);
    for (const s of d.carry) { s.o.pos.x = Math.round(s.x + dx); s.o.pos.y = Math.round(s.y + dy); placeFx(s.o); }
    for (const s of d.subs) { s.o.forma.x = Math.round(s.x + dx); s.o.forma.y = Math.round(s.y + dy); } scheduleDraw(); return; }
  if (d.kind === 'newreg') { d.b = s2w(sp); scheduleDraw(); return; }
  if (d.kind === 'marq') { d.b = sp; const m = $('marq'); Object.assign(m.style, { left: Math.min(d.a.x, sp.x) + 'px', top: Math.min(d.a.y, sp.y) + 'px', width: Math.abs(sp.x - d.a.x) + 'px', height: Math.abs(sp.y - d.a.y) + 'px' }); }
}
function onUp(e) {
  CV.ptrs.delete(e.pointerId);
  const d = CV.drag; CV.drag = null; $('stage').classList.remove('panning');
  if (!d) return;
  if (d.kind === 'pinch') { persist(); return; }
  if (d.kind === 'ink') return inkUp(e);
  if (d.kind === 'pan') { persist(); if (!d.moved && d.clickClears) { clearSel(); if (S.linkFrom) { S.linkFrom = null; scheduleDraw(); } } return; }
  const commitSnap = () => { S.undo.push(d.snap); if (S.undo.length > 50) S.undo.shift(); S.redo = []; persist(); refresh(); };
  if (d.kind === 'move') {
    if (!d.moved) return;
    if (!e.altKey) for (const s of d.start) { const p = Core.magnetPull(S.st, s.o, s.o.pos); s.o.pos.x = p.x; s.o.pos.y = p.y; }
    d.start.forEach(s => touch(s.o)); commitSnap(); return;
  }
  if (d.kind === 'resize') { touch(d.el); commitSnap(); return; }
  if (d.kind === 'sing') { touch(d.s); commitSnap(); return; }
  if (d.kind === 'regsize' || d.kind === 'reg') { touch(d.r); (d.carry || []).forEach(s => touch(s.o)); (d.subs || []).forEach(s => touch(s.o)); commitSnap(); return; }
  if (d.kind === 'newreg') {
    const x = Math.min(d.a.x, d.b.x), y = Math.min(d.a.y, d.b.y), w = Math.abs(d.b.x - d.a.x), h = Math.abs(d.b.y - d.a.y);
    scheduleDraw(); if (w * cam().z < 20 || h * cam().z < 20) return;
    newRegionRect({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }); return;
  }
  if (d.kind === 'marq') {
    $('marq')?.remove(); const a = s2w(d.a), b = s2w(d.b), R = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    setSel('el', nbEls().filter(x => Core.overlaps(R, Core.rectOf(x))).map(x => x.id), false);
  }
}
function onDbl(e) {
  const fx = e.target.closest('.fx');
  if (fx) { const el = elById(fx.dataset.id); if (el && el.tipus === 'text') startEdit(el.id); return; }
  const sp = evPt(e), rl = hitRegionLabel(sp);
  if (rl) { renameRegion(rl); return; }
  if (hitSing(sp)) return;
  if (e.altKey) { newLooseText(s2w(sp)); return; }
  const el = mutate(() => newTextAt(s2w(sp))); startEdit(el.id);
}
function newTextAt(wp) {
  const el = Core.newElement('text', { md: '' }, { x: Math.round(wp.x - 110), y: Math.round(wp.y - 20) });
  el.llibretaId = nb().id; S.st.elements.push(el); S.sel = new Set([el.id]); S.selKind = 'el'; return el;
}
function linkClick(el) {
  if (!S.linkFrom) { S.linkFrom = el.id; toast('Ara clica l\'element de destí'); scheduleDraw(); return; }
  if (S.linkFrom === el.id) return;
  const from = S.linkFrom; S.linkFrom = null;
  if (S.st.enllacos.some(l => l.origen === from && l.desti === el.id)) { toast('Ja estan enllaçats'); scheduleDraw(); return; }
  mutate(() => S.st.enllacos.push({ id: Core.uid(), origen: from, desti: el.id, tipus: 'relacio', modificat: Date.now() }));
}
async function newRegionRect(rect) {
  const center = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  const parent = S.st.regions.filter(r => r.llibretaId === nb().id && r.tipus === 'seccio' && Core.regionContains(r, { x: rect.x, y: rect.y }) && Core.regionContains(r, { x: rect.x + rect.w, y: rect.y + rect.h }))[0];
  const tipus = parent ? 'pagina' : 'seccio';
  const nom = await askText(tipus === 'seccio' ? 'Secció nova' : 'Pàgina nova', 'Nom', tipus === 'seccio' ? 'Secció' : 'Pàgina');
  if (nom == null) { scheduleDraw(); return; }
  mutate(() => { const r = Core.newRegion(nb().id, parent ? parent.id : null, tipus, nom || (tipus === 'seccio' ? 'Secció' : 'Pàgina'), rect); S.st.regions.push(r); S.sel = new Set([r.id]); S.selKind = 'reg'; }, true);
  setTool('sel'); void center;
}
async function renameRegion(r) { const nom = await askText('Reanomena la regió', 'Nom', r.nom); if (nom) mutate(() => { r.nom = nom; touch(r); }, true); }
async function newSingAt(wp) {
  const res = await askForm('Singularitat nova', [{ k: 'nom', l: 'Nom', v: '' }, { k: 'et', l: 'Atrau les etiquetes', v: '', ph: 'p. ex. sbs, urgent' }],
    'Les idees amb aquestes etiquetes es col·loquen a prop de la singularitat. Un cop col·locades, ja no es mouen soles.');
  if (!res || !res.nom) return;
  const tags = res.et.split(',').map(s => s.trim()).filter(Boolean);
  mutate(() => { const s = Core.newSingularity(nb().id, res.nom, wp, tags.length ? tags : [res.nom]); S.st.singularitats.push(s); S.sel = new Set([s.id]); S.selKind = 'sing'; }, true);
  setTool('sel');
}
