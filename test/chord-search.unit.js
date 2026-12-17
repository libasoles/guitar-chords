/* Unit tests for chord-search.js. Run: node test/chord-search.unit.js */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { normalize, matchChords, correctShorthand } = require('../src/shared/chord-search.js');

function loadChords() {
  const src = fs.readFileSync(path.join(__dirname, '../src/shared/chords-db.js'), 'utf8');
  const fakeWindow = {};
  const factory = vm.runInThisContext('(function(window){' + src + '\nreturn window;})');
  return factory(fakeWindow).CHORDS;
}

const CHORDS = loadChords();

function names(query) {
  return matchChords(query, CHORDS).map((c) => c.name);
}

test('la base se carga y no está vacía', () => {
  assert.ok(Array.isArray(CHORDS));
  assert.ok(CHORDS.length > 0);
});

test('normalize: minúsculas y sin espacios', () => {
  assert.equal(normalize(' CMAJ 7 '), 'cmaj7');
  assert.equal(normalize('A m 7'), 'am7');
});

test('normalize: símbolos ♭ ♯ △ Δ ø', () => {
  assert.equal(normalize('B♭'), 'bb');
  assert.equal(normalize('F♯'), 'f#');
  assert.equal(normalize('C△'), 'cmaj');
  assert.equal(normalize('CΔ'), 'cmaj');
  assert.equal(normalize('Bø'), 'bm7b5');
});

test('normalize: ° º ˚ → dim', () => {
  assert.equal(normalize('C°7'), 'cdim7');
  assert.equal(normalize('Cº7'), 'cdim7');
  assert.equal(normalize('C˚7'), 'cdim7');
});

test('"cº7" / "bº" (º del teclado español) → acorde dim7', () => {
  assert.deepEqual(names('cº7'), ['Cdim7']);
  assert.deepEqual(names('bº'), ['Bdim7']);
});

test('"º" solo matchea los acordes dim7', () => {
  const r = names('º');
  assert.ok(r.includes('Cdim7'));
  assert.ok(r.includes('Ddim7'));
});

test('atajos de MuseScore: o → °, 0 → ø', () => {
  assert.equal(correctShorthand('Bo'), 'B°');
  assert.equal(correctShorthand('bbo7'), 'bb°7');
  assert.equal(correctShorthand('Reo'), 'Re°');
  assert.equal(correctShorthand('B0'), 'Bø');
  assert.equal(correctShorthand('B07'), 'Bø7');
  assert.equal(normalize('Bø7'), 'bm7b5');
  assert.deepEqual(names('Bo'), ['Bdim7']);
  assert.deepEqual(names('Bo7'), ['Bdim7']);
});

test('atajos de MuseScore: Do sigue siendo la nota Do', () => {
  for (const q of ['Do', 'do7', 'Dom', 'so', 'sol', 'C', 'Cmaj7']) {
    assert.equal(correctShorthand(q), q);
  }
});

test('normalize: query vacía / null / sólo espacios → ""', () => {
  assert.equal(normalize(''), '');
  assert.equal(normalize('   '), '');
  assert.equal(normalize(null), '');
  assert.equal(normalize(undefined), '');
});

test('prefijo "am" incluye Am y Am7, excluye Caug', () => {
  const r = names('am');
  assert.ok(r.includes('Am'));
  assert.ok(r.includes('Am7'));
  assert.ok(!r.includes('Caug'));
  assert.ok(r.every((n) => !n.toLowerCase().startsWith('c')));
});

test('prefijo "C" no arrastra acordes que sólo lo tienen como alias interno', () => {
  const r = names('c');
  assert.ok(r.includes('C'));
  assert.ok(r.includes('Cmaj7'));
  assert.ok(r.includes('Caug'));
  assert.ok(!r.includes('Am'));
});

test('alias "amin" → Am y derivados', () => {
  assert.deepEqual(names('amin'), ['Am', 'Am13']);
});

test('alias "a-" → Am (y sus derivados por prefijo de alias)', () => {
  const r = names('a-');
  assert.ok(r.includes('Am'));
  assert.ok(r.includes('Am7'));
});

test('"cΔ" y "cmaj7" → Cmaj7 (match exacto primero; CmMaj7 puede aparecer después por fuzzy)', () => {
  assert.ok(names('cΔ').includes('Cmaj7'));
  const r = names('cmaj7');
  assert.equal(r[0], 'Cmaj7');
  assert.ok(r.every((n) => n === 'Cmaj7' || n === 'CmMaj7' || n.startsWith('Cmaj7/')));
});

test('"bø" y "bm7b5" → Bm7♭5', () => {
  assert.deepEqual(names('bø'), ['Bm7♭5']);
  assert.deepEqual(names('bm7b5'), ['Bm7♭5']);
});

