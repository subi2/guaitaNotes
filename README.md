# guaitaNotes

**CA** · Organitzador multimodal de la suite [Guaita Apps](https://github.com/subi2): idees, notes, tasques, fitxers i processos en un **llenç continu per llibreta**, amb **safata de captura ràpida**, **singularitats** que atrauen les idees per etiqueta, **kanban**, **processos** amb passos encadenats, **vistes** per criteri i **tinta**. Un sol fitxer HTML, sense dependències externes, que funciona sense connexió. Les dades es desen al navegador (IndexedDB).

**EN** · Multimodal organiser from the Guaita Apps suite: ideas, notes, tasks, files and processes on a **continuous canvas per notebook**, with a **quick-capture inbox**, **singularities** that attract ideas by tag, a **task board**, **processes** with chained steps, **views** by criteria and **ink**. One HTML file, no external dependencies, works offline. Data stays in the browser (IndexedDB).

## Fitxers · Files

| | Català | English |
|---|---|---|
| App | `pagesCAT/guaitaNotes.html` | `pagesENG/guaitaNotes_EN.html` |
| Ajuda · Help | `pagesCAT/HLP guaitaNotes-ajuda.html` | `pagesENG/HLP guaitaNotes-help_EN.html` |

## Instal·lació com a app · Install as an app (PWA)

Obre `pagesCAT/guaitaNotes.html` (o `pagesENG/guaitaNotes_EN.html`) des de GitHub Pages i tria «Instal·la» o «Afegeix a la pantalla d'inici». Funciona sense connexió gràcies al service worker (`sw.js`). La drecera «Captura» obre directament la pantalla de captura ràpida.
Open it from GitHub Pages and choose «Install» or «Add to Home Screen». It works offline thanks to the service worker; the «Capture» shortcut opens quick capture.

## Desenvolupament · Development

```bash
node build.js                      # out/guaitaNotes_v<versió>[_EN|-prova_moderna].html
node --test test/*.test.js         # nucli · core
python3 test/ui_test.py 0.11.0      # interfície clàssica · classic UI (Playwright)
python3 test/ui_modern.py 0.11.0   # selector UI clàssica/moderna · UI switch
python3 test/ui_carpeta.py 0.11.0  # carpeta de llibretes · notebook folder
python3 test/ui_gdrive.py 0.11.0   # Google Drive (API simulada · mocked API)
```

## Carpeta de llibretes · Notebook folder

**CA** · *Fitxer › Desa en una carpeta* (Chrome, Edge i Opera d'escriptori): desa automàticament `nom.gnotes.json` i els adjunts a `fitxers/`. IndexedDB continua sent la còpia de treball.
**EN** · *File › Save to a folder* (desktop Chrome, Edge, Opera): autosaves `name.gnotes.json` plus attachments in `fitxers/`. IndexedDB remains the working copy.

## Opcionals amb xarxa · Optional network features

- **Dropbox**: sincronització amb una app de Dropbox pròpia (OAuth PKCE) · sync through your own Dropbox app.
- **Google Drive**: sincronització amb un ID de client OAuth propi i el permís mínim `drive.file`, sense scripts de Google · sync with your own OAuth client ID and minimal `drive.file` scope, no Google scripts.
- **Whisper**: transcripció local; descarrega transformers.js (Apache-2.0) i el model (MIT) només amb consentiment · local transcription, downloaded only with consent.
- **YouTube**: reproductor oficial `youtube-nocookie.com`; no es descarrega cap vídeo · official embed only, no video download.

## Llicència · License

AGPL-3.0-only © SBS BiM Consulting, Jordi Subirós (`LICENSE`). Fonts IBM Plex: SIL Open Font License 1.1 (`fonts/OFL.txt`).
