/* voice-figures.js — Figuras SVG de las paginas auxiliares de teoria (enlace de acordes, escala menor, linea melodica).
   Cada panel es un ejemplo corto declarado en PANELS: acordes o notas en orden, sus colores y las flechas entre voces.
   El build (scripts/lib/article-voices.js) deja el SVG estatico; en la pagina cada panel se puede escuchar entero o
   nota por nota. Los textos del panel vienen de la prosa (body.<locale>.html), no de aca. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./music-figures'), require('./harmonic-field'));
  else factory(root.MusicFigures, root.HarmonicField).mount(root.document);
})(typeof self !== 'undefined' ? self : this, function (M, H) {
  'use strict';

  var S = M.S;
  var COLORS = { k: M.INK, t: M.COLORS.t, s: M.COLORS.s, d: M.COLORS.d, g: '#a39c8c' };

  /* Evento: [notas de abajo a arriba, { c: color por nota, name: cifrado, l: flechas hacia el evento siguiente
     ('desde-hastaColor'), b: nota en clave de fa, bar: barra de compas antes }]. Una sola nota se dibuja como melodia
     (negra) y suena corta. Con `harmony` en el panel, el acorde de cada cifrado acompana a la melodia. */
  function melody(bars, colorOf) {
    var events = [];
    bars.forEach(function (bar, b) {
      bar[1].split(' ').forEach(function (name, i) {
        events.push([name, { c: colorOf(name, i, events.length), name: i ? '' : bar[0], bar: b > 0 && i === 0 }]);
      });
    });
    return events;
  }
  var isC5 = function (name) { return name === 'C5' ? 't' : 'k'; };
  var PASSING = [4, 9, 12]; // notas de paso de `melody-line`, por posicion

  var PANELS = {
    // Enlace de acordes. En azul, las notas comunes a los dos acordes de cada par.
    'step-strong': { events: [['C4 E4 G4', { c: 'tkk', name: 'C' }], ['C4 F4 A4', { c: 'tkk', name: 'F' }], ['C4 E4 G4', { c: 'ttk', name: 'C', bar: true }], ['C4 E4 A4', { c: 'ttk', name: 'Am' }]] },
    'step-weak': { events: [['C4 E4 G4', { c: 'ktt', name: 'C' }], ['B3 E4 G4', { c: 'ktt', name: 'Em' }], ['C4 E4 G4', { c: 'kkt', name: 'C', bar: true }], ['B3 D4 G4', { c: 'kkt', name: 'G' }]] },
    'step-super': { events: [['C4 E4 G4', { name: 'C' }], ['D4 F4 A4', { name: 'Dm' }], ['C4 E4 G4', { name: 'C', bar: true }], ['D4 F4 B4', { name: 'B°' }]] },
    'common-jump': { tone: 'bad', events: [['C4 E4 G4', { name: 'C', l: '0-0d 1-1d 2-2d' }], ['F4 A4 C5', { name: 'F' }]] },
    'common-hold': { tone: 'ok', events: [['C4 E4 G4', { c: 'tkk', name: 'C', l: '0-0t 1-1s 2-2s' }], ['C4 F4 A4', { c: 'tkk', name: 'F' }]] },
    'parallel': { tone: 'bad', grand: true, events: [['A3 C4 F4', { b: 'F3', name: 'F', l: 'b-bt 0-0d 1-1d 2-2d' }], ['B3 D4 G4', { b: 'G3', name: 'G' }]] },
    'contrary': { tone: 'ok', grand: true, events: [['C4 F4 A4', { b: 'F3', name: 'F', l: 'b-bt 0-0s 1-1s 2-2s' }], ['B3 D4 G4', { b: 'G3', name: 'G' }]] },
    'overlap': { tone: 'bad', ref: 'G4', events: [['E4 G4', { c: 'kt', l: '0-0k 1-1t' }], ['A4 C5', { c: 'kt' }]] },
    'no-overlap': { tone: 'ok', ref: 'G4', events: [['E4 G4', { c: 'kt', l: '0-0k 1-1t' }], ['F4 A4', { c: 'kt' }]] },
    'leading-up': { tone: 'ok', events: [['B4', { l: '0-0s' }], ['C5', { c: 's' }]] },
    'leading-tritone': { tone: 'bad', events: [['B4', { l: '0-0d' }], ['F4', { c: 'd' }], ['B4', { l: '0-0d', bar: true }], ['F5', { c: 'd' }]] },
    'one-note': { full: true, events: [['C4 E4 G4', { c: 'ktk', name: 'C', l: '0-0d' }], ['B3 E4 G4', { c: 'dtk', name: 'Em' }], ['C4 E4 G4', { c: 'ktk', name: 'C', l: '2-2d', bar: true }], ['C4 E4 A4', { c: 'ktd', name: 'Am' }]] },
    'four-voices': { full: true, grand: true, events: [
      ['E4 G4 C5', { b: 'C3', name: 'C', l: 'b-bt 0-0g 1-1g 2-2s' }], ['F4 A4 C5', { b: 'F3', name: 'F', l: 'b-bt 0-0g 1-1g 2-2g' }],
      ['D4 G4 B4', { b: 'G3', name: 'G', l: 'b-bt 0-0g 1-1s 2-2d' }], ['E4 G4 C5', { b: 'C3', name: 'C' }]] },

    // Escala menor
    'melodic-classic': { full: true, events: 'A3 B3 C4 D4 E4 F#4 G#4 A4 Gn4 Fn4 E4 D4 C4 B3 A3'.split(' ').map(function (n) { return [n, { c: n[1] === '#' ? 'd' : n[1] === 'n' ? 't' : 'k' }]; }) },
    'melodic-bach': { full: true, events: 'A3 B3 C4 D4 E4 F#4 G#4 A4 G#4 F#4 E4 D4 C4 B3 A3'.split(' ').map(function (n) { return [n, { c: n[1] === '#' ? 'd' : 'k' }]; }) },
    'minor-five': { tone: 'bad', events: [['B3 E4 G4', { c: 'kkd', name: 'Em', l: '2-2d' }], ['C4 E4 A4', { c: 'kkt', name: 'Am' }]] },
    'major-five': { tone: 'ok', events: [['B3 E4 G#4', { c: 'kks', name: 'E', l: '2-2s' }], ['C4 E4 A4', { c: 'kkt', name: 'Am' }]] },
    'to-major': { events: [['D4 F#4 A4', { c: 'kdk', name: 'D', l: '1-1d' }], ['D4 G4 B4', { c: 'kdt', name: 'G' }]] },
    'to-minor': { events: [['D4 F#4 A4', { c: 'kdk', name: 'D', l: '1-1d' }], ['D4 G4 Bb4', { c: 'kdt', name: 'Gm' }]] },

    // Linea melodica
    'common-tone': { full: true, events: [['C4 E4 G4', { c: 'tkk', name: 'C' }], ['C4 E4 A4', { c: 'tkk', name: 'Am' }], ['C4 F4 A4', { c: 'tkk', name: 'F' }], ['B3 D4 G4', { name: 'G' }]] },
    'roles': { full: true, events: [['C4 E4 G4 C5', { c: 'gggt', name: 'C', l: '3-3t' }], ['A3 E4 A4 C5', { c: 'gggt', name: 'Am', l: '3-2t' }], ['F4 A4 C5', { c: 'ggt', name: 'F', l: '2-3t' }], ['D4 F4 A4 C5', { c: 'gggt', name: 'Dm7' }]] },
    'told': { full: true, harmony: true, events: melody([['C', 'C5 G4'], ['Am', 'C5 A4'], ['F', 'C5 A4'], ['G', 'B4 G4'], ['C', 'C5']], isC5) },
    'saved': { full: true, harmony: true, events: melody([['C', 'E4 G4'], ['Am', 'A4 E4'], ['F', 'F4 A4'], ['G', 'G4 B4'], ['C', 'C5']], isC5) },
    'line': { full: true, harmony: true, slow: true, events: melody([['C', 'G4'], ['Am', 'A4'], ['F', 'A4'], ['G', 'B4'], ['C', 'C5']], function () { return 't'; }) },
    'melody-line': { full: true, harmony: true, events: melody([['C', 'G4 E4 G4'], ['Am', 'A4 B4 C5 A4'], ['F', 'A4 G4 F4 A4'], ['G', 'B4 A4 G4 B4'], ['C', 'C5']],
      function (_, i, position) { return i === 0 ? 't' : PASSING.indexOf(position) !== -1 ? 'd' : 'k'; }) },
    'leap-on': { tone: 'bad', events: [['C4', { l: '0-0t' }], ['A4', { l: '0-0d' }], ['D5', { l: '0-0d' }], ['E5', {}]] },
    'leap-back': { tone: 'ok', events: [['C4', { l: '0-0t' }], ['A4', { l: '0-0s' }], ['G4', { l: '0-0s' }], ['F4', {}]] },
    'peaks': { contour: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 'd']], events: 'C4 G4 D4 G4 E4 G4 D4 G4 C4'.split(' ').map(function (n) { return [n, { c: n === 'G4' ? 'd' : 'k' }]; }) },
    'one-peak': { contour: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 's']], events: 'C4 D4 E4 G4 A4 G4 E4 D4 C4'.split(' ').map(function (n) { return [n, { c: n === 'A4' ? 't' : 'k' }]; }) },
    'two-in-one': { full: true, contour: [[0, 2, 4, 6, 't'], [1, 3, 5, 7, 'd']], events: 'C5 E4 B4 D4 A4 C4 G4 B3'.split(' ').map(function (n, i) { return [n, { c: i % 2 ? 'd' : 't' }]; }) },
  };
  // Acompanamiento de las melodias, en el registro grave.
  var HARMONY = { C: 'C3 G3', Am: 'A2 E3', F: 'F2 C3', G: 'G2 D3' };

  function parse(name) {
    var m = /^([A-G])([#bn]?)(\d)$/.exec(name);
    if (!m) throw new Error('Nota mal escrita: ' + name);
    var n = M.note(m[1] + ({ '#': '♯', b: '♭' }[m[2]] || ''), Number(m[3]));
    if (m[2] === 'n') n.natural = true;
    return n;
  }
  function list(names) { return names.split(' ').map(parse); }

  // ----- Dibujo -----
  /* subs: texto bajo cada evento (grado, papel de la nota). active: evento que suena. */
  function drawPanel(id, opts) {
    var panel = PANELS[id];
    if (!panel) throw new Error('Panel desconocido: ' + id);
    if (panel.full) return M.responsive(function (narrow, cls) { return panelSvg(panel, narrow ? 340 : 720, cls, opts); });
    return panelSvg(panel, 340, '', opts);
  }

  function panelSvg(panel, w, cls, opts) {
    var y = 84;
    var low = y + 84; // linea inferior del pentagrama grave
    var bottom = panel.grand ? low : y;
    var height = bottom + (opts.subs.length ? 56 : 38);
    var events = panel.events;
    var left = 48;
    var notes = events.map(function (event) { return list(event[0]); });
    // Con muchas notas, las alteradas ocupan mas lugar, asi el signo no pisa a la nota anterior.
    var room = notes.map(function (chord) { return events.length > 10 && (chord[0].acc || chord[0].natural) ? 1.8 : 1; });
    var unit = (w - left - 8) / room.reduce(function (sum, size) { return sum + size; }, 0);
    var startOf = function (i) { return left + unit * room.slice(0, i).reduce(function (sum, size) { return sum + size; }, 0); };
    var at = function (i) { return startOf(i) + unit * (room[i] - 0.5); };
    var yOf = function (i, index) {
      if (index !== 'b') return M.noteY(notes[i][index], y);
      return bassNoteY(events[i][1].b);
    };
    function bassNoteY(name) { return M.noteY(raised(name), low); }
    // En clave de fa una nota se dibuja donde estaria, en clave de sol, la que esta 12 grados mas arriba.
    function raised(name) { var n = parse(name); return Object.assign({}, n, { step: n.step + 12 }); }

    var body = M.staff(1, w - 1, y);
    if (panel.grand) body += M.staff(1, w - 1, low, true) + M.line(1, y - 4 * S, 1, low) + M.line(w - 1, y - 4 * S, w - 1, low);
    if (panel.ref) body += '<line x1="' + left + '" y1="' + M.noteY(parse(panel.ref), y) + '" x2="' + (w - 8) + '" y2="' + M.noteY(parse(panel.ref), y) + '" stroke="' + COLORS[panel.tone === 'bad' ? 'd' : 's'] + '" stroke-width="1.5" stroke-dasharray="5 4"/>';
    (panel.contour || []).forEach(function (path) {
      body += '<polyline fill="none" stroke="' + COLORS[path[path.length - 1]] + '" stroke-width="1.5" stroke-dasharray="5 4" points="' +
        path.slice(0, -1).map(function (i) { return at(i).toFixed(1) + ',' + yOf(i, 0); }).join(' ') + '"/>';
    });
    events.forEach(function (event, i) {
      var info = event[1];
      var x = at(i);
      var single = notes[i].length === 1;
      var color = function (_, k) { return COLORS[(info.c || '')[k] || 'k']; };
      if (info.bar) body += M.line(startOf(i), bottom, startOf(i), y - 4 * S);
      var label = (info.name ? info.name + ': ' : '') + (info.b ? [parse(info.b)] : []).concat(notes[i]).map(function (n) { return M.noteName(n, opts.solfege); }).join(' ');
      body += '<g class="hf-chord' + (opts.active === i ? ' is-selected' : '') + '" data-event="' + i + '"' + (opts.interactive ? ' role="button" tabindex="0" aria-label="' + M.esc(label) + '"' : '') + '>' +
        '<rect class="hf-hit" x="' + (startOf(i) + 0.5).toFixed(1) + '" y="2" width="' + (unit * room[i] - 1).toFixed(1) + '" height="' + (height - 4) + '" rx="5" fill="transparent"/>' +
        (info.name ? M.text(x, 20, info.name, { size: 15, bold: true }) : '') +
        (single ? M.head(notes[i][0], x, y, color(null, 0), 'black') : M.stack(notes[i], x, y, color)) +
        (info.b ? M.head(raised(info.b), x, low, COLORS.k, 'whole') : '') +
        (opts.subs[i] ? M.text(x, bottom + 46, opts.subs[i], { size: panel.full && w < 400 ? 10.5 : 12.5, fill: M.SOFT, bold: true }) : '') + '</g>';
    });
    // Las flechas van al final, encima de las zonas que se pueden tocar, y no reciben el clic.
    var arrows = '';
    events.forEach(function (event, i) {
      if (!event[1].l) return;
      var second = notes[i].some(function (n, k) { return k && n.step - notes[i][k - 1].step === 1; });
      event[1].l.split(' ').forEach(function (link) {
        var m = /^(\w)-(\w)(\w)$/.exec(link);
        arrows += M.arrow(at(i) + (second ? 30 : 15), yOf(i, m[1]), at(i + 1) - 13, yOf(i + 1, m[2]), COLORS[m[3]]);
      });
    });
    return M.svg(w, height, opts.label, body + '<g pointer-events="none">' + arrows + '</g>', { cls: cls, group: opts.interactive });
  }

  /* Lo que suena: los acordes duran mas que las notas sueltas; una melodia con `harmony` lleva el acorde debajo. */
  function timeline(id) {
    var panel = PANELS[id];
    var time = 0;
    var out = [];
    var starts = [];
    panel.events.forEach(function (event) {
      starts.push(time);
      time += event[0].indexOf(' ') !== -1 || panel.slow ? 1.05 : 0.45;
    });
    panel.events.forEach(function (event, i) {
      var last = i === panel.events.length - 1;
      out.push({ at: starts[i], notes: eventNotes(event), step: i, until: last ? undefined : starts[i + 1] });
      if (!panel.harmony || !event[1].name) return;
      var next = i + 1;
      while (next < panel.events.length && !panel.events[next][1].name) next++;
      out.push({ at: starts[i], notes: list(HARMONY[event[1].name]), until: next < panel.events.length ? starts[next] : undefined });
    });
    return out;
  }
  function eventNotes(event) { return (event[1].b ? [parse(event[1].b)] : []).concat(list(event[0])); }

  // ----- Las escalas menores -----
  var TONICS = ['A', 'E', 'B', 'F♯', 'C♯', 'D', 'G', 'C', 'F', 'B♭', 'E♭'];
  var MINORS = [['natural', 'xx'], ['harmonic', 'xy'], ['melodic', 'yy'], ['dorian', 'yx']];
  function minorNotes(tonic, kind) { return H.scaleNotes(tonic, 'GAB'.indexOf(tonic[0]) === -1 ? 4 : 3, MINORS[kind][0], 8); }

  /* Una escala menor con sus grados, el valor x / y de la 6ta y la 7ma, y la distancia entre notas vecinas. */
  function drawMinorScale(tonic, kind, opts) {
    var notes = minorNotes(tonic, kind);
    var pattern = MINORS[kind][1];
    return M.responsive(function (narrow, cls) {
      var w = narrow ? 340 : 720;
      var y = 66;
      var dx = (w - 56) / 8;
      var at = function (i) { return 48 + dx * (i + 0.5); };
      var body = M.staff(1, w - 1, y) + notes.map(function (n, i) {
        var mark = i === 5 || i === 6 ? pattern[i - 5] : '';
        var color = mark === 'x' ? COLORS.t : mark === 'y' ? COLORS.d : COLORS.k;
        return '<g class="hf-chord' + (opts.active === i ? ' is-selected' : '') + '" data-event="' + i + '"' + (opts.interactive ? ' role="button" tabindex="0" aria-label="' + M.esc(M.noteName(n, opts.solfege)) + '"' : '') + '>' +
          '<rect class="hf-hit" x="' + (at(i) - dx / 2 + 0.5) + '" y="2" width="' + (dx - 1) + '" height="116" rx="5" fill="transparent"/>' +
          M.head(n, at(i), y, color, 'black') + M.text(at(i), y + 44, (i + 1) + (mark ? ' ' + mark : ''), { size: 14, fill: mark ? color : M.SOFT, bold: true }) + '</g>';
      }).join('');
      for (var i = 0; i < 7; i++) {
        var size = notes[i + 1].midi - notes[i].midi;
        body += M.line(at(i) + 5, y + 62, at(i + 1) - 5, y + 62, size === 1 ? COLORS.d : size === 3 ? COLORS.s : COLORS.g, 2) +
          M.text((at(i) + at(i + 1)) / 2, y + 79, ['', 'S', 'T', 'T+S'][size], { size: 12.5, fill: size === 1 ? COLORS.d : size === 3 ? COLORS.s : M.SOFT, bold: true });
      }
      return M.svg(w, 152, opts.label, body, { cls: cls, group: opts.interactive });
    });
  }
  function minorDetail(tonic, kind, T) {
    var notes = minorNotes(tonic, kind);
    return '<strong>' + M.esc(M.noteName(notes[0], T.solfege)) + '</strong> · ' + M.esc(T.minors[kind]) + ' (' + MINORS[kind][1] + ')<br>' +
      M.esc(notes.map(function (n) { return M.noteName(n, T.solfege); }).join(' '));
  }
  function minorLabel(tonic, kind, T) { return minorDetail(tonic, kind, T).replace(/<br>/, ': ').replace(/<[^>]+>/g, ''); }

  // ----- Navegador -----
  function mount(doc) {
    var data = doc.getElementById('voiceFigures');
    if (!data) return;
    var T = JSON.parse(data.textContent);
    var ui = M.controls(doc, T.stop);

    ui.all(doc, '[data-panel]').forEach(function (el) {
      var id = el.dataset.panel;
      var subs = el.dataset.subs ? el.dataset.subs.split(';') : [];
      var label = el.querySelector('svg').getAttribute('aria-label');
      var render = function (active) {
        el.querySelector('.hf-drawing').innerHTML = drawPanel(id, { subs: subs, label: label, active: active, interactive: true, solfege: T.solfege });
      };
      ui.onPlay(el.querySelector('.hf-play'), function (button) { ui.play(timeline(id), button, render, function () { render(null); }); });
      ui.onPick(el, 'event', function (i) { ui.play([{ at: 0, notes: eventNotes(PANELS[id].events[i]) }]); render(i); });
      render(null);
    });

    var el = doc.querySelector('[data-hf="minor-scales"]');
    if (!el) return;
    var tonic = 'A';
    var kind = 0;
    var render = function (active) {
      el.querySelector('.hf-drawing').innerHTML = drawMinorScale(tonic, kind, { label: minorLabel(tonic, kind, T), active: active, interactive: true, solfege: T.solfege });
      el.querySelector('.hf-detail').innerHTML = minorDetail(tonic, kind, T);
    };
    el.querySelector('select').addEventListener('change', function (event) { ui.stop(); tonic = event.target.value; render(null); });
    ui.segmented(el, function (value) { ui.stop(); kind = Number(value); render(null); });
    ui.onPick(el, 'event', function (i) { ui.play([{ at: 0, notes: [minorNotes(tonic, kind)[i]] }]); render(i); });
    ui.onPlay(el.querySelector('.hf-play'), function (button) {
      ui.play(minorNotes(tonic, kind).map(function (n, i) { return { at: i * 0.42, notes: [n], step: i, until: i < 7 ? (i + 1) * 0.42 : undefined }; }), button, render, function () { render(null); });
    });
    render(null);
  }

  return {
    PANELS: PANELS, TONICS: TONICS, MINORS: MINORS, list: list, parse: parse, timeline: timeline, minorNotes: minorNotes, mount: mount,
    drawPanel: drawPanel, drawMinorScale: drawMinorScale, minorDetail: minorDetail, minorLabel: minorLabel,
  };
});
