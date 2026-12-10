# SPDX-License-Identifier: AGPL-3.0-only — proves de Google Drive (0.11) amb l'API simulada
import sys, os
from playwright.sync_api import sync_playwright
V = sys.argv[1]; res, errs = [], []
def chk(c, m): res.append(bool(c)); print(('OK  ' if c else 'FAIL'), m)
MOCK = r"""(()=>{const F={},mk=(name,parents,mime,content)=>{const id='f'+Object.keys(F).length;F[id]={id,name,parents:parents||[],mimeType:mime,content};return id;};window._F=F;window._calls=[];
window.fetch=async(u,o={})=>{o=o||{};_calls.push((o.method||'GET')+' '+u);const url=new URL(u);
 if((o.headers||{}).Authorization!=='Bearer TOK') return new Response('',{status:401});
 if(url.pathname==='/drive/v3/files'&&(o.method||'GET')==='GET'){const qq=url.searchParams.get('q');const nm=(qq.match(/name='([^']+)'/)||[])[1],par=(qq.match(/'([^']+)' in parents/)||[])[1],fol=qq.includes('folder');
   const files=Object.values(F).filter(f=>(!nm||f.name===nm)&&(!par||f.parents.includes(par))&&(!fol||f.mimeType==='application/vnd.google-apps.folder')&&(par||nm));return new Response(JSON.stringify({files}),{status:200});}
 if(url.pathname==='/drive/v3/files'&&o.method==='POST'){const m=JSON.parse(o.body);return new Response(JSON.stringify({id:mk(m.name,m.parents,m.mimeType)}),{status:200});}
 let m=url.pathname.match(/^\/drive\/v3\/files\/(\w+)$/);if(m&&url.searchParams.get('alt')==='media'){return new Response(F[m[1]].content,{status:200});}
 m=url.pathname.match(/^\/upload\/drive\/v3\/files\/(\w+)$/);if(m&&o.method==='PATCH'){F[m[1]].content=await new Response(o.body).text();return new Response('{}',{status:200});}
 if(url.pathname==='/upload/drive/v3/files'&&o.method==='POST'){const t=await new Response(o.body).text();const meta=JSON.parse(t.split('\r\n\r\n')[1].split('\r\n')[0]);const id=mk(meta.name,meta.parents,'x','(blob)');return new Response(JSON.stringify({id}),{status:200});}
 return new Response('',{status:404});};
 const root=mk('guaitaNotes',[],'application/vnd.google-apps.folder');const st=JSON.parse(JSON.stringify(S.st));const e=Core.newElement('text',{md:'idea des de Drive'},null);st.elements.push(e);
 mk('estat.gnotes.json',[root],'application/json',Core.serialize(st,{}));})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1440, 'height': 880}); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + os.path.abspath(f'out/guaitaNotes_v{V}.html') + '?app&noinici'); pg.wait_for_timeout(800); ev = pg.evaluate
    ev("gdLS.set('client','123.apps.googleusercontent.com');gdLS.set('state','S1')")
    chk(not ev("gdFinishAuth('#access_token=TOK&expires_in=3600&state=ALTRE')") and not ev("gdValid()"), 'rebutja una resposta amb estat diferent (protecció CSRF)')
    ev("gdLS.set('state','S1')")
    ev(MOCK)
    chk(ev("gdFinishAuth('#access_token=TOK&expires_in=3600&state=S1')") and ev("gdValid()"), 'accepta el testimoni amb l\'estat correcte')
    pg.wait_for_timeout(600)
    chk(ev("S.st.elements.some(e=>e.contingut.md==='idea des de Drive')"), 'porta les idees del Drive i les fusiona')
    chk(ev("_calls.some(c=>c.startsWith('PATCH'))"), 'actualitza estat.gnotes.json al Drive')
    chk(ev("Object.values(_F).some(f=>f.name==='fitxers')"), 'crea la subcarpeta fitxers')
    ev("""(async()=>{const c=document.createElement('canvas');c.width=20;c.height=20;const bl=await new Promise(r=>c.toBlob(r,'image/png'));await captureFile(new File([bl],'a.png',{type:'image/png'}));await gdSync(true);})()"""); pg.wait_for_timeout(500)
    chk(ev("Object.values(_F).some(f=>/\\.png$/.test(f.name))"), 'puja els adjunts a fitxers/ amb extensió')
    chk('Google Drive' in ev("$('stSync').textContent"), 'barra d\'estat: sincronitzat amb Google Drive')
    ev("gdLS.set('exp','1')"); n = ev("_calls.length"); ev("gdSync(true)"); pg.wait_for_timeout(200)
    chk(ev("_calls.length") == n and 'torna a entrar' in ev("$('stSync').textContent"), 'amb el permís caducat no fa crides i demana tornar a entrar')
    ev("gdLS.set('exp',String(Date.now()+1e6));gdLS.set('access','DOLENT')"); ev("gdSync(true)"); pg.wait_for_timeout(300)
    chk(not ev("gdValid()") and 'torna a entrar' in ev("$('stSync').textContent"), 'un 401 de Google invalida el testimoni')
    ev("void gdDlg()"); pg.wait_for_timeout(50); chk(pg.locator('#dlgBox:has-text("drive.file")').count() == 1, 'diàleg de configuració amb el permís mínim'); pg.keyboard.press('Escape')
    ev("gdLS.set('client',null);void syncAll()"); pg.wait_for_timeout(50); chk(pg.locator('#dlgBox:has-text("Google Drive")').count() == 1, 'sense cap núvol, «Sincronitza» ofereix Dropbox o Google Drive'); pg.keyboard.press('Escape')
    b.close()
chk(not errs, 'sense errors: ' + '; '.join(errs[:3]))
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
