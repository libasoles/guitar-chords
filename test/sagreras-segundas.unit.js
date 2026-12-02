/* Artefactos publicados de las Segundas lecciones de Sagreras (downloads/sagreras-segundas-lecciones).
   La TAB publicada debe ser la de la edicion de Marieh: cada nota de la fuente (scripts/sagreras-segundas/sources)
   en su cuerda y su traste, en el mismo compas y en el mismo tiempo.
   Run: node --test test/sagreras-segundas.unit.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { segundas } = require('../scripts/lib/article-sagreras');

const root = path.join(__dirname, '..');
const SOURCES = path.join(root, 'scripts', 'sagreras-segundas', 'sources');
const MEASURES = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'sagreras-segundas', 'measures.json'), 'utf8'));

function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function frac(n, d) { const g = gcd(Math.abs(n), d) || 1; return (n / g) + '/' + (d / g); }

/* Por compas, el conjunto «inicio|cuerda|traste» de las notas pulsadas (sin adornos ni continuaciones de ligadura).
   `staff`: solo las notas de ese pentagrama (la TAB del PDF es el 2). */
function plucked(xml, staff) {
  const measures = xml.match(/<measure[ >][\s\S]*?<\/measure>/g);
  let divisions = 1;
  return measures.map((m) => {
    const out = new Set();
    let t = 0;
    let last = 0;
    for (const el of m.match(/<(divisions)>\d+<\/divisions>|<(backup|forward)>[\s\S]*?<\/\2>|<note[ >][\s\S]*?<\/note>/g) || []) {
      if (el.startsWith('<divisions>')) { divisions = Number(el.match(/\d+/)[0]); continue; }
      const dur = Number((el.match(/<duration>(\d+)<\/duration>/) || [0, 0])[1]);
      if (el.startsWith('<backup')) { t -= dur; continue; }
      if (el.startsWith('<forward')) { t += dur; continue; }
      if (/<grace[\s/>]/.test(el)) continue;
      const chord = /<chord\s*\/>/.test(el);
      const start = chord ? last : t;
      if (!chord) { last = t; t += dur; }
      if (staff && !el.includes('<staff>' + staff + '</staff>')) continue;
      if (el.includes('print-object="no"') || /<rest[\s/>]/.test(el)) continue;
      if (/<tie type="stop"\s*\/>/.test(el)) continue;
      const string = el.match(/<string>(\d+)<\/string>/);
      const fret = el.match(/<fret>(\d+)<\/fret>/);
      if (!string || !fret) continue;
      out.add(frac(start, divisions) + '|' + string[1] + '|' + fret[1]);
    }
    return out;
  });
}

const published = segundas.publishedPieces();

test('every transcribed lesson is published', () => {
  const sources = fs.readdirSync(SOURCES).filter((f) => f.endsWith('.musicxml')).map((f) => parseInt(f, 10));
  assert.deepEqual(published.map((p) => p.number), sources.sort((a, b) => a - b));
  assert.ok(published.length >= 43);
});

for (const piece of published) {
  test(`lesson ${piece.number}: the published TAB is the edition's`, () => {
    const source = fs.readFileSync(path.join(SOURCES, String(piece.number).padStart(2, '0') + '.musicxml'), 'utf8');
    const out = fs.readFileSync(path.join(segundas.DOWNLOADS_DIR, piece.base + '.musicxml'), 'utf8');
    const want = plucked(source);
    const got = plucked(out, 2);
    assert.equal(got.length, want.length, 'compases');
    const counted = want.length - (/<measure number="0" implicit="yes"/.test(source) ? 1 : 0);
    assert.equal(counted, MEASURES[piece.number], 'compases del libro');
    want.forEach((cells, i) => assert.deepEqual([...got[i]].sort(), [...cells].sort(), `compas ${i + 1}`));
  });
}
