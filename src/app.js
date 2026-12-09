// ---- estat de l'aplicació, desfer/refer, utilitats ----
const VERSION = Core.VERSION;
const EXTRA_TOOLS = [];
const HOOKS = { menus: [], init: [], migrate: [], tree: [], keys: [], keysHelp: [], legal: [] };
const $ = id => document.getElementById(id);
const S = { st: null, nbId: null, tool: 'sel', sel: new Set(), selKind: null, undo: [], redo: [], view: 'llenc',
  space: false, camHist: [], camFut: [], editing: null, linkFrom: null };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function nb() { return S.st.llibretes.find(n => n.id === S.nbId) || S.st.llibretes[0]; }
function elById(id) { return S.st.elements.find(e => e.id === id); }
function regById(id) { return S.st.regions.find(r => r.id === id); }
function singById(id) { return S.st.singularitats.find(s => s.id === id); }
function nbEls() { const id = nb().id; return S.st.elements.filter(e => e.llibretaId === id && e.pos); }
function trayEls() { return S.st.elements.filter(e => !e.pos); }
function selected() { return [...S.sel].map(id => S.selKind === 'reg' ? regById(id) : S.selKind === 'sing' ? singById(id) : elById(id)).filter(Boolean); }

function mutate(fn, keepSel) {
  S.undo.push(JSON.stringify(S.st)); if (S.undo.length > 50) S.undo.shift(); S.redo = [];
  const r = fn();
  nb().modificada = Date.now();
  persist(); if (!keepSel) pruneSel(); refresh();
  return r;
}
function persist() { DB.save(S.st); }
function undo() { if (!S.undo.length) return toast('No hi ha res per desfer'); S.redo.push(JSON.stringify(S.st)); S.st = JSON.parse(S.undo.pop()); afterLoad(); toast('Desfet'); }
function redo() { if (!S.redo.length) return toast('No hi ha res per refer'); S.undo.push(JSON.stringify(S.st)); S.st = JSON.parse(S.redo.pop()); afterLoad(); toast('Refet'); }
function afterLoad() { if (!S.st.llibretes.find(n => n.id === S.nbId)) S.nbId = S.st.llibretes[0].id; pruneSel(); persist(); clearLayer(); refresh(); }
function pruneSel() { for (const id of [...S.sel]) if (!selected().some(o => o.id === id)) S.sel.delete(id); if (!S.sel.size) S.selKind = null; }
function setSel(kind, ids, add) {
  if (!add || S.selKind !== kind) S.sel.clear();
  S.selKind = kind; for (const id of ids) { if (add && S.sel.has(id)) S.sel.delete(id); else S.sel.add(id); }
  if (!S.sel.size) S.selKind = null; refresh();
}
function clearSel() { if (!S.sel.size) return; S.sel.clear(); S.selKind = null; refresh(); }
function touch(o) { o.modificat = Date.now(); }
function tomb(id) { S.st.esborrats.push({ id, t: Date.now() }); }

function deleteSelection() {
  if (!S.sel.size) return;
  const kind = S.selKind, ids = [...S.sel];
  mutate(() => {
    if (kind === 'el') { S.st.elements = S.st.elements.filter(e => !ids.includes(e.id)); S.st.enllacos = S.st.enllacos.filter(l => !ids.includes(l.origen) && !ids.includes(l.desti)); }
    if (kind === 'reg') { const all = new Set(ids); let grow = true; while (grow) { grow = false; for (const r of S.st.regions) if (r.pareId && all.has(r.pareId) && !all.has(r.id)) { all.add(r.id); grow = true; } } S.st.regions = S.st.regions.filter(r => !all.has(r.id)); all.forEach(tomb); }
    if (kind === 'sing') S.st.singularitats = S.st.singularitats.filter(s => !ids.includes(s.id));
    ids.forEach(tomb); S.sel.clear(); S.selKind = null;
  });
}

let toastT = null;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 2400); }

