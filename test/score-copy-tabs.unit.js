const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/site/score-model');
const column = [null, 5, null, null, null, null];
const copy = (s, refs, columns) => JSON.parse(JSON.stringify(M.copySelection(s, refs, columns)));

test('copiar y pegar conserva la TAB serializada y permite repetir el pegado', () => {
  const s = M.emptyScore();
  s.rows[0][0] = [{ d: 'q', n: 37, at: 0 }];
  s.tabs = { '0:0': column.slice() };
  const f = copy(s, [{ mi: 0, i: 0 }]);
  for (const mi of [1, 11]) {
    assert.ok(M.pasteSelection(s, f, mi));
    assert.deepEqual(s.tabs[mi + ':0'], column);
  }
  s.tabs['1:0'][1] = 9;
  assert.deepEqual(s.tabs['0:0'], column);
  assert.deepEqual(s.tabs['11:0'], column);
});

test('copiar parte de un acorde conserva solo las cuerdas elegidas de la TAB visible', () => {
  const s = M.emptyScore();
  s.rows[0][0] = [{ d: 'q', n: 37, at: 0 }, { d: 'q', n: 35, at: 0 }];
  const f = copy(s, [{ mi: 0, i: 1 }], { '0:0': [0, null, 5, null, null, null] });
  M.pasteSelection(s, f, 2);
  assert.deepEqual(s.tabs['2:0'], [null, null, 5, null, null, null]);
});

test('pegar conserva la TAB del destino al reunir notas en un acorde', () => {
  const s = M.emptyScore();
  s.rows[0][0] = [{ d: 'q', n: 37, at: 0 }];
  s.rows[0][1] = [{ d: 'q', n: 35, at: 0 }, { d: 'q', n: 34, at: 24 }];
  s.tabs = { '0:0': [0, null, null, null, null, null], '1:0': [null, 1, null, null, null, null], '1:24': [null, 0, null, null, null, null] };
  const f = copy(s, [{ mi: 0, i: 0 }]);
  assert.ok(M.pasteSelection(s, f, 1));
  assert.deepEqual(s.tabs['1:0'], [0, 1, null, null, null, null]);
  assert.deepEqual(s.tabs['1:24'], [null, 0, null, null, null, null]);
});

test('pegar sin espacio desborda el compas y conserva las tablaturas existentes', () => {
  const s = M.emptyScore();
  s.rows[0][0] = [{ d: 'w', n: 37, at: 0 }];
  s.rows[0][1] = [{ d: 'q', n: 35, at: 0 }];
  s.tabs = { '0:0': column };
  s.measureDurations = { 1: 48 };
  assert.ok(M.pasteSelection(s, copy(s, [{ mi: 0, i: 0 }]), 1));
  assert.deepEqual(s.tabs['0:0'], column);
  assert.equal(M.problems(s).length, 1);
});

test('los fragmentos anteriores y las entradas TAB invalidas se pueden pegar', () => {
  const s = M.emptyScore();
  s.rows[0][0] = [{ d: 'q', n: 37, at: 0 }];
  const f = copy(s, [{ mi: 0, i: 0 }]);
  delete f.tabs;
  delete f.pitches;
  assert.ok(M.pasteSelection(s, f, 1));
  f.tabs = [null, { notes: [null], column: [5] }, { notes: [{ mi: 99, i: 0, midi: 64 }], column: [5] }];
  assert.ok(M.pasteSelection(s, f, 2));
  assert.equal(s.tabs, undefined);
});

test('pegar en una partitura nueva con TAB apagada conserva la altura y la digitacion de otra armadura', () => {
  const source = M.emptyScore();
  source.fifths = 1;
  source.rows[0][0] = [{ d: 'q', n: 38, at: 0 }];
  source.tabs = { '0:0': [null, 7, null, null, null, null] };
  const destination = M.emptyScore();
  const fragment = copy(source, [{ mi: 0, i: 0 }]);
  assert.ok(M.pasteSelection(destination, fragment, 0));
  assert.deepEqual(destination.tabs, source.tabs);
  assert.deepEqual(M.attacks(destination)[0].midis, M.attacks(source)[0].midis);
  assert.equal(destination.showTabs, undefined);
});


test('copiar una nota con alteracion heredada conserva su sonido sin afectar las notas del destino', () => {
  const source = M.emptyScore();
  source.rows[0][0] = [{ d: 'q', n: 38, acc: '#', at: 0 }, { d: 'q', n: 38, at: 24 }];
  source.tabs = { '0:24': [null, 7, null, null, null, null] };
  const destination = M.emptyScore();
  destination.rows[0][0] = [{ d: 'q', n: 37, at: 0 }, { d: 'q', n: 38, at: 24 }];
  M.pasteSelection(destination, copy(source, [{ mi: 0, i: 1 }]), 0);
  // La nota pegada va como otra voz en el mismo tiempo: las del destino siguen sonando igual.
  assert.deepEqual(M.attacks(destination).map(a => a.midis), [[64], [65, 66]]);
});

test('copiar entre claves conserva la octava sonora y la TAB', () => {
  const source = M.emptyScore();
  source.clef = 'treble';
  source.rows[0][0] = [{ d: 'q', n: 30, at: 0 }];
  source.tabs = { '0:0': column };
  const destination = M.emptyScore();
  M.pasteSelection(destination, copy(source, [{ mi: 0, i: 0 }]), 0);
  assert.deepEqual(destination.tabs, source.tabs);
  assert.deepEqual(M.attacks(destination)[0].midis, [64]);
  assert.equal(destination.rows[0][0][0].n, 37);
});
