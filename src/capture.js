// ---- captura: text, veu, enganxat, fitxers, arrossegar, pantalla mòbil ----
const REC = { mr: null, chunks: [], t0: 0, stream: null };

function addElement(tipus, contingut, at) {
  return mutate(() => {
    const el = Core.newElement(tipus, contingut, null);
    if (at) { el.llibretaId = nb().id; const p = Core.magnetPull(S.st, el, { x: at.x - el.mida.w / 2, y: at.y - el.mida.h / 2 }); el.pos = { x: Math.round(p.x), y: Math.round(p.y) }; el.nou = true; }
    if (contingut && contingut._mida) { el.mida = contingut._mida; delete contingut._mida; }
    S.st.elements.push(el); return el;
  }, true);
}
function captureText(txt, at) {
  txt = String(txt || '').trim(); if (!txt) return null;
  const c = Core.classifyPaste(txt), tags = [];
  if (c.tipus === 'text') c.contingut.md = c.contingut.md.replace(/(^|\s)#([\p{L}\d_-]+)/gu, (m, a, t) => { tags.push(t.toLowerCase()); return m; });
  const el = addElement(c.tipus, c.contingut, at);
  if (tags.length) { el.etiquetes = [...new Set(tags)]; touch(el); persist(); refresh(); }
  toast(at ? 'Afegit al llenç' : 'Desat a la safata');
  return el;
}
async function captureFile(f, at) {
  const id = await DB.blobPut(f);
  if (f.type.startsWith('image/')) {
    const dim = await new Promise(r => { const im = new Image(); im.onload = () => r({ w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => r(null); im.src = URL.createObjectURL(f); });
    const k = dim ? Math.min(1, 280 / dim.w, 220 / dim.h) : 1;
    return addElement('imatge', { blobId: id, nom: f.name || 'Imatge', mime: f.type, mida: f.size, _mida: dim ? { w: Math.round(dim.w * k) + 12, h: Math.round(dim.h * k) + 30 } : undefined }, at);
  }
  if (f.type.startsWith('audio/')) return addElement('veu', { blobId: id, durada: 0, titol: f.name, mime: f.type }, at);
  return addElement('fitxer', { blobId: id, nom: f.name || 'fitxer', mime: f.type, mida: f.size }, at);
}
async function captureFiles(files, at) {
  let i = 0; for (const f of files) { await captureFile(f, at ? { x: at.x + i * 30, y: at.y + i * 30 } : null); i++; }
  toast(files.length + (files.length === 1 ? ' fitxer afegit' : ' fitxers afegits'));
}
async function toggleRecord() {
  if (REC.mr) { REC.mr.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Aquest navegador no pot enregistrar àudio'); return; }
  try { REC.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { toast('No es pot fer servir el micròfon: cal donar-hi permís'); return; }
  const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
  REC.chunks = []; REC.mr = new MediaRecorder(REC.stream, mime ? { mimeType: mime } : undefined); REC.t0 = Date.now();
  REC.mr.ondataavailable = e => e.data.size && REC.chunks.push(e.data);
  REC.mr.onstop = async () => {
    const blob = new Blob(REC.chunks, { type: REC.mr.mimeType || 'audio/webm' }), dur = (Date.now() - REC.t0) / 1000;
    REC.stream.getTracks().forEach(t => t.stop()); REC.mr = null; recUI();
    const id = await DB.blobPut(blob);
    const el = addElement('veu', { blobId: id, durada: dur, mime: blob.type, transcripcio: null }, null);
    toast('Nota de veu desada a la safata (' + fmtDur(dur) + ')');
    if (typeof autoTranscribe === 'function') autoTranscribe(el);
  };
  REC.mr.start(); recUI(); toast('Enregistrant… prem V o el botó per aturar');
}
function recUI() {
  const on = !!REC.mr;
  for (const b of [$('capVoice'), $('cVoice')]) if (b) { b.classList.toggle('rec', on); b.innerHTML = ico('veu') + (on ? 'Atura' : 'Veu'); }
}
function initCapture() {
  $('capSave').innerHTML = ico('desa') + 'Desa'; $('capFile').innerHTML = ico('fitxer') + 'Fitxer'; recUI();
  $('placeAll').innerHTML = ico('col');
  const t = $('capText');
  t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (captureText(t.value)) t.value = ''; } e.stopPropagation(); });
  t.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); captureFiles(f); } });
  $('capSave').onclick = () => { if (captureText(t.value)) t.value = ''; else t.focus(); };
  $('capVoice').onclick = toggleRecord;
  $('capFile').onclick = () => $('fileIn').click();
  $('fileIn').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) captureFiles(f); };
  $('placeAll').onclick = () => { const t = trayEls(); if (!t.length) return toast('La safata és buida'); S.undo.push(JSON.stringify(S.st)); S.redo = []; t.forEach(el => placeElement(el, true)); persist(); refresh(); toast(t.length + ' elements col·locats'); };
  document.addEventListener('paste', e => {
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable=true]')) return;
    const files = [...(e.clipboardData?.files || [])];
    const at = S.view === 'llenc' && CV.mouse && document.querySelector('#stage:hover') ? s2w(CV.mouse) : null;
    if (files.length) { e.preventDefault(); captureFiles(files, at); return; }
    const txt = e.clipboardData?.getData('text/plain'); if (txt) { e.preventDefault(); captureText(txt, at); }
  });
  const st = $('stage');
  st.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = e.dataTransfer.types.includes('text/gn-id') ? 'move' : 'copy'; });
  st.addEventListener('drop', e => {
    e.preventDefault(); const wp = s2w(evPt(e));
    const id = e.dataTransfer.getData('text/gn-id');
    if (id) { const el = elById(id); if (el) { mutate(() => { el.llibretaId = nb().id; const p = Core.magnetPull(S.st, el, { x: wp.x - el.mida.w / 2, y: wp.y - el.mida.h / 2 }); el.pos = { x: Math.round(p.x), y: Math.round(p.y) }; el.nou = true; touch(el); }); } return; }
    const files = [...e.dataTransfer.files]; if (files.length) return captureFiles(files, wp);
    const txt = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain'); if (txt) captureText(txt.split('\n')[0], wp);
  });
  const tr = $('tray');
  tr.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); });
  tr.addEventListener('drop', e => { const f = [...e.dataTransfer.files]; if (f.length) { e.preventDefault(); captureFiles(f); } });
}
function placeElement(el, silent) {
  const n = nb(); el.llibretaId = n.id;
  const s = Core.bestSingularity(S.st, el), c = cam();
  const center = s ? s.pos : { x: c.x, y: c.y };
  el.pos = Core.freeSpotNear(S.st, n.id, center, el.mida); el.nou = true; touch(el);
  return s;
}
function placeOne(id) {
  const el = elById(id); if (!el) return;
  S.undo.push(JSON.stringify(S.st)); S.redo = [];
  const s = placeElement(el, true); persist(); refresh();
  toast(s ? `Col·locat a prop de «${s.nom}»` : 'Col·locat al centre de la vista');
  const p = w2s(el.pos); if (p.x < 0 || p.y < 0 || p.x > CV.W || p.y > CV.H) flyTo({ x: el.pos.x - 300, y: el.pos.y - 200, w: el.mida.w + 600, h: el.mida.h + 400 });
}
function renderTray() {
  const t = trayEls(); $('trayN').textContent = t.length ? t.length : '';
  if (!t.length) { $('tray').innerHTML = '<div class="empty">Res pendent de col·locar. Prem <span class="mono">N</span> per capturar una idea.</div>'; return; }
  $('tray').innerHTML = t.slice().reverse().map(e => `<div class="ti${S.selKind === 'el' && S.sel.has(e.id) ? ' on' : ''}" draggable="true" data-id="${e.id}"><span class="bar" style="background:${TCOL[e.tipus]}"></span><div class="tx"><div>${esc(elTitle(e))}</div><div class="tt">${TIPUS[e.tipus]}${e.etiquetes.length ? ' #' + esc(e.etiquetes.join(' #')) : ''}${e.tasca ? ' · tasca' : ''}</div></div><button data-place="${e.id}">Col·loca</button></div>`).join('');
  $('tray').querySelectorAll('.ti').forEach(d => {
    d.ondragstart = e => { e.dataTransfer.setData('text/gn-id', d.dataset.id); e.dataTransfer.effectAllowed = 'move'; };
    d.onclick = e => { if (e.target.dataset.place) return placeOne(e.target.dataset.place); setSel('el', [d.dataset.id], e.shiftKey); };
  });
}
// pantalla de captura per a mòbil
function openCapture() {
  const c = $('capt');
  c.innerHTML = `<div class="top">${$('layer') ? '' : ''}guaita<span style="color:var(--accent)">Notes</span><span class="dim" style="font-weight:400">captura</span><button class="btn" id="cClose">Obre l'app</button></div>
  <textarea id="cText" placeholder="Escriu o enganxa aquí. #etiqueta per classificar"></textarea>
  <button class="big pri" id="cSave">${ico('desa')}Desa a la safata</button>
  <div class="grid"><button class="big" id="cVoice"></button><button class="big" id="cPhoto">${ico('imatge') || ''}Foto</button><button class="big" id="cFile">${ico('fitxer')}Fitxer</button><button class="big" id="cPaste">${ico('enllac')}Enganxa</button></div>
  <div class="cnt" id="cCnt"></div><input type="file" id="cPhotoIn" accept="image/*" capture="environment" class="hidden">`;
  c.classList.remove('hidden'); recUI();
  const upd = () => { const n = trayEls().length; $('cCnt').textContent = n ? `${n} ${n === 1 ? 'element' : 'elements'} a la safata` : 'La safata és buida'; };
  upd();
  $('cSave').onclick = () => { if (captureText($('cText').value)) { $('cText').value = ''; upd(); } };
  $('cVoice').onclick = async () => { await toggleRecord(); setTimeout(upd, 500); };
  $('cPhoto').onclick = () => $('cPhotoIn').click();
  $('cPhotoIn').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) { await captureFiles(f); upd(); } };
  $('cFile').onclick = () => { $('fileIn').click(); setTimeout(upd, 1500); };
  $('cPaste').onclick = async () => { try { const t = await navigator.clipboard.readText(); if (captureText(t)) upd(); } catch (e) { toast('Enganxa-ho al quadre de text'); $('cText').focus(); } };
  $('cClose').onclick = () => { c.classList.add('hidden'); resizeCanvas(); };
}
