// ---- editors per tipus (0.6): text amb format, enllaç, vídeo amb notes, imatge, veu, fitxer, tinta ----
function mdInline(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
}
function mdHTML(md) {
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  String(md || '').split('\n').forEach((l, i) => {
    let m;
    if ((m = l.match(/^\s*[-*] \[( |x|X)\] (.*)$/))) { if (list !== 'ul class="ck"') { close(); out.push('<ul class="ck">'); list = 'ul class="ck"'; } out.push(`<li><input type="checkbox" data-ln="${i}"${m[1] !== ' ' ? ' checked' : ''}><span${m[1] !== ' ' ? ' class="done"' : ''}>${mdInline(m[2])}</span></li>`); return; }
    if ((m = l.match(/^\s*[-*] (.*)$/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${mdInline(m[1])}</li>`); return; }
    if ((m = l.match(/^\s*\d+[.)] (.*)$/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${mdInline(m[1])}</li>`); return; }
    close();
    if ((m = l.match(/^(#{1,3}) (.*)$/))) { out.push(`<div class="h${m[1].length}">${mdInline(m[2])}</div>`); return; }
    out.push(l.trim() ? `<div>${mdInline(l)}</div>` : '<div class="sp"></div>');
  });
  close(); return out.join('');
  // nota: les classes de llista s'escriuen com a etiqueta completa i es tanquen pel nom
}
// tancament correcte de llistes amb classe
const _mdHTML = mdHTML;
mdHTML = md => _mdHTML(md).replace(/<\/ul class="ck">/g, '</ul>');
document.addEventListener('change', e => {
  const cb = e.target.closest('.fx .md input[type=checkbox]'); if (!cb) return;
  const el = elById(cb.closest('.fx').dataset.id); if (!el) return;
  const ln = +cb.dataset.ln, L = el.contingut.md.split('\n');
  L[ln] = L[ln].replace(/\[( |x|X)\]/, cb.checked ? '[x]' : '[ ]');
  mutate(() => { el.contingut.md = L.join('\n'); touch(el); }, true);
});
function mmss(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function parseMmss(s) { const p = String(s).trim().split(':').map(Number); return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); }
function playVideoAt(el, t) {
  showOnCanvas(el.id);
  setTimeout(() => { const d = $('layer').querySelector(`.fx[data-id="${el.id}"] .bd`); if (!d) return;
    d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(el.contingut.videoId)}?start=${Math.round(t)}&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="YouTube"></iframe>`; }, 450);
}
function wrapSel(ta, a, b, linePrefix) {
  const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
  if (linePrefix) { const ls = v.lastIndexOf('\n', s - 1) + 1; ta.value = v.slice(0, ls) + v.slice(ls, e).split('\n').map(l => linePrefix + l.replace(/^(#{1,3} |[-*] \[[ x]\] |[-*] )/, '')).join('\n') + v.slice(e); }
  else ta.value = v.slice(0, s) + a + (v.slice(s, e) || 'text') + b + v.slice(e);
  ta.focus(); ta.dispatchEvent(new Event('change'));
}
const SWATCH = ['', '#8B939F', '#FFB546', '#FF5E5E', '#4FA3D9', '#B48CE0', '#3FBF9F', '#D6FB41', '#FF2DCB'];
function editorExtras(P, e) {
  const c = e.contingut, first = P.querySelector('.pf'); if (!first) return;
  const tagsLbl = [...first.children].find(x => x.tagName === 'LABEL' && x.textContent === 'Etiquetes');
  const add = (html, after) => { const t = document.createElement('template'); t.innerHTML = html; const nodes = [...t.content.childNodes]; nodes.forEach(n => first.insertBefore(n, after || tagsLbl)); return nodes; };
  if (e.tipus === 'text' && $('pMd')) {
    const tb = document.createElement('div'); tb.className = 'etb full';
    tb.innerHTML = [['bold', 'Negreta', '**', '**'], ['italic', 'Cursiva', '*', '*'], ['head', 'Títol de secció', '', '', '## '], ['llista', 'Llista', '', '', '- '], ['check', 'Llista de verificació', '', '', '- [ ] '], ['link', 'Enllaç', '[', '](https://)']]
      .map(([k, t, a, b, lp], i) => `<button class="ib" data-f="${i}" title="${t}" aria-label="${t}">${ico(k)}</button>`).join('');
    first.insertBefore(tb, $('pMd'));
    const F = [['**', '**'], ['*', '*'], [0, 0, '## '], [0, 0, '- '], [0, 0, '- [ ] '], ['[', '](https://)']];
    tb.querySelectorAll('[data-f]').forEach(b => b.onmousedown = ev => { ev.preventDefault(); const f = F[+b.dataset.f]; wrapSel($('pMd'), f[0], f[1], f[2]); });
  }
  if (e.tipus === 'enllac') { add(`<label>Descripció</label><textarea id="eDesc" rows="2">${esc(c.desc || '')}</textarea><label></label><div class="row"><button class="btn" id="eOpen">${ico('link')} Obre</button></div>`);
    bindInputs(P, e, { eDesc: v => c.desc = v }); $('eOpen').onclick = () => window.open(c.url, '_blank', 'noopener'); }
  if (e.tipus === 'video') {
    const notes = c.notes || [];
    add(`<label>Notes del vídeo</label><div class="vnotes">${notes.map((n, i) => `<div class="vn"><button class="btn" data-play="${n.t}">${ico('play')} ${mmss(n.t)}</button><span>${esc(n.text)}</span><button class="ib" data-rm="${i}" title="Elimina">×</button></div>`).join('')}
      <div class="row"><input type="text" id="vnT" placeholder="0:00" style="max-width:62px"><input type="text" id="vnX" placeholder="Afegeix una nota en aquest instant"></div></div>`);
    P.querySelectorAll('[data-play]').forEach(b => b.onclick = () => playVideoAt(e, +b.dataset.play));
    P.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => mutate(() => { c.notes.splice(+b.dataset.rm, 1); touch(e); }, true));
    $('vnX').onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter' && $('vnX').value.trim()) { const t = parseMmss($('vnT').value || '0'); mutate(() => { c.notes = [...(c.notes || []), { t, text: $('vnX').value.trim() }].sort((a, b) => a.t - b.t); touch(e); }, true); } };
    $('vnT').onkeydown = ev => ev.stopPropagation();
  }
  if (e.tipus === 'imatge') { add(`<label>Peu</label><input type="text" id="ePeu" value="${esc(c.peu || '')}"><label></label><div class="row"><button class="btn" id="eRot">${ico('rota')} Gira 90°</button><button class="btn" id="eOpenI">${ico('vista')} Obre</button></div>`);
    bindInputs(P, e, { ePeu: v => c.peu = v }); $('eRot').onclick = () => mutate(() => { c.rot = ((c.rot || 0) + 90) % 360; const w = e.mida.w; e.mida.w = e.mida.h; e.mida.h = w; touch(e); }, true);
    $('eOpenI').onclick = async () => window.open(await blobURL(c.blobId), '_blank'); }
  if (e.tipus === 'veu') { add(`<label>Velocitat</label><select id="eVel">${[0.75, 1, 1.25, 1.5, 2].map(v => `<option value="${v}"${(+c.vel || 1) === v ? ' selected' : ''}>${v}×</option>`).join('')}</select>`); bindInputs(P, e, { eVel: v => c.vel = +v }); }
  if (e.tipus === 'fitxer') { add(`<label></label><div class="row"><button class="btn" id="eOpenF">${ico('vista')} Obre</button><button class="btn" id="eRep">${ico('importa')} Substitueix el fitxer…</button></div>`);
    $('eOpenF').onclick = async () => window.open(await blobURL(c.blobId), '_blank');
    $('eRep').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.onchange = async () => { const f = i.files[0]; if (!f) return; const id = await DB.blobPut(f); mutate(() => { Object.assign(c, { blobId: id, nom: f.name, mime: f.type, mida: f.size }); touch(e); }, true); }; i.click(); }; }
  if (e.tipus === 'tinta') { add(`<label>Color</label><div class="row sw">${['#E7EAEE', '#1b1f24', '#D6FB41', '#FF5E5E', '#4FA3D9', '#FFB546', '#A3157F'].map(k => `<button class="btn" data-ic="${k}" style="background:${k};${c.color === k ? 'outline:2px solid var(--accent)' : ''}" aria-label="${k}"></button>`).join('')}</div><label>Gruix</label><input type="range" id="eGr" min="1" max="10" step="0.5" value="${c.gruix}">`);
    P.querySelectorAll('[data-ic]').forEach(b => b.onclick = () => mutate(() => { c.color = b.dataset.ic; touch(e); }, true)); $('eGr').onchange = ev => mutate(() => { c.gruix = +ev.target.value; touch(e); }, true); }
  if (e.tipus !== 'tinta') { const row = first.querySelector('.row.full:last-child');
    const n = add(`<label>Color de la fitxa</label><div class="row sw">${SWATCH.map(k => `<button class="btn" data-ec="${k}" style="background:${k || 'transparent'};${(e.color || '') === k ? 'outline:2px solid var(--accent)' : ''}" aria-label="${k || 'per defecte'}" title="${k || 'Per defecte'}">${k ? '' : '∅'}</button>`).join('')}</div>`, row);
    P.querySelectorAll('[data-ec]').forEach(b => b.onclick = () => mutate(() => { e.color = b.dataset.ec || undefined; touch(e); }, true)); void n; }
}
HOOKS.init.push(() => { const _p = propsElement; propsElement = function (P, e) { _p(P, e); editorExtras(P, e); }; });
