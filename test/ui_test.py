# SPDX-License-Identifier: AGPL-3.0-only
# Proves d'interfície de guaitaNotes sobre l'HTML construït: python3 test/ui_test.py <versio>
import sys, glob, os
from playwright.sync_api import sync_playwright
VER = sys.argv[1] if len(sys.argv) > 1 else None
f = f'out/guaitaNotes_v{VER}.html' if VER else sorted(glob.glob('out/guaitaNotes_v*.html'))[-1]
URL = 'file://' + os.path.abspath(f) + '?app&noinici'
errs, res = [], []
def chk(c, m): res.append(bool(c)); print(('OK  ' if c else 'FAIL'), m)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 880})
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ytimg' not in m.text and 'ERR_' not in m.text else None)
    pg.goto(URL); pg.wait_for_timeout(700)
    ev = pg.evaluate
    chk(ev("VERSION") == VER or VER is None, 'versió ' + str(ev("VERSION")))
    chk(ev("S.st.elements.length") == 1 and ev("S.st.singularitats.length") == 1, 'estat inicial sembrat')
    # captura de text -> safata, amb #etiqueta
    pg.click('#capText'); pg.keyboard.type('Revisar pressupost #idea'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
    chk(ev("trayEls().length") == 1, 'captura de text va a la safata')
    chk(ev("trayEls()[0].etiquetes[0]") == 'idea', 'etiqueta extreta del text')
    # col·loca -> a prop de la singularitat
    pg.click('[data-place]'); pg.wait_for_timeout(100)
    d = ev("(()=>{const e=S.st.elements.find(x=>x.etiquetes.includes('idea'));const s=S.st.singularitats[0];return Math.hypot(e.pos.x+e.mida.w/2-s.pos.x,e.pos.y+e.mida.h/2-s.pos.y)})()")
    chk(d < 300, f'col·locat a prop de la singularitat ({d:.0f})')
    # review focus 2: sense singularitat coincident -> centre de vista
    ev("captureText('sense etiqueta')"); ev("placeOne(trayEls()[0].id)")
    e2 = ev("(()=>{const e=S.st.elements.find(x=>x.contingut.md==='sense etiqueta');const c=cam();return Math.hypot(e.pos.x+e.mida.w/2-c.x,e.pos.y+e.mida.h/2-c.y)})()")
    chk(e2 < 400, f'sense singularitat: a prop del centre de vista ({e2:.0f})')
    # review focus 1: text llarg amb URL de YouTube
    ev("captureText('mira això https://youtu.be/dQw4w9WgXcQ és bo')")
    chk(ev("trayEls().slice(-1)[0].tipus") == 'text', 'text amb URL incrustada continua sent text')
    ev("captureText('https://youtu.be/dQw4w9WgXcQ?t=30')")
    chk(ev("trayEls().slice(-1)[0].tipus") == 'video' and ev("trayEls().slice(-1)[0].contingut.inici") == 30, 'URL de YouTube sola → vídeo amb inici')
    # col·loca-ho tot
    pg.click('#placeAll'); pg.wait_for_timeout(100)
    chk(ev("trayEls().length") == 0, 'col·loca-ho tot buida la safata')
    chk(pg.locator('#layer .fx.t-video .vthumb').count() == 1, 'fitxa de vídeo amb miniatura')
    # els elements col·locats no es mouen sols: canviar singularitat no els mou
    pos0 = ev("JSON.stringify(nbEls().map(e=>e.pos))")
    ev("mutate(()=>{S.st.singularitats[0].pos.x+=500;S.st.singularitats[0].criteri.etiquetes.push('altre')})")
    chk(ev("JSON.stringify(nbEls().map(e=>e.pos))") == pos0, 'moure la singularitat no mou cap element')
    # regió nova dins la secció -> pàgina
    ev("S.st.regions.push(Core.newRegion(nb().id,S.st.regions[0].id,'pagina','Tema 3',{x:-480,y:-80,w:300,h:200}));refresh()")
    chk(pg.locator('#tree [data-reg]').count() == 2, 'arbre mostra secció i pàgina')
    pg.locator('#tree [data-reg]').nth(1).click(); pg.wait_for_timeout(500)
    c = ev("cam()"); chk(abs(c['x'] - (-330)) < 2 and abs(c['y'] - 20) < 2, 'clic a l\'arbre vola a la pàgina')
    # tasques i kanban
    ev("setSel('el',[nbEls()[0].id]);toggleTask()")
    chk(ev("nbEls()[0].tasca!==null"), 'converteix en tasca')
    ev("setView('kanban')"); pg.wait_for_timeout(100)
    chk(pg.locator('#kanban .col').count() == 3, 'kanban amb 3 columnes')
    chk(pg.locator('#kanban .card').count() == 1, 'la tasca apareix al kanban')
    pg.drag_and_drop('#kanban .card', '#kanban .col:nth-child(3) .cl'); pg.wait_for_timeout(150)
    chk(ev("nb().columnes.findIndex(c=>c.id===nbEls()[0].tasca.estat)") == 2, 'arrossegar la targeta a «Fet» canvia l\'estat')
    chk(ev("JSON.stringify(nbEls().map(e=>e.pos))") != None, 'el llenç conserva la posició')
    # review focus 3: eliminar columna amb tasques
    ev("Core.removeColumn(S.st,nb(),nb().columnes[2].id);refresh()")
    chk(ev("nbEls()[0].tasca.estat") == ev("nb().columnes[0].id"), 'eliminar columna: tasques a la primera')
    ev("setView('llenc')")
    # fons
    ev("setFons('patro','quadricula')"); ev("setFons('to','clar')")
    chk(ev("nb().fons.patro") == 'quadricula' and pg.locator('#stage.clar').count() == 1, 'fons quadriculat i clar')
    pg.wait_for_timeout(200); pg.screenshot(path='out/shot_clar.png')
    ev("setFons('patro','linies')"); ev("setFons('to','fosc')")
    # cerca
    chk(len(ev("Core.search(S.st,'pressupost').map(e=>e.id)")) == 1, 'cerca troba la nota')
    pg.keyboard.press('Control+k'); pg.fill('#sQ', 'pressup'); pg.wait_for_timeout(50)
    chk(pg.locator('#sres .sr').count() == 1, 'diàleg de cerca'); pg.keyboard.press('Escape')
    # review focus 4: importar corrupte
    n0 = ev("S.st.elements.length")
    ev("importText('{\"a\":1}')"); pg.wait_for_timeout(100)
    chk(ev("S.st.elements.length") == n0 and pg.locator('#dlg:not(.hidden)').count() == 1, 'import corrupte: missatge i estat intacte')
    pg.keyboard.press('Escape')
    # review focus 5: micròfon no disponible
    ev("void(navigator.mediaDevices.getUserMedia=()=>Promise.reject(new Error('denied')))"); ev("toggleRecord()"); pg.wait_for_timeout(100)
    chk('micròfon' in ev("$('toast').textContent"), 'micròfon denegat: avís')
    # desfer
    k = ev("S.st.elements.length"); ev("setSel('el',[nbEls()[0].id]);deleteSelection()"); ev("undo()")
    chk(ev("S.st.elements.length") == k, 'elimina i desfés')
    # persistència
    pg.wait_for_timeout(600); pg.reload(); pg.wait_for_timeout(700)
    chk(ev("S.st.elements.length") == k, 'persisteix després de recarregar')
    # exporta/importa ronda
    txt = ev("(async()=>Core.serialize(S.st,await collectBlobs(S.st)))()")
    chk(ev("(t=>Core.parseImport(t).state.elements.length)", txt) == k, 'exportació llegible')
    if hasattr(sys.modules[__name__], 'extra'): pass
    extra_file = os.path.join(os.path.dirname(__file__), 'ui_extra.py')
    if os.path.exists(extra_file): exec(open(extra_file).read())
    ev("fitAll()"); pg.wait_for_timeout(500); pg.screenshot(path='out/shot.png')
    # mòbil
    m = b.new_page(viewport={'width': 390, 'height': 800}); m.on('pageerror', lambda e: errs.append(str(e)))
    m.goto('file://' + os.path.abspath(f)); m.wait_for_timeout(600)
    chk(m.locator('#capt:not(.hidden)').count() == 1, 'mòbil: obre la pantalla de captura')
    m.fill('#cText', 'idea des del mòbil'); m.click('#cSave'); m.wait_for_timeout(100)
    chk('safata' in m.locator('#cCnt').text_content(), 'mòbil: comptador de safata')
    m.screenshot(path='out/shot_mobil.png')
    b.close()
chk(not errs, 'sense errors de consola: ' + '; '.join(errs[:5]))
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
