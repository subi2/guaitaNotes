# guaitaNotes — Document de disseny

Data: 2026-12-09 · Autor del disseny: Jordi Subirós (decisions) amb Claude (propostes marcades)
Estat: **esborrany per aprovar**
Suite: Guaita Apps · Llicència: AGPL-3.0-only · Copyright: SBS BiM Consulting, Jordi Subirós

---

## 1. Intenció i per què

Jordi vol una app per organitzar **tasques, notes, idees, fitxers i processos de tasques** on:

1. **Cap idea s'escapi.** La prioritat és l'agilitat d'entrada: capturar ha de ser més ràpid que pensar on va.
2. L'entrada sigui **multimodal**: nota escrita amb el teclat, nota de veu, vídeo de YouTube, fitxers.
3. Les idees es puguin **localitzar** gràcies a diverses representacions: un **llenç espacial continu**, amb elements en posició fixa, espai no homogeni, sense referències imposades, configurable i amb **singularitats**. A més, **vistes** segons criteris de cerca o espais complementaris amb agrupacions diverses.
4. L'organització segueixi l'**estil d'una llibreta digital**: llibreta › secció › pàgina, contingut lliure a qualsevol lloc, barreja de tipus, etiquetes i cerca global.
5. Les tasques **avancin en un tauler kanban** (estil Trello).

Nom: **guaitaNotes**. Estil visual: el de **guaitaBIMup**.

## 2. Objectius, no-objectius, anti-objectius

**Objectius**
- Captura en 1 gest des de qualsevol pantalla (escriptori i mòbil).
- Un espai continu per llibreta, on les seccions i les pàgines són regions del territori.
- Singularitats que atrauen els elements quan es col·loquen. Un cop col·locats, els elements no es mouen sols.
- Navegació en arbre a l'estil llibreta. En clicar un node, la càmera vola a la regió.
- Vista kanban dels mateixos elements, sense duplicar-los.
- Processos com a plantilles de passos que generen cadenes de tasques.
- Vistes per criteri (etiqueta, tipus, estat, text) com a espais complementaris.

**No-objectius (v0.x)**
- Espai 3D. Queda per a una fase posterior.
- Col·laboració en temps real entre diverses persones.
- Resums o classificació automàtica amb IA (es pot afegir més endavant).
- Descarregar vídeos de YouTube.

**Anti-objectius (seria un fracàs encara que funcionés)**
- Que capturar obligui a decidir on va la idea abans de desar-la.
- Que els elements canviïn de lloc sense que l'usuari els mogui. Això trenca la memòria espacial.
- Que el kanban sigui una llista paral·lela que es desincronitza del llenç.
- Que una idea capturada al mòbil no arribi al llenç de l'escriptori (vegeu §10, Q1).
- Una interfície de «sticky notes» genèrica que sembli Miro, tldraw o Trello en fosc.

## 3. Restriccions (convencions Guaita)

- Un sol fitxer HTML autònom, JS pur, sense CDN, tot incrustat. Com a guaitaBIMup, s'escriu en mòduls `src/` i un `build.js` en genera el HTML únic.
- PWA amb manifest a `pagescat/` i `pageseng/`. Primer en català, i l'anglès després.
- Tema Caixetí amb la carta de colors Guaita (tokens de guaitaBIMup, §7). Fonts IBM Plex Sans i IBM Plex Mono, incrustades.
- Menús desplegables en cascada clàssics, amb totes les eines accessibles des del menú.
- Validació amb `node --check` i tests unitaris amb jsdom.
- Capçalera de llicència amb `SPDX-License-Identifier: AGPL-3.0-only`.
- Numeració: la primera versió és **0.1.0**. La segona xifra puja amb cada funcionalitat nova i la tercera queda per a correccions.
- Estructura del repo `subi2/guaitaNotes`: README en CAT i ENG, landing `index.html`, ajudes (skill guaita-ajuda-html) i icones.

## 4. Enfocaments considerats

