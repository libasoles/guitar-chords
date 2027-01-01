'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const cs = require('../src/site/chord-scales');
const { KEYS, noteName } = require('../src/site/harmonic-field');

const MODES = [
  // acorde en Do, tensiones, notas a evitar
  ['Cmaj7', '9, 13', '11'], ['Dm7', '9, 11, 13*', '—'], ['Em7', '11', '♭9, ♭13'], ['Fmaj7', '9, ♯11, 13', '—'],
  ['G7', '9, 13', '11'], ['Am7', '9, 11', '♭13'], ['Bm7♭5', '11, ♭13', '♭9'],
];

test('cada modo tiene las mismas tensiones y notas a evitar en las 12 tonalidades', () => {
  MODES.forEach(([name, tensions, avoid], degree) => {
    assert.equal(cs.modeScale('C', degree).name, name);
    KEYS.forEach((key) => {
      const scale = cs.modeScale(key, degree);
      assert.equal(cs.labels(scale, 'tension'), tensions, key + ' ' + scale.name);
      assert.equal(cs.labels(scale, 'avoid'), avoid, key + ' ' + scale.name);
    });
  });
});

test('escalas sobre G7: contienen la 3ra y la 7ma del acorde y se escriben como en el articulo', () => {
  const spelled = cs.DOMINANTS.map((_, i) => cs.dominantScale(i).notes.map((n) => noteName(n)).join(' '));
  assert.deepEqual(spelled, ['G A B C D E F', 'G A♭ B C D E♭ F', 'G A B C♯ D E F', 'G A♭ B♭ B C♯ D E F', 'G A♭ B♭ B D♭ E♭ F', 'G A B C♯ D♯ F']);
  spelled.forEach((scale) => assert.ok(/\bB( |$)/.test(scale) && / F$/.test(scale), scale));
});

test('del modo mas brillante al mas oscuro cambia una sola nota, que baja un semitono', () => {
  cs.BRIGHTNESS.slice(1).forEach((row, i) => {
    const before = cs.BRIGHTNESS[i].notes;
    const added = row.notes.filter((n) => !before.includes(n));
    const gone = before.filter((n) => !row.notes.includes(n));
    assert.deepEqual([added.length, gone.length, gone[0] - added[0]], [1, 1, 1]);
  });
});