const fmtSize = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' kB' : (n / 1048576).toFixed(1) + ' MB';
const fmtDur = s => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmtDate = d => d ? new Date(d).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' }) : '';

// ideogrames (traç)
const ICONS = {
  sel: '<path d="M5 3l12 7-5 1.5L9.5 17z"/>',
  pan: '<path d="M10 2v16M2 10h16M10 2l-2.5 2.5M10 2l2.5 2.5M10 18l-2.5-2.5M10 18l2.5-2.5M2 10l2.5-2.5M2 10l2.5 2.5M18 10l-2.5-2.5M18 10l-2.5 2.5"/>',
  text: '<path d="M4 5h12M10 5v11M7 16h6"/>',
  regio: '<rect x="3" y="4" width="14" height="12" rx="1"/><path d="M3 8h6V4"/>',
  sing: '<circle cx="10" cy="10" r="2"/><circle cx="10" cy="10" r="5" stroke-dasharray="2 2"/><path d="M10 1.5a8.5 8.5 0 0 1 8.5 8.5"/><path d="M1.5 10A8.5 8.5 0 0 0 10 18.5"/>',
  enllac: '<circle cx="4.5" cy="15.5" r="2"/><circle cx="15.5" cy="4.5" r="2"/><path d="M6 14L14 6"/>',
  veu: '<rect x="7.5" y="2.5" width="5" height="9" rx="2.5"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v3"/>',
  fitxer: '<path d="M11 2.5H5.5v15h9v-11z"/><path d="M11 2.5v4h3.5"/>',
  desa: '<path d="M4 10.5l4 4 8-9"/>',
  imatge: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><circle cx="7" cy="8.5" r="1.5"/><path d="M3 15l4.5-4 3 2.5 3-3.5 4 5"/>',
  col: '<path d="M10 3v10M6 9l4 4 4-4M4 17h12"/>',
  proces: '<rect x="2" y="7" width="4" height="6" rx="1"/><rect x="8" y="7" width="4" height="6" rx="1"/><rect x="14" y="7" width="4" height="6" rx="1"/><path d="M6 10h2M12 10h2"/>',
  llapis: '<path d="M3 17l1-4L14 3l3 3L7 16z"/><path d="M12 5l3 3"/>',
  goma: '<path d="M7 17h10M3.5 12.5l7-7 5 5-5 5h-3z"/>',
  kanban: '<rect x="3" y="3" width="4" height="14" rx="1"/><rect x="8" y="3" width="4" height="9" rx="1"/><rect x="13" y="3" width="4" height="11" rx="1"/>',
  ajusta: '<path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4"/>'
};
const ico = (k, cls) => `<svg viewBox="0 0 20 20"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${ICONS[k] || ''}</svg>`;
const TIPUS = { text: 'Text', veu: 'Veu', video: 'Vídeo', enllac: 'Enllaç', fitxer: 'Fitxer', imatge: 'Imatge', tinta: 'Tinta' };
const TCOL = { text: '#8B939F', veu: '#FFB546', video: '#FF5E5E', enllac: '#4FA3D9', fitxer: '#B48CE0', imatge: '#3FBF9F', tinta: '#D6FB41' };
function elTitle(e) {
  const c = e.contingut || {};
  if (e.tipus === 'text') return (c.md || '').split('\n')[0].slice(0, 80) || 'Nota buida';
  if (e.tipus === 'veu') return c.titol || ('Nota de veu ' + fmtDur(c.durada));
  if (e.tipus === 'video') return c.titol || ('YouTube ' + c.videoId);
  if (e.tipus === 'enllac') return c.titol || c.url;
  if (e.tipus === 'fitxer') return c.nom || 'Fitxer';
  if (e.tipus === 'imatge') return c.nom || 'Imatge';
  if (e.tipus === 'tinta') return c.titol || 'Dibuix';
  return e.tipus;
}
function colName(n, id) { const c = n.columnes.find(c => c.id === id); return c ? c.nom : ''; }
function isDoneCol(n, id) { const c = n.columnes.find(c => c.id === id); return !!(c && c.fet); }
