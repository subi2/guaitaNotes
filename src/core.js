// SPDX-License-Identifier: AGPL-3.0-only
// guaitaNotes — nucli pur (model, regles d'espai, cerca, import/export)
// © SBS BiM Consulting, Jordi Subirós
const VERSION = '0.12.0';
const FORMAT = 'guaitaNotes';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const MIDES = {
  text: { w: 220, h: 96 }, veu: { w: 230, h: 70 }, video: { w: 320, h: 214 }, enllac: { w: 240, h: 70 },
  fitxer: { w: 230, h: 70 }, imatge: { w: 260, h: 180 }, tinta: { w: 100, h: 100 }
};

function newColumns() {
  const en = typeof GN_LANG !== 'undefined' && GN_LANG === 'en';
  return [{ id: uid(), nom: en ? 'To do' : 'Per fer' }, { id: uid(), nom: en ? 'In progress' : 'En curs' }, { id: uid(), nom: en ? 'Done' : 'Fet', fet: true }];
}
function newNotebook(nom) {
  return { id: uid(), nom: nom || 'Llibreta', color: '#0E7C86', camera: { x: 0, y: 0, z: 1 }, columnes: newColumns(),
    fons: { patro: 'net', to: 'fosc' }, creada: now(), modificada: now() };
}
function newState() {
  return { format: FORMAT, versio: VERSION, llibretes: [newNotebook('Primera llibreta')], regions: [], singularitats: [],
    elements: [], enllacos: [], plantilles: [], vistes: [], esborrats: [], opcions: {} };
}
function newElement(tipus, contingut, pos) {
  const m = MIDES[tipus] || MIDES.text;
  return { id: uid(), llibretaId: null, tipus, pos: pos ? { x: pos.x, y: pos.y } : null, mida: { w: m.w, h: m.h },
    contingut: contingut || {}, etiquetes: [], tasca: null, creat: now(), modificat: now() };
}
function newRegion(llibretaId, pareId, tipus, nom, r) {
  return { id: uid(), llibretaId, pareId: pareId || null, tipus, nom, color: tipus === 'seccio' ? '#0E7C86' : '#5B6B7D',
    forma: { tipus: 'rect', x: r.x, y: r.y, w: r.w, h: r.h }, ordre: now(), modificat: now() };
}
function newSingularity(llibretaId, nom, pos, etiquetes) {
  return { id: uid(), llibretaId, nom, pos: { x: pos.x, y: pos.y }, radi: 420, intensitat: 1,
    criteri: { etiquetes: (etiquetes || []).map(norm), tipus: [] }, color: '#A3157F', modificat: now() };
}

// ---- YouTube i enganxat ----
function parseT(t) {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return +t;
  const m = String(t).match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
}
function ytParse(str) {
  const s = String(str || '').trim();
  if (/\s/.test(s)) return null;
  let u; try { u = new URL(s); } catch (e) { return null; }
  const h = u.hostname.replace(/^www\.|^m\./, '');
  let id = null;
  if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') id = u.searchParams.get('v');
    else { const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/); if (m) id = m[1]; }
  }
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
  return { id, start: parseT(u.searchParams.get('t') || u.searchParams.get('start')) };
}
function isUrl(s) { if (/\s/.test(s)) return false; try { const u = new URL(s); return /^https?:$/.test(u.protocol); } catch (e) { return false; } }
function classifyPaste(text) {
  const s = String(text || '').trim();
  const yt = ytParse(s);
  if (yt) return { tipus: 'video', contingut: { url: s, videoId: yt.id, inici: yt.start, titol: '' } };
  if (isUrl(s)) return { tipus: 'enllac', contingut: { url: s, titol: '' } };
  return { tipus: 'text', contingut: { md: s } };
}

