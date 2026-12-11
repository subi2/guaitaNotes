# SPDX-License-Identifier: AGPL-3.0-only — proves de la UI moderna de prova
import sys, os
from playwright.sync_api import sync_playwright
V = sys.argv[1]; errs, res = [], []
def chk(c, m): res.append(bool(c)); print(('OK  ' if c else 'FAIL'), m)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for lang in ['', '_EN']:
        pg = b.new_page(viewport={'width': 1440, 'height': 880}); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + os.path.abspath(f'out/guaitaNotes_v{V}{lang}.html') + '?app&noinici&ui=moderna'); pg.wait_for_timeout(700)
        ev = pg.evaluate
        chk(ev("UI_MODE") == 'moderna' and pg.locator('#menubar.hidden').count() == 1, lang + ' sense menús en cascada')
        chk(pg.locator('#ribbon .rtab').count() == 6 and pg.locator('#ribbon .rb').count() >= 8, lang + ' cinta d\'eines amb pestanyes')
        for i in range(5):
            pg.locator('#ribbon .rtab').nth(i).click(); pg.wait_for_timeout(30)
        chk(pg.locator('#ribbon .rb').count() >= 8, lang + ' totes les pestanyes tenen botons')
        pg.locator('#ribbon .rtab').nth(0).click()
        ev("startScreen()"); pg.wait_for_timeout(100)
        chk(pg.locator('#dlgBox .db').bounding_box()['width'] > 500 and pg.locator('#dlgBox .stc').first.is_visible(), lang + ' diàleg de benvinguda a mida completa')
        pg.keyboard.press('Escape'); ev("searchDlg()"); pg.wait_for_timeout(50)
        chk(pg.locator('#sQ').bounding_box()['width'] > 400, lang + ' paleta «Què vols fer?» a mida completa'); pg.keyboard.press('Escape')
        chk(pg.locator('#dock .dkb').count() == 10, lang + ' moll d\'eines flotant')
        pg.locator('#dock [data-t=regio]').click(); chk(ev("S.tool") == 'regio', lang + ' el moll canvia d\'eina'); pg.locator('#dock [data-t=sel]').click()
        ev("setSel('el',[nbEls()[0].id])"); pg.wait_for_timeout(100)
        chk(pg.locator('#ctxbar:not(.hidden) button').count() >= 5, lang + ' barra contextual sobre la selecció')
        pg.locator('#ctxbar button', has_text=('Task' if lang else 'Tasca')).first.click(); pg.wait_for_timeout(50)
        chk(ev("nbEls()[0].tasca!==null"), lang + ' la barra contextual converteix en tasca')
        box = pg.locator('#stage').bounding_box()
        pg.mouse.click(box['x'] + 700, box['y'] + 650, button='right'); pg.wait_for_timeout(250)
        chk(pg.locator('#radial .rs').count() == 8, lang + ' menú radial al llenç')
        pg.screenshot(path=f'out/shot_modern{lang}.png')
        pg.locator('#radial .rs').nth(0).click(); pg.wait_for_timeout(100)
        chk(ev("S.editing!==null"), lang + ' radial: nota aquí'); pg.keyboard.press('Escape')
        pg.keyboard.press('Control+k'); pg.fill('#sQ', 'export' if lang else 'exporta'); pg.wait_for_timeout(50)
        chk(pg.locator('#scmd .sr').count() >= 1, lang + ' la paleta troba accions'); pg.keyboard.press('Escape')
        ev("setTheme('clar',true)"); pg.wait_for_timeout(100); pg.screenshot(path=f'out/shot_modern_clar{lang}.png'); ev("setTheme('fosc',true)")
        # selector d'interfície en calent i 4 aspectes
        pg.locator('#uiSwitch [data-ui=classica]').click(); pg.wait_for_timeout(150)
        chk(not ev("isModern()") and pg.locator('#menubar:not(.hidden)').count() == 1 and not pg.locator('#ribbon').is_visible(), lang + ' selector: canvia a clàssica sense recarregar')
        chk(ev("localStorage.getItem('gn_ui')") == 'classica', lang + ' selector: es recorda')
        for ui in ['classica', 'moderna']:
            ev(f"setUI('{ui}')")
            for t in ['fosc', 'clar']:
                ev(f"setTheme('{t}',true);refresh()"); pg.wait_for_timeout(120); pg.screenshot(path=f'out/aspecte_{ui}_{t}{lang}.png')
        chk(ev("isModern()") and pg.locator('#ribbon').is_visible(), lang + ' selector: torna a moderna')
        ev("setTheme('fosc',true)")
        pg.close()
    b.close()
chk(not errs, 'sense errors: ' + '; '.join(errs[:4]))
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
