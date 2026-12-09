// ---- transcripció local amb Whisper (0.4), només després de consentiment explícit ----
const WH = { pipe: null, model: null, loading: null };
const WH_LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const WH_MODELS = { tiny: ['onnx-community/whisper-tiny', '≈ 40 MB', 'ràpid, menys precís'], base: ['onnx-community/whisper-base', '≈ 80 MB', 'equilibrat'], small: ['onnx-community/whisper-small', '≈ 250 MB', 'precís, lent en mòbils'] };
function whOpts() { return Object.assign({ model: 'base', idioma: 'catalan', auto: false, acceptat: false }, S.st.opcions.whisper || {}); }
async function whisperConsent() {
  const o = whOpts();
  const r = await dlg('Transcripció de veu amb Whisper', `<p>La transcripció es fa <b>en aquest dispositiu</b>: l'àudio no surt de l'ordinador. Per fer-ho cal descarregar una sola vegada:</p>
    <p class="note">1. La biblioteca transformers.js 3.8.1 (Apache-2.0) des de cdn.jsdelivr.net, ≈ 2 MB més el motor ONNX.<br>2. El model Whisper triat (MIT, OpenAI) des de huggingface.co. Després queda a la memòria cau del navegador.</p>
    <label class="dim">Model</label><select id="wM">${Object.entries(WH_MODELS).map(([k, v]) => `<option value="${k}"${o.model === k ? ' selected' : ''}>${k}: ${v[1]}, ${v[2]}</option>`).join('')}</select>
    <label class="dim">Idioma</label><select id="wL">${[['catalan', 'Català'], ['spanish', 'Castellà'], ['english', 'Anglès'], ['', 'Detecta\'l']].map(([k, l]) => `<option value="${k}"${o.idioma === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="wA"${o.auto ? ' checked' : ''}> Transcriu automàticament les notes de veu noves</label>`,
    [{ t: 'Cancel·la', r: null }, { t: 'Accepta i descarrega', pri: true, v: () => ({ model: $('wM').value, idioma: $('wL').value, auto: $('wA').checked }) }]);
  if (!r) return false;
  S.st.opcions.whisper = Object.assign(o, r, { acceptat: true }); persist();
  if (WH.model !== r.model) { WH.pipe = null; WH.model = null; }
  return true;
}
async function whisperPipe() {
  const o = whOpts();
  if (WH.pipe && WH.model === o.model) return WH.pipe;
  if (WH.loading) return WH.loading;
  WH.loading = (async () => {
    $('stSync').textContent = 'Carregant Whisper…';
    const T = await import(/* @vite-ignore */ WH_LIB);
    T.env.allowLocalModels = false;
    const pipe = await T.pipeline('automatic-speech-recognition', WH_MODELS[o.model][0], {
      dtype: 'q8', progress_callback: p => { if (p.status === 'progress' && p.total) $('stSync').textContent = `Whisper ${Math.round(p.loaded / p.total * 100)} %`; } });
    WH.pipe = pipe; WH.model = o.model; $('stSync').textContent = 'Whisper a punt'; return pipe;
  })();
  try { return await WH.loading; } finally { WH.loading = null; }
}
async function decode16k(blob) {
  const buf = await blob.arrayBuffer(), AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC({ sampleRate: 16000 }); const ab = await ac.decodeAudioData(buf); ac.close && ac.close();
  if (ab.numberOfChannels === 1) return ab.getChannelData(0);
  const a = ab.getChannelData(0), b = ab.getChannelData(1), out = new Float32Array(a.length); for (let i = 0; i < a.length; i++) out[i] = (a[i] + b[i]) / 2; return out;
}
async function transcribeEl(el) {
  if (!el || el.tipus !== 'veu') return;
  if (!whOpts().acceptat && !await whisperConsent()) return;
  try {
    const blob = await DB.blobGet(el.contingut.blobId); if (!blob) return toast('No es troba l\'àudio');
    toast('Transcrivint…'); const pipe = await whisperPipe(), audio = await decode16k(blob), o = whOpts();
    const out = await pipe(audio, Object.assign({ task: 'transcribe', chunk_length_s: 30, stride_length_s: 5 }, o.idioma ? { language: o.idioma } : {}));
    const txt = (Array.isArray(out) ? out.map(x => x.text).join(' ') : out.text || '').trim();
    mutate(() => { el.contingut.transcripcio = txt; touch(el); }, true);
    $('stSync').textContent = ''; toast(txt ? 'Transcripció feta' : 'No s\'ha detectat veu');
  } catch (e) { $('stSync').textContent = ''; dlg('No s\'ha pogut transcriure', `<p>${esc(e.message || e)}</p><p class="note">Cal connexió la primera vegada per descarregar el model. Comprova que el navegador permet carregar cdn.jsdelivr.net i huggingface.co.</p>`, [{ t: 'Tanca', pri: true }]); }
}
function autoTranscribe(el) { const o = whOpts(); if (o.acceptat && o.auto) transcribeEl(el); }
HOOKS.menus.push(M => { M.find(m => m[0] === 'Eines')[1].push('-', ['Transcriu la nota de veu seleccionada', () => { const e = selected()[0]; if (e && e.tipus === 'veu') transcribeEl(e); else toast('Selecciona una nota de veu'); }], ['Opcions de transcripció…', whisperConsent]); });
HOOKS.legal.push(() => '<p><b>Whisper (opcional).</b> Model de reconeixement de veu d\'OpenAI (llicència MIT), en la conversió ONNX d\'onnx-community, executat localment amb transformers.js (Apache-2.0, Hugging Face). Només es descarrega si ho acceptes.</p>');