// ---- espai ----
function rectOf(o) { return o.forma ? o.forma : { x: o.pos.x, y: o.pos.y, w: o.mida.w, h: o.mida.h }; }
function regionContains(r, p) { const f = r.forma; return p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h; }
function regionDepth(st, r) { let d = 0, c = r; while (c && c.pareId && d < 50) { c = st.regions.find(x => x.id === c.pareId); d++; } return d; }
function regionAt(st, nbId, p) {
  let best = null, bd = -1;
  for (const r of st.regions) if (r.llibretaId === nbId && regionContains(r, p)) { const d = regionDepth(st, r); if (d > bd) { bd = d; best = r; } }
  return best;
}
function overlaps(a, b, gap) { gap = gap || 0; return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y; }
function freeSpotNear(st, nbId, c, size) {
  const occ = st.elements.filter(e => e.llibretaId === nbId && e.pos).map(rectOf);
  const step = 24;
  for (let i = 0; i < 4000; i++) {
    const a = i * 0.5, r = step * a / (2 * Math.PI) * 2.2;
    const cand = { x: Math.round(c.x + r * Math.cos(a) - size.w / 2), y: Math.round(c.y + r * Math.sin(a) - size.h / 2), w: size.w, h: size.h };
    if (!occ.some(o => overlaps(cand, o, 12))) return { x: cand.x, y: cand.y };
  }
  return { x: c.x, y: c.y };
}
function matchCriteria(el, crit) {
  if (!crit) return true;
  const tags = (el.etiquetes || []).map(norm);
  if (crit.etiquetes && crit.etiquetes.length && !crit.etiquetes.some(t => tags.includes(norm(t)))) return false;
  if (crit.tipus && crit.tipus.length && !crit.tipus.includes(el.tipus)) return false;
  if (crit.estat && crit.estat.length && !(el.tasca && crit.estat.includes(el.tasca.estat))) return false;
  if (crit.q && !norm(textOf(el)).includes(norm(crit.q))) return false;
  return true;
}
const hasGravity = nb => !nb || nb.gravetat !== false;
const showIso = nb => hasGravity(nb) && nb.isolinies !== false;
function bestSingularity(st, el) {
  const nbId = el.llibretaId;
  if (nbId && !hasGravity(st.llibretes.find(n => n.id === nbId))) return null;
  const tags = (el.etiquetes || []).map(norm);
  let best = null, score = 0;
  for (const s of st.singularitats) {
    if (nbId && s.llibretaId !== nbId) continue;
    const sc = s.criteri.etiquetes.filter(t => tags.includes(t)).length + (s.criteri.tipus.includes(el.tipus) ? 0.5 : 0);
    if (sc > score) { score = sc; best = s; }
  }
  return best;
}
function magnetPull(st, el, p) {
  const s = bestSingularity(st, el);
  if (!s) return { x: p.x, y: p.y };
  const dx = p.x - s.pos.x, dy = p.y - s.pos.y, d = Math.hypot(dx, dy);
  if (d > s.radi || d < 1) return { x: p.x, y: p.y };
  const k = 0.35 * s.intensitat * (1 - d / s.radi);
  return { x: Math.round(p.x - dx * k), y: Math.round(p.y - dy * k) };
}
function isoField(sings, x, y) {
  let v = 0;
  for (const s of sings) { const d2 = ((x - s.pos.x) ** 2 + (y - s.pos.y) ** 2) / (s.radi * s.radi); v += s.intensitat * Math.exp(-d2 * 2.2); }
  return v;
}

// ---- tasques ----
function makeTask(el, nb) { if (!el.tasca) el.tasca = { estat: nb.columnes[0].id, data: null, ordre: now(), subtasques: [], procesId: null, pas: null }; el.modificat = now(); return el; }
function columnTasks(st, nb, colId) {
  return st.elements.filter(e => e.tasca && e.llibretaId === nb.id && e.tasca.estat === colId).sort((a, b) => a.tasca.ordre - b.tasca.ordre);
}
function setTaskState(st, el, colId, idx) {
  const nb = st.llibretes.find(n => n.id === el.llibretaId) || st.llibretes[0];
  const list = columnTasks(st, nb, colId).filter(e => e !== el);
  idx = Math.max(0, Math.min(idx == null ? list.length : idx, list.length));
  list.splice(idx, 0, el);
  list.forEach((e, i) => { e.tasca.ordre = i; });
  el.tasca.estat = colId; el.modificat = now();
}
function removeColumn(st, nb, colId) {
  if (nb.columnes.length <= 1) return false;
  nb.columnes = nb.columnes.filter(c => c.id !== colId);
  for (const e of st.elements) if (e.tasca && e.llibretaId === nb.id && e.tasca.estat === colId) { e.tasca.estat = nb.columnes[0].id; e.modificat = now(); }
  return true;
}

