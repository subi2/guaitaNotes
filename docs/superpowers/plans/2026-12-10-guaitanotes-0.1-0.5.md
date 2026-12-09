# guaitaNotes 0.1.0 → 0.5.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir guaitaNotes, de la 0.1.0 a la 0.5.0, com a HTML autònom: captura multimodal, llenç continu per llibreta, regions, singularitats, kanban, processos, vistes, Whisper amb Dropbox, i tinta.

**Architecture:** Mòduls a `src/` concatenats per `build.js` en un sol HTML (`out/guaitaNotes_v<VER>.html`), igual que guaitaBIMup. La lògica pura és a `src/core.js`, que es pot provar amb Node (`node:test`). La interfície (DOM i canvas) es prova amb Playwright sobre l'HTML construït. Les dades es desen a IndexedDB com un document d'estat més un magatzem de blobs.

**Tech Stack:** JS pur, Canvas 2D (fons, regions, isolínies, enllaços, tinta), capa DOM transformada (fitxes), IndexedDB, MediaRecorder, iframe youtube-nocookie, Dropbox HTTP API amb OAuth PKCE (0.4), transformers.js amb Whisper descarregat amb consentiment (0.4).

**Spec:** `docs/superpowers/specs/2026-12-09-guaitanotes-design.md`

## Global Constraints
- Un sol HTML. Sense CDN en càrrega: només la 0.4 descarrega Whisper en temps d'execució i després d'un consentiment explícit.
- Capçalera `SPDX-License-Identifier: AGPL-3.0-only`. Copyright «SBS BiM Consulting, Jordi Subirós».
- Tokens de color exactes de guaitaBIMup (`--ink #0E1116`, `--accent #D6FB41`, etc.) i fonts IBM Plex Sans i Mono amb pila de reserva (sense incrustar, com a BIMup).
- Menús en cascada. Versió a la capçalera i SBS a la dreta i a la barra inferior.
- Interfície en català. No hi ha d'aparèixer «OneNote», «Trello» ni «ViewCube».
- YouTube només via `https://www.youtube-nocookie.com/embed/<id>?start=<s>`. No es descarrega cap vídeo.
- Els elements col·locats no es mouen sols mai.
- `node --check` sobre el JS extret, tests de `core` amb `node --test`, i tests de la interfície amb Playwright.

## Review Focus
1. Enganxar un text llarg que conté una URL de YouTube → ha de ser un element de text, no un vídeo. Només s'interpreta com a vídeo si el text enganxat és únicament la URL.
2. Una llibreta sense singularitats coincidents → «Col·loca» posa l'element al centre de la vista actual i en un buit lliure.
3. Esborrar una columna kanban amb tasques → les tasques passen a la primera columna.
4. Importar un `.gnotes.json` corrupte o d'una altra app → missatge d'error clar, i l'estat actual queda intacte.
5. El micròfon denegat o no disponible → avís a la interfície, sense excepció no capturada.

---

### Task 1 (0.1.0): Nucli pur `core.js`
**Files:** Create `src/core.js`, `test/core.test.js`
**Produces:**
- `VERSION`, `uid()`, `newState()`, `newNotebook(nom)`
- `newElement(tipus, contingut, pos|null)`
- `ytParse(str) -> {id,start}|null`
- `classifyPaste(text) -> {tipus, contingut}`
- `regionContains(r, p)`, `regionAt(nb, p) -> Regio|null` (la més profunda)
- `matchCriteria(el, crit) -> bool`
- `bestSingularity(nb, el) -> Sing|null`
- `freeSpotNear(nb, center, size) -> {x,y}` (espiral, sense solapar)
- `magnetPull(nb, el, p) -> p` (radi de la singularitat, 35 %)
- `setTaskState(nb, el, colId, idx)`, `removeColumn(nb, colId)`
- `search(state, q) -> el[]`
- `serialize(state, blobsB64) -> string`, `parseImport(str) -> state` (llança `Error('format')`)
- `isoField(sings, x, y) -> number`
- [ ] Tests: ytParse (watch, youtu.be, shorts, t=1m30s → 90, text amb URL → null), classifyPaste (YouTube, URL, text), freeSpotNear (no solapa amb 3 elements existents), regionAt (pàgina dins de secció → pàgina), removeColumn (les tasques passen a la primera), parseImport amb `{}` → throw, search (accents ignorats).
- [ ] `node --test test/` → PASS. Commit.

