// ---- estat de l'aplicació, desfer/refer, utilitats ----
const VERSION = Core.VERSION;
const EXTRA_TOOLS = [];
const HOOKS = { save: [], menus: [], init: [], migrate: [], tree: [], keys: [], keysHelp: [], legal: [] };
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
function persist() { DB.save(S.st); HOOKS.save.forEach(f => f()); }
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
  bold: '<path d="M6 4h5a3 3 0 0 1 0 6H6zM6 10h6a3 3 0 0 1 0 6H6z"/>',
  italic: '<path d="M9 4h6M5 16h6M12 4L8 16"/>',
  head: '<path d="M5 4v12M13 4v12M5 10h8M16 9l2-1v8"/>',
  llista: '<path d="M8 5h9M8 10h9M8 15h9"/><circle cx="4" cy="5" r=".8"/><circle cx="4" cy="10" r=".8"/><circle cx="4" cy="15" r=".8"/>',
  check: '<rect x="2.5" y="3" width="5" height="5" rx="1"/><path d="M3.5 5.5l1 1 2-2M10 5.5h7.5M10 13.5h7.5"/><rect x="2.5" y="11" width="5" height="5" rx="1"/>',
  link: '<path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L10 5"/><path d="M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1"/>',
  desfes: '<path d="M7 4L3 8l4 4"/><path d="M3 8h9a5 5 0 0 1 0 10H9"/>',
  refes: '<path d="M13 4l4 4-4 4"/><path d="M17 8H8a5 5 0 0 0 0 10h3"/>',
  zin: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5M6 8.5h5M8.5 6v5"/>',
  zout: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5M6 8.5h5"/>',
  sol: '<circle cx="10" cy="10" r="3.5"/><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M4 16l1.4-1.4M14.6 5.4L16 4"/>',
  lluna: '<path d="M16.5 12.5A7 7 0 0 1 7.5 3.5a7 7 0 1 0 9 9z"/>',
  quad: '<path d="M3 3h14v14H3zM3 8h14M3 12.5h14M8 3v14M12.5 3v14"/>',
  ratlles: '<path d="M3 5h14M3 9h14M3 13h14M3 17h14M6 3v15"/>',
  net: '<rect x="3" y="3" width="14" height="14" rx="1"/>',
  mapa: '<path d="M2.5 5l5-2 5 2 5-2v12l-5 2-5-2-5 2z"/><path d="M7.5 3v12M12.5 5v12"/>',
  cerca: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/>',
  etiqueta: '<path d="M3 3h6l8 8-6 6-8-8z"/><circle cx="6.5" cy="6.5" r="1.2"/>',
  tasca: '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M6.5 10l2.5 2.5 4.5-5"/>',
  paperera: '<path d="M3.5 5.5h13M8 5.5V3.5h4v2M5.5 5.5l1 11h7l1-11"/>',
  safata: '<path d="M2.5 11l2.5-7h10l2.5 7v5h-15z"/><path d="M2.5 11h4.5l1 2h4l1-2h4.5"/>',
  exporta: '<path d="M10 13V3M6 7l4-4 4 4M3.5 12v4.5h13V12"/>',
  importa: '<path d="M10 3v10M6 9l4 4 4-4M3.5 12v4.5h13V12"/>',
  sync: '<path d="M16 8a6 6 0 0 0-11-2M4 12a6 6 0 0 0 11 2"/><path d="M5 2.5V6h3.5M15 17.5V14h-3.5"/>',
  opcions: '<circle cx="10" cy="10" r="2.5"/><path d="M10 2v2.5M10 15.5V18M2 10h2.5M15.5 10H18M4.3 4.3l1.8 1.8M13.9 13.9l1.8 1.8M4.3 15.7l1.8-1.8M13.9 6.1l1.8-1.8"/>',
  ajuda: '<circle cx="10" cy="10" r="7.5"/><path d="M7.8 7.8a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.6"/><circle cx="10" cy="14.5" r=".6"/>',
  rota: '<path d="M15.5 9a6 6 0 1 1-2-4.5"/><path d="M14 2v3.5h-3.5"/>',
  color: '<path d="M10 2.5c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z"/>',
  llibreta: '<path d="M5 2.5h10v15H5z"/><path d="M8 2.5v15M3 6h3M3 10h3M3 14h3"/>',
  vista: '<path d="M1.5 10S5 4 10 4s8.5 6 8.5 6-3.5 6-8.5 6-8.5-6-8.5-6z"/><circle cx="10" cy="10" r="2.5"/>',
  foto: '<path d="M2.5 6.5h3l1.5-2h6l1.5 2h3v9.5h-15z"/><circle cx="10" cy="11" r="3"/>',
  idioma: '<circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2 3 4.5 3 7.5s-.8 5.5-3 7.5c-2.2-2-3-4.5-3-7.5s.8-5.5 3-7.5z"/>',
  play: '<path d="M6 4l10 6-10 6z"/>',
  mes: '<path d="M10 4v12M4 10h12"/>',
  marca: '<rect x="3" y="3" width="6" height="6"/><rect x="11" y="3" width="6" height="6"/><rect x="3" y="11" width="6" height="6"/><rect x="11" y="11" width="6" height="6"/>',
  iso: '<path d="M10 7.5a2.5 2.5 0 1 1-.01 0"/><path d="M4.5 9c.5-3.5 3-5 5.8-4.8 3.3.3 5.3 2.6 5.2 5.6-.1 3.3-2.7 5.4-5.8 5.2C6.6 14.8 4.1 12.5 4.5 9z"/><path d="M1.8 9.5C2 4.8 5.6 1.8 10 1.9c4.8.1 8.3 3.4 8.2 8.2-.1 4.6-3.8 8-8.4 7.9-4.7-.1-8.2-3.6-8-8.5z" stroke-dasharray="2.5 2"/>',
  menu: '<path d="M3 5h14M3 10h14M3 15h14"/>',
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
function paperColor(n) { n = n || nb(); const f = n.fons || {}; return f.color || (f.to === 'clar' ? '#F7F8F9' : '#0E1116'); }
function paperClar(n) { return Core.luminance(paperColor(n)) > 0.35; }
function colName(n, id) { const c = n.columnes.find(c => c.id === id); return c ? c.nom : ''; }
function isDoneCol(n, id) { const c = n.columnes.find(c => c.id === id); return !!(c && c.fet); }