| | Enfocament | Pros | Contres |
|---|---|---|---|
| A | Cada pàgina és un llenç infinit independent | Familiar i simple | L'espai queda trossejat. Les idees de pàgines diferents no poden estar a prop, i el palau de memòria es fragmenta |
| **B** | **Un espai continu per llibreta. Seccions i pàgines són regions. Singularitats dins del territori. Arbre que vola a la regió** | Respecta l'espai continu, la posició fixa i les singularitats, i manté la navegació de llibreta | Més complex. Cal una bona navegació (minimapa, zoom semàntic) |
| C | Un sol univers per a totes les llibretes | Màxima continuïtat | Barreja contextos, costa de mantenir àgil i és difícil d'exportar o compartir per parts |

**Triat: B, combinat amb tasques en kanban** (decisió de Jordi, 2026-12-09).

Sobre les singularitats es van considerar tres variants: regions dibuixades (estàtiques), forces només en col·locar, i camp viu. Jordi va decidir **mantenir l'espai continu i les singularitats**. *Proposta de Claude, pendent de confirmar (Q3):* forces **només en col·locar**, perquè és l'única variant compatible amb la posició fixa.

## 5. Model conceptual

```
Llibreta (un espai 2D continu)
 ├─ Regions ............ Secció ⊃ Pàgina (formes amb nom i color, niades)
 ├─ Singularitats ...... punts o zones amb criteri (etiqueta) que atrauen en col·locar
 ├─ Elements ........... text · veu · vídeo YouTube · enllaç · fitxer · imatge
 │                       posició fixa (x,y) o «a la safata» (sense posició)
 │                       pot ser tasca: estat, data, subtasques
 ├─ Enllaços ........... fletxes entre elements (relació, seqüència de procés)
 ├─ Columnes kanban .... configurables per llibreta (per defecte: Per fer, En curs, Fet)
 ├─ Plantilles de procés  passos ordenats que creen cadenes de tasques enllaçades
 └─ Vistes desades ..... criteri + disposició (kanban, agrupació, llista)
Safata d'entrada (global, per a totes les llibretes)
```

**Esquema de dades (proposta de Claude):**

- `Llibreta {id, nom, color, camera{x,y,zoom}, columnes[], creada, modificada}`
- `Regio {id, llibretaId, pareId|null, tipus:'seccio'|'pagina', nom, color, forma:{tipus:'rect'|'poligon', punts[]}, ordre}`
- `Singularitat {id, llibretaId, nom, pos{x,y}, radi, intensitat, criteri:{etiquetes[], tipus[]}}`
- `Element {id, llibretaId|null, tipus, pos{x,y}|null, mida{w,h}, contingut, etiquetes[], tasca|null, creat, modificat}`
  - `tasca {estat:columnaId, data|null, ordreKanban, subtasques[{text,fet}], procesId|null, pas|null}`
  - contingut per tipus: `text{md}`, `veu{blobId, durada, transcripcio|null}`, `video{url, videoId, inici_s, titol, miniaturaUrl}`, `enllac{url, titol}`, `fitxer{blobId|handle, nom, mime, mida}`, `imatge{blobId, w, h}`
- `Enllac {id, origen, desti, tipus:'relacio'|'sequencia'}`
- `PlantillaProces {id, nom, passos[{text, etiquetes[]}]}`
- `Vista {id, nom, criteri, disposicio:'kanban'|'grups'|'llista', agruparPer}`
- Emmagatzematge: IndexedDB (metadades i blobs). Exportació i importació a un fitxer propi `.gnotes.json` amb els blobs en base64.

## 6. Comportament

