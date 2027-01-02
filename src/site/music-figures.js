/* music-figures.js — Base comun de las figuras SVG de los articulos de teoria (harmonic-field.js, chord-scales.js):
   notas con su nombre, pentagrama y signos dibujados como SVG, y en el navegador el sonido y los controles. Corre en
   el build (require) y en la pagina (window.MusicFigures), asi el SVG estatico y el interactivo son el mismo. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MusicFigures = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ----- Notas -----
  var LETTERS = 'CDEFGAB';
  var PITCH = [0, 2, 4, 5, 7, 9, 11];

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

  // ----- Dibujo -----
  // Contornos de Bravura (fuente musical de Steinberg, licencia SIL OFL); 250 unidades = un espacio del pentagrama.
  var GLYPHS = {
    clef: 'M376 415l25 -145c3 -18 3 -18 29 -18c147 0 241 -113 241 -241c0 -113 -67 -198 -168 -238c-14 -6 -15 -5 -13 -17c11 -62 29 -157 29 -214c0 -170 -130 -200 -197 -200c-151 0 -190 98 -190 163c0 62 40 115 107 115c61 0 96 -47 96 -102c0 -58 -36 -85 -67 -94 c-23 -7 -32 -10 -32 -17c0 -13 26 -29 80 -29c59 0 159 18 159 166c0 47 -15 134 -27 201c-2 12 -4 11 -15 9c-20 -4 -46 -6 -69 -6c-245 0 -364 165 -364 339c0 202 153 345 297 464c12 10 11 12 9 24c-7 41 -14 106 -14 164c0 104 24 229 98 311c20 22 51 48 65 48 c11 0 37 -28 52 -50c41 -60 65 -146 65 -233c0 -153 -82 -280 -190 -381c-6 -6 -8 -7 -6 -19zM470 943c-61 0 -133 -96 -133 -252c0 -32 2 -66 6 -92c2 -13 6 -14 13 -8c79 69 174 159 174 270c0 55 -27 82 -60 82zM361 262l-21 128c-2 11 -4 12 -14 4 c-47 -38 -93 -75 -153 -142c-83 -94 -93 -173 -93 -232c0 -139 113 -236 288 -236c20 0 40 2 56 5c15 3 16 3 14 14l-50 298c-2 11 -4 12 -20 8c-61 -17 -100 -60 -100 -117c0 -46 30 -89 72 -107c7 -3 15 -6 15 -13c0 -6 -4 -11 -12 -11c-7 0 -19 3 -27 6 c-68 23 -115 87 -115 177c0 85 57 164 145 194c18 6 18 5 15 24zM430 103l49 -285c2 -12 4 -12 16 -6c56 28 94 79 94 142c0 88 -67 156 -148 163c-12 1 -13 -2 -11 -14z',
    bassClef: 'M252 262c173 0 279 -116 279 -290c0 -304 -260 -482 -506 -602c-6 -3 -12 -5 -17 -5c-9 0 -13 6 -13 12c0 8 6 13 15 18c233 133 371 289 371 568c0 157 -46 261 -152 261c-102 0 -162 -73 -162 -113c0 -10 3 -18 16 -18s23 7 50 7c49 0 96 -40 96 -104 c0 -62 -43 -106 -106 -106c-81 0 -123 69 -123 149c0 96 78 223 252 223zM629 180c31 0 55 -24 55 -55s-24 -55 -55 -55s-55 24 -55 55s24 55 55 55zM630 -71c31 0 54 -23 54 -54s-23 -54 -54 -54s-54 23 -54 54s23 54 54 54z',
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

  /* Pentagrama en clave de sol (y = linea inferior, Mi4) o, con `bass`, en clave de fa (y = Sol2). */
  function staff(x1, x2, y, bass) {
    var out = '';
    for (var i = 0; i < 5; i++) out += line(x1, y - i * S, x2, y - i * S);
    return out + line(x1, y, x1, y - 4 * S) + line(x2, y, x2, y - 4 * S) + glyph(bass ? 'bassClef' : 'clef', x1 + 6, y - (bass ? 3 : 1) * S, INK);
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
    if (n.acc || n.natural) {
      var sign = n.natural ? 'natural' : n.acc > 0 ? 'sharp' : 'flat';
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

  /* Lugar por donde pasa la linea roja al sonar el evento `id` (ver playhead). end: donde termina su renglon. */
  function mark(id, x, y1, y2, end) {
    return '<g data-mark="' + id + '" data-at="' + [r(x), r(y1), r(y2), r(end)].join(' ') + '"/>';
  }
  /* La marca de un pentagrama cuya linea inferior es y. */
  function staffMark(id, x, y, end) { return mark(id, x, y - 56, y + 24, end); }

  /* Dos versiones de la misma figura: la ancha y la de telefono. CSS muestra una (13-harmonic-field.css). */
  function responsive(draw) { return draw(false, 'hf-wide') + draw(true, 'hf-narrow'); }

  // ----- Navegador -----
  /* Sonido y controles de las figuras [data-hf] de la pagina. stopLabel: texto del boton mientras suena. */
  function controls(doc, stopLabel) {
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

    var playing = null; // { nodes, timers, button, done, gain }
    function stop() {
      if (!playing) return;
      var old = playing;
      playing = null;
      old.timers.forEach(clearTimeout);
      old.gain.gain.cancelScheduledValues(audio.currentTime);
      old.gain.gain.setTargetAtTime(0, audio.currentTime, 0.03);
      old.nodes.forEach(function (node) { node.stop(audio.currentTime + 0.2); });
      if (old.bar) old.bar.remove();
      if (old.button) setButton(old.button, false);
      if (old.done) old.done();
    }
    function setButton(button, on) {
      button.innerHTML = (on ? ICONS.stop : ICONS.play) + '<span>' + esc(on ? stopLabel : button.dataset.label) + '</span>';
    }
    /* Linea roja que acompana al sonido: va de la marca de cada evento a la del siguiente. Una marca null es el final
       del renglon; si la siguiente esta en otro renglon, termina el actual y salta. `through`: al llegar a la ultima
       marca sigue hasta el final (un recorrido completo); si no, se queda en ella mientras suena. Se busca el SVG
       visible en cada cuadro porque la figura se puede redibujar o cambiar de version. */
    function playhead(mine, figure, events, start, through) {
      var stops = events.map(function (event) { return { at: event.at, mark: event.mark !== undefined ? event.mark : event.step }; })
        .filter(function (stop) { return stop.mark !== undefined; });
      var ids = stops.map(function (stop) { return stop.mark; }).filter(function (id, i, list) { return list.indexOf(id) === i; });
      if (!stops.length) return;
      if (through && ids.length > 1 && stops[stops.length - 1].mark !== null) {
        stops.push({ at: 2 * stops[stops.length - 1].at - stops[stops.length - 2].at, mark: null });
      }
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var bar = doc.createElementNS('http://www.w3.org/2000/svg', 'line');
      bar.setAttribute('class', 'hf-playhead');
      mine.bar = bar;
      function place(svgEl, id) {
        var el = id === null ? null : svgEl.querySelector('[data-mark="' + id + '"]');
        return el && el.dataset.at.split(' ').map(Number);
      }
      function frame() {
        if (playing !== mine) return;
        window.requestAnimationFrame(frame);
        var now = Math.max(0, audio.currentTime - start);
        var i = stops.length - 1;
        while (i > 0 && stops[i].at > now) i--;
        var svgEl = all(figure, '.hf-drawing svg').filter(function (el) { return el.getClientRects().length; })[0];
        var from = svgEl && place(svgEl, stops[i].mark);
        if (!from) { bar.remove(); return; }
        var x = from[0];
        var next = stops[i + 1];
        if (next && !still) {
          var to = place(svgEl, next.mark);
          var target = to && to[1] === from[1] && to[0] >= x ? to[0] : from[3];
          x += (target - x) * Math.min(1, Math.max(0, (now - stops[i].at) / (next.at - stops[i].at)));
        }
        bar.setAttribute('x1', x); bar.setAttribute('x2', x);
        bar.setAttribute('y1', from[1]); bar.setAttribute('y2', from[2]);
        if (bar.parentNode !== svgEl) svgEl.appendChild(bar);
      }
      frame();
    }
    /* events: [{ at (segundos), notes: [{ midi }], until (segundos, opcional), step, mark (opcionales) }]. onStep(step) se
       llama cuando empieza cada evento que lo trae; done al terminar o detener. La linea roja sigue `mark` (o `step`)
       en la figura del boton o, si suena por un clic en el dibujo, en `figure`. */
    function play(events, button, onStep, done, figure) {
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
      var last = 0;
      events.forEach(function (event) {
        last = Math.max(last, event.at);
        event.notes.forEach(function (n, k) {
          var sound = pluck(n.midi);
          var source = audio.createBufferSource();
          source.buffer = sound.buffer;
          source.playbackRate.value = sound.rate;
          source.connect(gain);
          source.start(start + event.at + k * 0.03);
          if (event.until !== undefined) source.stop(start + event.until + 0.02);
          mine.nodes.push(source);
        });
        if (onStep && event.step !== undefined) mine.timers.push(setTimeout(function () { onStep(event.step); }, 60 + event.at * 1000));
      });
      mine.timers.push(setTimeout(function () { if (playing === mine) stop(); }, last * 1000 + 2300));
      if (button) setButton(button, true);
      if (button || figure) playhead(mine, figure || button.closest('.hf-figure'), events, start, !!button);
    }
    /* Un acorde tras otro; cada uno se apaga al llegar el siguiente. */
    function sequence(chords) {
      return chords.map(function (notes, i) {
        return { at: i * 1.05, notes: notes, step: i, until: i < chords.length - 1 ? (i + 1) * 1.05 : undefined };
      });
    }
    function onPlay(button, start) {
      button.addEventListener('click', function () {
        if (playing && playing.button === button) stop();
        else start(button);
      });
    }

    function all(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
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
        var focused = event.type === 'keydown';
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
    // Salen deshabilitados del build: sin JavaScript no hacen nada.
    all(doc, '[data-hf] button, [data-hf] select').forEach(function (el) { el.disabled = false; });

    return { all: all, play: play, stop: stop, sequence: sequence, onPlay: onPlay, onPick: onChord, segmented: segmented };
  }

  return {
    PITCH: PITCH, COLORS: COLORS, INK: INK, SOFT: SOFT, S: S, WHOLE: WIDTHS.whole * S / 250,
    note: note, noteName: noteName, esc: esc, text: text, line: line, arrow: arrow, staff: staff, glyph: glyph, noteY: noteY, head: head, stack: stack,
    mark: mark, staffMark: staffMark, svg: svg, responsive: responsive, controls: controls,
  };
});
