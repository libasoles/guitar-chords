/* harmonic-field.js — Graficos del articulo «Campo armonico» (SVG). El mismo archivo calcula y dibuja en dos lugares:
   scripts/lib/article-harmonic-field.js lo usa en el build para dejar el SVG estatico en la pagina, y en el navegador
   vuelve a dibujar cada figura al cambiar la tonalidad, el grado o la escala, y toca los acordes (Web Audio).
   Las notas se calculan con su nombre correcto (Fa♯ o Sol♭ segun la escala) y la cualidad de cada acorde sale de
   sus intervalos, no de una lista. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else api.mount(root.document);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ----- Teoria -----
  var LETTERS = 'CDEFGAB';
  var PITCH = [0, 2, 4, 5, 7, 9, 11];
  var NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  var MAJOR = [0, 2, 4, 5, 7, 9, 11];
  var SCALES = {
    major: MAJOR,
    natural: [0, 2, 3, 5, 7, 8, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    melodic: [0, 2, 3, 5, 7, 9, 11],
  };
  var KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
  var QUALITIES = {
    '0,4,7': '', '0,3,7': 'm', '0,3,6': '°', '0,4,8': '+',
    '0,4,7,11': 'maj7', '0,3,7,10': 'm7', '0,4,7,10': '7', '0,3,6,10': 'm7♭5', '0,3,6,9': '°7',
    '0,3,7,11': 'm(maj7)', '0,4,8,11': 'maj7♯5',
  };
  var INTERVALS = { 0: '1', 3: '♭3', 4: '3', 6: '♭5', 7: '5', 8: '♯5', 9: '°7', 10: '♭7', 11: '7' };
  // Funcion de cada grado en el modo mayor: tonica, subdominante, dominante.
  var FUNCTIONS = ['t', 's', 't', 's', 'd', 't', 'd'];

  /* Nota desde su nombre: { letter, acc, octave, step (grados desde Do0), midi }. */
  function note(name, octave) {
    var letter = LETTERS.indexOf(name[0]);
    var acc = name[1] === '♯' ? 1 : name[1] === '♭' ? -1 : 0;
    return { letter: letter, acc: acc, step: octave * 7 + letter, midi: 12 * (octave + 1) + PITCH[letter] + acc };
  }

  /* Nombre: cifrado (C♯) o solfeo con los nombres del idioma (Do♯). */
  function noteName(n, names) {
    return (names ? names[n.letter] : LETTERS[n.letter]) + (n.acc === 1 ? '♯' : n.acc === -1 ? '♭' : '');
  }

  /* `count` notas de la escala desde la tonica, cada una en su letra. */
  function scaleNotes(tonic, octave, scale, count) {
    var first = note(tonic, octave);
    var list = [];
    for (var i = 0; i < count; i++) {
      var step = first.step + i;
      var midi = first.midi + 12 * Math.floor(i / 7) + SCALES[scale][i % 7];
      var natural = 12 * (Math.floor(step / 7) + 1) + PITCH[step % 7];
      var acc = midi - natural;
      if (Math.abs(acc) > 1) throw new Error('Doble alteracion en ' + tonic + ' ' + scale);
      list.push({ letter: step % 7, acc: acc, step: step, midi: midi });
    }
    return list;
  }

  function quality(notes) {
    var key = notes.map(function (n) { return n.midi - notes[0].midi; }).join(',');
    if (!(key in QUALITIES)) throw new Error('Acorde sin nombre: ' + key);
    return QUALITIES[key];
  }

  /* Los 7 acordes de una escala: terceras superpuestas desde cada grado. size: 3 triadas, 4 con septima. */
  function field(tonic, scale, size) {
    // Tonicas de Sol a Si en la octava 3: asi el VII no se va del pentagrama.
    var octave = 'GAB'.indexOf(tonic[0]) === -1 ? 4 : 3;
    var notes = scaleNotes(tonic, octave, scale, 14);
    return NUMERALS.map(function (numeral, i) {
      var chord = [];
      for (var k = 0; k < size; k++) chord.push(notes[i + 2 * k]);
      var q = quality(chord);
      var shift = SCALES[scale][i] - MAJOR[i];
      return {
        name: noteName(chord[0]) + q,
        numeral: (shift < 0 ? '♭' : '') + numeral,
        roman: (shift < 0 ? '♭' : '') + numeral + q,
        notes: chord,
        fn: scale === 'major' ? FUNCTIONS[i] : null,
      };
    });
  }

  // ----- Dibujo -----
  // Contornos de Bravura (fuente musical de Steinberg, licencia SIL OFL); 250 unidades = un espacio del pentagrama.
  var GLYPHS = {
    clef: 'M376 415l25 -145c3 -18 3 -18 29 -18c147 0 241 -113 241 -241c0 -113 -67 -198 -168 -238c-14 -6 -15 -5 -13 -17c11 -62 29 -157 29 -214c0 -170 -130 -200 -197 -200c-151 0 -190 98 -190 163c0 62 40 115 107 115c61 0 96 -47 96 -102c0 -58 -36 -85 -67 -94 c-23 -7 -32 -10 -32 -17c0 -13 26 -29 80 -29c59 0 159 18 159 166c0 47 -15 134 -27 201c-2 12 -4 11 -15 9c-20 -4 -46 -6 -69 -6c-245 0 -364 165 -364 339c0 202 153 345 297 464c12 10 11 12 9 24c-7 41 -14 106 -14 164c0 104 24 229 98 311c20 22 51 48 65 48 c11 0 37 -28 52 -50c41 -60 65 -146 65 -233c0 -153 -82 -280 -190 -381c-6 -6 -8 -7 -6 -19zM470 943c-61 0 -133 -96 -133 -252c0 -32 2 -66 6 -92c2 -13 6 -14 13 -8c79 69 174 159 174 270c0 55 -27 82 -60 82zM361 262l-21 128c-2 11 -4 12 -14 4 c-47 -38 -93 -75 -153 -142c-83 -94 -93 -173 -93 -232c0 -139 113 -236 288 -236c20 0 40 2 56 5c15 3 16 3 14 14l-50 298c-2 11 -4 12 -20 8c-61 -17 -100 -60 -100 -117c0 -46 30 -89 72 -107c7 -3 15 -6 15 -13c0 -6 -4 -11 -12 -11c-7 0 -19 3 -27 6 c-68 23 -115 87 -115 177c0 85 57 164 145 194c18 6 18 5 15 24zM430 103l49 -285c2 -12 4 -12 16 -6c56 28 94 79 94 142c0 88 -67 156 -148 163c-12 1 -13 -2 -11 -14z',
    whole: 'M216 125c93 0 206 -52 206 -123c0 -70 -52 -127 -216 -127c-149 0 -206 60 -206 127c0 68 83 123 216 123zM111 63c-2 -8 -3 -16 -3 -24c0 -32 15 -66 35 -89c21 -28 58 -52 94 -52c10 0 21 1 31 4c33 8 46 36 46 67c0 60 -55 134 -124 134c-31 0 -68 -5 -79 -40z',
    black: 'M97 -125c-54 0 -97 31 -97 83c0 86 88 167 198 167c57 0 97 -32 97 -83c0 -85 -109 -167 -198 -167z',
    flat: 'M12 -170c-8 10 -12 581 -12 581c1 18 17 28 31 28c10 0 19 -6 19 -17c0 -20 -6 -260 -7 -282c0 -7 4 -14 11 -17c2 -1 3 -1 5 -1c5 0 16 9 22 14c14 9 38 17 55 17c46 -3 90 -39 90 -96c0 -46 -31 -107 -120 -169c-25 -17 -49 -44 -79 -61c0 0 -3 -2 -6 -2s-6 1 -9 5z M47 -81c0 -5 2 -15 11 -15c3 0 6 1 10 3c43 27 89 81 89 135c0 25 -12 58 -41 58c-23 0 -63 -29 -70 -49c-1 -4 -2 -16 -2 -32c0 -40 3 -100 3 -100z',
    natural: 'M141 181l15 5c1 1 3 1 4 1c4 0 8 -3 8 -8v-502c0 -7 -6 -12 -12 -12h-13c-7 0 -12 5 -12 12v149c0 8 -7 11 -17 11c-29 0 -85 -24 -99 -30c-1 -1 -3 -1 -4 -1l-2 -1c-6 0 -9 3 -9 9v515c0 7 5 12 12 12h13c6 0 12 -5 12 -12v-167c0 -4 4 -5 10 -5c26 0 90 23 90 23 c1 0 2 1 4 1zM37 39v-103c0 -4 5 -6 12 -6c25 0 82 23 82 41v103c0 4 -3 5 -9 5c-24 0 -85 -26 -85 -40z',
    sharp: 'M237 118l-26 -10c-8 -3 -13 -22 -13 -29v-93c0 -12 7 -18 13 -18l26 10c2 1 3 1 5 1c4 0 7 -3 7 -8v-71c0 -6 -5 -14 -12 -17c0 0 -21 -8 -28 -11s-11 -15 -11 -23v-142c0 -6 -6 -11 -17 -11c-7 0 -13 5 -13 11v125c0 6 -5 18 -14 18l-2 -1h-1l-61 -25 c-5 -2 -10 -9 -10 -22v-139c0 -6 -7 -11 -17 -11c-7 0 -13 5 -13 11v123c0 5 -5 16 -12 16c-1 0 -2 0 -3 -1c-9 -3 -23 -9 -24 -9l-2 -1c-6 0 -9 3 -9 9v71c0 6 5 14 12 16c0 0 21 9 27 11c6 3 11 12 11 23v99c0 8 -6 18 -14 18l-1 -1c-8 -4 -23 -10 -24 -10l-2 -1 c-6 0 -9 3 -9 9v71c0 6 5 14 12 16c0 0 20 8 26 11s12 13 12 27v135c0 6 6 11 16 11c7 0 14 -5 14 -11v-120c0 -8 3 -20 12 -20c17 4 51 18 63 25c9 6 12 19 13 29v130c0 6 6 11 16 11c8 0 14 -5 14 -11v-122c0 -8 7 -13 14 -13c5 1 25 9 25 9c2 1 3 1 5 1c4 0 7 -3 7 -8 v-71c0 -6 -5 -14 -12 -17zM168 -45c2 9 4 37 4 64s-2 52 -4 57c-2 4 -8 6 -15 6c-25 0 -71 -21 -73 -38c-2 -8 -3 -43 -3 -74c0 -24 1 -46 3 -50c1 -3 6 -5 12 -5c23 0 70 20 76 40z',
  };
  var WIDTHS = { whole: 422, black: 295, flat: 226, natural: 168, sharp: 249 };
  var S = 10; // un espacio del pentagrama
  var INK = '#1a1a1a';
  var SOFT = '#555';
  var LINE = '#8d8779';
  var COLORS = { t: '#1f6fb2', s: '#2e7d4f', d: '#b5371f' };
  var FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function r(n) { return Math.round(n * 100) / 100; }

  function text(x, y, value, opts) {
    opts = opts || {};
    return '<text x="' + r(x) + '" y="' + r(y) + '" font-size="' + (opts.size || 15) + '" fill="' + (opts.fill || INK) +
      '" text-anchor="' + (opts.anchor || 'middle') + '"' + (opts.bold ? ' font-weight="700"' : '') + '>' + esc(value) + '</text>';
  }
  function line(x1, y1, x2, y2, color, width) {
    return '<line x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(x2) + '" y2="' + r(y2) + '" stroke="' + (color || LINE) +
      '" stroke-width="' + (width || 1) + '"/>';
  }
  function glyph(name, x, y, color) {
    return '<path transform="translate(' + r(x) + ' ' + r(y) + ') scale(' + S / 250 + ' ' + -S / 250 + ')" fill="' + color + '" d="' + GLYPHS[name] + '"/>';
  }
  function arrow(x1, y1, x2, y2, color) {
    var a = Math.atan2(y2 - y1, x2 - x1);
    var tip = function (d) { return r(x2 - 9 * Math.cos(a + d)) + ',' + r(y2 - 9 * Math.sin(a + d)); };
    return line(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a), color, 1.8) +
      '<polygon fill="' + color + '" points="' + r(x2) + ',' + r(y2) + ' ' + tip(0.45) + ' ' + tip(-0.45) + '"/>';
  }

  /* Pentagrama en clave de sol; y = linea inferior (Mi4). */
  function staff(x1, x2, y) {
    var out = '';
    for (var i = 0; i < 5; i++) out += line(x1, y - i * S, x2, y - i * S);
    return out + line(x1, y, x1, y - 4 * S) + line(x2, y, x2, y - 4 * S) + glyph('clef', x1 + 6, y - S, INK);
  }
  function noteY(n, y) { return y - (n.step - 30) * S / 2; }

  function head(n, x, y, color, type, shift) {
    var w = WIDTHS[type] * S / 250;
    var left = x - w / 2 + (shift || 0);
    var pos = n.step - 30;
    var out = '';
    var k;
    for (k = -2; k >= pos; k -= 2) out += line(left - 4, y - k * S / 2, left + w + 4, y - k * S / 2, LINE, 1.2);
    for (k = 10; k <= pos; k += 2) out += line(left - 4, y - k * S / 2, left + w + 4, y - k * S / 2, LINE, 1.2);
    out += glyph(type, left, noteY(n, y), color);
    if (n.acc) {
      var sign = n.acc > 0 ? 'sharp' : 'flat';
      out += glyph(sign, x - w / 2 - WIDTHS[sign] * S / 250 - 2.5, noteY(n, y), color);
    }
    return out;
  }
  /* Acorde en redondas; `color` es uno solo o una funcion por nota. Una 2da se corre a la derecha. */
  function stack(notes, x, y, color) {
    return notes.map(function (n, i) {
      var second = i > 0 && n.step - notes[i - 1].step === 1;
      return head(n, x, y, typeof color === 'function' ? color(n, i) : color, 'whole', second ? WIDTHS.whole * S / 250 - 1 : 0);
    }).join('');
  }

  function svg(w, h, label, body, opts) {
    opts = opts || {};
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"' + (opts.size ? ' width="' + w + '" height="' + h + '"' : '') +
      (opts.cls ? ' class="' + opts.cls + '"' : '') + ' font-family="' + FONT + '" role="' + (opts.group ? 'group' : 'img') + '" aria-label="' + esc(label) + '">' + body + '</svg>';
  }

  /* Dos versiones de la misma figura: la ancha y la de telefono. CSS muestra una (13-harmonic-field.css). */
  function responsive(draw) { return draw(false, 'hf-wide') + draw(true, 'hf-narrow'); }

  /* Los 7 acordes en el pentagrama. En telefono van en dos renglones (4 + 3).
     opts: label, selected (indice), interactive, color(chord, note), romans ('roman' | 'numeral'). */
  function drawField(chords, opts) {
    return responsive(function (narrow, cls) {
      var w = narrow ? 340 : 720;
      var rows = narrow ? [chords.slice(0, 4), chords.slice(4)] : [chords];
      var dx = narrow ? 72 : 94;
      var rowHeight = 172;
      var index = 0;
      var body = rows.map(function (row, k) {
        var top = k * rowHeight;
        var y = top + 112;
        return staff(1, w - 1, y) + row.map(function (chord, i) {
          var x = (narrow ? 82 : 88) + i * dx;
          var n = index++;
          var on = opts.selected === n;
          var main = chord.fn ? COLORS[chord.fn] : INK;
          var color = opts.color ? function (item) { return opts.color(chord, item); } : main;
          return '<g class="hf-chord' + (on ? ' is-selected' : '') + '" data-chord="' + n + '"' +
            (opts.interactive ? ' role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + esc(chord.name + ', ' + chord.roman) + '"' : '') + '>' +
            '<rect class="hf-hit" x="' + (x - dx / 2 + 1) + '" y="' + (top + 4) + '" width="' + (dx - 2) + '" height="' + (rowHeight - 8) + '" rx="6" fill="transparent"/>' +
            text(x, top + 24, chord.name, { size: narrow ? 14 : 16, bold: true }) + stack(chord.notes, x, y, color) +
            text(x, top + 160, chord[opts.romans || 'roman'], { size: narrow ? 13 : 14, fill: chord.fn ? main : SOFT, bold: true }) + '</g>';
        }).join('');
      }).join('');
      return svg(w, rows.length * rowHeight, opts.label, body, { cls: cls, group: opts.interactive });
    });
  }

  /* Escala de Do con las notas que forman el acorde de un grado (0-6), y el acorde al lado. */
  function drawBuild(degree, label) {
    var notes = scaleNotes('C', 4, 'major', 13);
    return responsive(function (narrow, cls) {
      var w = narrow ? 340 : 720;
      var x0 = narrow ? 44 : 64;
      var dx = narrow ? 18.5 : 42;
      var y = 72;
      var chord = [];
      var body = staff(1, w - 1, y) + notes.map(function (n, i) {
        var place = (i - degree) / 2;
        var used = place >= 0 && place <= 3 && place % 1 === 0;
        if (used) chord.push(n);
        var color = !used ? '#b3ad9f' : place === 3 ? COLORS.s : COLORS.t;
        return head(n, x0 + i * dx, y, color, 'black') +
          (used ? text(x0 + i * dx, y + 42, ['1', '3', '5', '7'][place], { size: narrow ? 14 : 16, fill: color, bold: true }) : '');
      }).join('');
      var bar = w - (narrow ? 58 : 110);
      var cx = w - (narrow ? 28 : 55);
      body += line(bar, y, bar, y - 4 * S) + stack(chord, cx, y, function (n, i) { return i === 3 ? COLORS.s : COLORS.t; });
      return svg(w, 122, label, body, { cls: cls });
    });
  }

  /* Las cuatro triadas en semitonos. rows: [{ name, first, second }] en semitonos; t: { major, minor, semitones }. */
  var TRIADS = [['major', 4, 3], ['minor', 3, 4], ['diminished', 3, 3], ['augmented', 4, 4]];
  function drawTriads(t, opts) {
    var u = 29;
    var x0 = 100;
    var body = TRIADS.map(function (row, i) {
      var y = 6 + i * 46;
      var cell = function (start, size, color) {
        return '<rect x="' + (x0 + start * u + 1) + '" y="' + y + '" width="' + (size * u - 2) + '" height="34" rx="4" fill="' + color + '"/>' +
          text(x0 + (start + size / 2) * u, y + 22, (size === 4 ? t.thirdMajor : t.thirdMinor) + ' · ' + size, { size: 11, fill: '#fff', bold: true });
      };
      return '<g class="hf-chord" data-triad="' + i + '"' + (opts.interactive ? ' role="button" tabindex="0" aria-label="' + esc(t.names[i]) + '"' : '') + '>' +
        '<rect class="hf-hit" x="0" y="' + (y - 4) + '" width="340" height="42" rx="6" fill="transparent"/>' +
        text(6, y + 22, t.names[i], { size: 14, anchor: 'start', bold: true }) + cell(0, row[1], COLORS.t) + cell(row[1], row[2], COLORS.s) + '</g>';
    }).join('');
    for (var k = 0; k <= 8; k++) body += line(x0 + k * u, 188, x0 + k * u, 193, SOFT) + text(x0 + k * u, 208, k, { size: 12, fill: SOFT });
    return svg(340, 232, opts.label, body + text(x0 + 4 * u, 227, t.semitones, { size: 12.5, fill: SOFT }), { group: opts.interactive });
  }

  /* Mapa de funciones. `active`: funcion iluminada (las otras se atenuan) o null. */
  function drawFunctions(t, opts) {
    var chords = { t: 'C · Em · Am', s: 'F · Dm', d: 'G7 · B°' };
    var degrees = { t: 'I · III · VI', s: 'IV · II', d: 'V · VII' };
    return responsive(function (narrow, cls) {
      var bw = narrow ? 210 : 190;
      var bh = 84;
      var at = narrow
        ? { t: [66, 8], s: [66, 132], d: [66, 256] }
        : { t: [1, 62], s: [265, 62], d: [529, 62] };
      var body = ['t', 's', 'd'].map(function (fn) {
        var p = at[fn];
        var cx = p[0] + bw / 2;
        return '<g class="hf-box"' + (opts.active && opts.active !== fn ? ' opacity="0.35"' : '') + '><rect x="' + p[0] + '" y="' + p[1] + '" width="' + bw + '" height="' + bh +
          '" rx="8" fill="' + COLORS[fn] + '"/>' + text(cx, p[1] + 26, t.names[fn], { size: 16, fill: '#fff', bold: true }) +
          text(cx, p[1] + 49, chords[fn], { size: 15, fill: '#fff' }) + text(cx, p[1] + 70, degrees[fn], { size: 13, fill: '#fff' }) + '</g>';
      }).join('');
      var elbow = function (points, color) {
        return '<polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="2"/>';
      };
      if (narrow) {
        body += arrow(171, 95, 171, 129, SOFT) + text(181, 116, t.leave, { size: 13, fill: SOFT, anchor: 'start' }) +
          arrow(171, 219, 171, 253, SOFT) + text(181, 240, t.tense, { size: 13, fill: SOFT, anchor: 'start' }) +
          elbow('63,174 36,174 36,50 52,50', COLORS.s) + arrow(50, 50, 64, 50, COLORS.s) + text(30, 190, 'IV – I', { size: 13, fill: COLORS.s, bold: true }) +
          elbow('279,298 310,298 310,50 290,50', COLORS.d) + arrow(292, 50, 278, 50, COLORS.d) + text(310, 316, 'V – I', { size: 13, fill: COLORS.d, bold: true });
        return svg(340, 346, opts.label, body, { cls: cls });
      }
      body += arrow(195, 104, 261, 104, SOFT) + text(228, 94, t.leave, { size: 13, fill: SOFT }) +
        arrow(459, 104, 525, 104, SOFT) + text(492, 94, t.tense, { size: 13, fill: SOFT }) +
        elbow('360,58 360,30 96,30 96,46', COLORS.s) + arrow(96, 44, 96, 59, COLORS.s) + text(228, 22, t.plagal, { size: 14, fill: COLORS.s, bold: true }) +
        elbow('624,150 624,182 96,182 96,164', COLORS.d) + arrow(96, 166, 96, 149, COLORS.d) + text(360, 203, t.authentic, { size: 14, fill: COLORS.d, bold: true });
      return svg(720, 214, opts.label, body, { cls: cls });
    });
  }

  // G7 - C con la conduccion del tritono: Si sube a Do, Fa baja a Mi.
  var TRITONE = [[note('D', 4), note('F', 4), note('G', 4), note('B', 4)], [note('C', 4), note('E', 4), note('G', 4), note('C', 5)]];
  function drawTritone(t, label) {
    var y = 92;
    var from = TRITONE[0];
    var to = TRITONE[1];
    var body = staff(1, 339, y) +
      stack(from, 90, y, function (n, i) { return i === 1 || i === 3 ? COLORS.d : INK; }) +
      stack(to, 285, y, function (n, i) { return i === 1 || i === 3 ? COLORS.t : INK; }) +
      arrow(118, noteY(from[3], y), 268, noteY(to[3], y), COLORS.d) + arrow(118, noteY(from[1], y) + 2, 268, noteY(to[1], y), COLORS.d) +
      text(193, y - 48, t.up, { size: 14, fill: COLORS.d }) + text(193, y + 22, t.down, { size: 14, fill: COLORS.d }) +
      text(90, 20, 'G7 (V)', { size: 16, bold: true }) + text(285, 20, 'C (I)', { size: 16, bold: true });
    return svg(340, 126, label, body);
  }

  /* Campo menor de La: en rojo las notas alteradas respecto de la menor natural. */
  function drawMinor(scale, opts) {
    return drawField(field('A', scale, 4), {
      label: opts.label, selected: opts.selected, interactive: opts.interactive, romans: 'numeral',
      color: function (chord, n) { return n.acc ? COLORS.d : INK; },
    });
  }

  /* Ilustracion de la tarjeta del indice y de la imagen social: no depende del CSS de la pagina ni del idioma. */
  function drawCard() {
    var chords = field('C', 'major', 3);
    var body = '<rect width="684" height="204" fill="#fff"/>' + staff(12, 672, 126) + chords.map(function (chord, i) {
      var x = 100 + i * 88;
      return text(x, 42, chord.name, { size: 19, bold: true }) + stack(chord.notes, x, 126, COLORS[chord.fn]) +
        text(x, 180, chord.roman, { size: 16, fill: COLORS[chord.fn], bold: true });
    }).join('');
    return svg(684, 204, 'C Dm Em F G Am B°', body, { size: true });
  }

  // Progresiones del mapa de funciones: grados (0-6) del campo de Do.
  var PROGRESSIONS = [[0, 3, 4, 0], [0, 5, 1, 4, 0], [1, 4, 0], [0, 3, 0]];

  // ----- Navegador -----
  function mount(doc) {
    var article = doc.getElementById('harmonicField');
    if (!article) return;
    var T = JSON.parse(article.textContent);
    var ICONS = {
      // Lucide `play` y `square`.
      play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>',
      stop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>',
    };

    // Cuerda pulsada (Karplus-Strong): no descarga muestras. El largo del ciclo es entero, asi que la afinacion exacta
    // la pone playbackRate.
    var audio = null;
    var output = null;
    var buffers = {};
    function pluck(midi) {
      if (buffers[midi]) return buffers[midi];
      var rate = audio.sampleRate;
      var freq = 440 * Math.pow(2, (midi - 69) / 12);
      var period = Math.round(rate / freq - 0.5);
      var buffer = audio.createBuffer(1, Math.round(rate * 2.4), rate);
      var data = buffer.getChannelData(0);
      var last = 0;
      var i;
      for (i = 0; i <= period; i++) data[i] = last = last * 0.55 + (Math.random() * 2 - 1) * 0.45;
      // Perdida por ciclo para que toda altura baje 60 dB en unos 3 segundos (el promedio apaga ademas los agudos).
      var loss = 0.5 * Math.pow(0.001, 1 / (freq * 3));
      for (i = period + 1; i < data.length; i++) data[i] = loss * (data[i - period] + data[i - period - 1]);
      for (i = 1; i <= 2000; i++) data[data.length - i] *= i / 2000;
      return (buffers[midi] = { buffer: buffer, rate: freq * (period + 0.5) / rate });
    }

    var playing = null; // { nodes, timers, button, done }
    function stop() {
      if (!playing) return;
      var old = playing;
      playing = null;
      old.timers.forEach(clearTimeout);
      old.gain.gain.cancelScheduledValues(audio.currentTime);
      old.gain.gain.setTargetAtTime(0, audio.currentTime, 0.03);
      old.nodes.forEach(function (node) { node.stop(audio.currentTime + 0.2); });
      if (old.button) setButton(old.button, false);
      if (old.done) old.done();
    }
    function setButton(button, on) {
      button.innerHTML = (on ? ICONS.stop : ICONS.play) + '<span>' + esc(on ? T.stop : button.dataset.label) + '</span>';
    }
    /* chords: listas de notas. Una sola suena al instante; varias, una por segundo, con onStep(i) en cada una. */
    function play(chords, button, onStep, done) {
      stop();
      var Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audio) {
        audio = new Context();
        output = audio.createDynamicsCompressor();
        output.connect(audio.destination);
      }
      audio.resume();
      var gain = audio.createGain();
      gain.gain.value = 0.55;
      gain.connect(output);
      var mine = playing = { nodes: [], timers: [], button: button, done: done, gain: gain };
      var start = audio.currentTime + 0.06;
      chords.forEach(function (notes, i) {
        notes.forEach(function (n, k) {
          var sound = pluck(n.midi);
          var source = audio.createBufferSource();
          source.buffer = sound.buffer;
          source.playbackRate.value = sound.rate;
          source.connect(gain);
          source.start(start + i * 1.05 + k * 0.03);
          // En una secuencia cada acorde se apaga al llegar el siguiente.
          if (i < chords.length - 1) source.stop(start + (i + 1) * 1.05 + 0.02);
          mine.nodes.push(source);
        });
        if (onStep) mine.timers.push(setTimeout(function () { onStep(i); }, 60 + i * 1050));
      });
      mine.timers.push(setTimeout(function () { if (playing === mine) stop(); }, (chords.length - 1) * 1050 + 2300));
      if (button) setButton(button, true);
    }
    function onPlay(button, start) {
      button.addEventListener('click', function () {
        if (playing && playing.button === button) stop();
        else start();
      });
    }

    var $ = function (el, sel) { return el.querySelector(sel); };
    var figure = function (name) { return $(doc, '[data-hf="' + name + '"]'); };
    var all = function (el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); };
    all(doc, '[data-hf] button, [data-hf] select').forEach(function (el) { el.disabled = false; });

    /* Clic o teclado en un acorde del SVG. Al redibujar, el foco vuelve al mismo acorde de la version visible. */
    function onChord(el, attr, act) {
      var pick = function (event) {
        var target = event.target.closest('[data-' + attr + ']');
        if (!target) return;
        if (event.type === 'keydown') {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
        }
        var index = Number(target.dataset[attr]);
        var focused = doc.activeElement === target;
        act(index);
        if (!focused) return;
        all(el, '[data-' + attr + '="' + index + '"]').forEach(function (g) { if (g.getClientRects().length) g.focus(); });
      };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', pick);
    }
    function segmented(el, act) {
      var buttons = all(el, '[data-value]');
      buttons.forEach(function (button) {
        button.addEventListener('click', function () {
          buttons.forEach(function (other) { other.setAttribute('aria-pressed', other === button); });
          act(button.dataset.value);
        });
      });
    }
    function draw(el, html) { $(el, '.hf-drawing').innerHTML = html; }

    // Construccion
    (function () {
      var el = figure('build');
      var degree = 0;
      var chord = function (size) { return field('C', 'major', size)[degree]; };
      segmented(el, function (value) {
        stop();
        degree = Number(value);
        draw(el, drawBuild(degree, buildLabel(degree, T)));
        $(el, '.hf-detail').innerHTML = buildDetail(degree, T);
      });
      onPlay($(el, '.hf-play'), function () { play([chord(3).notes, chord(4).notes], $(el, '.hf-play')); });
    })();

    // Campo mayor: triadas y septimas comparten la tonalidad.
    var key = 'C';
    var views = [['triads', 3], ['sevenths', 4]].map(function (entry) {
      var el = figure(entry[0]);
      var view = { el: el, selected: 0 };
      view.chords = function () { return field(key, 'major', entry[1]); };
      view.render = function () {
        var chords = view.chords();
        draw(el, drawField(chords, { label: fieldLabel(chords, T), selected: view.selected, interactive: true }));
        $(el, '.hf-detail').innerHTML = chordDetail(chords[view.selected], T);
        $(el, 'select').value = key;
      };
      view.select = function (i) { view.selected = i; view.render(); };
      onChord(el, 'chord', function (i) { play([view.chords()[i].notes]); view.select(i); });
      onPlay($(el, '.hf-play'), function () {
        play(view.chords().map(function (c) { return c.notes; }), $(el, '.hf-play'), view.select);
      });
      $(el, 'select').addEventListener('change', function (event) {
        stop();
        key = event.target.value;
        views.forEach(function (v) { v.selected = 0; v.render(); });
        cards();
      });
      return view;
    });
    // Posiciones de guitarra de los acordes de septima de la tonalidad elegida (ChordCard es el componente del buscador).
    function cards() {
      var grid = $(doc, '[data-hf="guitar"] .hf-cards');
      grid.innerHTML = field(key, 'major', 4).map(function (chord) {
        var shape = T.shapes[shapeKey(chord)];
        return '<div class="chord-card-slot" data-chord-card role="img" aria-label="' + esc(T.diagram + ' ' + chord.name) + '" data-chord="' +
          esc(JSON.stringify({ name: chord.name, fingers: shape.fingers, barres: shape.barres, position: shape.position })) + '"></div>';
      }).join('');
      if (window.ChordCard) window.ChordCard.renderAll(grid);
    }
    views.forEach(function (view) { view.render(); });

    // Tipos de triada, sobre Do.
    (function () {
      var el = figure('types');
      draw(el, drawTriads(T.types, { label: T.types.label, interactive: true }));
      onChord(el, 'triad', function (i) {
        var row = TRIADS[i];
        play([[{ midi: 60 }, { midi: 60 + row[1] }, { midi: 60 + row[1] + row[2] }]]);
      });
    })();

    // Funciones
    (function () {
      var el = figure('functions');
      var detail = $(el, '.hf-detail');
      var idle = detail.innerHTML;
      var chords = field('C', 'major', 3);
      all(el, '.hf-play').forEach(function (button, p) {
        var steps = PROGRESSIONS[p];
        onPlay(button, function () {
          play(steps.map(function (i) { return chords[i].notes; }), button, function (k) {
            var chord = chords[steps[k]];
            draw(el, drawFunctions(T.functions, { label: T.functions.label, active: chord.fn }));
            detail.innerHTML = '<strong>' + chord.name + '</strong> · ' + chord.roman + ' · ' + T.functions.names[chord.fn].toLowerCase();
          }, function () {
            draw(el, drawFunctions(T.functions, { label: T.functions.label }));
            detail.innerHTML = idle;
          });
        });
      });
    })();

    // Tritono
    onPlay($(figure('tritone'), '.hf-play'), function () {
      play(TRITONE, $(figure('tritone'), '.hf-play'));
    });

    // Campo menor
    (function () {
      var el = figure('minor');
      var scale = 'natural';
      var selected = 0;
      function render() {
        var chords = field('A', scale, 4);
        draw(el, drawMinor(scale, { label: fieldLabel(chords, T), selected: selected, interactive: true }));
        $(el, '.hf-detail').innerHTML = chordDetail(chords[selected], T);
      }
      segmented(el, function (value) { stop(); scale = value; render(); });
      onChord(el, 'chord', function (i) { selected = i; play([field('A', scale, 4)[i].notes]); render(); });
      onPlay($(el, '.hf-play'), function () {
        play(field('A', scale, 4).map(function (c) { return c.notes; }), $(el, '.hf-play'), function (i) { selected = i; render(); });
      });
      render();
    })();
  }

  // ----- Textos de las figuras (build y navegador) -----
  function spell(notes, T) { return notes.map(function (n) { return noteName(n, T.solfege); }); }
  function chordDetail(chord, T) {
    var names = spell(chord.notes, T);
    return '<strong>' + esc(chord.name) + '</strong> · ' + esc(chord.roman) + (chord.fn ? ' · ' + esc(T.functions.names[chord.fn].toLowerCase()) : '') +
      '<br>' + chord.notes.map(function (n, i) { return esc(names[i]) + ' <small>(' + INTERVALS[n.midi - chord.notes[0].midi] + ')</small>'; }).join(' · ');
  }
  function buildDetail(degree, T) {
    var triad = field('C', 'major', 3)[degree];
    var seventh = field('C', 'major', 4)[degree];
    var names = spell(seventh.notes, T);
    return esc(names.slice(0, 3).join(' · ')) + ' = <strong>' + esc(triad.name) + '</strong><br>' + esc(names.join(' · ')) + ' = <strong>' + esc(seventh.name) + '</strong>';
  }
  function buildLabel(degree, T) {
    var chord = field('C', 'major', 4)[degree];
    return T.buildLabel + ': ' + spell(chord.notes, T).join(', ') + ' (' + chord.name + ')';
  }
  function fieldLabel(chords, T) {
    return T.fieldLabel + ': ' + chords.map(function (c) { return c.name; }).join(', ');
  }
  /* Clave de la posicion de guitarra: altura de la fundamental + cualidad, sin distinguir enarmonicos. */
  function shapeKey(chord) { return chord.notes[0].midi % 12 + ':' + chord.name.replace(/^[A-G][♯♭]?/, ''); }

  return {
    KEYS: KEYS, PROGRESSIONS: PROGRESSIONS, TRITONE: TRITONE, field: field, noteName: noteName, shapeKey: shapeKey, mount: mount,
    drawBuild: drawBuild, drawField: drawField, drawTriads: drawTriads, drawFunctions: drawFunctions, drawTritone: drawTritone,
    drawMinor: drawMinor, drawCard: drawCard, chordDetail: chordDetail, buildDetail: buildDetail, buildLabel: buildLabel, fieldLabel: fieldLabel,
  };
});
