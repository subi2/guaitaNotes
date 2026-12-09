// SPDX-License-Identifier: AGPL-3.0-only
// Construeix guaitaNotes en un sol HTML autònom: node build.js
const fs = require('fs');
const r = f => fs.readFileSync(f, 'utf8');
const VER = r('src/core.js').match(/const VERSION = '([^']+)'/)[1];
const MODS = ['core', 'db', 'app', 'canvas', 'elements', 'capture', 'kanban', 'proces', 'vistes', 'whisper', 'sync', 'tinta', 'ui'].filter(m => fs.existsSync(`src/${m}.js`));
const strip = m => r(`src/${m}.js`).replace(/^if \(typeof module[^\n]*\n?/m, '');
const js = MODS.map(m => `// ==== ${m}.js ====\n` + (m === 'core' ? `const Core = (() => {\n${strip(m)}\nreturn Core;\n})();` : strip(m))).join('\n');
const icon = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect width='512' height='512' rx='96' fill='%23111318'/><polygon points='110,250 250,250 250,110 110,170' fill='%23D7F74A'/><polygon points='262,250 402,250 402,170 262,110' fill='%23FF2DCB'/><rect x='110' y='262' width='140' height='140' fill='%2300E5FF'/><rect x='262' y='262' width='140' height='140' fill='%23FFE100'/></svg>";
const html = `<!DOCTYPE html>
<!--
SPDX-License-Identifier: AGPL-3.0-only
guaitaNotes v${VER} — © SBS BiM Consulting, Jordi Subirós
-->
<html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0E1116"><title>guaitaNotes v${VER}</title>
<link rel="icon" href="${icon}" type="image/svg+xml">
<style>
${r('src/style.css')}
</style></head><body>
${r('src/body.html')}
<script>
// SPDX-License-Identifier: AGPL-3.0-only
${js.replace(/<\/script/g, '<\\/script')}
</script></body></html>`;
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync(`out/guaitaNotes_v${VER}.html`, html);
fs.writeFileSync('out/_app.js', js);
console.log('OK', `out/guaitaNotes_v${VER}.html`, (html.length / 1024 | 0) + ' kB');
