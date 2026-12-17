#!/usr/bin/env node
'use strict';
/* Importa posiciones más arriba en el mástil desde tombatossals/chords-db (MIT)
   como `alternatePositions` de los acordes que ya existen en chords-db.js.

     git clone --depth 1 https://github.com/tombatossals/chords-db <dir>
     node scripts/import-upper-positions.js <dir>

   Reescribe sólo el bloque entre las marcas GENERADO, al final de chords-db.js.
   No agrega acordes ni toca las digitaciones curadas: cada posición nueva se
   cuelga del acorde del mismo nombre (raíz + calidad + bajo, por clase de altura).
   Antes de entrar, cada posición se valida contra la altura real de cada cuerda
   (campo `midi` del origen), contra las notas que exige la calidad, contra el
   bajo (en los acordes con bajo invertido) y contra el estiramiento de la mano.
   Las posiciones que ya existen (por trastes que suenan) no se repiten. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SHARED = path.join(__dirname, '..', 'src', 'shared');
const DB = path.join(SHARED, 'chords-db.js');
const SOURCE_LABEL = 'tombatossals/chords-db, MIT';
const BEGIN = `// >>> GENERADO por scripts/import-upper-positions.js (${SOURCE_LABEL})`;
const END = '// <<< GENERADO posiciones';

const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // 6ª → 1ª
const KEYS = { C: 0, Csharp: 1, D: 2, Eb: 3, E: 4, F: 5, Fsharp: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const mod = (n) => ((n % 12) + 12) % 12;

/* Calidades del catálogo: sufijo del origen → sufijo nuestro, con las notas
   (semitonos sobre la raíz) que debe sonar y las que además se admiten. */
const QUALITIES = {
  major: { ours: '', need: [0, 4, 7], allow: [] },
  minor: { ours: 'm', need: [0, 3, 7], allow: [] },
  7: { ours: '7', need: [0, 4, 10], allow: [7] },
  m7: { ours: 'm7', need: [0, 3, 7, 10], allow: [] },
  maj7: { ours: 'maj7', need: [0, 4, 7, 11], allow: [] },
  6: { ours: '6', need: [0, 4, 9], allow: [7] },
  m6: { ours: 'm6', need: [0, 3, 9], allow: [7] },
  9: { ours: '9', need: [0, 4, 10, 2], allow: [] },
  m9: { ours: 'm9', need: [0, 3, 10, 2], allow: [7] },
  maj9: { ours: 'maj9', need: [0, 4, 11, 2], allow: [] },
  // Cada calidad suena exactamente las notas que declara el catálogo (test/note-match.unit.js).
  // Las oncenas y trecenas suenan exactamente las notas que declara el catálogo (test/note-match.unit.js).
  11: { ours: '11', need: [0, 2, 4, 5, 10], allow: [] },
  m11: { ours: 'm11', need: [0, 3, 5, 10], allow: [2] },
  maj11: { ours: 'maj11', need: [0, 4, 5, 7, 11], allow: [] },
  13: { ours: '13', need: [0, 4, 9, 10], allow: [] },
  maj13: { ours: 'maj13', need: [0, 4, 9, 11], allow: [] },
  sus2: { ours: 'sus2', need: [0, 2, 7], allow: [] },
  sus4: { ours: 'sus4', need: [0, 5, 7], allow: [] },
  sus: { ours: 'sus4', need: [0, 5, 7], allow: [] },
  add9: { ours: 'add9', need: [0, 4, 2, 7], allow: [] },
  madd9: { ours: 'm(add9)', need: [0, 3, 2, 7], allow: [] },
  add11: { ours: '(add11)', need: [0, 4, 5, 7], allow: [] },
  m7b5: { ours: 'm7♭5', need: [0, 3, 6, 10], allow: [] },
  dim7: { ours: 'dim7', need: [0, 3, 6, 9], allow: [] },
  aug: { ours: 'aug', need: [0, 4, 8], allow: [] },
  mmaj7: { ours: 'mMaj7', need: [0, 3, 11], allow: [7] },
  '7b9': { ours: '7♭9', need: [0, 4, 10, 1], allow: [7] },
};
/* Calidades de los acordes con bajo invertido (sufijo del origen: "m/B", "/E"). */
const SLASH_QUALITIES = {
  '': { ours: '', tones: [0, 4, 7] },
  m: { ours: 'm', tones: [0, 3, 7] },
};

