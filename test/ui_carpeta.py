# SPDX-License-Identifier: AGPL-3.0-only — proves de la carpeta de llibretes (0.10), amb OPFS com a carpeta
import sys, os, subprocess, time
from playwright.sync_api import sync_playwright
V = sys.argv[1]; res, errs = [], []
def chk(c, m): res.append(bool(c)); print(('OK  ' if c else 'FAIL'), m)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
URL = f'http://localhost:8766/out/guaitaNotes_v{V}.html?app&noinici'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 880}); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800); ev = pg.evaluate
    rd = lambda: ev("(async()=>{const r=await navigator.storage.getDirectory();const d=await r.getDirectoryHandle('proves');const f=await (await d.getFileHandle('proves.gnotes.json')).getFile();return await f.text()})()")
    ev("""(async()=>{const c=document.createElement('canvas');c.width=40;c.height=30;const b=await new Promise(r=>c.toBlob(r,'image/png'));
       const f=new File([b],'foto.png',{type:'image/png'});await captureFile(f,{x:0,y:400});captureText('primera idea #sbs');})()""")
    pg.wait_for_timeout(300)
    ok = ev("(async()=>{const r=await navigator.storage.getDirectory();const d=await r.getDirectoryHandle('proves',{create:true});return discConnect(d,'proves',true)})()")
    chk(ok and ev("DISC.estat") == 'ok', 'connecta la carpeta')
    t = rd(); chk('primera idea' in t and '"format":"guaitaNotes"' in t, 'crea proves.gnotes.json amb les dades')
    fl = ev("(async()=>{const r=await navigator.storage.getDirectory();const d=await (await r.getDirectoryHandle('proves')).getDirectoryHandle('fitxers');const n=[];for await (const [k] of d.entries()) n.push(k);return n})()")
    chk(len(fl) == 1 and fl[0].endswith('.png'), 'desa l\'adjunt a fitxers/ amb la seva extensió: ' + ','.join(fl))
    chk('blobs":{}' in t, 'el JSON no porta els adjunts incrustats')
    ev("captureText('segona idea')"); pg.wait_for_timeout(2600)
    chk('segona idea' in rd(), 'desat automàtic uns 2 s després del canvi')
    chk('Desat a proves.gnotes.json' in ev("$('stDisc').textContent"), 'la barra d\'estat diu on s\'ha desat')
    # canvi extern (un altre ordinador via carpeta sincronitzada)
    ev("""(async()=>{const st=JSON.parse(JSON.stringify(S.st));const e=Core.newElement('text',{md:'feta en un altre ordinador'},null);st.elements.push(e);
       const r=await navigator.storage.getDirectory();const d=await r.getDirectoryHandle('proves');await new Promise(r=>setTimeout(r,1700));
       const w=await (await d.getFileHandle('proves.gnotes.json')).createWritable();await w.write(Core.serialize(st,{}));await w.close();})()""")
    ev("discCheckExternal()"); pg.wait_for_timeout(500)
    chk(ev("S.st.elements.some(e=>e.contingut.md==='feta en un altre ordinador')"), 'incorpora canvis externs en tornar a la finestra')
    # adjunt que falta a IndexedDB es recupera de la carpeta
    ev("(async()=>{const id=S.st.elements.find(e=>e.tipus==='imatge').contingut.blobId;await DB.blobDel(id);blobURLs.clear();await discPullBlobs();window._bb=!!(await DB.blobGet(id))})()"); pg.wait_for_timeout(200)
    chk(ev("_bb"), 'recupera de la carpeta un adjunt que no és al navegador')
    # recàrrega: es reconnecta sola
    pg.wait_for_timeout(600); pg.reload(); pg.wait_for_timeout(1500)
    chk(ev("DISC.estat") == 'ok' and ev("DISC.nom") == 'proves', 'en recarregar, es reconnecta a la mateixa carpeta')
    # fitxer corrupte: no es toca
    ev("(async()=>{const r=await navigator.storage.getDirectory();const d=await r.getDirectoryHandle('proves');const w=await (await d.getFileHandle('proves.gnotes.json')).createWritable();await w.write('{malmès');await w.close();})()")
    n0 = ev("S.st.elements.length"); ev("discReadState().catch(()=>null)"); pg.wait_for_timeout(200)
    chk(ev("S.st.elements.length") == n0, 'un fitxer malmès a la carpeta no esborra res')
    ev("discDisconnect()"); pg.wait_for_timeout(300)
    chk(ev("DISC.estat") == 'off' and ev("S.st.elements.length") == n0, 'desconnectar manté les dades al navegador')
    b.close()
finally:
  srv.terminate()
chk(not errs, 'sense errors: ' + '; '.join(errs[:3]))
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