// ---- processos (0.2) ----
function newTemplate(nom, passos, sequencial) {
  return { id: uid(), nom, sequencial: sequencial !== false, passos: passos.map(t => typeof t === 'string' ? { text: t, etiquetes: [] } : t), modificat: now() };
}
function startProcess(st, nbId, tpl, p) {
  const nb = st.llibretes.find(n => n.id === nbId), pid = uid(), els = [];
  tpl.passos.forEach((ps, i) => {
    const e = newElement('text', { md: ps.text }, { x: Math.round(p.x + i * 260), y: Math.round(p.y) });
    e.llibretaId = nbId; e.etiquetes = [...(ps.etiquetes || [])];
    makeTask(e, nb); e.tasca.procesId = pid; e.tasca.pas = i + 1; e.tasca.proces = tpl.nom; e.tasca.sequencial = tpl.sequencial; e.tasca.ordre = i;
    st.elements.push(e); els.push(e);
    if (i) st.enllacos.push({ id: uid(), origen: els[i - 1].id, desti: e.id, tipus: 'sequencia', modificat: now() });
  });
  return els;
}
function blocked(st, el) {
  const t = el.tasca; if (!t || !t.procesId || !t.sequencial || t.pas <= 1) return false;
  const nb = st.llibretes.find(n => n.id === el.llibretaId); if (!nb) return false;
  const prev = st.elements.find(e => e.tasca && e.tasca.procesId === t.procesId && e.tasca.pas === t.pas - 1);
  if (!prev) return false;
  const c = nb.columnes.find(c => c.id === prev.tasca.estat);
  return !(c && c.fet);
}

// ---- vistes (0.3) ----
function newVista(nom, criteri, disposicio, agruparPer) {
  return { id: uid(), nom, criteri: Object.assign({ q: '', etiquetes: [], tipus: [], estat: [], regio: '', llibreta: '' }, criteri || {}),
    disposicio: disposicio || 'grups', agruparPer: agruparPer || 'etiqueta', oberta: true, modificat: now() };
}
function filterVista(st, v) {
  const c = v.criteri;
  return st.elements.filter(e => {
    if (c.llibreta && e.llibretaId !== c.llibreta) return false;
    if (c.regio) { const r = st.regions.find(x => x.id === c.regio); if (!r || !e.pos || e.llibretaId !== r.llibretaId || !regionContains(r, { x: e.pos.x + 1, y: e.pos.y + 1 })) return false; }
    if (c.estat && c.estat.length) { if (!e.tasca) return false; const nb = st.llibretes.find(n => n.id === e.llibretaId) || st.llibretes[0]; const col = nb.columnes.find(k => k.id === e.tasca.estat);
      const key = !col ? '' : col.fet ? 'fet' : nb.columnes.indexOf(col) === 0 ? 'pendent' : 'en-curs'; if (!c.estat.includes(key)) return false; }
    return matchCriteria(e, { etiquetes: c.etiquetes, tipus: c.tipus, q: c.q });
  });
}
function groupBy(st, els, camp) {
  const m = new Map(), add = (k, e) => { if (!m.has(k)) m.set(k, []); m.get(k).push(e); };
  for (const e of els) {
    if (camp === 'etiqueta') { if (e.etiquetes && e.etiquetes.length) e.etiquetes.forEach(t => add(t, e)); else add('(sense etiqueta)', e); }
    else if (camp === 'tipus') add(e.tipus, e);
    else if (camp === 'estat') { if (!e.tasca) add('(no és tasca)', e); else { const nb = st.llibretes.find(n => n.id === e.llibretaId) || st.llibretes[0]; const col = nb.columnes.find(k => k.id === e.tasca.estat); add(col ? col.nom : '?', e); } }
    else if (camp === 'regio') { const r = e.pos ? regionAt(st, e.llibretaId, { x: e.pos.x + 1, y: e.pos.y + 1 }) : null; add(r ? r.nom : e.pos ? '(fora de regions)' : '(safata)', e); }
    else if (camp === 'llibreta') { const nb = st.llibretes.find(n => n.id === e.llibretaId); add(nb ? nb.nom : '(safata)', e); }
    else add('', e);
  }
  return m;
}

// ---- sincronització (0.4): fusió per entitat, l'última modificació guanya ----
function mergeStates(L, R) {
  const tombs = new Map();
  for (const t of [...(L.esborrats || []), ...(R.esborrats || [])]) if (!tombs.has(t.id) || tombs.get(t.id) < t.t) tombs.set(t.id, t.t);
  const stamp = o => o.modificat || o.modificada || 0;
  const mergeArr = (a, b) => {
    const m = new Map();
    for (const o of [...(a || []), ...(b || [])]) { const cur = m.get(o.id); if (!cur || stamp(o) > stamp(cur)) m.set(o.id, o); }
    return [...m.values()].filter(o => !(tombs.has(o.id) && tombs.get(o.id) >= stamp(o)));
  };
  const out = JSON.parse(JSON.stringify(L));
  for (const k of ['llibretes', 'regions', 'singularitats', 'elements', 'enllacos', 'plantilles', 'vistes']) out[k] = JSON.parse(JSON.stringify(mergeArr(L[k], R[k])));
  if (!out.llibretes.length) out.llibretes = [newNotebook('Llibreta')];
  const ids = new Set(out.elements.map(e => e.id));
  out.enllacos = out.enllacos.filter(l => ids.has(l.origen) && ids.has(l.desti));
  const cut = now() - 90 * 864e5;
  out.esborrats = [...tombs.entries()].filter(([, t]) => t > cut).map(([id, t]) => ({ id, t }));
  out.opcions = Object.assign({}, R.opcions || {}, L.opcions || {});
  return out;
}