### Task 2 (0.1.0): Estructura, estil, persistència i build
**Files:** `src/style.css`, `src/body.html`, `src/db.js` (`dbLoad()`, `dbSave(state)` amb debounce de 400 ms, `blobPut(blob)->id`, `blobGet(id)`), `build.js`
- [ ] Capçalera amb marca i menús (Fitxer, Edita, Insereix, Vista, Tasques, Eines, Ajuda), barra d'eines lateral, arbre, llenç, panell Safata/Propietats, barra d'estat, pestanyes Llenç/Kanban.
- [ ] Build OK. `node --check out/_app.js`. Commit.

### Task 3 (0.1.0): Llenç
**Files:** `src/canvas.js`
**Produces:** `cam{x,y,z}`, `w2s(p)`, `s2w(p)`, `flyTo(rect)`, `render()`, fons `net|quadricula|linies` × `fosc|clar`, regions, isolínies, minimapa, zoom semàntic (classes `z-far`, `z-mid`, `z-near`), panoràmica amb espai/botó del mig, zoom amb roda o pessic.
- [ ] Prova Playwright: `flyTo` de la regió ajusta zoom i centre. El canvi de fons es desa a la llibreta.

### Task 4 (0.1.0): Fitxes, captura, safata, regions, singularitats, kanban, cerca, exportació
**Files:** `src/elements.js`, `src/capture.js`, `src/ui.js`, `src/kanban.js`
- [ ] Captura: `N`, `V`, enganxar, deixar anar fitxers, doble clic al llenç, pantalla de captura mòbil (`?captura` o amplada < 700 px).
- [ ] Safata: «Col·loca» (singularitat o centre de vista). Arrossegar de la safata al llenç.
- [ ] Eines: Regió (secció/pàgina), Singularitat (nom, etiquetes, radi), Enllaç entre elements.
- [ ] Kanban: columnes configurables, arrossegar, «Mostra al llenç».
- [ ] Cerca `Ctrl+K`. Exportar i importar `.gnotes.json`. Desfer (`Ctrl+Z`, 50 passos).
- [ ] Tests Playwright de la 0.1.0 (Review Focus 1–5 inclosos). Commit i snapshot `guaitaNotes_v0.1.0.html`.

### Task 5 (0.2.0): Processos — `src/proces.js`
**Produces:** `core.startProcess(nb, tpl, p) -> el[]` (N tasques en línia cada 260 px, enllaços de tipus `sequencia`, `procesId`, `pas`), `core.blocked(nb, el) -> bool`.
- [ ] Tests: 4 passos → 4 elements i 3 enllaços. Una tasca bloquejada no pot anar a «Fet» si l'anterior no hi és. Editor de plantilles.
- [ ] Snapshot de la 0.2.0.

### Task 6 (0.3.0): Vistes per criteri — `src/vistes.js`
**Produces:** `core.groupBy(els, camp) -> Map`. Vista = `{id, nom, criteri:{q, etiquetes[], tipus[], estat[], regio}, disposicio:'grups'|'kanban'|'llista', agruparPer:'etiqueta'|'tipus'|'estat'|'regio'}`.
- [ ] Prova que editar un element des d'una vista n'actualitza l'original. Snapshot de la 0.3.0.

### Task 7 (0.4.0): Whisper i Dropbox — `src/whisper.js`, `src/sync.js`
**Produces:** `core.pkcePair()`, `core.mergeStates(local, remot) -> state` (LWW per `modificat` d'element, unió d'elements, esborrats amb tombstone `del:true`).
- [ ] Whisper: diàleg de consentiment (model tiny/base/small, mida), import dinàmic de `@huggingface/transformers` des de jsDelivr només després d'acceptar, i transcripció d'un element de veu.
- [ ] Dropbox: App key, redirecció PKCE, refresh token desat localment, pujada i baixada de `/guaitaNotes/estat.gnotes.json` i dels blobs a `/guaitaNotes/blobs/<id>`. Botó «Sincronitza».
- [ ] Test de `mergeStates`. Snapshot de la 0.4.0.

### Task 8 (0.5.0): Tinta — `src/tinta.js`
**Produces:** element tipus `tinta {traços:[[x,y,p]…], color, gruix}`, `core.simplify(pts, eps)` (Ramer–Douglas–Peucker).
- [ ] Eina Llapis amb Pointer Events (pressió). Cada traç es desa com un element amb el bounding box.
- [ ] Tests i snapshot de la 0.5.0. Ajuda HTML, README CAT/ENG i landing.
