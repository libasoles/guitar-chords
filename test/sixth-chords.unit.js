const test = require('node:test');
const assert = require('node:assert/strict');
const { CHORDS } = require('../src/shared/chords-db.js');

const PC = { C: 0, 'D♭': 1, D: 2, 'E♭': 3, E: 4, F: 5, 'F♯': 6, G: 7, 'A♭': 8, A: 9, 'B♭': 10, B: 11 };
const OPEN = { 6: 4, 5: 9, 4: 2, 3: 7, 2: 11, 1: 4 };

test('every voicing of the major sixth chords sounds only chord tones, with root, third and sixth', () => {
  for (const [root, pc] of Object.entries(PC)) {
    const chord = CHORDS.find((c) => c.name === root + '6');
    for (const shape of [chord, ...(chord.alternatePositions || [])]) {
      const frets = {};
      for (const barre of shape.barres || []) {
        for (let s = barre.toString; s <= barre.fromString; s += 1) frets[s] = barre.fret;
      }
      for (const [string, fret] of shape.fingers) frets[string] = fret;
      const degrees = new Set(Object.keys(OPEN)
        .filter((s) => frets[s] !== 'x')
        .map((s) => (OPEN[s] + (typeof frets[s] === 'number' ? frets[s] : 0) - pc + 12) % 12));
      const label = `${chord.name} ${JSON.stringify(frets)}`;
      for (const degree of degrees) assert.ok([0, 4, 7, 9].includes(degree), label);
      for (const degree of [0, 4, 9]) assert.ok(degrees.has(degree), label);
    }
  }
});
