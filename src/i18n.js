// ---- idioma (0.6): la interfície s'escriu en català i, a la versió anglesa, es tradueix al DOM ----
const I18N = { D: {
  // capçalera, panells, barres
  'Cerca a totes les llibretes': 'Search all notebooks', 'Llibretes': 'Notebooks', 'Llibreta nova': 'New notebook', 'Safata': 'Inbox', 'Propietats': 'Properties',
  'Llenç': 'Canvas', 'Kanban': 'Board', 'Desa': 'Save', 'Veu': 'Voice', 'Fitxer': 'File', 'Atura': 'Stop', 'Foto': 'Photo', 'Enganxa': 'Paste',
  'Escriu una idea o enganxa un enllaç. Enter desa, Maj+Enter fa un salt de línia.': 'Write an idea or paste a link. Enter saves, Shift+Enter adds a line.',
  'Desa a la safata (Enter)': 'Save to inbox (Enter)', 'Nota de veu (V)': 'Voice note (V)', 'Afegeix fitxers': 'Add files', 'Col·loca-ho tot a la llibreta actual': 'Place everything in the current notebook',
  'Minimapa: clica per anar-hi': 'Minimap: click to go there', 'Res pendent de col·locar. Prem': 'Nothing waiting to be placed. Press', 'per capturar una idea.': 'to capture an idea.',
  'Col·loca': 'Place', 'Selecciona un element, una regió o una singularitat per veure\'n les propietats.': 'Select an element, a region or a singularity to see its properties.',
  'Singularitats': 'Singularities', 'Vistes': 'Views', 'safata': 'inbox', 'tasca': 'task',
  // eines
  'Selecciona (1 o Esc)': 'Select (1 or Esc)', 'Mou la vista (H o espai)': 'Pan (H or space)', 'Nota de text (doble clic al llenç)': 'Text note (double-click the canvas)',
  'Regió: secció o pàgina (R)': 'Region: section or page (R)', 'Singularitat (S)': 'Singularity (S)', 'Enllaça dos elements (L)': 'Link two elements (L)',
  'Inicia un procés aquí (P)': 'Start a process here (P)', 'Llapis (D)': 'Pen (D)', 'Goma: esborra dibuixos (E)': 'Eraser: delete drawings (E)',
  'Ajusta-ho tot a pantalla (Maj+1)': 'Fit everything (Shift+1)',
  'Arrossega per dibuixar una regió. Dins d\'una secció serà una pàgina.': 'Drag to draw a region. Inside a section it becomes a page.',
  'Clica on vulguis posar la singularitat.': 'Click where you want the singularity.', 'Clica l\'element d\'origen i després el de destí.': 'Click the source element, then the target.',
  'Clica on vulguis escriure.': 'Click where you want to write.', 'Clica on vols començar el procés.': 'Click where the process should start.',
  'Dibuixa. Els traços seguits s\'agrupen en un mateix dibuix.': 'Draw. Consecutive strokes are grouped into one drawing.', 'Clica un traç per esborrar-lo.': 'Click a drawing to delete it.',
  // menús
  'Fitxer ': 'File', 'Edita': 'Edit', 'Insereix': 'Insert', 'Vista': 'View', 'Tasques': 'Tasks', 'Eines': 'Tools', 'Ajuda': 'Help',
  'Reanomena la llibreta…': 'Rename notebook…', 'Color de la llibreta…': 'Notebook colour…', 'Elimina la llibreta…': 'Delete notebook…', 'Exporta (.gnotes.json)': 'Export (.gnotes.json)', 'Importa…': 'Import…',
  'Desfés': 'Undo', 'Refés': 'Redo', 'Selecciona-ho tot': 'Select all', 'Elimina la selecció': 'Delete selection', 'Converteix en tasca / treu-la': 'Make task / unmake', 'Torna a la safata': 'Back to inbox',
  'Nota de text': 'Text note', 'Nota de text al llenç': 'Text note on canvas', 'Nota de veu': 'Voice note', 'Fitxers…': 'Files…', 'Regió (secció o pàgina)': 'Region (section or page)', 'Singularitat': 'Singularity', 'Enllaç entre elements': 'Link between elements',
  'Ajusta-ho tot a pantalla': 'Fit everything', 'Torna on era': 'Go back', 'Endavant': 'Forward', 'Apropa': 'Zoom in', 'Allunya': 'Zoom out', 'Fons del llenç': 'Canvas background',
  'Net (sense referències)': 'Blank (no references)', 'Quadrícula': 'Grid', 'Línies': 'Lines', 'Fosc': 'Dark', 'Clar (paper blanc)': 'Light (white paper)',
  'Panell de llibretes': 'Notebooks panel', 'Panell de safata': 'Inbox panel', 'Minimapa': 'Minimap', 'Pantalla de captura': 'Capture screen', 'Obre el kanban': 'Open the board',
  'Selecciona': 'Select', 'Mou la vista': 'Pan', 'Regió': 'Region', 'Enllaç': 'Link', 'Reubica cap a la singularitat': 'Relocate towards singularity',
  'Dreceres de teclat': 'Keyboard shortcuts', 'Avisos legals i de tercers': 'Legal and third-party notices', 'Quant a guaitaNotes': 'About guaitaNotes',
  'Inicia un procés…': 'Start a process…', 'Plantilles de procés…': 'Process templates…', 'Procés': 'Process', 'Vistes desades': 'Saved views', 'Vista nova…': 'New view…', '(cap)': '(none)',
  'Transcriu la nota de veu seleccionada': 'Transcribe selected voice note', 'Opcions de transcripció…': 'Transcription options…', 'Sincronitza amb Dropbox': 'Sync with Dropbox', 'Configura Dropbox…': 'Set up Dropbox…',
  'Llapis': 'Pen', 'Goma': 'Eraser', 'Opcions del llapis…': 'Pen options…', 'Dibuix a mà': 'Hand drawing', 'Tema de la interfície': 'Interface theme', 'Pantalla d\'inici': 'Start screen', 'Idioma': 'Language',
  // fitxes i tipus
  'Text': 'Text', 'Vídeo': 'Video', 'Imatge': 'Image', 'Tinta': 'Ink', 'Dibuix': 'Drawing', 'Nota buida': 'Empty note', 'Per fer': 'To do', 'En curs': 'In progress', 'Fet': 'Done',
  'Mostra al llenç': 'Show on canvas', 'A la safata': 'In inbox', 'Reprodueix': 'Play', 'Redimensiona': 'Resize', 'Estat de la tasca': 'Task status',
  // propietats
  'Títol': 'Title', 'Comença a': 'Starts at', 'URL': 'URL', 'Transcripció': 'Transcript', 'Transcriu amb Whisper': 'Transcribe with Whisper', 'Encara no hi ha transcripció': 'No transcript yet',
  'Etiquetes': 'Tags', 'separades per comes': 'comma separated', 'Tasca': 'Task', 'és una tasca': 'is a task', 'Estat': 'Status', 'Data': 'Date', 'Subtasques': 'Subtasks', '+ subtasca': '+ subtask',
  'Elimina': 'Delete', 'Secció': 'Section', 'Pàgina': 'Page', 'Nom': 'Name', 'Tipus': 'Type', 'Color': 'Colour', 'Posició': 'Position', 'Mida': 'Size', 'Ajusta a pantalla': 'Fit to screen',
  'Arrossega el nom per moure-la. Amb Maj, s\'hi mou també el contingut. El quadradet de la cantonada la redimensiona.': 'Drag the name to move it. With Shift its content moves too. The corner handle resizes it.',
  'Atrau': 'Attracts', 'etiquetes': 'tags', 'Radi': 'Radius', 'Intensitat': 'Strength', 'Reubica-hi les seleccionades': 'Relocate selected here',
  'Atrau les idees amb aquestes etiquetes quan les col·loques. Un cop col·locades, no les mou mai.': 'Attracts ideas with these tags when you place them. Once placed, it never moves them.',
  'seleccionats': 'selected', 'Descripció': 'Description', 'Peu': 'Caption', 'Gira 90°': 'Rotate 90°', 'Velocitat': 'Speed', 'Substitueix el fitxer…': 'Replace file…', 'Obre': 'Open', 'Notes del vídeo': 'Video notes',
  'Afegeix una nota en aquest instant': 'Add a note at this moment', 'Color de la fitxa': 'Card colour', 'Gruix': 'Width', 'Format': 'Format', 'Negreta': 'Bold', 'Cursiva': 'Italic', 'Títol de secció': 'Heading', 'Llista': 'List', 'Llista de verificació': 'Checklist',
  // kanban i vistes
  'Regió ': 'Region', 'Totes': 'All', 'Etiqueta': 'Tag', 'totes': 'all', 'Tots': 'All', '+ Columna': '+ Column', 'Arrossega tasques aquí': 'Drag tasks here', 'Elimina la columna': 'Delete column', 'Columna de tasques fetes': 'Done column', 'Marca com a columna de fetes': 'Mark as done column', 'Doble clic per reanomenar': 'Double-click to rename',
  'text': 'text', 'Tots els tipus': 'All types', 'Qualsevol estat': 'Any status', 'Pendent': 'Pending', 'Totes les llibretes': 'All notebooks', 'Qualsevol regió': 'Any region', 'Disposició': 'Layout', 'Agrupa per': 'Group by', 'Grups': 'Groups', 'Llista ': 'List', 'Llibreta': 'Notebook',
  'Reanomena': 'Rename', 'Elimina la vista': 'Delete view', 'Cap element compleix aquest criteri. Afluixa algun filtre de la barra.': 'No element matches. Loosen a filter in the bar.',
  // diàlegs
  'Cancel·la': 'Cancel', 'D\'acord': 'OK', 'Tanca': 'Close', 'Cerca': 'Search', 'Paraules, #etiqueta, URL…': 'Words, #tag, URL…', 'Obre com a vista': 'Open as view', 'Cap resultat. Prova amb menys paraules.': 'No results. Try fewer words.',
  'Secció nova': 'New section', 'Pàgina nova': 'New page', 'Singularitat nova': 'New singularity', 'Atrau les etiquetes': 'Attracts tags', 'p. ex. sbs, urgent': 'e.g. sbs, urgent',
  'Les idees amb aquestes etiquetes es col·loquen a prop de la singularitat. Un cop col·locades, ja no es mouen soles.': 'Ideas with these tags are placed near the singularity. Once placed, they never move on their own.',
  'Reanomena la regió': 'Rename region', 'Reanomena la llibreta': 'Rename notebook', 'Color de la llibreta': 'Notebook colour', 'Color (hex)': 'Colour (hex)', 'Eliminar la llibreta': 'Delete notebook', 'Eliminar la columna': 'Delete column', 'Eliminar la vista': 'Delete view',
  'Columna nova': 'New column', 'Reanomena la columna': 'Rename column', 'Vista nova': 'New view', 'Nom de la vista': 'View name', 'Reanomena la vista': 'Rename view', 'Importar': 'Import', 'Substitueix': 'Replace', 'No s\'ha pogut importar': 'Could not import',
  'El fitxer no és una còpia de guaitaNotes vàlida. Les teves dades actuals no han canviat.': 'The file is not a valid guaitaNotes backup. Your current data has not changed.',
  'Inicia un procés': 'Start a process', 'Plantilla': 'Template', 'Nom d\'aquesta instància': 'Name of this instance', 'p. ex. Curs BIM de primavera': 'e.g. Spring BIM course', 'Inicia': 'Start',
  'Es crearan les tasques en línia al llenç, enllaçades en ordre, a la primera columna del kanban.': 'Tasks will be created in a row on the canvas, linked in order, in the first board column.',
  'Plantilles de procés': 'Process templates', 'Cap plantilla encara.': 'No templates yet.', 'Nom de la plantilla': 'Template name', 'Passos, un per línia (#etiqueta opcional)': 'Steps, one per line (optional #tag)',
  'Cada pas espera que l\'anterior estigui fet': 'Each step waits for the previous one to be done', 'Desa la plantilla': 'Save template',
  'Sincronització amb Dropbox': 'Dropbox sync', 'App key': 'App key', 'Connecta': 'Connect', 'Desconnecta': 'Disconnect', 'Sincronitza ara': 'Sync now',
  'Transcripció de veu amb Whisper': 'Voice transcription with Whisper', 'Model': 'Model', 'Català': 'Catalan', 'Castellà': 'Spanish', 'Anglès': 'English', 'Detecta\'l': 'Detect it',
  'Transcriu automàticament les notes de veu noves': 'Automatically transcribe new voice notes', 'Accepta i descarrega': 'Accept and download', 'No s\'ha pogut transcriure': 'Could not transcribe',
  'Amb un llapis digital, dibuixa sense canviar d\'eina': 'With a stylus, draw without switching tools', 'Obre l\'app': 'Open the app', 'Desa a la safata': 'Save to inbox',
  'Escriu o enganxa aquí. #etiqueta per classificar': 'Write or paste here. #tag to classify', 'La safata és buida': 'The inbox is empty',
  // toasts
  'Desat a la safata': 'Saved to inbox', 'Afegit al llenç': 'Added to canvas', 'Desfet': 'Undone', 'Refet': 'Redone', 'No hi ha res per desfer': 'Nothing to undo', 'No hi ha res per refer': 'Nothing to redo',
  'Convertit en tasca': 'Made into a task', 'Ja no és una tasca': 'No longer a task', 'Selecciona un element': 'Select an element', 'Tornat a la safata': 'Back in inbox', 'Exportat': 'Exported', 'Importat': 'Imported',
  'Col·locat al centre de la vista': 'Placed at the centre of the view', 'Ara clica l\'element de destí': 'Now click the target element', 'Ja estan enllaçats': 'Already linked',
  'Aquest pas espera que l\'anterior estigui fet': 'This step waits for the previous one', 'Cal com a mínim una llibreta': 'At least one notebook is needed', 'Cal com a mínim una columna': 'At least one column is needed',
  'No es pot fer servir el micròfon: cal donar-hi permís': 'The microphone cannot be used: permission is needed', 'Aquest navegador no pot enregistrar àudio': 'This browser cannot record audio',
  'Enregistrant… prem V o el botó per aturar': 'Recording… press V or the button to stop', 'És a la safata, pendent de col·locar': 'It is in the inbox, waiting to be placed',
  'Plantilla desada': 'Template saved', 'Cal un nom per a la plantilla': 'The template needs a name', 'Cal com a mínim un pas': 'At least one step is needed', 'Encara no hi ha cap plantilla de procés': 'There are no process templates yet',
  'Dropbox connectat': 'Dropbox connected', 'Dropbox desconnectat': 'Dropbox disconnected', 'Sincronitzat amb Dropbox': 'Synced with Dropbox', 'Sincronitzant…': 'Syncing…', 'Cal l\'App key': 'The App key is needed',
  'Transcrivint…': 'Transcribing…', 'Transcripció feta': 'Transcript done', 'No s\'ha detectat veu': 'No speech detected', 'Selecciona una nota de veu': 'Select a voice note', 'Enganxa-ho al quadre de text': 'Paste it into the text box',
  'Selecciona elements del llenç': 'Select canvas elements', 'Cap element coincideix amb una singularitat': 'No element matches a singularity', 'No hi ha cap element amb aquestes etiquetes': 'No element has these tags',
  // inici
  'Captura ràpida': 'Quick capture', 'Importa una còpia': 'Import a backup', 'Connecta Dropbox': 'Connect Dropbox', 'Mostra-la en obrir': 'Show at start', 'Comença': 'Start',
  'Captura idees, organitza-les en un llenç i fes avançar les tasques.': 'Capture ideas, arrange them on a canvas and move tasks forward.',
  'Tot es desa en aquest navegador: res no surt de l\'ordinador si no ho demanes.': 'Everything is stored in this browser: nothing leaves your computer unless you ask.',
  'Escriu, grava o enganxa. Va a la safata.': 'Write, record or paste. It goes to the inbox.', 'Un territori continu per a un projecte.': 'A continuous territory for a project.',
  'Recupera un fitxer .gnotes.json.': 'Restore a .gnotes.json file.', 'Mòbil i ordinador, sincronitzats.': 'Phone and computer, in sync.',
  'Regions, singularitats i enllaços.': 'Regions, singularities and links.', 'Les tasques avancen per columnes.': 'Tasks move across columns.', 'Plantilles de passos encadenats.': 'Templates of chained steps.', 'Els elements agrupats per criteri.': 'Elements grouped by criteria.',
  'Processos': 'Processes', 'Blanc': 'White', 'Grafit': 'Graphite', 'Blau nit': 'Night blue', 'Gris clar': 'Light grey', 'Paper': 'Paper', 'Color del paper…': 'Paper colour…', 'Color del paper': 'Paper colour', 'Color del paper del llenç': 'Canvas paper colour', 'Un altre color': 'Another colour',
  'El paper és de cada llibreta i és independent del tema de la interfície: pots tenir la interfície fosca amb el llenç blanc.': 'Paper belongs to each notebook and is independent of the interface theme: you can have a dark interface with a white canvas.',
  'Text solt al llenç': 'Loose text on canvas', 'Text solt / en caixa': 'Loose / boxed text', 'Text solt': 'Loose text', 'Solt': 'Loose', 'En caixa': 'Boxed', 'Caixa': 'Box', 'text solt, sense caixa': 'loose text, no box', 'Text solt, sense caixa': 'Loose text, no box', 'Text en caixa': 'Boxed text', 'Selecciona una nota de text': 'Select a text note',
  'Format': 'Format', 'Lliure': 'Free', 'Horitzontal': 'Landscape', 'Vertical': 'Portrait', 'Escala': 'Scale', 'Imprimeix la regió': 'Print region', 'Imprimeix': 'Print', 'Imprimeix la regió seleccionada': 'Print selected region', 'Selecciona una regió': 'Select a region', 'Alt+doble clic': 'Alt+double-click', 'Sincronitza ara': 'Sync now', 'Sincronitza amb Google Drive': 'Sync with Google Drive', 'Configura Google Drive…': 'Set up Google Drive…', 'Sincronització amb Google Drive': 'Google Drive sync', 'ID de client': 'Client ID', 'Entra': 'Sign in', 'Sincronització': 'Sync', 'Tria on vols sincronitzar les llibretes.': 'Choose where to sync your notebooks.',
  'Google Drive: torna a entrar': 'Google Drive: sign in again', 'Google Drive: error': 'Google Drive: error', 'Google Drive connectat': 'Google Drive connected', 'Google Drive desconnectat': 'Google Drive disconnected', 'Sincronitzat amb Google Drive': 'Synced with Google Drive', 'Cal l\'ID de client': 'The client ID is needed',
  'La sessió de Google Drive ha caducat: torna a entrar': 'The Google Drive session expired: sign in again', 'L\'ID de client ha d\'acabar en .apps.googleusercontent.com': 'The client ID must end in .apps.googleusercontent.com', 'Google Drive: resposta d\'autorització no vàlida': 'Google Drive: invalid authorisation response', 'Sincronitza (Ctrl+S)': 'Sync (Ctrl+S)', 'Desa en una carpeta…': 'Save to a folder…', 'Carpeta de llibretes…': 'Notebook folder…', 'Reconnecta la carpeta': 'Reconnect folder', 'Carpeta de llibretes': 'Notebook folder', 'Carpeta': 'Folder', 'Desa ara': 'Save now', 'Tria la carpeta': 'Choose folder', 'Tria una altra carpeta': 'Choose another folder', 'Reconnecta': 'Reconnect',
  'Nom de la còpia': 'Copy name', 'Nom del fitxer (sense extensió)': 'File name (no extension)', 'Desar en una carpeta': 'Save to a folder', 'Carpeta: cal permís': 'Folder: permission needed', 'Carpeta: error': 'Folder: error', 'Canvis pendents de desar…': 'Changes pending…', 'Desat a': 'Saved to', 'Carpeta reconnectada': 'Folder reconnected', 'Desat a la carpeta': 'Saved to folder',
  'Carpeta desconnectada. Les dades continuen en aquest navegador.': 'Folder disconnected. Data stays in this browser.', 'S\'han incorporat canvis fets en un altre lloc': 'Changes made elsewhere have been merged', 'El fitxer de la carpeta no és vàlid: es manté la còpia del navegador': 'The folder file is not valid: the browser copy is kept',
  'Les dades també es continuen desant en aquest navegador. Si la carpeta és dins de Dropbox, OneDrive o Google Drive d\'escriptori, se sincronitzarà sola amb altres ordinadors.': 'Data is also still saved in this browser. If the folder is inside desktop Dropbox, OneDrive or Google Drive, it will sync to other computers by itself.',
  'Tria una carpeta de l\'ordinador i un nom. guaitaNotes hi desarà automàticament un fitxer .gnotes.json i els adjunts.': 'Choose a folder on your computer and a name. guaitaNotes will automatically save a .gnotes.json file and the attachments there.', 'Clàssica': 'Classic', 'Moderna': 'Modern', 'Interfície': 'Interface', 'Clàssica (menús)': 'Classic (menus)', 'Moderna (cinta d\'eines)': 'Modern (ribbon)', 'UI clàssica': 'Classic UI', 'Interfície clàssica amb menús': 'Classic interface with menus', 'Interfície moderna amb cinta d\'eines': 'Modern interface with ribbon', 'Gravetat de les singularitats': 'Singularity gravity', 'Isolínies': 'Contour lines', 'Gravetat': 'Gravity', 'Singularitats (sense gravetat)': 'Singularities (no gravity)', 'Com el punt': 'Same as point', 'Color de les isolínies': 'Contour line colour',
  'Gravetat: activa o desactiva l\'atracció': 'Gravity: turn attraction on or off', 'Mostra o amaga les isolínies': 'Show or hide contour lines', 'Gravetat activada: les singularitats atrauen les idees': 'Gravity on: singularities attract ideas', 'Disposició lliure: les singularitats no atrauen': 'Free layout: singularities do not attract',
  'Isolínies amagades': 'Contour lines hidden', 'Isolínies visibles': 'Contour lines visible', 'Isolínies activades: es veuran quan hi hagi gravetat': 'Contour lines on: shown when gravity is on',
  'Aquesta llibreta és de disposició lliure: la singularitat no atrau. Activa la gravetat al menú Vista.': 'This notebook has a free layout: the singularity does not attract. Turn gravity on in the View menu.', 'Escriu': 'Write', 'Grava': 'Record', 'Fitxers': 'Files', 'Col·loca-ho tot': 'Place all', 'Torna-hi': 'Return', 'Al llenç': 'On canvas', 'Nota': 'Note', 'Espai': 'Space', 'Plantilles': 'Templates',
  'Selecció': 'Selection', 'Fes tasca': 'Make task', 'Treu tasca': 'Unmake task', 'Etiqueta ': 'Tag', 'Reubica': 'Relocate', 'Nova': 'New', 'Troba': 'Find', 'Mode': 'Mode', 'Zoom': 'Zoom', 'Ajusta': 'Fit', 'On era': 'Back', 'Net': 'Blank', 'Aspecte': 'Look', 'Panells': 'Panels', 'Clar': 'Light',
  'Còpia': 'Backup', 'Exporta': 'Export', 'Importa': 'Import', 'Núvol': 'Cloud', 'Sincronitza': 'Sync', 'Transcriu': 'Transcribe', 'Dreceres': 'Shortcuts', 'Avisos': 'Notices', 'Què vols fer?': 'What do you want to do?', 'Paleta d\'ordres (Ctrl+K)': 'Command palette (Ctrl+K)',
  'Edita ': 'Edit', 'Enllaça': 'Link', 'Reubica-hi': 'Relocate here', 'Nota aquí': 'Note here', 'Procés aquí': 'Process here', 'Dibuixa': 'Draw', 'Accions': 'Actions', 'Cerca idees o escriu una acció: «procés», «fons», «exporta»…': 'Search ideas or type an action: «process», «background», «export»…',
  'Clic dret': 'Right-click', 'Menú radial al llenç o sobre un element': 'Radial menu on canvas or on an element', 'Cerca idees i accions': 'Search ideas and actions', 'Mou (H)': 'Pan (H)', 'Nota ': 'Note', 'Dibuix (D)': 'Drawing (D)', 'Goma (E)': 'Eraser (E)', 'Regió (R)': 'Region (R)', 'Enllaç (L)': 'Link (L)', 'Procés (P)': 'Process (P)', 'Selecciona (1)': 'Select (1)',
  'Escriu una idea (N)': 'Write an idea (N)', 'Foto o imatge': 'Photo or image', 'Etiqueta la selecció': 'Tag selection', 'Elimina (Supr)': 'Delete (Del)', 'Vista nova': 'New view', 'Ajusta-ho tot (Maj+1)': 'Fit all (Shift+1)', 'Allunya (−)': 'Zoom out (−)', 'Apropa (+)': 'Zoom in (+)', 'Fons net': 'Blank background', 'Paper clar o fosc': 'Light or dark paper', 'Desfés (Ctrl+Z)': 'Undo (Ctrl+Z)', 'Refés (Ctrl+Y)': 'Redo (Ctrl+Y)', 'Cerca (Ctrl+K)': 'Search (Ctrl+K)', 'Sincronitza amb Dropbox (Ctrl+S)': 'Sync with Dropbox (Ctrl+S)', 'Tema fosc': 'Dark theme', 'Tema clar': 'Light theme', 'Etiquetes a afegir (separades per comes)': 'Tags to add (comma separated)', 'Captura': 'Capture', 'Eina': 'Tool', 'Fons': 'Background', 'Organitza': 'Organise', 'Inici': 'Home', 'Comparteix': 'Share', 'Edició': 'Editing', 'Dibuix ': 'Drawing'
}, R: [
  [/^(\d+) al llenç · (\d+) a la safata$/, '$1 on canvas · $2 in inbox'], [/^zoom (\d+) %$/, 'zoom $1 %'], [/^(\d+) elements col·locats$/, '$1 elements placed'], [/^(\d+) (fitxer afegit|fitxers afegits)$/, (m, n) => n + (n === '1' ? ' file added' : ' files added')],
  [/^Col·locat a prop de «(.+)»$/, 'Placed near «$1»'], [/^Nota de veu desada a la safata \((.+)\)$/, 'Voice note saved to inbox ($1)'], [/^Nota de veu (\d+:\d+)$/, 'Voice note $1'], [/^(\d+) reubicats$/, '$1 relocated'],
  [/^Procés «(.+)» iniciat: (\d+) tasques$/, 'Process «$1» started: $2 tasks'], [/^(\d+) passos(, en ordre)?$/, (m, n, o) => n + ' steps' + (o ? ', in order' : '')], [/^(\d+) (element|elements) a la safata$/, (m, n) => n + (n === '1' ? ' item' : ' items') + ' in inbox'],
  [/^Dropbox (\d\d:\d\d)$/, 'Dropbox $1'], [/^Google Drive (\d\d:\d\d)$/, 'Google Drive $1'], [/^No s'ha pogut sincronitzar amb Google Drive: (.*)$/, 'Could not sync with Google Drive: $1'], [/^Desant a «(.+)»$/, 'Saving to «$1»'], [/^No s'ha pogut desar a la carpeta: (.*)$/, 'Could not save to the folder: $1'], [/^No s'ha pogut fer servir la carpeta: (.*)$/, 'Could not use the folder: $1'], [/^No s'ha pogut sincronitzar: (.*)$/, 'Could not sync: $1'], [/^Whisper (\d+) %$/, 'Whisper $1 %'], [/^(.+) \((\d+) passos\)$/, '$1 ($2 steps)']
] };
const LANG = (typeof GN_LANG !== 'undefined' && GN_LANG) || 'ca';
function tr(s) {
  if (LANG !== 'en' || !s) return s;
  const t = s.trim(); if (!t) return s;
  let o = I18N.D[t]; if (o == null) for (const [re, rep] of I18N.R) if (re.test(t)) { o = t.replace(re, rep); break; }
  return o == null ? s : s.replace(t, o);
}
function trNode(root) {
  if (LANG !== 'en') return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('.fx .bd,.fx .tg,.tn span:not(.cnt),textarea,[contenteditable=true],.sr span:first-of-type,.ti .tx>div:first-child,#cv') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const ns = []; while (w.nextNode()) ns.push(w.currentNode);
  for (const n of ns) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  const els = root.querySelectorAll ? [root, ...root.querySelectorAll('[title],[placeholder],[aria-label]')] : [];
  for (const e of els) for (const a of ['title', 'placeholder', 'aria-label']) if (e.getAttribute && e.hasAttribute(a)) { const v = tr(e.getAttribute(a)); if (v !== e.getAttribute(a)) e.setAttribute(a, v); }
}
if (LANG === 'en') {
  document.documentElement.lang = 'en';
  HOOKS.init.unshift(() => {
    trNode(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') { const v = tr(m.target.nodeValue); if (v !== m.target.nodeValue && !(m.target.parentElement && m.target.parentElement.closest('textarea,[contenteditable=true],.fx .bd'))) m.target.nodeValue = v; } else m.addedNodes.forEach(n => n.nodeType === 1 ? trNode(n) : n.nodeType === 3 && n.parentElement && trNode(n.parentElement)); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  });
}
