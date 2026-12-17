/* Posiciones más arriba en el mástil (scripts/import-upper-positions.js): las posiciones
   generadas deben ser tocables y, en los acordes con bajo invertido, tener ese bajo. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pitchClass, soundingFrets } = require('../src/shared/note-match.js');

function loadBrowserScript(file) {
  const fakeWindow = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/shared', file), 'utf8'), { window: fakeWindow });
  return fakeWindow;
}
const CHORDS = loadBrowserScript('chords-db.js').CHORDS;
const OPEN_MIDI = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
const upper = CHORDS.flatMap((chord) => (chord.alternatePositions || []).filter((p) => p.kind === 'upper' || p.position > 1)
  .map((position) => ({ chord, position })));

test('G♯m/B tiene una posición alta con Re 9, Sol 8 y Si 9 (Si–Re♯–Sol♯)', () => {
  const chord = CHORDS.find((c) => c.name === 'G♯m/B');
  const frets = chord.alternatePositions.map((p) => soundingFrets(p.fingers, p.barres));
  assert.ok(frets.some((f) => f[4] === 9 && f[3] === 8 && f[2] === 9), 'falta la posición 9-8-9');
});

test('hay posiciones altas para el catálogo, y cada una se puede tocar', () => {
  assert.ok(upper.length > 500, `solo ${upper.length}`);
  for (const { chord, position } of upper) {
    const frets = soundingFrets(position.fingers, position.barres);
    const pressed = Object.values(frets).filter((f) => f > 0);
    assert.ok(Object.keys(frets).length >= 3, `${chord.name}: menos de 3 cuerdas`);
    assert.ok(Math.max(...pressed) - Math.min(...pressed) <= 3, `${chord.name}: estira la mano`);
    assert.equal(position.position, Math.min(...pressed), `${chord.name}: la posición es el traste más bajo`);
    const fingers = position.fingers.filter((f) => typeof f[1] === 'number').length + position.barres.length;
    assert.ok(fingers <= 4, `${chord.name}: más de 4 dedos`);
  }
});

test('en los acordes con bajo invertido la nota más grave de cada posición es ese bajo', () => {
  for (const { chord, position } of upper) {
    const m = chord.name.match(/\/([A-G][♯♭]?)$/);
    if (!m) continue;
    const midi = Object.entries(soundingFrets(position.fingers, position.barres)).map(([s, f]) => OPEN_MIDI[s] + f);
    assert.equal(Math.min(...midi) % 12, pitchClass(m[1]), `${chord.name}: el bajo no es ${m[1]}`);
  }
});