function pitchClass(note) {
  const shift = (note.slice(1).match(/[♯#]/g) || []).length - (note.slice(1).match(/[♭b]/g) || []).length;
  return mod(NATURAL[note[0]] + shift);
}

/* Absolutiza una posición del origen. Devuelve null si no es coherente. */
function absolute(position) {
  const { frets, baseFret, midi } = position;
  const lift = baseFret > 1 ? baseFret - 1 : 0;
  const strings = frets.map((f) => (f < 0 ? null : f === 0 ? 0 : f + lift));
  const sounding = strings.map((f, i) => (f === null ? null : OPEN_MIDI[i] + f)).filter((m) => m !== null);
  if (JSON.stringify(sounding) !== JSON.stringify(midi)) return null;
  return strings;
}

/* Cejilla: la del origen vale si cubre dos o más cuerdas contiguas, todas
   a ese traste o más arriba (una cuerda al aire en medio la rompe). */
function barreOf(position, strings) {
  const lift = position.baseFret > 1 ? position.baseFret - 1 : 0;
  const [relative] = position.barres || [];
  if (relative === undefined) return { barre: null };
  const fret = relative + lift;
  const idx = strings.map((f, i) => (f === fret && position.fingers[i] === 1 ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 2) return { barre: null };
  const [first, last] = [Math.min(...idx), Math.max(...idx)];
  for (let i = first; i <= last; i++) if (strings[i] === null || strings[i] < fret) return { invalid: true };
  return { barre: { fromString: 6 - first, toString: 6 - last, fret } };
}

function toPosition(position, strings) {
  const { barre, invalid } = barreOf(position, strings);
  if (invalid) return null;
  const covered = (i) => barre && 6 - i <= barre.fromString && 6 - i >= barre.toString && strings[i] === barre.fret;
  const fretted = strings.filter((f) => f > 0);
  if (!fretted.length) return null;
  const min = Math.min(...fretted);
  const max = Math.max(...fretted);
  if (max - min > 3) return null;
  const fingers = [];
  strings.forEach((fret, i) => {
    const string = 6 - i;
    if (fret === null) fingers.push([string, 'x']);
    else if (fret === 0) fingers.push([string, 'o']);
    else if (!covered(i)) {
      const finger = position.fingers[i];
      fingers.push(finger ? [string, fret, String(finger)] : [string, fret]);
    }
  });
  const used = (barre ? 1 : 0) + fingers.filter((f) => typeof f[1] === 'number').length;
  if (used > 4) return null;
  return {
    fingers, barres: barre ? [barre] : [], position: min,
    hasBarre: Boolean(barre), kind: barre ? (barre.fromString === 6 ? 'barre6' : 'barre5') : 'upper',
  };
}

/* Los trastes que suenan en una posición (cejilla incluida), para no repetir. */
function sounds(position) {
  const frets = {};
  for (const [string, fret] of position.fingers) if (typeof fret === 'number') frets[string] = fret;
  for (const [string, fret] of position.fingers) if (fret === 'o') frets[string] = 0;
  for (const b of position.barres || []) {
    for (let s = b.fromString; s >= b.toString; s--) if (!(s in frets)) frets[s] = b.fret;
  }
  return JSON.stringify([6, 5, 4, 3, 2, 1].map((s) => (s in frets ? frets[s] : null)));
}

function validate(strings, rootPc, need, allow, bassPc) {
  const midi = strings.map((f, i) => (f === null ? null : OPEN_MIDI[i] + f)).filter((m) => m !== null);
  if (midi.length < 3) return false;
  if (bassPc !== undefined && mod(Math.min(...midi)) !== bassPc) return false;
  const pcs = new Set(midi.map(mod));
  const wanted = new Set([...need, ...allow].map((t) => mod(rootPc + t)));
  if ([...pcs].some((pc) => !wanted.has(pc))) return false;
  return need.every((t) => pcs.has(mod(rootPc + t)));
}

function main(dir) {
  const source = fs.readFileSync(DB, 'utf8');
  const start = source.indexOf(BEGIN);
  const before = start === -1 ? source.trimEnd() + '\n' : source.slice(0, start);
  const endAt = source.indexOf(END);
  const after = start === -1 ? '' : source.slice(endAt + END.length).replace(/^\n/, '');
  const cleanSource = before + after;

  const sandbox = { window: {} };
  vm.runInNewContext(cleanSource, sandbox);
  const chords = sandbox.window.CHORDS;
  const positions = {};
  vm.runInNewContext(fs.readFileSync(path.join(SHARED, 'chord-positions.js'), 'utf8'), { window: positions });
  const { getPositions } = positions.ChordPositions;

  // Nuestros acordes por "raíz|calidad|bajo", con las raíces de nombre y de alias.
  const ours = new Map();
  const plainOurs = new Set(Object.values(QUALITIES).map((q) => q.ours));
  const slashOurs = new Set(Object.values(SLASH_QUALITIES).map((q) => q.ours));
  for (const chord of chords) {
    for (const name of [chord.name, ...(chord.aliases || [])]) {
      const m = name.match(/^([A-G][♯♭]?)([^/]*)(?:\/([A-G][♯♭]?))?$/);
      if (!m) continue;
      const [, root, suffix, bass] = m;
      if (bass ? !slashOurs.has(suffix) : !plainOurs.has(suffix)) continue;
      const key = [pitchClass(root), suffix, bass ? pitchClass(bass) : ''].join('|');
      if (name === chord.name || !ours.has(key)) ours.set(key, chord);
    }
  }
  if (new Set(chords.map((c) => c.name)).size !== chords.length) throw new Error('Hay nombres repetidos en chords-db.js');

  const guitar = JSON.parse(fs.readFileSync(path.join(dir, 'lib', 'guitar.json'), 'utf8'));
  const known = new Map(); // nombre → Set de formas que suenan
  const added = new Map();
  let candidates = 0;
  let unmapped = 0;
  const skipped = {};
  for (const [keyName, entries] of Object.entries(guitar.chords)) {
    const rootPc = KEYS[keyName];
    for (const entry of entries) {
      let quality;
      let bassPc;
      let suffix;
      let need;
      let allow;
      const slash = entry.suffix.match(/^(m?)\/([A-G][#b]?)$/);
      if (slash) {
        const q = SLASH_QUALITIES[slash[1]];
        bassPc = pitchClass(slash[2].replace('#', '♯').replace('b', '♭'));
        suffix = q.ours;
        // Suena la raíz, la tercera y el bajo; la quinta es opcional, y también
        // el bajo de paso (segunda, séptima...) cuando el catálogo lo tiene.
        const bassTone = mod(bassPc - rootPc);
        need = [...new Set([q.tones[0], q.tones[1], bassTone])];
        allow = [...new Set([...q.tones, bassTone])];
        quality = q;
      } else {
        quality = QUALITIES[entry.suffix];
        if (!quality) { unmapped += entry.positions.length; continue; }
        suffix = quality.ours;
        ({ need, allow } = quality);
      }
      const chord = ours.get([rootPc, suffix, bassPc === undefined ? '' : bassPc].join('|'));
      if (!chord) { unmapped += entry.positions.length; continue; }
      if (!known.has(chord.name)) known.set(chord.name, new Set(getPositions(chord).map(sounds)));

      for (const original of entry.positions) {
        candidates++;
        const strings = absolute(original);
        if (!strings) { skipped.midi = (skipped.midi || 0) + 1; continue; }
        if (!validate(strings, rootPc, need, allow, bassPc)) { skipped.notes = (skipped.notes || 0) + 1; continue; }
        const position = toPosition(original, strings);
        if (!position) { skipped.hand = (skipped.hand || 0) + 1; continue; }
        const shape = sounds(position);
        if (known.get(chord.name).has(shape)) { skipped.repeated = (skipped.repeated || 0) + 1; continue; }
        known.get(chord.name).add(shape);
        if (!added.has(chord.name)) added.set(chord.name, []);
        added.get(chord.name).push(position);
      }
    }
  }

  const lines = [];
  for (const chord of chords) {
    const list = added.get(chord.name);
    if (!list) continue;
    list.sort((a, b) => a.position - b.position || sounds(a).localeCompare(sounds(b)));
    lines.push(`    ${JSON.stringify(chord.name)}: [\n${list.map((p) => `      ${stringify(p)}`).join(',\n')}\n    ],`);
  }
  const block = `${BEGIN}\n` +
    '(function (chords) {\n' +
    '  var extra = {\n' + lines.join('\n') + '\n  };\n' +
    '  chords.forEach(function (chord) {\n' +
    '    if (extra[chord.name]) chord.alternatePositions = (chord.alternatePositions || []).concat(extra[chord.name]);\n' +
    '  });\n' +
    "})((typeof window !== 'undefined' ? window : module.exports).CHORDS);\n" +
    `${END}\n`;

  // Va antes de la exportación final para el navegador, que se queda al final del archivo.
  const marker = '/* Los bundlers del navegador';
  const at = cleanSource.indexOf(marker);
  if (at === -1) throw new Error('chords-db.js perdió su cierre');
  fs.writeFileSync(DB, cleanSource.slice(0, at) + block + '\n' + cleanSource.slice(at));
  const total = [...added.values()].reduce((sum, list) => sum + list.length, 0);
  console.log(`${total} posiciones nuevas en ${added.size} acordes (de ${candidates} candidatas; ` +
    `sin acorde equivalente: ${unmapped}; descartadas: ${JSON.stringify(skipped)})`);
}

function stringify(p) {
  const fingers = p.fingers.map((f) => `[${f.map((v) => (typeof v === 'string' ? `'${v}'` : v)).join(',')}]`).join(',');
  const barres = p.barres.map((b) => `{fromString:${b.fromString},toString:${b.toString},fret:${b.fret}}`).join(',');
  return `{ fingers: [${fingers}], barres: [${barres}], position: ${p.position}, hasBarre: ${p.hasBarre}, kind: '${p.kind}' }`;
}

if (!process.argv[2]) {
  console.error('Uso: node scripts/import-upper-positions.js <directorio de tombatossals/chords-db>');
  process.exit(1);
}
main(process.argv[2]);
