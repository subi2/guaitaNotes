# guaitaNotes

**CA** · Organitzador multimodal de la suite [Guaita Apps](https://github.com/subi2): idees, notes, tasques, fitxers i processos en un **llenç continu per llibreta**, amb **safata de captura ràpida**, **singularitats** que atrauen les idees per etiqueta, **kanban**, **processos** amb passos encadenats, **vistes** per criteri i **tinta**. Un sol fitxer HTML, sense dependències externes, que funciona sense connexió. Les dades es desen al navegador (IndexedDB).

**EN** · Multimodal organiser from the Guaita Apps suite: ideas, notes, tasks, files and processes on a **continuous canvas per notebook**, with a **quick-capture inbox**, **singularities** that attract ideas by tag, a **task board**, **processes** with chained steps, **views** by criteria and **ink**. One HTML file, no external dependencies, works offline. Data stays in the browser (IndexedDB).

## Fitxers · Files

| | Català | English |
|---|---|---|
| App | `pagesCAT/guaitaNotes.html` | `pagesENG/guaitaNotes_EN.html` |
| UI moderna (prova) · Modern UI (trial) | `pagesCAT/guaitaNotes-prova_moderna.html` | `pagesENG/guaitaNotes-prova_moderna_EN.html` |
| Ajuda · Help | `pagesCAT/HLP guaitaNotes-ajuda.html` | `pagesENG/HLP guaitaNotes-help_EN.html` |

## Desenvolupament · Development

```bash
node build.js                      # out/guaitaNotes_v<versió>[_EN|-prova_moderna].html
node --test test/*.test.js         # nucli · core
python3 test/ui_test.py 0.7.0      # interfície clàssica · classic UI (Playwright)
python3 test/ui_modern.py 0.7.0    # UI moderna · modern UI
```

## Opcionals amb xarxa · Optional network features

- **Dropbox**: sincronització amb una app de Dropbox pròpia (OAuth PKCE) · sync through your own Dropbox app.
- **Whisper**: transcripció local; descarrega transformers.js (Apache-2.0) i el model (MIT) només amb consentiment · local transcription, downloaded only with consent.
- **YouTube**: reproductor oficial `youtube-nocookie.com`; no es descarrega cap vídeo · official embed only, no video download.

## Llicència · License

AGPL-3.0-only © SBS BiM Consulting, Jordi Subirós. Fonts IBM Plex: SIL Open Font License 1.1 (`fonts/OFL.txt`).
