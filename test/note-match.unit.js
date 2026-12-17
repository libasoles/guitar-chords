/* Unit tests for note-match.js. Run: node test/note-match.unit.js */

const test = require('node:test');
const assert = require('node:assert/strict');

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { pitchClass, chordPitchClasses, soundingFrets, voicingNotes, toMask, matchByNotes } = require('../src/shared/note-match.js');

// chords-db.js y chord-positions.js son scripts de navegador (window.*).
function loadBrowserScript(file) {
  const fakeWindow = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/shared', file), 'utf8'), { window: fakeWindow });
  return fakeWindow;
}
const CHORDS = loadBrowserScript('chords-db.js').CHORDS;
const { getPositions } = loadBrowserScript('chord-positions.js').ChordPositions;
const chordsByName = Object.fromEntries(CHORDS.map((c) => [c.name, c]));

test('pitchClass: naturales y alteraciones', () => {
  assert.equal(pitchClass('C'), 0);
  assert.equal(pitchClass('C♯'), 1);
  assert.equal(pitchClass('D♭'), 1);
  assert.equal(pitchClass('B♭'), 10);
  assert.equal(pitchClass('B'), 11);
  assert.equal(pitchClass('nope'), null);
  assert.equal(pitchClass(''), null);
});

test('chordPitchClasses: colapsa octavas/duplicados a un set único', () => {
  const set = chordPitchClasses({ notes: 'E B E G♯ B E' });
  assert.deepEqual([...set].sort((a, b) => a - b), [4, 8, 11]);
});

test('chordPitchClasses: acorde sin notes → set vacío', () => {
  assert.equal(chordPitchClasses({}).size, 0);
  assert.equal(chordPitchClasses(null).size, 0);
});

test('soundingFrets: cejilla como piso, dedos la pisan, x silencia', () => {
  const frets = soundingFrets([[6, 'x'], [4, 3], [1, 'o']], [{ fromString: 5, toString: 1, fret: 1 }]);
  assert.deepEqual(frets, { 1: 0, 2: 1, 3: 1, 4: 3, 5: 1 });
});

test('voicingNotes: notas que suenan de la 6ª a la 1ª, sin cuerdas mudas', () => {
  const f6 = chordsByName.F6;
  assert.deepEqual(voicingNotes(f6, f6).map((n) => n.note), ['F', 'A', 'D', 'F']);
  const f = chordsByName.F; // cejilla en el traste 1 que cubre las cuerdas sin dedo
  assert.deepEqual(voicingNotes(f, f).map((n) => n.note), ['F', 'C', 'F', 'A', 'C', 'F']);
});

test('toMask: clases de altura → máscara de 12 bits', () => {
  assert.equal(toMask([0, 4, 7]), 0b10010001);
  assert.equal(toMask([]), 0);
});

test('chords-db: `notes` coincide con lo que suena en la digitación', () => {
  CHORDS.forEach((chord) => {
    const fromNotes = [...chordPitchClasses(chord)].sort((a, b) => a - b);
    const sounding = [...new Set(voicingNotes(chord, chord).map((n) => n.pc))].sort((a, b) => a - b);
    assert.deepEqual(sounding, fromNotes, chord.name);
  });
});

test('matchByNotes: selección vacía → sin resultados', () => {
  assert.deepEqual(matchByNotes([], CHORDS, getPositions), []);
  assert.deepEqual(matchByNotes(new Set(), CHORDS, getPositions), []);
});

test('matchByNotes: Fa-La-Do-Re no trae acordes cuya digitación omite alguna', () => {
  const chords = ['F6', 'B♭maj9', 'Dm9', 'Dm7'].map((n) => chordsByName[n]);
  const result = matchByNotes([5, 9, 0, 2], chords, getPositions);
  // B♭maj9 no figura: ninguna de sus posiciones suena el Fa, La, Do y Re a la vez.
  assert.deepEqual(result.map((m) => m.chord.name), ['F6', 'Dm7', 'Dm9']);
  // El F6 abierto omite el Do: solo entran sus formas de cejilla.
  assert.ok(result[0].positions.every((p) => p.kind !== 'open'));
});

test('matchByNotes: C7 sólo con la cejilla en la 5ª (la abierta omite el Sol)', () => {
  const result = matchByNotes([0, 4, 7, 10], [chordsByName.C7], getPositions);
  assert.equal(result.length, 1);
  assert.ok(result[0].positions.every((p) => p.kind !== 'open'));
  assert.equal(result[0].positions[0].kind, 'barre5');
  assert.equal(result[0].positions[0].notes, 'C G B♭ E G');
});

test('matchByNotes: devuelve todas las posiciones que matchean', () => {
  const result = matchByNotes([7, 11, 2], [chordsByName.G], getPositions);
  const sounding = getPositions(chordsByName.G).filter((position) =>
    [7, 11, 2].every((pc) => voicingNotes(chordsByName.G, position).some((n) => n.pc === pc)));
  assert.ok(sounding.length >= 2);
  assert.equal(result[0].positions.length, sounding.length);
});

test('matchByNotes: sin getPositions usa sólo la digitación base', () => {
  const result = matchByNotes([0, 4, 7, 10], [chordsByName.C7]);
  assert.deepEqual(result, []);
});

