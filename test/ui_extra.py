# proves afegides per versió (0.2+)
V = ev("VERSION")
if V >= '0.2.0':
    chk(ev("S.st.plantilles.length") >= 1, '0.2: plantilla d\'exemple sembrada')
    ev("(()=>{const els=Core.startProcess(S.st,nb().id,S.st.plantilles[0],{x:2000,y:0});refresh();window._pr=els.map(e=>e.id)})()")
    chk(ev("_pr.length") == 5, '0.2: procés amb 5 tasques')
    ev("setView('kanban')"); pg.wait_for_timeout(100)
    chk(pg.locator('#kProc').count() == 1, '0.2: filtre de procés al kanban')
    chk(pg.locator('#kanban .card .st:has-text("⏸")').count() == 4, '0.2: 4 passos bloquejats')
    fet = ev("nb().columnes.findIndex(c=>c.fet)")
    if fet < 0: ev("nb().columnes[nb().columnes.length-1].fet=true")
    ev("(()=>{const e=elById(_pr[1]);const c=nb().columnes.find(c=>c.fet);if(isDoneCol(nb(),c.id)&&isBlocked(e)){toast('bloc');return}Core.setTaskState(S.st,e,c.id)})()")
    chk(not ev("isDoneCol(nb(),elById(_pr[1]).tasca.estat)"), '0.2: un pas bloquejat no pot anar a fet')
    ev("setView('llenc')")
    ev("void templatesDlg()"); pg.fill('#tNom', 'Lliurament BIM'); pg.fill('#tPas', 'Model #sbs\nRevisió\nEntrega')
    pg.click('#dlgBox .btn.pri'); pg.wait_for_timeout(100)
    chk(ev("S.st.plantilles.some(t=>t.nom==='Lliurament BIM'&&t.passos[0].etiquetes[0]==='sbs')"), '0.2: editor de plantilles desa amb etiquetes')
    ev("flyTo({x:1900,y:-200,w:1400,h:500})"); pg.wait_for_timeout(500); pg.screenshot(path='out/shot_proces.png')
if V >= '0.3.0':
    ev("(()=>{const v=Core.newVista('Idees',{etiquetes:['idea']},'grups','etiqueta');S.st.vistes.push(v);window._v=v.id;setView('vista:'+v.id)})()"); pg.wait_for_timeout(100)
    chk(pg.locator('#tabs .tab').count() == 3, '0.3: pestanya de la vista')
    chk(pg.locator('#vista .card').count() >= 1, '0.3: la vista mostra elements')
    pg.locator('#vista .card').first.click(); pg.wait_for_timeout(50)
    pg.fill('#pTags', 'idea, revisat'); pg.press('#pTags', 'Enter'); pg.wait_for_timeout(100)
    cid = ev("[...S.sel][0]")
    chk(ev(f"elById('{cid}').etiquetes.includes('revisat')"), '0.3: editar des de la vista edita l\'original')
    ev("vistaById(_v).agruparPer='etiqueta';renderVista(_v)")
    chk(pg.locator('#vista .col .ch:has-text("#revisat")').count() == 1, '0.3: nou grup per etiqueta')
    pg.select_option('#vDisp', 'llista'); pg.wait_for_timeout(50)
    chk(pg.locator('#vista .sr').count() >= 1, '0.3: disposició llista')
    pg.screenshot(path='out/shot_vista.png')
    ev("closeVista(_v)"); chk(ev("S.view") == 'llenc', '0.3: tancar la vista torna al llenç')
if V >= '0.4.0':
    # Dropbox simulat
    ev("""(()=>{LS.set('dbx_refresh','r');LS.set('dbx_access','a');LS.set('dbx_exp',String(Date.now()+1e6));
      const rem=JSON.parse(JSON.stringify(S.st));const e=Core.newElement('text',{md:'des del mòbil'},null);rem.elements.push(e);window._remId=e.id;
      window._ups=[];window.fetch=async(u,o)=>{const a=JSON.parse(o.headers['Dropbox-API-Arg']||'{}');
        if(u.includes('/download')){if(a.path==='/estat.gnotes.json')return new Response(Core.serialize(rem,{}),{status:200});return new Response('',{status:409});}
        if(u.includes('/upload')){_ups.push(a.path);return new Response('{}',{status:200});}
        return new Response('',{status:404});};})()""")
    ev("dbxSync()"); pg.wait_for_timeout(400)
    chk(ev("!!elById(_remId)"), '0.4: la sincronització porta l\'element del mòbil')
    chk(ev("_ups.includes('/estat.gnotes.json')"), '0.4: puja l\'estat fusionat')
    chk('Dropbox' in ev("$('stSync').textContent"), '0.4: estat de sincronització a la barra')
    ev("void dbxDlg()"); pg.wait_for_timeout(50)
    chk(pg.locator('#dlgBox:has-text("App key")').count() == 1, '0.4: diàleg de Dropbox')
    pg.keyboard.press('Escape')
    # Whisper: consentiment abans de descarregar
    ev("(()=>{const e=Core.newElement('veu',{blobId:'x',durada:3},null);S.st.elements.push(e);window._ve=e;})()")
    ev("void transcribeEl(_ve)"); pg.wait_for_timeout(50)
    chk(pg.locator('#dlgBox:has-text("Accepta i descarrega")').count() == 1, '0.4: Whisper demana consentiment')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(50)
    chk(not ev("whOpts().acceptat"), '0.4: cancel·lar no accepta ni descarrega')
    ev("S.st.elements=S.st.elements.filter(e=>e!==_ve);LS.set('dbx_refresh',null);refresh()")
