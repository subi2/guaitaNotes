// SPDX-License-Identifier: AGPL-3.0-only
// Construeix guaitaNotes en un sol HTML autònom: node build.js
const fs = require('fs');
const r = f => fs.readFileSync(f, 'utf8');
const VER = r('src/core.js').match(/const VERSION = '([^']+)'/)[1];
const MODS = ['core', 'db', 'app', 'i18n', 'canvas', 'elements', 'capture', 'kanban', 'proces', 'vistes', 'whisper', 'sync', 'gdrive', 'carpeta', 'tinta', 'paper', 'editors', 'look', 'modern', 'ui'].filter(m => fs.existsSync(`src/${m}.js`));
const strip = m => r(`src/${m}.js`).replace(/^if \(typeof module[^\n]*\n?/m, '');
const js = MODS.map(m => `// ==== ${m}.js ====\n` + (m === 'core' ? `const Core = (() => {\n${strip(m)}\nreturn Core;\n})();` : strip(m))).join('\n');
const FONTS = [['IBM Plex Sans', 400, 'ibm-plex-sans-latin-400-normal'], ['IBM Plex Sans', 500, 'ibm-plex-sans-latin-500-normal'], ['IBM Plex Sans', 600, 'ibm-plex-sans-latin-600-normal'], ['IBM Plex Mono', 400, 'ibm-plex-mono-latin-400-normal'], ['IBM Plex Mono', 500, 'ibm-plex-mono-latin-500-normal']]
  .filter(f => fs.existsSync(`fonts/${f[2]}.woff2`))
  .map(([fam, w, f]) => `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${f}.woff2`).toString('base64')}) format('woff2')}`).join('\n');
const icon = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect width='512' height='512' rx='96' fill='%23111318'/><polygon points='110,250 250,250 250,110 110,170' fill='%23D7F74A'/><polygon points='262,250 402,250 402,170 262,110' fill='%23FF2DCB'/><rect x='110' y='262' width='140' height='140' fill='%2300E5FF'/><rect x='262' y='262' width='140' height='140' fill='%23FFE100'/></svg>";
const html = `<!DOCTYPE html>
<!--
SPDX-License-Identifier: AGPL-3.0-only
guaitaNotes v${VER} — © SBS BiM Consulting, Jordi Subirós
-->
<html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0E1116"><title>guaitaNotes v${VER}</title>
<link rel="icon" href="${icon}" type="image/svg+xml"><link rel="manifest" href="manifest.webmanifest">
<style>
${FONTS}
${r('src/style.css')}
</style></head><body>
${r('src/body.html')}
<script>
// SPDX-License-Identifier: AGPL-3.0-only
${js.replace(/<\/script/g, '<\\/script')}
</script></body></html>`;
fs.mkdirSync('out', { recursive: true });
const withLang = (h, l) => h.replace('<html lang="ca">', `<html lang="${l}">`).replace('// SPDX-License-Identifier: AGPL-3.0-only\n', `// SPDX-License-Identifier: AGPL-3.0-only\nconst GN_LANG = '${l}';\n`);
fs.writeFileSync(`out/guaitaNotes_v${VER}.html`, withLang(html, 'ca'));
fs.writeFileSync(`out/guaitaNotes_v${VER}_EN.html`, withLang(html, 'en'));
fs.writeFileSync('out/_app.js', js);
console.log('OK', `out/guaitaNotes_v${VER}.html`, (html.length / 1024 | 0) + ' kB');

// paquet del repo: pagesCAT / pagesENG
for (const [dir, l] of [['pagesCAT', ''], ['pagesENG', '_EN']]) {
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(`out/guaitaNotes_v${VER}${l}.html`, `${dir}/guaitaNotes${l}.html`);
  const help = l ? 'docs/help/HLP guaitaNotes-help_EN.html' : 'docs/help/HLP guaitaNotes-ajuda.html';
  if (fs.existsSync(help)) fs.copyFileSync(help, `${dir}/${help.split('/').pop()}`);
  const en = !!l, app = `guaitaNotes${l}.html`, helpF = help.split('/').pop();
  fs.writeFileSync(`${dir}/manifest.webmanifest`, JSON.stringify({ name: 'guaitaNotes', short_name: 'guaitaNotes', description: en ? 'Multimodal organiser: ideas, notes, tasks, files and processes on a continuous canvas. Guaita Apps.' : 'Organitzador multimodal: idees, notes, tasques, fitxers i processos en un llenç continu. Guaita Apps.',
    lang: en ? 'en' : 'ca', dir: 'ltr', start_url: `./${app}`, scope: './', display: 'standalone', orientation: 'any', background_color: '#0E1116', theme_color: '#0E1116', categories: ['productivity', 'education'],
    icons: [{ src: '../icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '../icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '../icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }, { src: '../icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
    shortcuts: [{ name: en ? 'Capture' : 'Captura', short_name: en ? 'Capture' : 'Captura', url: `./${app}?captura`, icons: [{ src: '../icons/icon-192.png', sizes: '192x192' }] }] }, null, 2));
  fs.writeFileSync(`${dir}/sw.js`, `// guaitaNotes · service worker (v${VER}) — ús sense connexió
// Guaita Apps · SPDX-License-Identifier: AGPL-3.0-only · © 2026 SBS BiM Consulting, Jordi Subirós
const CACHE = 'guaitanotes${l.toLowerCase()}-${VER}';
const SHELL = ['./', './${app}', './manifest.webmanifest', './${encodeURI(helpF)}', '../icons/icon.svg', '../icons/icon-192.png', '../icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('guaitanotes${l.toLowerCase()}-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Primer la memòria cau; si no hi és, la xarxa (i la guarda). Només el mateix origen: YouTube, Dropbox i Whisper no passen per aquí.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res; }).catch(() => caches.match('./${app}'))));
});
`);
}
console.log('OK pagesCAT/ pagesENG/');
