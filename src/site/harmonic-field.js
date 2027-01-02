/* harmonic-field.js — Graficos del articulo «Campo armonico» (SVG). El mismo archivo calcula y dibuja en dos lugares:
   scripts/lib/article-harmonic-field.js lo usa en el build para dejar el SVG estatico en la pagina, y en el navegador
   vuelve a dibujar cada figura al cambiar la tonalidad, el grado o la escala, y toca los acordes. El pentagrama, el
   sonido y los controles vienen de music-figures.js.
   Las notas se calculan con su nombre correcto (Fa♯ o Sol♭ segun la escala) y la cualidad de cada acorde sale de
   sus intervalos, no de una lista. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./music-figures'));
  else (root.HarmonicField = factory(root.MusicFigures)).mount(root.document);
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';

  var note = M.note, noteName = M.noteName, esc = M.esc, text = M.text, line = M.line, arrow = M.arrow, staff = M.staff;
  var noteY = M.noteY, head = M.head, stack = M.stack, svg = M.svg, responsive = M.responsive;
  var PITCH = M.PITCH, COLORS = M.COLORS, INK = M.INK, SOFT = M.SOFT, S = M.S;

  // ----- Teoria -----
  var NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  var MAJOR = [0, 2, 4, 5, 7, 9, 11];
  var SCALES = {
    major: MAJOR,
    natural: [0, 2, 3, 5, 7, 8, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    melodic: [0, 2, 3, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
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
  /* Armadura de una tonalidad mayor: [{ letter, acc, step }] en el orden en que se escriben, en clave de sol. */
  var SHARP_STEPS = [38, 35, 39, 36, 33, 37, 34];   // Fa5 Do5 Sol5 Re5 La4 Mi5 Si4
  var FLAT_STEPS = [34, 37, 33, 36, 32, 35, 31];    // Si4 Mi5 La4 Re5 Sol4 Do5 Fa4
  var SHARP_LETTERS = [3, 0, 4, 1, 5, 2, 6], FLAT_LETTERS = [6, 2, 5, 1, 4, 0, 3];
  function keySignature(tonic) {
    var acc = {};
    scaleNotes(tonic, 4, 'major', 7).forEach(function (n) { acc[n.letter] = n.acc; });
    var sharps = SHARP_LETTERS.filter(function (l) { return acc[l] === 1; });
    var flats = FLAT_LETTERS.filter(function (l) { return acc[l] === -1; });
    var list = sharps.length ? sharps.map(function (l, i) { return { letter: l, acc: 1, step: SHARP_STEPS[i] }; })
      : flats.map(function (l, i) { return { letter: l, acc: -1, step: FLAT_STEPS[i] }; });
    return list;
  }
  var SIGN_GAP = 9;

  /* Los 7 acordes en el pentagrama. En telefono van en dos renglones (4 + 3).
     opts: label, selected (indice), interactive, color(chord, note), romans ('roman' | 'numeral'),
     key (tonalidad mayor: se escribe su armadura y las notas no llevan alteraciones propias). */
  function drawField(chords, opts) {
    var signature = opts.key ? keySignature(opts.key) : [];
    var signW = signature.length ? signature.length * SIGN_GAP + 6 : 0;
    if (signature.length) {
      var inKey = {};
      signature.forEach(function (s) { inKey[s.letter] = s.acc; });
      chords = chords.map(function (chord) {
        var copy = Object.assign({}, chord);
        copy.notes = chord.notes.map(function (n) { return n.acc && inKey[n.letter] === n.acc ? Object.assign({}, n, { acc: 0 }) : n; });
        return copy;
      });
    }
    return responsive(function (narrow, cls) {
      var w = narrow ? 340 : 720;
      var rows = narrow ? [chords.slice(0, 4), chords.slice(4)] : [chords];
      var x0 = (narrow ? 82 : 88) + signW;
      var dx = narrow ? Math.min(72, (312 - x0) / 3) : 94;
      var rowHeight = 172;
      var index = 0;
      var body = rows.map(function (row, k) {
        var top = k * rowHeight;
        var y = top + 112;
        var sign = signature.map(function (s, j) {
          return M.glyph(s.acc > 0 ? 'sharp' : 'flat', 44 + j * SIGN_GAP, noteY({ step: s.step }, y), INK);
        }).join('');
        return staff(1, w - 1, y) + sign + row.map(function (chord, i) {
          var x = x0 + i * dx;
          var n = index++;
          var on = opts.selected === n;
          var main = chord.fn ? COLORS[chord.fn] : INK;
          var color = opts.color ? function (item) { return opts.color(chord, item); } : main;
          return '<g class="hf-chord" data-chord="' + n + '"' +
            (opts.interactive ? ' role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + esc(chord.name + ', ' + chord.roman) + '"' : '') + '>' +
            '<rect class="hf-hit" x="' + (x - dx / 2 + 1) + '" y="' + (top + 4) + '" width="' + (dx - 2) + '" height="' + (rowHeight - 8) + '" rx="6" fill="transparent"/>' +
            text(x, top + 24, chord.name, { size: narrow ? 14 : 16, bold: true }) + stack(chord.notes, x, y, color) +
            text(x, top + 160, chord[opts.romans || 'roman'], { size: narrow ? 13 : 14, fill: chord.fn ? main : SOFT, bold: true }) + M.staffMark(n, x, y, w - 2) + '</g>';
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
      // Suena la triada y despues el acorde con septima, en el mismo lugar.
      return svg(w, 122, label, body + M.staffMark(0, cx, y, w - 2) + M.staffMark(1, cx, y, w - 2), { cls: cls });
    });
  }

  /* Las cuatro triadas en semitonos. rows: [{ name, first, second }] en semitonos; t: { major, minor, semitones }. */
  var TRIADS = [['major', 4, 3], ['minor', 3, 4], ['diminished', 3, 3], ['augmented', 4, 4]];
  function drawTriads(t, opts) {
    return responsive(function (narrow, cls) {
      var w = narrow ? 340 : 720;
      var x0 = narrow ? 92 : 120;
      var u = narrow ? 17 : 45;                      // ancho de un semitono: 12 semitonos = una octava
      var rowH = narrow ? 42 : 46;
      var axis = 6 + 4 * rowH;
      var body = TRIADS.map(function (row, i) {
        var y = 6 + i * rowH;
        var cell = function (start, size, color) {
          return '<rect x="' + (x0 + start * u + 1) + '" y="' + y + '" width="' + (size * u - 2) + '" height="34" rx="4" fill="' + color + '"/>';
        };
        return '<g class="hf-chord" data-triad="' + i + '"' + (opts.interactive ? ' role="button" tabindex="0" aria-label="' + esc(t.names[i]) + '"' : '') + '>' +
          '<rect class="hf-hit" x="0" y="' + (y - 4) + '" width="' + w + '" height="' + (rowH - 4) + '" rx="6" fill="transparent"/>' +
          text(6, y + 22, t.names[i], { size: narrow ? 13 : 14, anchor: 'start', bold: true }) + cell(0, row[1], COLORS.t) + cell(row[1], row[2], COLORS.s) +
          text(x0 + 12 * u + (narrow ? 8 : 16), y + 22, row[1] + ' + ' + row[2], { size: narrow ? 13 : 14, anchor: 'start', fill: SOFT, bold: true }) + '</g>';
      }).join('');
      for (var k = 0; k <= 12; k++) body += line(x0 + k * u, axis, x0 + k * u, axis + 5, SOFT) + text(x0 + k * u, axis + 20, k, { size: 12, fill: SOFT });
      return svg(w, axis + 44, opts.label, body + text(x0 + 6 * u, axis + 39, t.semitones, { size: 12.5, fill: SOFT }), { cls: cls, group: opts.interactive });
    });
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
    return svg(340, 126, label, body + M.staffMark(0, 90, y, 338) + M.staffMark(1, 285, y, 338));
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
    var ui = M.controls(doc, T.stop);
    var all = ui.all, stop = ui.stop, onPlay = ui.onPlay, onChord = ui.onPick, segmented = ui.segmented;
    /* chords: listas de notas, una tras otra. */
    var play = function (chords, button, onStep, done) { ui.play(ui.sequence(chords), button, onStep, done); };
    /* Un acorde del dibujo, tocado con un clic. */
    var pluck = function (el, notes, i) { ui.play([{ at: 0, notes: notes, mark: i }], null, null, null, el); };
    var $ = function (el, sel) { return el.querySelector(sel); };
    var figure = function (name) { return $(doc, '[data-hf="' + name + '"]'); };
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
        draw(el, drawField(chords, { label: fieldLabel(chords, T), selected: view.selected, interactive: true, key: key }));
        $(el, '.hf-detail').innerHTML = chordDetail(chords[view.selected], T);
        $(el, 'select').value = key;
      };
      view.select = function (i) { view.selected = i; view.render(); };
      onChord(el, 'chord', function (i) { pluck(el, view.chords()[i].notes, i); view.select(i); });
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
        pluck(el, [{ midi: 60 }, { midi: 60 + row[1] }, { midi: 60 + row[1] + row[2] }], i);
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
      onChord(el, 'chord', function (i) { selected = i; pluck(el, field('A', scale, 4)[i].notes, i); render(); });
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
    KEYS: KEYS, PROGRESSIONS: PROGRESSIONS, TRITONE: TRITONE, field: field, scaleNotes: scaleNotes, noteName: noteName, shapeKey: shapeKey, mount: mount,
    drawBuild: drawBuild, drawField: drawField, drawTriads: drawTriads, drawFunctions: drawFunctions, drawTritone: drawTritone,
    drawMinor: drawMinor, drawCard: drawCard, chordDetail: chordDetail, buildDetail: buildDetail, buildLabel: buildLabel, fieldLabel: fieldLabel,
  };
});
