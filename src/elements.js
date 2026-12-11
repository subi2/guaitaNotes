// ---- fitxes (DOM): creació, actualització, edició ----
function clearLayer() { $('layer').innerHTML = ''; }
function placeFx(el) {
  const d = $('layer').querySelector(`.fx[data-id="${el.id}"]`); if (!d) return;
  d.style.left = el.pos.x + 'px'; d.style.top = el.pos.y + 'px'; d.style.width = el.mida.w + 'px'; d.style.height = el.mida.h + 'px';
}
function syncLayer() {
  const L = $('layer'), els = nbEls(), ids = new Set(els.map(e => e.id));
  for (const d of [...L.children]) if (!ids.has(d.dataset.id)) d.remove();
  for (const el of els) {
    let d = L.querySelector(`.fx[data-id="${el.id}"]`);
    const sig = el.modificat + '|' + (el.tasca ? el.tasca.estat : '') + '|' + nb().columnes.map(c => c.nom).join();
    if (!d) { d = document.createElement('div'); d.dataset.id = el.id; L.appendChild(d); d.dataset.sig = ''; }
    if (d.dataset.sig !== sig && S.editing !== el.id) { fillFx(d, el, false); d.dataset.sig = sig; }
    placeFx(el);
    d.classList.toggle('sel', S.selKind === 'el' && S.sel.has(el.id));
  }
}
function stateBadge(el, n) {
  if (!el.tasca) return '';
  const done = isDoneCol(n, el.tasca.estat), blk = typeof isBlocked === 'function' && isBlocked(el);
  const pas = el.tasca.pas ? `${el.tasca.pas}. ` : '';
  return `<span class="st${done ? ' done' : ''}" title="Estat de la tasca">${blk ? '⏸ ' : done ? '✓ ' : ''}${esc(pas + colName(n, el.tasca.estat))}</span>`;
}
function fillFx(d, el, card) {
  const n = S.st.llibretes.find(x => x.id === el.llibretaId) || nb(), c = el.contingut || {};
  if (el.tipus === 'video') c.videoId = String(c.videoId || '').replace(/[^A-Za-z0-9_-]/g, '');
  d.className = 'fx t-' + el.tipus + (card ? ' card' : '') + (el.solt && !card ? ' solt' : ''); d.style.setProperty('--fs', (el.fs || 22) + 'px');
  const tags = (el.etiquetes || []).map(t => '#' + t).join(' ');
  let body = '';
  switch (el.tipus) {
    case 'text': body = `<div class="bd"><div class="ttl md">${typeof mdHTML === 'function' ? mdHTML(c.md || '') : esc(c.md || '')}</div></div>`; break;
    case 'veu': body = `<div class="bd"><span class="ttl">${esc(elTitle(el))}</span><audio controls preload="none" data-blob="${esc(c.blobId)}" data-rate="${+c.vel || 1}"></audio>${c.transcripcio ? `<div class="tr">${esc(c.transcripcio)}</div>` : ''}</div>`; break;
    case 'video': body = card ? `<div class="bd"><span class="ttl">${esc(elTitle(el))}</span></div>` : `<div class="bd" style="padding:0 6px 6px 9px"><span class="ttl hidden">${esc(elTitle(el))}</span><div class="vthumb" data-yt="${esc(c.videoId)}" data-start="${+c.inici || 0}" style="background-image:url('https://i.ytimg.com/vi/${encodeURIComponent(c.videoId)}/mqdefault.jpg')" title="Reprodueix"></div></div>`; break;
    case 'enllac': { let host = ''; try { host = new URL(c.url).hostname; } catch (e) {} body = `<div class="bd"><span class="ttl">${esc(c.titol || host || c.url)}</span>${c.desc ? `\n<span class="tr">${esc(c.desc)}</span>` : ''}\n<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" class="host">${esc(c.url)}</a></div>`; break; }
    case 'fitxer': body = `<div class="bd"><span class="ttl">${esc(c.nom)}</span>\n<span class="host">${esc(c.mime || '')} ${c.mida ? fmtSize(c.mida) : ''}</span> <a href="#" data-dl="${esc(c.blobId)}" data-nom="${esc(c.nom)}">Desa</a></div>`; break;
    case 'imatge': body = card ? `<div class="bd"><span class="ttl">${esc(elTitle(el))}</span></div>` : `<div class="bd" style="padding:0 4px 4px 7px"><span class="ttl hidden">${esc(elTitle(el))}</span><img class="im" alt="${esc(c.nom || 'Imatge')}" data-blob="${esc(c.blobId)}" style="${c.rot ? `transform:rotate(${c.rot}deg)` : ''}${c.peu ? ';height:calc(100% - 20px)' : ''}">${c.peu ? `<div class="tr" style="text-align:center">${esc(c.peu)}</div>` : ''}</div>`; break;
    case 'tinta': body = `<div class="bd" style="padding:0">${typeof inkSVG === 'function' ? inkSVG(el) : ''}</div>`; break;
  }
  const head = el.tipus === 'tinta' && !card ? '' : `<div class="hd"><span>${TIPUS[el.tipus]}</span><span class="tg">${esc(tags)}</span>${stateBadge(el, n)}</div>`;
  let foot = '';
  if (card) foot = `<div class="cf">${el.tasca && el.tasca.data ? esc(fmtDate(el.tasca.data)) : ''}${el.tasca && el.tasca.subtasques.length ? ` ${el.tasca.subtasques.filter(s => s.fet).length}/${el.tasca.subtasques.length}` : ''}<button data-show="${el.id}">${el.pos ? 'Mostra al llenç' : 'A la safata'}</button></div>`;
  d.innerHTML = `<div class="bar"></div>${head}${body}${foot}${card ? '' : '<div class="rz" title="Redimensiona"></div>'}`;
  d.querySelectorAll('[data-blob]').forEach(async m => { const u = await blobURL(m.dataset.blob); if (u) { m.src = u; if (m.dataset.rate) m.playbackRate = +m.dataset.rate; } });
  const bar = d.querySelector('.bar'); if (bar) bar.style.background = el.color || '';
}
async function downloadBlob(id, nom) { const b = await DB.blobGet(id); if (!b) return toast('No es troba el fitxer'); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nom || 'fitxer'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
document.addEventListener('click', e => {
  const v = e.target.closest('.vthumb');
  if (v) { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.dataset.yt)}?start=${+v.dataset.start || 0}&autoplay=1`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'YouTube'; v.replaceWith(f); return; }
  const dl = e.target.closest('[data-dl]'); if (dl) { e.preventDefault(); downloadBlob(dl.dataset.dl, dl.dataset.nom); return; }
  const sh = e.target.closest('[data-show]'); if (sh) { e.stopPropagation(); showOnCanvas(sh.dataset.show); }
});
function showOnCanvas(id) {
  const el = elById(id); if (!el) return;
  if (!el.pos) { setSel('el', [id], false); toast('És a la safata, pendent de col·locar'); return; }
  if (el.llibretaId !== nb().id) { S.nbId = el.llibretaId; clearLayer(); }
  setView('llenc'); setSel('el', [id], false);
  requestAnimationFrame(() => flyTo({ x: el.pos.x - 200, y: el.pos.y - 150, w: el.mida.w + 400, h: el.mida.h + 300 }));
}
function startEdit(id) {
  const el = elById(id); if (!el || el.tipus !== 'text') return;
  syncLayer(); const d = $('layer').querySelector(`.fx[data-id="${id}"] .bd`); if (!d) return;
  S.editing = id; d.contentEditable = 'true'; d.textContent = el.contingut.md || ''; d.focus();
  const r = document.createRange(); r.selectNodeContents(d); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  d.onkeydown = ev => { if (ev.key === 'Escape') { ev.preventDefault(); finishEdit(); } ev.stopPropagation(); };
  d.onblur = () => finishEdit();
}
function finishEdit() {
  const id = S.editing; if (!id) return; S.editing = null;
  const d = $('layer').querySelector(`.fx[data-id="${id}"] .bd`), el = elById(id); if (!d || !el) return;
  const md = d.innerText.replace(/\n$/, ''); d.contentEditable = 'false';
  if (md !== (el.contingut.md || '')) mutate(() => { el.contingut.md = md; touch(el); }, true);
  else { d.parentElement.dataset.sig = ''; refresh(); }
}
