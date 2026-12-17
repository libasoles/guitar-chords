#!/usr/bin/env node
'use strict';
/* Importa acordes con bajo invertido desde openchords (CC0) a chords-db.js.

     git clone --depth 1 --branch v2026.11.2 https://github.com/pepperhorn/openchords <dir>
     node scripts/import-slash-chords.js <dir>

   Reescribe sólo el bloque entre las marcas GENERADO; los acordes que ya
   existen fuera de él (curados a mano) no se tocan ni se duplican.
   Los datos de origen son en su mayoría generados por software, así que cada
   posición se valida acá (bajo, notas, estiramiento, dedos) antes de entrar. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DB = path.join(__dirname, '..', 'src', 'shared', 'chords-db.js');
const BEGIN = '  // >>> GENERADO por scripts/import-slash-chords.js (openchords v2026.11.2, CC0)';
const END = '  // <<< GENERADO';

const LETTERS = 'CDEFGAB';
const NATURAL = [0, 2, 4, 5, 7, 9, 11];
const SHARPS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // 6ª → 1ª
const TUNING = 'E2,A2,D3,G3,B3,E4';

/* tones: semitonos del acorde. basses: [semitonos, grados sobre la raíz] —
   las inversiones y, en mayor y menor, los bajos de paso habituales. */
const QUALITIES = {
  maj: { suffix: '', tones: [0, 4, 7], basses: [[4, 2], [7, 4], [10, 6], [11, 6], [2, 1]] },
  m: { suffix: 'm', tones: [0, 3, 7], basses: [[3, 2], [7, 4], [10, 6], [11, 6], [9, 5]] },
  7: { suffix: '7', tones: [0, 4, 7, 10], basses: [[4, 2], [7, 4], [10, 6]] },
  m7: { suffix: 'm7', tones: [0, 3, 7, 10], basses: [[3, 2], [7, 4], [10, 6]] },
  maj7: { suffix: 'maj7', tones: [0, 4, 7, 11], basses: [[4, 2], [7, 4], [11, 6]] },
};

const mod = (n) => ((n % 12) + 12) % 12;

