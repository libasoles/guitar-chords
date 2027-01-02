'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const hf = require('../src/site/harmonic-field');
const { shapes } = require('../scripts/lib/article-harmonic-field');

const names = (key, scale, size) => hf.field(key, scale, size).map((c) => c.name).join(' ');

test('campo mayor: cada tonalidad escribe sus acordes con una letra por grado', () => {
  assert.equal(names('C', 'major', 3), 'C Dm Em F G Am B°');
  assert.equal(names('B♭', 'major', 3), 'B♭ Cm Dm E♭ F Gm A°');
  assert.equal(names('E', 'major', 4), 'Emaj7 F♯m7 G♯m7 Amaj7 B7 C♯m7 D♯m7♭5');
  hf.KEYS.forEach((key) => {
    const chords = hf.field(key, 'major', 3);
    assert.deepEqual(chords.map((c) => c.roman), ['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'VII°'], key);
    assert.equal(new Set(chords.map((c) => c.notes[0].letter)).size, 7, key);
  });
});

test('campo menor de La en sus tres escalas', () => {
  assert.equal(names('A', 'natural', 4), 'Am7 Bm7♭5 Cmaj7 Dm7 Em7 Fmaj7 G7');
  assert.equal(names('A', 'harmonic', 4), 'Am(maj7) Bm7♭5 Cmaj7♯5 Dm7 E7 Fmaj7 G♯°7');
  assert.equal(names('A', 'melodic', 4), 'Am(maj7) Bm7 Cmaj7♯5 D7 E7 F♯m7♭5 G♯m7♭5');
  assert.deepEqual(hf.field('A', 'harmonic', 4).map((c) => c.numeral), ['I', 'II', '♭III', 'IV', 'V', '♭VI', 'VII']);
});

test('cada posicion de guitarra solo toca notas de su acorde, con la fundamental en el bajo', () => {
  const open = [64, 59, 55, 50, 45, 40];
  const byKey = shapes();
  hf.KEYS.forEach((key) => hf.field(key, 'major', 4).forEach((chord) => {
    const shape = byKey[hf.shapeKey(chord)];
    const frets = new Array(6).fill(null);
    shape.barres.forEach((b) => { for (let s = b.toString; s <= b.fromString; s++) frets[s - 1] = b.fret; });
    shape.fingers.forEach(([s, f]) => { frets[s - 1] = f === 'x' ? null : f === 'o' ? 0 : f; });
    const sounding = frets.flatMap((f, i) => (f === null ? [] : [open[i] + f]));
    const wanted = new Set(chord.notes.map((n) => n.midi % 12));
    sounding.forEach((m) => assert.ok(wanted.has(m % 12), key + ' ' + chord.name + ' ' + frets));
    assert.equal(Math.min(...sounding) % 12, chord.notes[0].midi % 12, chord.name);
  }));
});

test('campo mayor con tonalidad: la armadura reemplaza las alteraciones de cada nota', () => {
  const paths = (svg) => (svg.match(/<path /g) || []).length;
  const plain = hf.drawField(hf.field('D', 'major', 3), { label: 'x' });
  const keyed = hf.drawField(hf.field('D', 'major', 3), { label: 'x', key: 'D' });
  assert.ok(paths(keyed) < paths(plain));
  assert.equal(hf.drawField(hf.field('C', 'major', 3), { label: 'x', key: 'C' }), hf.drawField(hf.field('C', 'major', 3), { label: 'x' }));
});

test('los numeros romanos de los parrafos van en bordo, sin tocar etiquetas ni marcadores', () => {
  const { markDegrees } = require('../scripts/lib/article-figures');
  assert.equal(markDegrees('<p>El II y <strong>V7</strong> %%PANEL:a|I;IV%% Vida</p>%%PANEL:b|V;I%%'),
    '<p>El <span class="degree">II</span> y <strong><span class="degree">V7</span></strong> %%PANEL:a|I;IV%% Vida</p>%%PANEL:b|V;I%%');
});