test('"d/f♯" → D/F#', () => {
  assert.equal(names('d/f♯')[0], 'D/F#');
  assert.ok(names('d/f♯').every((n) => /\/F♯$|\/F#$/.test(n)));
});

test('" CMAJ 7 " → Cmaj7', () => {
  assert.equal(names(' CMAJ 7 ')[0], 'Cmaj7');
});

test('query vacía → []', () => {
  assert.deepEqual(matchChords('', CHORDS), []);
  assert.deepEqual(matchChords('   ', CHORDS), []);
});

test('query sin match → []', () => {
  assert.deepEqual(matchChords('zzz', CHORDS), []);
  assert.deepEqual(matchChords('x9', CHORDS), []);
});

test('"a" devuelve varios, con el match exacto primero', () => {
  const r = names('a');
  assert.ok(r.length > 1);
  assert.equal(r[0], 'A');
  ['A', 'Am', 'A7', 'Am7', 'Asus2', 'Asus4'].forEach((n) => {
    assert.ok(r.includes(n), `"a" debería incluir ${n}`);
  });
});

test('"d" devuelve varios, con el match exacto primero', () => {
  const r = names('d');
  assert.ok(r.length > 1);
  assert.equal(r[0], 'D');
  assert.ok(r.includes('Dm') && r.includes('D/F#'));
});

test('"cmaj" prioriza el match exacto (C, alias "Cmaj") sobre el prefijo más largo (Cmaj7)', () => {
  const r = names('cmaj');
  assert.ok(r.includes('C'));
  assert.ok(r.includes('Cmaj7'));
  assert.equal(r[0], 'C');
  assert.ok(r.indexOf('C') < r.indexOf('Cmaj7'));
});

test('matchChords con lista vacía o ausente → []', () => {
  assert.deepEqual(matchChords('a', []), []);
  assert.deepEqual(matchChords('a', undefined), []);
});

test('normalize: nota inicial en español → letra americana', () => {
  assert.equal(normalize('Do'), 'c');
  assert.equal(normalize('Re'), 'd');
  assert.equal(normalize('Mi'), 'e');
  assert.equal(normalize('Fa'), 'f');
  assert.equal(normalize('Sol'), 'g');
  assert.equal(normalize('La'), 'a');
  assert.equal(normalize('Si'), 'b');
});

test('normalize: cifrado español con calidad y alteraciones', () => {
  assert.equal(normalize('Dom'), 'cm');
  assert.equal(normalize('Sol7'), 'g7');
  assert.equal(normalize('Do♯m'), 'c#m');
  assert.equal(normalize('Reb'), 'db');
  assert.equal(normalize('Sim7b5'), 'bm7b5');
});

test('cifrado español "do" matchea lo mismo que "c"', () => {
  assert.deepEqual(names('do'), names('c'));
});

test('cifrado español "solm7" matchea "Gm7"', () => {
  assert.ok(names('solm7').includes('Gm7'));
});

test('cifrado español "la" matchea lo mismo que "a"', () => {
  assert.deepEqual(names('la'), names('a'));
});

test('"C9" matchea "Cmaj9" (novena sin "maj" explícito)', () => {
  assert.ok(names('C9').includes('Cmaj9'));
});

test('"9" sola matchea todos los acordes de novena, de cualquier raíz', () => {
  const r = names('9');
  assert.ok(r.includes('Cmaj9'));
  assert.ok(r.includes('Dmaj9'));
  assert.ok(r.includes('Em(add9)'));
});

test('"cmaj7" no matchea "D♭maj7" vía su alias enarmónico "C♯maj7"', () => {
  assert.ok(!names('cmaj7').includes('D♭maj7'));
});

test('normalize: abreviatura de una sola letra en español (r/m/l/s)', () => {
  assert.equal(normalize('R'), 'd');
  assert.equal(normalize('M'), 'e');
  assert.equal(normalize('L'), 'a');
  assert.equal(normalize('S'), 'g');
  assert.equal(normalize('Rm'), 'dm');
});

test('cifrado español "r" matchea lo mismo que "d" (buscar acordes de Re)', () => {
  assert.deepEqual(names('r'), names('d'));
  assert.ok(names('r').includes('D'));
});

test('normalize: "d" es D (Re) por defecto, pero Do (c) en modo español', () => {
  assert.equal(normalize('d'), 'd');
  assert.equal(normalize('d', 'es'), 'c');
  assert.equal(normalize('dm', 'es'), 'cm');
  assert.equal(normalize('do', 'es'), 'c');
});

test('modo español: "d" matchea Do (C), no D (Re)', () => {
  const r = matchChords('d', CHORDS, 'es').map((c) => c.name);
  assert.ok(r.includes('C'));
  assert.ok(!r.includes('D'));
});

test('modo inglés (sin notation): "d" sigue matcheando D (Re), no Do (C)', () => {
  const r = names('d');
  assert.ok(r.includes('D'));
  assert.ok(!r.includes('C'));
});

test('modo español: "Re7" resuelve a d7 (Re), no a c7 (Do) — la re→d no se re-pisa a c', () => {
  assert.equal(normalize('Re7', 'es'), 'd7');
  assert.equal(normalize('re', 'es'), 'd');
  assert.equal(normalize('Reb', 'es'), 'db');
});

test('modo español: "Re7" matchea D7 (Re), no D♭7/C7 (Do)', () => {
  const r = matchChords('Re7', CHORDS, 'es').map((c) => c.name);
  assert.ok(r.includes('D7'));
  assert.ok(!r.includes('C7'));
});

test('"dim" matchea los 12 acordes dim7, no sólo el de raíz D', () => {
  const r = names('dim');
  ['Cdim7', 'Ddim7', 'Edim7', 'Fdim7', 'Gdim7', 'Adim7', 'Bdim7'].forEach((n) => {
    assert.ok(r.includes(n), `"dim" debería incluir ${n}`);
  });
});

test('"dism" (prefijo de "disminuido") matchea los acordes dim7', () => {
  const r = names('dism');
  assert.ok(r.includes('Cdim7'));
  assert.ok(r.includes('Ddim7'));
});

test('"disminuido" completo matchea los acordes dim7', () => {
  const r = names('disminuido');
  assert.ok(r.includes('Cdim7'));
  assert.ok(r.includes('Ddim7'));
});

test('"aug" matchea acordes aumentados de varias raíces, no sólo A', () => {
  const r = names('aug');
  assert.ok(r.includes('Caug'));
  assert.ok(r.includes('Eaug'));
  assert.ok(r.includes('Aaug'));
});

test('"am" sigue matcheando sólo acordes de A, sin arrastrar "aumentado"', () => {
  const r = names('am');
  assert.ok(r.includes('Am'));
  assert.ok(!r.includes('Caug'));
  assert.ok(!r.includes('Eaug'));
});

test('"aum" y "aumentado" matchean los 12 acordes aumentados', () => {
  const AUG = ['Caug', 'Eaug', 'Aaug', 'Daug', 'Gaug', 'Faug'];
  ['aum', 'aumentado'].forEach((q) => {
    const r = names(q);
    AUG.forEach((n) => assert.ok(r.includes(n), `"${q}" debería incluir ${n}`));
  });
});

test('modo español: sílabas completas siguen resolviendo con la "d" ampliada', () => {
  assert.equal(normalize('do', 'es'), 'c');
  assert.equal(normalize('Do7', 'es'), 'c7');
  assert.equal(normalize('Mi', 'es'), 'e');
  assert.equal(normalize('Sol', 'es'), 'g');
});

test('oncenas: nombres y alias enarmónicos se encuentran en el buscador', () => {
  for (const [query, name] of [
    ['E11', 'E11'], ['Em11', 'Em11'], ['EM11', 'Emaj11'],
    ['Eadd11', 'E(add11)'], ['Miadd11', 'E(add11)'], ['Eadd4', 'E(add11)'],
    ['C#11', 'D♭11'], ['C#m11', 'D♭m11'],
    ['C#maj11', 'D♭maj11'], ['C#add11', 'D♭(add11)'],
  ]) {
    assert.ok(names(query).includes(name), `${query} → ${name}`);
  }
});

test('treceavas: nombres y alias enarmónicos se encuentran en el buscador', () => {
  for (const [query, name] of [
    ['Cm13', 'Cm13'], ['Cmin13', 'Cm13'], ['C#-13', 'D♭m13'],
    ['Cmaj13', 'Cmaj13'], ['CΔ13', 'Cmaj13'], ['C#M13', 'D♭maj13'],
    ['Mi m13', 'Em13'], ['Sol maj13', 'Gmaj13'],
    ['F13', 'F13'], ['F7(13)', 'F13'], ['A13', 'A13'], ['C#13', 'D♭13'], ['Bb13', 'B♭13'],
  ]) {
    assert.ok(names(query).includes(name), `${query} → ${name}`);
  }
});

test('semidisminuidos: nombres canónicos, familia y aliases para las doce raíces', () => {
  const roots = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const enharmonics = { 'D♭': 'C♯', 'E♭': 'D♯', 'F♯': 'G♭', 'A♭': 'G♯', 'B♭': 'A♯' };
  for (const root of roots) {
    const name = root + 'm7♭5';
    const chord = CHORDS.find((c) => c.name === name);
    assert.ok(chord, name);
    assert.ok(chord.families.includes('m7b5'), name);
    assert.ok(chord.aliases.includes(root + 'm7b5'), name);
    assert.ok(chord.aliases.includes(root + 'ø7'), name);
    for (const spelling of [root, enharmonics[root]].filter(Boolean)) {
      for (const suffix of ['m7♭5', 'm7b5', 'ø7', 'ø']) {
        const query = spelling + suffix;
        assert.equal(names(query)[0], name, query);
      }
    }
  }
});
