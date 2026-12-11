// SPDX-License-Identifier: AGPL-3.0-only
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');

test('ytParse: formats habituals', () => {
  assert.deepEqual(C.ytParse('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), { id: 'dQw4w9WgXcQ', start: 0 });
  assert.deepEqual(C.ytParse('https://youtu.be/dQw4w9WgXcQ?t=42'), { id: 'dQw4w9WgXcQ', start: 42 });
  assert.deepEqual(C.ytParse('https://www.youtube.com/shorts/dQw4w9WgXcQ'), { id: 'dQw4w9WgXcQ', start: 0 });
  assert.deepEqual(C.ytParse('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s'), { id: 'dQw4w9WgXcQ', start: 90 });
  assert.equal(C.ytParse('mira això https://youtu.be/dQw4w9WgXcQ és bo'), null);
  assert.equal(C.ytParse('https://example.com'), null);
});

test('classifyPaste', () => {
  assert.equal(C.classifyPaste('https://youtu.be/dQw4w9WgXcQ').tipus, 'video');
  assert.equal(C.classifyPaste('  https://guaita.cat/x ').tipus, 'enllac');
  const t = C.classifyPaste('idea: https://youtu.be/dQw4w9WgXcQ');
  assert.equal(t.tipus, 'text');
  assert.equal(t.contingut.md, 'idea: https://youtu.be/dQw4w9WgXcQ');
});

test('freeSpotNear no solapa', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  for (const x of [0, 240, -240]) { const e = C.newElement('text', { md: 'a' }, { x, y: 0 }); e.llibretaId = nb.id; st.elements.push(e); }
  const p = C.freeSpotNear(st, nb.id, { x: 0, y: 0 }, { w: 220, h: 90 });
  const els = st.elements.filter(e => e.pos);
  for (const e of els) {
    const ov = p.x < e.pos.x + e.mida.w && p.x + 220 > e.pos.x && p.y < e.pos.y + e.mida.h && p.y + 90 > e.pos.y;
    assert.equal(ov, false);
  }
});

test('regionAt retorna la més profunda', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  const s = C.newRegion(nb.id, null, 'seccio', 'S', { x: 0, y: 0, w: 1000, h: 1000 });
  const p = C.newRegion(nb.id, s.id, 'pagina', 'P', { x: 100, y: 100, w: 200, h: 200 });
  st.regions.push(s, p);
  assert.equal(C.regionAt(st, nb.id, { x: 150, y: 150 }).id, p.id);
  assert.equal(C.regionAt(st, nb.id, { x: 900, y: 900 }).id, s.id);
  assert.equal(C.regionAt(st, nb.id, { x: 2000, y: 0 }), null);
});

test('removeColumn passa les tasques a la primera', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  const e = C.newElement('text', { md: 't' }, null); e.llibretaId = nb.id;
  C.makeTask(e, nb); C.setTaskState(st, e, nb.columnes[1].id, 0); st.elements.push(e);
  C.removeColumn(st, nb, nb.columnes[1].id);
  assert.equal(e.tasca.estat, nb.columnes[0].id);
  assert.equal(nb.columnes.length, 2);
});

test('parseImport rebutja formats estranys', () => {
  assert.throws(() => C.parseImport('{}'), /format/);
  assert.throws(() => C.parseImport('no json'), /format/);
  const st = C.newState();
  const back = C.parseImport(C.serialize(st, {}));
  assert.equal(back.state.llibretes.length, 1);
});

test('search ignora accents i majúscules', () => {
  const st = C.newState();
  const e = C.newElement('text', { md: 'Reunió amb SBS' }, null); st.elements.push(e);
  assert.equal(C.search(st, 'reunio').length, 1);
  assert.equal(C.search(st, 'xyz').length, 0);
});

test('bestSingularity i magnetPull', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  const s = C.newSingularity(nb.id, 'SBS', { x: 1000, y: 0 }, ['sbs']); st.singularitats.push(s);
  const e = C.newElement('text', { md: 'x' }, null); e.etiquetes = ['SBS']; e.llibretaId = nb.id;
  assert.equal(C.bestSingularity(st, e).id, s.id);
  const p = C.magnetPull(st, e, { x: 1100, y: 0 });
  assert.ok(p.x < 1100 && p.x > 1000);
  assert.deepEqual(C.magnetPull(st, e, { x: 5000, y: 0 }), { x: 5000, y: 0 });
});

test('startProcess crea tasques enllaçades en seqüència (0.2)', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  const tpl = C.newTemplate('Preparar curs', ['Temari', 'Material', 'Inscripcions', 'Sessió'], true);
  const els = C.startProcess(st, nb.id, tpl, { x: 0, y: 0 });
  assert.equal(els.length, 4);
  assert.equal(st.enllacos.filter(l => l.tipus === 'sequencia').length, 3);
  assert.equal(els[1].pos.x - els[0].pos.x, 260);
  assert.equal(els[2].tasca.pas, 3);
  assert.ok(els.every(e => e.tasca.procesId === els[0].tasca.procesId));
  assert.equal(C.blocked(st, els[0]), false);
  assert.equal(C.blocked(st, els[1]), true);
  C.setTaskState(st, els[0], nb.columnes[2].id);
  assert.equal(C.blocked(st, els[1]), false);
});