test('matchByNotes: menos notas extra primero', () => {
  const chords = ['Cmaj7', 'C'].map((n) => chordsByName[n]);
  const result = matchByNotes([0, 4, 7], chords);
  assert.deepEqual(result.map((m) => m.chord.name), ['C', 'Cmaj7']);
});

test('matchByNotes: enarmónicos (D♭ y C♯) son la misma clase de altura', () => {
  const result = matchByNotes([1], [chordsByName['D♭']]);
  assert.deepEqual(result.map((m) => m.chord.name), ['D♭']);
});

const eleventhRoots = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const eleventhVoicings = {
  '11': [0, 2, 4, 5, 10], // Sin quinta.
  'm11': [0, 2, 3, 5, 10], // Sin quinta; las posiciones pueden omitir la novena.
  'maj11': [0, 4, 5, 7, 11], // Sin novena.
  '(add11)': [0, 4, 5, 7], // Sin séptima ni novena.
  'm13': [0, 3, 9, 10], // Sin quinta, novena ni oncena.
  'maj13': [0, 4, 9, 11], // Sin quinta, novena ni oncena.
  '13': [0, 4, 9, 10], // Sin quinta ni novena.
};

for (const [suffix, intervals] of Object.entries(eleventhVoicings)) {
  test(`acordes ${suffix}: doce raíces, notas correctas y reconocibles por el widget`, () => {
    for (const root of eleventhRoots) {
      const name = root + suffix;
      const chord = chordsByName[name];
      assert.ok(chord, `Falta ${name}`);
      const expected = intervals.map((i) => (pitchClass(root) + i) % 12).sort((a, b) => a - b);
      assert.deepEqual([...chordPitchClasses(chord)].sort((a, b) => a - b), expected, `${name}: notas declaradas`);
      const positions = getPositions(chord);
      for (const position of positions) {
        const actual = [...new Set(voicingNotes(chord, position).map((n) => n.pc))].sort((a, b) => a - b);
        const ninth = (pitchClass(root) + 2) % 12;
        const omitsNinth = suffix === 'm11' && !actual.includes(ninth);
        assert.deepEqual(actual, omitsNinth ? expected.filter((pc) => pc !== ninth) : expected, name);
        const frets = Object.values(soundingFrets(position.fingers, position.barres)).filter((f) => f > 0);
        assert.ok(Math.max(...frets) - Math.min(...frets) <= 3, `${name}: extensión de la mano`);
      }
      assert.ok(matchByNotes(expected, CHORDS, getPositions).some((m) => m.chord.name === name), name);
    }
  });
}

test('Mi–Sol♯–Si–La encuentra E(add11) como coincidencia exacta', () => {
  const results = matchByNotes([4, 8, 11, 9], CHORDS, getPositions);
  assert.ok(results.some((m) => m.chord.name === 'E(add11)'));
  assert.equal(results[0].chord.name, 'E(add11)');
  assert.equal(results[0].positions[0].notes, 'E A E G♯ B E');
});

for (const [quality, intervals] of [
  ['maj7', [0, 4, 7, 11]],
  ['7', [0, 4, 10]],
  ['m7', [0, 3, 7, 10]],
  ['maj9', [0, 2, 4, 11]], // Voicings sin quinta.
  ['9', [0, 2, 4, 10]],
  ['m9', [0, 2, 3, 10]],
  ['m7♭5', [0, 3, 6, 10]],
  ['add9', [0, 2, 4, 7]],
  ['m(add9)', [0, 2, 3, 7]],
]) {
  test(`${quality}: doce fundamentales y posiciones con todas las notas de la fórmula`, () => {
    const chords = CHORDS.filter((c) => c.name.replace(/^[A-G][♭♯]?/, '') === quality);
    assert.equal(chords.length, 12);
    const roots = new Set();
    for (const chord of chords) {
      const root = pitchClass(chord.name.match(/^[A-G][♭♯]?/)[0]);
      roots.add(root);
      const expected = toMask(intervals.map((i) => (root + i) % 12));
      // Las séptimas dominantes pueden omitir la quinta (p. ej. C7); en m9 es opcional
      // (Gm9 tiene una forma de cejilla que la incluye y otra que la omite).
      const optionalFifth = quality === '7' || quality === 'm9' ? toMask([(root + 7) % 12]) : 0;
      assert.equal(toMask([...chordPitchClasses(chord)]) & ~optionalFifth, expected, `${chord.name}: notas declaradas`);
      for (const position of getPositions(chord)) {
        assert.equal(toMask(voicingNotes(chord, position).map((n) => n.pc)) & ~optionalFifth, expected, chord.name);
      }
    }
    assert.equal(roots.size, 12);
  });
}

test('cada familia del catálogo tiene las doce fundamentales', () => {
  for (const quality of ['', 'm', '7', 'm7', 'maj7', 'mMaj7', 'sus2', 'sus4',
    '6', 'm6', 'maj9', '9', 'm9', '7♭9', '11', 'm11', 'maj11', '(add11)',
    '13', 'm13', 'maj13', 'm7♭5', 'aug', 'add9', 'm(add9)', 'dim7']) {
    const roots = CHORDS.filter((c) => c.name.replace(/^[A-G][♭♯]?/, '') === quality)
      .map((c) => pitchClass(c.name.match(/^[A-G][♭♯]?/)[0]));
    assert.equal(new Set(roots).size, 12, quality || 'mayor');
  }
});
