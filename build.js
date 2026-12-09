// SPDX-License-Identifier: AGPL-3.0-only
// Construeix guaitaNotes en un sol HTML autònom: node build.js
const fs = require('fs');
const r = f => fs.readFileSync(f, 'utf8');
const VER = r('src/core.js').match(/const VERSION = '([^']+)'/)[1];
const MODS = ['core', 'db', 'app', 'i18n', 'canvas', 'elements', 'capture', 'kanban', 'proces', 'vistes', 'whisper', 'sync', 'tinta', 'editors', 'look', 'modern', 'ui'].filter(m => fs.existsSync(`src/${m}.js`));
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
if (fs.existsSync('src/modern.js')) {
  const modern = h => h.replace("const GN_LANG", "const GN_UI = 'moderna';\nconst GN_LANG").replace(/<title>guaitaNotes v([^<]+)<\/title>/, '<title>guaitaNotes v$1 (UI moderna, prova)</title>');
  fs.writeFileSync(`out/guaitaNotes_v${VER}-prova_moderna.html`, modern(withLang(html, 'ca')));
  fs.writeFileSync(`out/guaitaNotes_v${VER}-prova_moderna_EN.html`, modern(withLang(html, 'en')));
}
fs.writeFileSync('out/_app.js', js);
console.log('OK', `out/guaitaNotes_v${VER}.html`, (html.length / 1024 | 0) + ' kB');

// paquet del repo: pagesCAT / pagesENG
for (const [dir, l] of [['pagesCAT', ''], ['pagesENG', '_EN']]) {
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(`out/guaitaNotes_v${VER}${l}.html`, `${dir}/guaitaNotes${l}.html`);
  if (fs.existsSync(`out/guaitaNotes_v${VER}-prova_moderna${l}.html`)) fs.copyFileSync(`out/guaitaNotes_v${VER}-prova_moderna${l}.html`, `${dir}/guaitaNotes-prova_moderna${l}.html`);
  const help = l ? 'docs/help/HLP guaitaNotes-help_EN.html' : 'docs/help/HLP guaitaNotes-ajuda.html';
  if (fs.existsSync(help)) fs.copyFileSync(help, `${dir}/${help.split('/').pop()}`);
  fs.writeFileSync(`${dir}/manifest.webmanifest`, JSON.stringify({ name: 'guaitaNotes', short_name: 'guaitaNotes', start_url: `guaitaNotes${l}.html`, display: 'standalone', background_color: '#0E1116', theme_color: '#0E1116', lang: l ? 'en' : 'ca',
    icons: [{ src: icon, sizes: 'any', type: 'image/svg+xml' }], shortcuts: [{ name: l ? 'Capture' : 'Captura', url: `guaitaNotes${l}.html?captura` }] }, null, 1));
}
console.log('OK pagesCAT/ pagesENG/');