test('vistes: filterVista i groupBy (0.3)', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  const a = C.newElement('text', { md: 'a' }, { x: 0, y: 0 }); a.llibretaId = nb.id; a.etiquetes = ['sbs', 'urgent'];
  const b = C.newElement('veu', {}, null); b.etiquetes = ['sbs'];
  const c = C.newElement('text', { md: 'c' }, { x: 9, y: 9 }); c.llibretaId = nb.id;
  st.elements.push(a, b, c);
  const v = C.newVista('SBS', { etiquetes: ['SBS'] }, 'grups', 'etiqueta');
  const els = C.filterVista(st, v);
  assert.deepEqual(els.map(e => e.id).sort(), [a.id, b.id].sort());
  const g = C.groupBy(st, els, 'etiqueta');
  assert.equal(g.get('sbs').length, 2);
  assert.equal(g.get('urgent').length, 1);
  const gt = C.groupBy(st, C.filterVista(st, C.newVista('tot', {}, 'grups', 'tipus')), 'tipus');
  assert.equal(gt.get('text').length, 2);
  const ge = C.groupBy(st, [c], 'etiqueta');
  assert.equal(ge.get('(sense etiqueta)').length, 1);
});

test('mergeStates: unió, LWW i esborrats (0.4)', () => {
  const A = C.newState(); const B = JSON.parse(JSON.stringify(A));
  const nb = A.llibretes[0];
  const e1 = C.newElement('text', { md: 'local' }, null); e1.modificat = 100; A.elements.push(e1);
  const e1r = JSON.parse(JSON.stringify(e1)); e1r.contingut.md = 'remot nou'; e1r.modificat = 200; B.elements.push(e1r);
  const e2 = C.newElement('text', { md: 'només remot' }, null); B.elements.push(e2);
  const e3 = C.newElement('text', { md: 'esborrat al remot' }, null); e3.modificat = 50; A.elements.push(e3);
  B.esborrats.push({ id: e3.id, t: 60 });
  const e4 = C.newElement('text', { md: 'només local' }, null); A.elements.push(e4);
  const M = C.mergeStates(A, B);
  assert.equal(M.elements.find(e => e.id === e1.id).contingut.md, 'remot nou');
  assert.ok(M.elements.find(e => e.id === e2.id));
  assert.ok(M.elements.find(e => e.id === e4.id));
  assert.equal(M.elements.find(e => e.id === e3.id), undefined);
  assert.equal(M.llibretes.length, 1);
  assert.equal(M.llibretes[0].id, nb.id);
});

test('simplify (RDP) redueix punts alineats (0.5)', () => {
  const pts = []; for (let i = 0; i <= 50; i++) pts.push([i, i * 2, 0.5]);
  pts.push([60, 0, 0.5]);
  const s = C.simplify(pts, 0.5);
  assert.equal(s.length, 3);
  assert.deepEqual(s[0], [0, 0, 0.5]);
  assert.deepEqual(s[2], [60, 0, 0.5]);
  assert.equal(C.simplify([[1, 1, 1]], 1).length, 1);
});

test('llibreta sense gravetat: les singularitats no atrauen (0.8)', () => {
  const st = C.newState(); const nb = st.llibretes[0];
  const s = C.newSingularity(nb.id, 'SBS', { x: 1000, y: 0 }, ['sbs']); st.singularitats.push(s);
  const e = C.newElement('text', { md: 'x' }, null); e.etiquetes = ['sbs']; e.llibretaId = nb.id;
  assert.equal(C.bestSingularity(st, e).id, s.id);
  nb.gravetat = false;
  assert.equal(C.bestSingularity(st, e), null);
  assert.deepEqual(C.magnetPull(st, e, { x: 1100, y: 0 }), { x: 1100, y: 0 });
  assert.equal(C.hasGravity(nb), false);
  assert.equal(C.showIso(nb), false);
  nb.gravetat = true; nb.isolinies = false;
  assert.equal(C.bestSingularity(st, e).id, s.id);
  assert.equal(C.showIso(nb), false);
  delete nb.isolinies; assert.equal(C.showIso(nb), true);
});

test('noms de fitxer dels adjunts a la carpeta (0.10)', () => {
  assert.equal(C.blobFileName('abc123', 'audio/webm;codecs=opus'), 'abc123.webm');
  assert.equal(C.blobFileName('x1', 'image/jpeg'), 'x1.jpg');
  assert.equal(C.blobFileName('x2', 'application/pdf'), 'x2.pdf');
  assert.equal(C.blobFileName('x3', ''), 'x3.bin');
  assert.equal(C.blobIdFromFileName('abc123.webm'), 'abc123');
  assert.equal(C.blobIdFromFileName('.DS_Store'), null);
  assert.equal(C.safeFileName('Notes: SBS/2026?'), 'Notes SBS 2026');
  assert.equal(C.safeFileName('   '), 'guaitaNotes');
});

test('formats ISO de regió (0.12)', () => {
  assert.deepEqual(C.isoSize('A4', 'V'), { w: 210, h: 297 });
  assert.deepEqual(C.isoSize('A4', 'H'), { w: 297, h: 210 });
  assert.deepEqual(C.isoSize('A0', 'V'), { w: 841, h: 1189 });
  assert.deepEqual(C.isoSize('A3', 'H'), { w: 420, h: 297 });
  assert.equal(C.isoSize('X9', 'H'), null);
  const px = C.isoPx('A3', 'H'); assert.equal(Math.round(px.w / px.h * 1000), Math.round(420 / 297 * 1000));
  assert.equal(C.luminance('#ffffff') > 0.9, true);
  assert.equal(C.luminance('#0E1116') < 0.1, true);
});