### 6.1 Captura (la prioritat)
- **Barra de captura** sempre a mà: drecera global dins l'app `N` (escriure), `V` (veu) i `Ctrl+V` (enganxar URL, imatge o fitxer). La detecció és automàtica: si s'enganxa un enllaç de YouTube es crea un element vídeo, una URL crea un enllaç, una imatge crea un element imatge.
- **Arrossegar i deixar anar** fitxers sobre l'app.
- **Mòbil (PWA):** pantalla d'obertura «Captura» amb botons grans: Escriu, Veu, Enllaç, Foto, Fitxer. Un toc i ja està desat.
- Tot el que es captura va a la **Safata** (sense posició), tret que es capturi directament sobre el llenç (doble clic en un punt buit: l'element es crea allà).
- **Veu:** enregistrament amb MediaRecorder. La transcripció és opcional, amb el motor Whisper de guaitaEscolta (mateixa pantalla de consentiment abans de descarregar el model). La nota de veu és útil sense transcripció.
- **YouTube:** es desa l'URL, l'ID, un instant d'inici opcional i el títol si l'usuari l'escriu o enganxa. La reproducció es fa amb l'iframe oficial `youtube-nocookie.com`. No es descarrega res.

### 6.2 Col·locació i singularitats
- Des de la safata, l'element s'arrossega al llenç o rep **«Col·loca»**. Si les etiquetes coincideixen amb el criteri d'una singularitat, l'app en proposa la posició: el primer buit lliure en una espiral al voltant de la singularitat.
- En arrossegar manualment a prop d'una singularitat coincident hi ha una atracció suau (imant). Amb `Alt` es desactiva.
- **Un cop deixat, l'element no es mou sol mai.** Si canvien les singularitats o les etiquetes, no es recol·loca res. Hi ha una ordre explícita «Reubica cap a la singularitat» per a una selecció.
- Les singularitats es dibuixen amb **isolínies** (corbes de nivell) que mostren el seu radi d'influència (§7).

### 6.3 Regions (seccions i pàgines)
- Es dibuixen com a rectangles o polígons amb nom. Una pàgina és dins d'una secció.
- L'arbre de l'esquerra reflecteix la jerarquia. En clicar-hi, la càmera vola a la regió i l'ajusta a pantalla.
- Un element pertany a la regió que el conté (calculat, no desat). Moure una regió no mou els seus elements, tret que s'arrossegui amb `Maj` (moure amb contingut).

### 6.4 Zoom semàntic i navegació
- De lluny es veuen les regions i els noms de les singularitats. A mig zoom, els títols dels elements. D'a prop, el contingut sencer (text, reproductor, forma d'ona).
- Minimapa a la cantonada. Panoràmica amb espai i arrossegar o el botó del mig. Zoom amb la roda o pessic.
- «Torna on era»: historial de càmera (endavant i enrere).

### 6.5 Tasques i kanban
- Qualsevol element es pot convertir en tasca (menú contextual o `T`). Al llenç mostra un marcador d'estat discret.
- **Vista Kanban** (pestanya): columnes de la llibreta. Filtres per regió, etiqueta o procés. Arrossegar una targeta canvia l'estat. L'element del llenç conserva la seva posició.
- Des d'una targeta, «Mostra al llenç» vola a l'element.

### 6.6 Processos
- Plantilla = llista ordenada de passos. «Inicia procés» en un punt del llenç crea N tasques enllaçades en seqüència (fletxes) i disposades en línia en aquell punt.
- Al kanban, les tasques d'un procés porten el nom i el número de pas. Un pas pot marcar-se com a bloquejat fins que l'anterior sigui a «Fet» (opcional per plantilla).

