/* Acordes con bajo invertido (familia "slash"): el bajo y las notas deben ser los del nombre. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { CHORDS } = require('../src/shared/chords-db.js');
const { pitchClass, soundingFrets } = require('../src/shared/note-match.js');

const OPEN_MIDI = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
const TONES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
const NAME = /^([A-G][♯♭]?)(m7|m|7|maj7)?\/([A-G][♯♭#]?)$/;

const slash = CHORDS.filter((c) => (c.families || []).includes('slash'));

test('D7/A existe y se toca con la 5ª cuerda al aire como bajo', () => {
  const chord = slash.find((c) => c.name === 'D7/A');
  assert.ok(chord);
  const frets = soundingFrets(chord.fingers, chord.barres);
  assert.deepEqual([6, 5, 4, 3, 2, 1].map((s) => frets[s] ?? 'x'), ['x', 0, 0, 2, 1, 2]);
});

test('hay slash chords de las cinco calidades en las doce raíces', () => {
  for (const quality of Object.keys(TONES)) {
    const roots = new Set(slash.map((c) => c.name.match(NAME)).filter((m) => m && (m[2] || '') === quality)
      .map((m) => pitchClass(m[1])));
    assert.equal(roots.size, 12, `calidad "${quality}"`);
  }
});

test('cada slash chord: el bajo es la nota más grave y todas las notas son del acorde', () => {
  const names = new Set();
  for (const chord of slash) {
    assert.ok(!names.has(chord.name), `${chord.name} repetido`);
    names.add(chord.name);
    const m = chord.name.match(NAME);
    if (!m) continue; // slash con otras calidades (no cubiertas por este test)
    const root = pitchClass(m[1]);
    const bass = pitchClass(m[3].replace('#', '♯'));
    const frets = soundingFrets(chord.fingers, chord.barres);
    const midi = Object.entries(frets).map(([string, fret]) => OPEN_MIDI[string] + fret);
    assert.ok(midi.length >= 3, `${chord.name}: menos de 3 cuerdas`);
    assert.equal(Math.min(...midi) % 12, bass, `${chord.name}: el bajo no es ${m[3]}`);
    const allowed = new Set(TONES[m[2] || ""].map((t) => (root + t) % 12).concat(bass));
    for (const note of midi) assert.ok(allowed.has(note % 12), `${chord.name}: nota ajena`);
  }
});