// ---- tinta (0.5) ----
function simplify(pts, eps) {
  if (pts.length < 3) return pts.slice();
  const d2 = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; if (!L) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2; };
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) { const [i, j] = stack.pop(); let m = -1, md = eps * eps;
    for (let k = i + 1; k < j; k++) { const d = d2(pts[k], pts[i], pts[j]); if (d > md) { md = d; m = k; } }
    if (m > 0) { keep[m] = 1; stack.push([i, m], [m, j]); } }
  return pts.filter((p, i) => keep[i]);
}

// ---- carpeta de llibretes (0.10) ----
const EXT = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg',
  'application/pdf': 'pdf', 'text/plain': 'txt', 'application/json': 'json', 'application/zip': 'zip' };
function blobFileName(id, mime) {
  const m = String(mime || '').split(';')[0].trim().toLowerCase();
  const e = EXT[m] || (m.includes('/') ? m.split('/')[1].replace(/[^a-z0-9]/g, '').slice(0, 8) : '') || 'bin';
  return id + '.' + e;
}
function blobIdFromFileName(n) { const m = String(n).match(/^([a-z0-9]{6,})\.[a-z0-9]+$/i); return m ? m[1] : null; }
function safeFileName(s) { const t = String(s || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim(); return t || 'guaitaNotes'; }

// ---- formats ISO i color (0.12) ----
const ISO = { A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297], A5: [148, 210] };
const MM = 96 / 25.4;
function isoSize(paper, orient) { const s = ISO[paper]; if (!s) return null; return orient === 'H' ? { w: s[1], h: s[0] } : { w: s[0], h: s[1] }; }
function isoPx(paper, orient) { const s = isoSize(paper, orient); return s ? { w: Math.round(s.w * MM * 100) / 100, h: Math.round(s.h * MM * 100) / 100 } : null; }
function luminance(hex) { const h = String(hex || '').replace('#', ''); const v = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); if (isNaN(v)) return 0;
  const c = [v >> 16 & 255, v >> 8 & 255, v & 255].map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }

// ---- cerca ----
function textOf(el) {
  const c = el.contingut || {};
  return [c.md, c.titol, c.url, c.nom, c.transcripcio, (el.etiquetes || []).join(' ')].filter(Boolean).join(' ');
}
function search(st, q) {
  const n = norm(q).trim(); if (!n) return [];
  const words = n.split(/\s+/);
  return st.elements.filter(e => { const t = norm(textOf(e)); return words.every(w => t.includes(w)); });
}

// ---- import / export ----
function serialize(st, blobs) { return JSON.stringify({ format: FORMAT, versio: VERSION, desat: new Date().toISOString(), state: st, blobs: blobs || {} }); }
function parseImport(str) {
  let o; try { o = JSON.parse(str); } catch (e) { throw new Error('format: no és JSON'); }
  if (!o || o.format !== FORMAT || !o.state || !Array.isArray(o.state.llibretes) || !Array.isArray(o.state.elements)) throw new Error('format: no és un fitxer de guaitaNotes');
  const s = o.state;
  for (const k of ['regions', 'singularitats', 'enllacos', 'plantilles', 'vistes', 'esborrats']) if (!Array.isArray(s[k])) s[k] = [];
  if (!s.opcions) s.opcions = {};
  return { state: s, blobs: o.blobs || {} };
}

const Core = { VERSION, FORMAT, uid, norm, MIDES, newState, newNotebook, newElement, newRegion, newSingularity, newColumns,
  ytParse, classifyPaste, isUrl, rectOf, regionContains, regionAt, overlaps, freeSpotNear, matchCriteria, bestSingularity,
  magnetPull, isoField, makeTask, columnTasks, setTaskState, removeColumn, textOf, search, serialize, parseImport, newTemplate, startProcess, blocked, newVista, filterVista, groupBy, mergeStates, simplify, hasGravity, showIso, blobFileName, blobIdFromFileName, safeFileName, isoSize, isoPx, luminance, ISO };
if (typeof module !== 'undefined') module.exports = Core;