### 6.7 Vistes per criteri
- Una vista = criteri (etiquetes, tipus, estat, text, regió) + disposició: **kanban**, **grups** (un espai complementari on els elements s'apleguen en clústers per un camp) o **llista**.
- Les vistes són lectures, no còpies: editar un element des d'una vista l'edita a tot arreu.
- Cerca global (`Ctrl+K`) a totes les llibretes. Els resultats es poden obrir en una vista nova.

## 7. Disseny visual (pla de frontend-design)

**Direcció fixada pel brief:** estil guaitaBIMup (tema Caixetí, tokens Guaita, IBM Plex, menús en cascada, barres amb ideogrames, firma SBS a la barra inferior, versió a la barra de títol). Es respecta al peu de la lletra.

**Tokens base (de `guaitaBIMup/src/style.css`):**

| Token | Hex | Ús |
|---|---|---|
| `--ink` | `#0E1116` | Fons del llenç i de l'app |
| `--panel` / `-2` / `-3` | `#171B21` / `#1E232B` / `#252B34` | Capçalera, panells, estats de hover |
| `--line` | `#2A313B` | Vores, límits de regió |
| `--txt` / `--dim` | `#E7EAEE` / `#8B939F` | Text, text secundari |
| `--accent` / `--accent-ink` | `#D6FB41` / `#1A2000` | Selecció, focus, acció principal |
| `--sel` | `#2A3312` | Fons de selecció |
| `--warn` / `--danger` | `#FFB546` / `#FF5E5E` | Vençuda / error |
| `--lvl` / `--grd` | `#0E7C86` / `#A3157F` | Reutilitzats com a colors de regió |

**Paleta de regions (proposta):** 8 tons apagats derivats de `--lvl`, `--grd` i neutres, amb lluminositat baixa per no competir amb l'accent. L'accent àcid queda reservat a selecció i focus, mai a una regió.

**Tipografia:** IBM Plex Sans per a la interfície i el contingut. IBM Plex Mono per a versió, dates, comptadors i dreceres (com a BIMup). Escala modular 1,2 sobre 13 px: 11 · 13 · 15,6 · 18,7 · 22,5. Noms de regió en Plex Sans 600, amb mida lligada al zoom, de manera que de lluny actuen com a rètols de plànol.

**Disposició:**

```
┌ ▦ guaitaNotes 0.1.0 │ Fitxer Edita Insereix Vista Tasques Eines Ajuda │ [cerca Ctrl+K]   SBS ┐
├──────────┬──────────────────────────────────────────────────────────────┬─────────────┤
│ Llibretes│  ┌─ Secció «Cursos BIM» ────────────────┐       ((( ◉ SBS )))  │ Safata (4)  │
│ ▸ SBS    │  │ ┌ Pàgina «Tema 3» ┐   ▶ vídeo        │      isolínies      │ ▢ nota      │
│ ▾ ETSAB  │  │ │ ▍nota  ▍🎙 0:42 │   ☐ tasca→☐→☐    │                     │ 🎙 veu 0:12  │
│   Cursos │  │ └─────────────────┘                  │                     │ ▶ YouTube   │
│   Tema 3 │  └──────────────────────────────────────┘          ┌minimapa┐ │ ─────────── │
│ ▸ Guaita │  [Llenç] [Kanban] [Vista: «urgent»]                 └────────┘ │ Propietats  │
├──────────┴──────────────────────────────────────────────────────────────┴─────────────┤
│ zoom 62 % · regió: Tema 3 · 214 elements                           SBS BiM Consulting │
└──────────────────────────────────────────────────────────────────────────────────────┘
```
- Barra d'eines lateral amb ideogrames (selecciona, panoràmica, text, veu, enllaç, regió, singularitat, enllaç entre elements, procés), igual que les columnes de BIMup.
- Panells acoblables com a BIMup: Safata/Propietats a la dreta, arbre a l'esquerra. Tots dos es poden ocultar.
- Text alineat a l'esquerra a tot arreu.
- Mòbil: arbre i safata en calaixos, i pantalla «Captura» per defecte en obrir la PWA.

**Principis (el que fa única aquesta app):**
1. **El llenç és un plànol, no un tauler de post-its.** Les regions es dibuixen com a recintes de planta, amb límit de 1 px, nom rotulat i farciment molt tènue. Els elements són **fitxes** amb una barra vertical de color pel tipus, vora fina i radi de 4 px, sense ombres decoratives. No hi ha quadrícula de punts: el brief diu «sense referències».
2. **Una sola audàcia: les isolínies de les singularitats.** Cada singularitat es dibuixa com un camp de corbes de nivell concèntriques i deformades (com en un topogràfic), amb el color de la seva etiqueta. És l'únic element expressiu de la interfície. Tota la resta és sòbria, com a BIMup.
3. **Mateix objecte, moltes lectures.** La fitxa del llenç i la targeta del kanban són el mateix component en dues densitats.
4. **Moviment només com a resposta:** vol de càmera en clicar l'arbre (≤ 400 ms, amb ease-out) i l'element que «cau» cap a la singularitat en col·locar-lo. Es respecta `prefers-reduced-motion`.

**Revisió del pla contra el brief:** el pla genèric per a una «app de notes amb llenç infinit» seria fons amb quadrícula de punts, post-its arrodonits amb ombra, cards kanban de SaaS i una barra flotant central. S'han revisat tres punts:
- La quadrícula s'elimina perquè contradiu «sense referències».
- Els post-its es canvien per fitxes tècniques amb barra de tipus, en el vocabulari de plànol de BIMup.
- La barra flotant central es canvia per menús en cascada i barres laterals amb ideogrames, que és la convenció de Jordi.

El fons fosc amb accent àcid és un tret genèric, però aquí és la marca de la suite i el brief el demana explícitament.

**Textos (veu de la interfície):** verbs plans i en català, en minúscula inicial. Botons que diuen exactament què fan («Col·loca», «Inicia procés», «Mostra al llenç»). Els estats buits conviden a actuar: la safata buida diu «Res pendent de col·locar. Prem N per capturar una idea».

## 8. Aspectes legals

- **YouTube:** només enllaç, miniatura i iframe oficial (Condicions del servei i Termes de l'API de YouTube). No hi ha descàrrega ni extracció d'àudio. S'usa `youtube-nocookie.com` per privadesa. La miniatura es carrega de `i.ytimg.com` i no es desa al fitxer. *Proposta.*
- **Estil «llibreta digital»:** la jerarquia llibreta › secció › pàgina i el kanban són idees d'ús lliure. No es pot fer servir «OneNote», «Trello» ni les seves icones o aspecte als textos, l'ajuda o el README (mateix criteri que amb «ViewCube» a BIMup).
- **Whisper:** el model és de llicència MIT i el runtime s'ha de verificar en reutilitzar-lo de guaitaEscolta. Cal mantenir l'avís de tercers.
- **IBM Plex:** SIL Open Font License 1.1. Cal incloure-la a l'avís de tercers.

## 9. Què decideix el constructor

- Motor de render del llenç: DOM amb transformacions CSS, o Canvas per a les isolínies i DOM per a les fitxes. *Recomanat:* híbrid.
- Algorisme de les isolínies (camp escalar per singularitat i marching squares en baixa resolució).
- Índex espacial per al culling (quadtree o graella).
- Format concret de `.gnotes.json` i migracions (tot i que Jordi no vol migracions de versions mai desplegades).
- Detall de dreceres de teclat no esmentades.

## 10. Decisions de Jordi (2026-12-10)

1. **Sincronització mòbil ↔ escriptori: Google Drive / Dropbox (opció b).** *Decisió de Claude dins d'aquesta opció:* primer **Dropbox amb OAuth PKCE** en JS pur. No necessita cap SDK ni script extern, i l'usuari hi posa la *App key* de la seva pròpia app de Dropbox. Google Drive queda per a més endavant, perquè exigeix carregar el script de Google Identity Services, que trenca la regla de no dependre de CDN. Mentrestant, l'exportació i la importació `.gnotes.json` sempre són disponibles.
2. **Primera versió 0.1.0.** Fases:
   - 0.1.0: nucli (captura, safata, llenç continu amb regions, singularitats, kanban, cerca);
   - 0.2.0: processos;
   - 0.3.0: vistes per criteri;
   - 0.4.0: transcripció Whisper i sincronització Dropbox;
   - 0.5.0: tinta.
   Les versions es lliuren concatenades i acumulatives, en mode objectiu: Claude pren les decisions senzilles.
3. **Singularitats: forces només en col·locar (confirmat).** A més, el **fons del llenç és seleccionable per llibreta**: *net* (sense referències, per defecte), *quadrícula* i *línies* (pautat horitzontal). A més, el fons es pot posar en mode clar (paper blanc) o fosc.

**Estat: aprovat per Jordi.**