function pitchClass(note) {
  const accidentals = note.slice(1);
  const shift = (accidentals.match(/[♯#s]/g) || []).length - (accidentals.match(/[♭b]/g) || []).length;
  return mod(NATURAL[LETTERS.indexOf(note[0])] + shift);
}

/* Deletreo teórico: la nota `degree` letras arriba de la raíz. Las dobles
   alteraciones se reemplazan por su enarmónico. */
function spell(root, semitones, degree) {
  const letter = LETTERS[(LETTERS.indexOf(root[0]) + degree) % 7];
  const pc = mod(pitchClass(root) + semitones);
  const shift = mod(pc - NATURAL[LETTERS.indexOf(letter)] + 6) - 6;
  if (shift === 0) return letter;
  if (shift === 1) return letter + '♯';
  if (shift === -1) return letter + '♭';
  return SHARPS[pc];
}

function loadSource(dir) {
  const byChord = new Map(); // "pcRaíz|calidad|pcBajo" → voicings
  const chordsDir = path.join(dir, 'chords');
  for (const folder of fs.readdirSync(chordsDir).sort()) {
    if (!fs.statSync(path.join(chordsDir, folder)).isDirectory()) continue;
    for (const file of fs.readdirSync(path.join(chordsDir, folder)).sort()) {
      if (!file.includes('_over_')) continue;
      const { chord, voicings } = JSON.parse(fs.readFileSync(path.join(chordsDir, folder, file), 'utf8'));
      if (!QUALITIES[chord.quality]) continue;
      const key = [pitchClass(chord.root), chord.quality, pitchClass(chord.bass)].join('|');
      byChord.set(key, (byChord.get(key) || []).concat(voicings));
    }
  }
  return byChord;
}

/* Devuelve la posición evaluada, o null si no es válida para este acorde. */
function evaluate(voicing, rootPc, quality, bassPc) {
  const r = voicing.realization;
  if (r.instrument !== 'guitar' || voicing.status !== 'live' || r.tuning.join() !== TUNING || r.capo) return null;
  const strings = r.strings;
  const midi = strings.map((f, i) => (f === null ? null : OPEN_MIDI[i] + f)).filter((m) => m !== null);
  if (midi.length < 3 || mod(Math.min(...midi)) !== bassPc) return null;

  const tones = QUALITIES[quality].tones.map((t) => mod(rootPc + t));
  const sounding = new Set(midi.map(mod));
  if ([...sounding].some((pc) => pc !== bassPc && !tones.includes(pc))) return null;
  // La quinta es la única nota que puede faltar.
  if (tones.some((pc) => pc !== mod(rootPc + 7) && !sounding.has(pc))) return null;

  const fretted = strings.filter((f) => f > 0);
  const min = fretted.length ? Math.min(...fretted) : 1;
  const max = fretted.length ? Math.max(...fretted) : 1;
  if (max - min > 3 || max > 12) return null;

  const covered = (i) => r.barres.some((b) => i >= Math.min(b.fromString, b.toString) &&
    i <= Math.max(b.fromString, b.toString) && strings[i] === b.fret);
  const fingersUsed = r.barres.length + strings.filter((f, i) => f > 0 && !covered(i)).length;
  if (fingersUsed > 4) return null;

  const first = strings.findIndex((f) => f !== null);
  const last = 5 - strings.slice().reverse().findIndex((f) => f !== null);
  const innerMutes = strings.slice(first, last + 1).filter((f) => f === null).length;
  const mutes = strings.filter((f) => f === null).length;
  // Orden de preferencia: 4 cuerdas o más, revisada, sin huecos, cerca de la cejuela, más cuerdas.
  const rank = [midi.length < 4 ? 1 : 0, voicing.tier === 'curated' ? 0 : 1, innerMutes > 1 ? 1 : 0, max, innerMutes, mutes,
    strings.reduce((sum, f) => sum + (f || 0), 0)];
  return { r, rank, min, max, covered, shape: strings.map((f) => (f === null ? 'x' : f)).join('-') };
}

function compare(a, b) {
  for (let i = 0; i < a.rank.length; i++) if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i];
  return a.shape.localeCompare(b.shape);
}

function entry(name, aliases, notes, { r, min, max, covered }) {
  const fingers = [];
  r.strings.forEach((fret, i) => {
    const string = 6 - i;
    if (fret === null) fingers.push(`[${string},'x']`);
    else if (fret === 0) fingers.push(`[${string},'o']`);
    else if (!covered(i)) fingers.push(`[${string},${fret}${r.fingers[i] ? `,'${r.fingers[i]}'` : ''}]`);
  });
  const barres = r.barres.map((b) => {
    const ends = [6 - b.fromString, 6 - b.toString];
    return `{fromString:${Math.max(...ends)},toString:${Math.min(...ends)},fret:${b.fret}}`;
  });
  const extra = (max > 4 ? `, position: ${min}` : '') + (barres.length ? `, barres: [${barres.join(',')}]` : '');
  return `  { name: '${name}', families: ['slash'], aliases: [${aliases.map((a) => `'${a}'`).join(',')}],\n` +
    `    notes: '${notes}'${extra},\n` +
    `    fingers: [${fingers.join(',')}] },`;
}

function main(dir) {
  const source = fs.readFileSync(DB, 'utf8');
  const [before, rest] = source.split(BEGIN + '\n');
  const after = rest === undefined ? undefined : rest.split(END + '\n')[1];
  if (after === undefined) throw new Error('chords-db.js no tiene las marcas GENERADO');

  const sandbox = { window: {} };
  vm.runInNewContext(before + after, sandbox);
  const chords = sandbox.window.CHORDS;
  const key = (name) => {
    const m = name.match(/^([A-G][♯♭#b]?)([^/]*)\/([A-G][♯♭#b]?)$/);
    return m && [pitchClass(m[1]), m[2] || 'maj', pitchClass(m[3])].join('|');
  };
  const existing = new Set(chords.map((c) => key(c.name)).filter(Boolean));

  const voicings = loadSource(dir);
  const out = [];
  const missing = [];
  for (const [quality, { suffix, basses }] of Object.entries(QUALITIES)) {
    // Las raíces se escriben como las escribe el catálogo para esa calidad.
    const plain = new RegExp(`^([A-G][♯♭]?)${suffix}$`);
    const roots = chords.filter((c) => plain.test(c.name))
      .sort((a, b) => pitchClass(a.name) - pitchClass(b.name));
    if (roots.length !== 12) throw new Error(`Se esperaban 12 raíces para "${quality}", hay ${roots.length}`);
    for (const chord of roots) {
      const root = chord.name.match(plain)[1];
      const otherRoots = chord.aliases.map((a) => (a.match(plain) || [])[1]).filter(Boolean);
      for (const [semitones, degree] of basses) {
        const rootPc = pitchClass(root);
        const bassPc = mod(rootPc + semitones);
        const id = [rootPc, quality, bassPc].join('|');
        if (existing.has(id)) continue;
        const bass = spell(root, semitones, degree);
        const name = `${root}${suffix}/${bass}`;
        const [best] = (voicings.get(id) || []).map((v) => evaluate(v, rootPc, quality, bassPc))
          .filter(Boolean).sort(compare);
        if (!best) { missing.push(name); continue; }
        const aliases = otherRoots.map((other) => `${other}${suffix}/${spell(other, semitones, degree)}`);
        // Notas de la 6ª a la 1ª cuerda, deletreadas según el acorde.
        const spelling = new Map([[rootPc, root], [bassPc, bass]]);
        QUALITIES[quality].tones.forEach((t, i) => {
          if (!spelling.has(mod(rootPc + t))) spelling.set(mod(rootPc + t), spell(root, t, i * 2));
        });
        const notes = best.r.strings.map((f, i) => (f === null ? null : spelling.get(mod(OPEN_MIDI[i] + f))))
          .filter(Boolean).join(' ');
        out.push(entry(name, aliases, notes, best));
      }
    }
  }

  fs.writeFileSync(DB, before + BEGIN + '\n' + out.join('\n') + '\n' + END + '\n' + after);
  console.log(`${out.length} acordes generados; ${missing.length} sin posición válida: ${missing.join(' ') || '-'}`);
}

if (!process.argv[2]) {
  console.error('Uso: node scripts/import-slash-chords.js <directorio de openchords>');
  process.exit(1);
}
main(process.argv[2]);
