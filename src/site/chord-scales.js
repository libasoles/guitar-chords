/* chord-scales.js — Graficos del articulo «Armonia por acordes-escala» (SVG). Como harmonic-field.js, corre en el build
   para el SVG estatico y en la pagina para la interaccion: cada nota de la escala suena sobre su acorde.
   Las notas a evitar salen de la regla (un semitono por encima de una nota del acorde), no de una lista. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./music-figures'), require('./harmonic-field'));
  else factory(root.MusicFigures, root.HarmonicField).mount(root.document);
})(typeof self !== 'undefined' ? self : this, function (M, H) {
  'use strict';

  var note = M.note, noteName = M.noteName, esc = M.esc, text = M.text, line = M.line, arrow = M.arrow;
  var noteY = M.noteY, stack = M.stack, svg = M.svg, INK = M.INK, SOFT = M.SOFT, S = M.S;
  var ROLE_COLORS = { chord: M.COLORS.t, tension: M.COLORS.s, avoid: M.COLORS.d };

  // ----- Teoria -----
  var LABELS = ['1', '♭9', '9', '♭3', '3', '11', '♯11', '5', '♭13', '13', '♭7', '7'];

  /* Escala del acorde de un grado (0-6) de una tonalidad mayor: { chord, notes, mode }. Cada nota lleva label y role;
     `over` es la nota del acorde con la que choca. */
  function modeScale(key, degree) {
    var octave = 'GAB'.indexOf(key[0]) === -1 ? 4 : 3;
    var scale = H.scaleNotes(key, octave, 'major', 14).slice(degree, degree + 7);
    var chord = H.field(key, 'major', 4)[degree];
    var notes = scale.map(function (n, i) {
      var semitones = n.midi - scale[0].midi;
      var inChord = i % 2 === 0;
      var clash = !inChord && n.midi - scale[i - 1].midi === 1;
      var item = Object.assign({}, n, {
        label: inChord && semitones === 6 ? '♭5' : LABELS[semitones],
        role: inChord ? 'chord' : clash ? 'avoid' : 'tension',
      });
      if (clash) item.over = scale[i - 1];
      // La 13 del dorico no choca, pero forma un tritono con la 3ra menor y anticipa el V7.
      if (item.label === '13' && semitones - (scale[2].midi - scale[0].midi) === 6 && chord.numeral === 'II') {
        item.caution = true;
        item.over = scale[2];
      }
      return item;
    });
    return { name: chord.name, numeral: chord.numeral, chord: chord.notes, notes: notes, mode: degree };
  }

  // Escalas sobre G7: [letras desde Sol, semitonos, grado]. `to`: acorde al que resuelven, o null.
  var DOMINANTS = [
    { id: 'mixolydian', to: 'C', notes: [[0, 0, '1'], [1, 2, '9'], [2, 4, '3'], [3, 5, '11'], [4, 7, '5'], [5, 9, '13'], [6, 10, '♭7']] },
    { id: 'mixolydianFlat', to: 'Cm', notes: [[0, 0, '1'], [1, 1, '♭9'], [2, 4, '3'], [3, 5, '11'], [4, 7, '5'], [5, 8, '♭13'], [6, 10, '♭7']] },
    { id: 'lydianDominant', to: null, notes: [[0, 0, '1'], [1, 2, '9'], [2, 4, '3'], [3, 6, '♯11'], [4, 7, '5'], [5, 9, '13'], [6, 10, '♭7']] },
    { id: 'halfWhole', to: 'C', notes: [[0, 0, '1'], [1, 1, '♭9'], [2, 3, '♯9'], [2, 4, '3'], [3, 6, '♯11'], [4, 7, '5'], [5, 9, '13'], [6, 10, '♭7']] },
    { id: 'altered', to: 'Cm', notes: [[0, 0, '1'], [1, 1, '♭9'], [2, 3, '♯9'], [2, 4, '3'], [4, 6, '♭5'], [5, 8, '♭13'], [6, 10, '♭7']] },
    { id: 'wholeTone', to: 'C', notes: [[0, 0, '1'], [1, 2, '9'], [2, 4, '3'], [3, 6, '♯11'], [4, 8, '♯5'], [6, 10, '♭7']] },
  ];
  var TARGETS = { C: [note('C', 4), note('E', 4), note('G', 4), note('C', 5)], Cm: [note('C', 4), note('E♭', 4), note('G', 4), note('C', 5)] };

  function dominantScale(index) {
    var root = note('G', 4);
    var previous = null;
    var notes = DOMINANTS[index].notes.map(function (entry) {
      var step = root.step + entry[0];
      var midi = root.midi + entry[1];
      var item = { letter: step % 7, step: step, midi: midi, acc: midi - 12 * (Math.floor(step / 7) + 1) - M.PITCH[step % 7], label: entry[2] };
      item.role = ['1', '3', '5', '♭7'].indexOf(entry[2]) !== -1 ? 'chord' : entry[2] === '11' ? 'avoid' : 'tension';
      if (item.role === 'avoid') item.over = previous;
      // Si♭ y despues Si: el segundo lleva becuadro.
      if (previous && previous.step === step && !item.acc) item.natural = true;
      return (previous = item);
    });
    return { name: 'G7', chord: notes.filter(function (n) { return n.role === 'chord'; }).map(function (n) { return Object.assign({}, n, { natural: false }); }), notes: notes, to: DOMINANTS[index].to };
  }

  // Cada modo desde Do, del mas brillante al mas oscuro; cada uno baja una nota del anterior.
  var BRIGHTNESS = [3, 0, 4, 1, 5, 2, 6].map(function (mode) {
    var major = [0, 2, 4, 5, 7, 9, 11];
    return { mode: mode, notes: major.map(function (_, i) { return (major[(mode + i) % 7] - major[mode] + 12) % 12; }) };
  });

  // II - V - I en Do; las notas guia (3ra y 7ma) son la segunda y la cuarta voz.
  var CADENCE = [
    { name: 'Dm7', roman: 'IIm7', notes: [note('D', 4), note('F', 4), note('A', 4), note('C', 5)] },
    { name: 'G7', roman: 'V7', notes: [note('D', 4), note('F', 4), note('G', 4), note('B', 4)] },
    { name: 'Cmaj7', roman: 'Imaj7', notes: [note('C', 4), note('E', 4), note('G', 4), note('B', 4)] },
  ];
  function guides(chord) { return [chord.notes[1], chord.notes[3]]; }

  /* Cmaj7 con terceras hasta la 13: las siete notas de la escala, cada una con su role. */
  function tower() {
    var scale = modeScale('C', 0);
    var notes = H.scaleNotes('C', 4, 'major', 13).filter(function (_, i) { return i % 2 === 0; }).map(function (n) {
      return Object.assign({ role: scale.notes[n.letter].role }, n);
    });
    return Object.assign({}, scale, { chord: notes });
  }

  // ----- Dibujo -----
  function button(opts, attrs, label) {
    return ' ' + attrs + (opts.interactive ? ' role="button" tabindex="0" aria-label="' + esc(label) + '"' : '');
  }
  function hit(x, y, w, h) {
    return '<rect class="hf-hit" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="transparent"/>';
  }
  function shown(n) { return n.role === 'avoid' ? '(' + n.label + ')' : n.label + (n.caution ? '*' : ''); }

  /* El acorde y, al lado, su escala: un color por funcion de cada nota; las notas a evitar van ademas entre parentesis. */
  function drawScale(scale, opts) {
    return M.responsive(function (narrow, cls) {
      var w = narrow ? 340 : 720;
      var y = 100;
      var count = scale.notes.length;
      var cx = narrow ? 58 : 90;
      var bar = narrow ? 82 : 140;
      var dx = (w - bar - (narrow ? 4 : 16)) / count;
      var body = M.staff(1, w - 1, y) + text(cx, 22, scale.name, { size: narrow ? 14 : 16, bold: true }) + stack(scale.chord, cx, y, function (n) { return ROLE_COLORS[n.role || 'chord']; }) +
        line(bar, y, bar, y - 4 * S) + scale.notes.map(function (n, i) {
          var x = bar + dx * (i + 0.5) + 2;
          var color = ROLE_COLORS[n.role];
          return '<g class="hf-chord' + (opts.selected === i ? ' is-selected' : '') + '"' + button(opts, 'data-note="' + i + '"', noteName(n, opts.solfege) + ', ' + n.label) + '>' +
            hit(x - dx / 2 + 1, 4, dx - 2, 150) + M.head(n, x, y, color, 'black') + text(x, 148, shown(n), { size: narrow ? 13 : 16, fill: color, bold: true }) + '</g>';
        }).join('');
      return svg(w, 160, opts.label, body, { cls: cls, group: opts.interactive });
    });
  }

  // Cmaj7 con Fa o Fa♯ arriba.
  var CLASH = [[note('C', 4), note('E', 4), note('G', 4), note('B', 4), note('F', 5)], [note('C', 4), note('E', 4), note('G', 4), note('B', 4), note('F♯', 5)]];
  function drawClash(t, opts) {
    var y = 84;
    var body = CLASH.map(function (notes, i) {
      var left = i * 172;
      var x = left + 92;
      var color = i ? ROLE_COLORS.tension : ROLE_COLORS.avoid;
      return '<g class="hf-chord"' + button(opts, 'data-clash="' + i + '"', t.names[i]) + '>' + hit(left + 1, 1, 166, 138) + M.staff(left + 4, left + 164, y) +
        text(left + 84, 20, t.names[i], { size: 13.5, bold: true }) +
        stack(notes, x, y, function (n, k) { return k === 4 ? color : k === 1 ? INK : ROLE_COLORS.chord; }) +
        text(left + 84, 128, t.notes[i], { size: 12, fill: color, bold: true }) + '</g>';
    }).join('');
    return svg(340, 140, opts.label, body, { group: opts.interactive });
  }

  function drawBrightness(t, opts) {
    var x0 = 106;
    var dx = 20.5;
    var head = '1 ♭2 2 ♭3 3 4 ♯4 5 ♭6 6 ♭7 7'.split(' ').map(function (label, i) {
      return text(x0 + i * dx, 24, label, { size: 11, fill: SOFT, bold: true }) + (i === 6 ? text(x0 + i * dx, 11, '♭5', { size: 11, fill: SOFT, bold: true }) : '');
    }).join('');
    var body = head + BRIGHTNESS.map(function (row, r) {
      var y = 46 + r * 30;
      var before = r ? BRIGHTNESS[r - 1].notes : row.notes;
      var lowered = row.notes.filter(function (n) { return before.indexOf(n) === -1; })[0];
      return '<g class="hf-chord' + (opts.selected === r ? ' is-selected' : '') + '"' + button(opts, 'data-mode="' + r + '"', t.modes[row.mode]) + '>' + hit(0, y - 14, 340, 28) +
        text(6, y + 5, t.modes[row.mode], { size: 13.5, anchor: 'start', bold: true }) + line(x0, y, x0 + 11 * dx, y, '#ddd7c9') +
        (lowered === undefined ? '' : '<circle cx="' + (x0 + (lowered + 1) * dx) + '" cy="' + y + '" r="6.5" fill="#fff" stroke="' + ROLE_COLORS.avoid + '" stroke-dasharray="2.5 2"/>') +
        row.notes.map(function (n) { return '<circle cx="' + (x0 + n * dx) + '" cy="' + y + '" r="7.5" fill="' + (n === lowered ? ROLE_COLORS.avoid : ROLE_COLORS.chord) + '"/>'; }).join('') + '</g>';
    }).join('');
    return svg(340, 246, opts.label, body, { group: opts.interactive });
  }

  function drawCadence(t, opts) {
    var y = 96;
    var xs = [78, 180, 288];
    var body = M.staff(1, 339, y) + CADENCE.map(function (chord, i) {
      var on = guides(chord);
      return (opts.selected === i ? '<rect x="' + (xs[i] - 42) + '" y="2" width="84" height="164" rx="6" fill="#f6efdd"/>' : '') +
        text(xs[i], 20, chord.name, { size: 15, bold: true }) + text(xs[i], 38, chord.roman, { size: 12, fill: SOFT }) +
        stack(chord.notes, xs[i], y, function (n) { return on.indexOf(n) === -1 ? '#a39c8c' : ROLE_COLORS.avoid; }) +
        text(xs[i], 140, t.scales[i], { size: 12.5, bold: true }) +
        text(xs[i], 158, on.map(function (n) { return noteName(n, opts.solfege); }).join(' · '), { size: 12.5, fill: ROLE_COLORS.avoid, bold: true });
    }).join('');
    for (var i = 0; i < 2; i++) {
      for (var k = 0; k < 2; k++) {
        body += arrow(xs[i] + (i ? 27 : 16), noteY(guides(CADENCE[i])[k], y), xs[i + 1] - 13, noteY(guides(CADENCE[i + 1])[k], y), ROLE_COLORS.avoid);
      }
    }
    return svg(340, 168, opts.label, body);
  }

  /* Tarjeta del indice e imagen social: sin texto en ningun idioma. */
  function drawCard() {
    var scale = tower();
    var y = 128;
    var body = '<rect width="684" height="204" fill="#fff"/>' + M.staff(12, 672, y) + text(104, 36, 'Cmaj7', { size: 19, bold: true }) +
      stack(scale.chord, 104, y, function (n) { return ROLE_COLORS[n.role]; }) + line(170, y, 170, y - 4 * S) +
      scale.notes.map(function (n, i) {
        var x = 212 + i * 68;
        return M.head(n, x, y, ROLE_COLORS[n.role], 'black') + text(x, 180, shown(n), { size: 18, fill: ROLE_COLORS[n.role], bold: true });
      }).join('');
    return svg(684, 204, 'Cmaj7', body, { size: true });
  }

  // ----- Textos de las figuras (build y navegador) -----
  function labels(scale, role) {
    return scale.notes.filter(function (n) { return n.role === role; }).map(function (n) { return n.label + (n.caution ? '*' : ''); }).join(', ') || '—';
  }
  function modeName(scale, T) { return noteName(scale.notes[0], T.solfege) + ' ' + T.modes[scale.mode]; }
  function modeDetail(scale, T) {
    return '<strong>' + esc(scale.name) + '</strong> · ' + esc(modeName(scale, T)) + '<br>' +
      esc(T.tensions + ': ' + labels(scale, 'tension') + ' · ' + T.avoid + ': ' + labels(scale, 'avoid'));
  }
  function dominantDetail(index, T) {
    var d = T.dominants[index];
    var to = DOMINANTS[index].to;
    return '<strong>G7</strong> · ' + esc(d.name) + ' · ' + esc(to ? T.resolves + ' ' + to : T.unresolved) + '<br>' + esc(d.origin);
  }
  function noteDetail(scale, index, T) {
    var n = scale.notes[index];
    var why = n.caution ? T.roles.caution : T.roles[n.role];
    return '<strong>' + esc(noteName(n, T.solfege)) + '</strong> (' + n.label + ') ' + esc(T.on) + ' ' + esc(scale.name) + '<br>' +
      esc(why.replace('%s', n.over ? noteName(n.over, T.solfege) : ''));
  }
  function modeLabel(scale, T) {
    return scale.name + ', ' + modeName(scale, T) + ': ' + scale.notes.map(function (n) { return noteName(n, T.solfege); }).join(' ');
  }
  function dominantLabel(index, T) {
    return 'G7, ' + T.dominants[index].name + ': ' + dominantScale(index).notes.map(function (n) { return noteName(n, T.solfege); }).join(' ');
  }

  // ----- Navegador -----
  function mount(doc) {
    var data = doc.getElementById('chordScales');
    if (!data) return;
    var T = JSON.parse(data.textContent);
    var ui = M.controls(doc, T.stop);
    var $ = function (el, sel) { return el.querySelector(sel); };
    var figure = function (name) { return $(doc, '[data-hf="' + name + '"]'); };
    var draw = function (el, html) { $(el, '.hf-drawing').innerHTML = html; };
    var detail = function (el, html) { $(el, '.hf-detail').innerHTML = html; };
    // El acorde suena una octava abajo, asi cada nota de la escala queda por encima.
    var low = function (notes) { return notes.map(function (n) { return { midi: n.midi - 12 }; }); };

    /* Figura con una escala sobre su acorde: clic en una nota la toca sobre el acorde, y el boton recorre la escala. */
    function scaleFigure(el, current, label, idle, ending) {
      var selected = null;
      function render() {
        var scale = current();
        draw(el, drawScale(scale, { label: label(), selected: selected, interactive: true, solfege: T.solfege }));
        detail(el, selected === null ? idle() : noteDetail(scale, selected, T));
      }
      function select(i) { selected = i; render(); }
      ui.onPick(el, 'note', function (i) {
        var scale = current();
        ui.play([{ at: 0, notes: low(scale.chord) }, { at: 0.35, notes: [scale.notes[i]] }]);
        select(i);
      });
      ui.onPlay($(el, '.hf-play'), function (button) {
        var scale = current();
        var count = scale.notes.length;
        var end = 0.5 + count * 0.42;
        var events = [{ at: 0, notes: low(scale.chord), until: end }];
        scale.notes.forEach(function (n, i) { events.push({ at: 0.5 + i * 0.42, notes: [n], step: i, until: 0.5 + (i + 1) * 0.42 }); });
        events.push({ at: end, notes: ending ? ending(scale) : low(scale.chord).concat({ midi: scale.notes[0].midi + 12 }), step: null });
        ui.play(events, button, select, function () { select(null); });
      });
      return { reset: function () { ui.stop(); select(null); }, render: render };
    }

    // Modos
    (function () {
      var el = figure('modes');
      var key = 'C';
      var degree = 0;
      var current = function () { return modeScale(key, degree); };
      var view = scaleFigure(el, current, function () { return modeLabel(current(), T); }, function () { return modeDetail(current(), T); });
      ui.segmented(el, function (value) { degree = Number(value); view.reset(); });
      $(el, 'select').addEventListener('change', function (event) { key = event.target.value; view.reset(); });
      view.render();
    })();

    // Dominantes
    (function () {
      var el = figure('dominants');
      var index = 0;
      var current = function () { return dominantScale(index); };
      var view = scaleFigure(el, current, function () { return dominantLabel(index, T); }, function () { return dominantDetail(index, T); },
        function (scale) { return scale.to ? TARGETS[scale.to] : low(scale.chord); });
      $(el, 'select').addEventListener('change', function (event) { index = event.target.selectedIndex; view.reset(); });
      view.render();
    })();

    // Acorde apilado contra escala
    ui.all(figure('stack'), '.hf-play').forEach(function (button, i) {
      var scale = H.scaleNotes('C', 4, 'major', 8);
      ui.onPlay(button, function () {
        ui.play((i ? scale : tower().chord).map(function (n, k) { return { at: k * (i ? 0.35 : 0.22), notes: [n] }; }), button);
      });
    });

    // Nota a evitar
    (function () {
      var el = figure('clash');
      draw(el, drawClash(T.clash, { label: T.clash.label, interactive: true }));
      ui.onPick(el, 'clash', function (i) { ui.play([{ at: 0, notes: CLASH[i].slice(0, 4) }, { at: 0.6, notes: [CLASH[i][4]] }]); });
    })();

    // Brillo de los modos
    (function () {
      var el = figure('brightness');
      var render = function (selected) { draw(el, drawBrightness(T, { label: T.brightnessLabel, interactive: true, selected: selected })); };
      ui.onPick(el, 'mode', function (r) {
        ui.play(BRIGHTNESS[r].notes.concat(12).map(function (n, i) { return { at: i * 0.35, notes: [{ midi: 60 + n }] }; }));
        render(r);
      });
      render(null);
    })();

    // II - V - I
    (function () {
      var el = figure('cadence');
      var render = function (selected) { draw(el, drawCadence(T.cadence, { label: T.cadence.label, selected: selected, solfege: T.solfege })); };
      ui.all(el, '.hf-play').forEach(function (button, i) {
        ui.onPlay(button, function () {
          ui.play(ui.sequence(CADENCE.map(function (chord) { return i ? guides(chord) : chord.notes; })), button, render, function () { render(null); });
        });
      });
    })();
  }

  return {
    DOMINANTS: DOMINANTS, BRIGHTNESS: BRIGHTNESS, modeScale: modeScale, tower: tower, dominantScale: dominantScale, labels: labels, modeName: modeName, mount: mount,
    drawScale: drawScale, drawClash: drawClash, drawBrightness: drawBrightness, drawCadence: drawCadence, drawCard: drawCard,
    modeDetail: modeDetail, dominantDetail: dominantDetail, modeLabel: modeLabel, dominantLabel: dominantLabel,
  };
});
