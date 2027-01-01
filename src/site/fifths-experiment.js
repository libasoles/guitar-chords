/* Experimental circle of fifths: every staff around the wheel can be pinned. Each pinned key adds a
   row above the wheel with its scale on a staff; rows are reordered by their handle and unpinned by
   their pin. Runs after fifths-wheel.js and uses the wheel's own spelling (window.fifthsWheel). */
(function () {
  'use strict';
  var wheel = window.fifthsWheel;
  var svg = wheel.svg;
  var lang = (document.documentElement.lang || '').slice(0, 2);
  var text = {
    es: { pin: 'Pinear ', unpin: 'Despinear ', move: 'Reordenar ', list: 'Escalas pineadas', few: 'Elegí al menos dos escalas para compararlas', diff: 'Comparar con la primera escala' },
    pt: { pin: 'Fixar ', unpin: 'Desafixar ', move: 'Reordenar ', list: 'Escalas fixadas', few: 'Escolha pelo menos duas escalas para compará-las', diff: 'Comparar com a primeira escala' },
    en: { pin: 'Pin ', unpin: 'Unpin ', move: 'Reorder ', list: 'Pinned scales', few: 'Choose at least two scales to compare them', diff: 'Compare with the first scale' }
  }[lang];
  var letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  var STORAGE_KEY = 'fifthsExperimentPins';
  // Lucide: pin, grip-vertical.
  var pinPaths = ['M12 17v5', 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'];
  var gripDots = [[9, 12], [9, 5], [9, 19], [15, 12], [15, 5], [15, 19]];

  function icon(className) {
    return svg('svg', { viewBox: '0 0 24 24', class: className, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
  }
  function pinIcon() {
    var el = icon('fifths-pin-icon');
    pinPaths.forEach(function (d) { el.appendChild(svg('path', { d: d })); });
    return el;
  }
  function gripIcon() {
    var el = icon('fifths-grip-icon');
    gripDots.forEach(function (dot) { el.appendChild(svg('circle', { cx: dot[0], cy: dot[1], r: 1 })); });
    return el;
  }

  // One octave from the tonic. The signature always takes the width of six accidentals, so the
  // notes of every row fall in the same columns.
  function scaleStaff(index) {
    var notes = wheel.scale(index);
    var el = svg('svg', { viewBox: '0 -2 400 90', class: 'fifths-scale', role: 'img', 'aria-label': notes.concat(notes[0]).map(wheel.name).join(' ') });
    for (var y = 19; y <= 51; y += 8) el.appendChild(svg('line', { x1: 2, x2: 398, y1: y, y2: y, stroke: 'currentColor', 'stroke-width': 0.8 }));
    el.appendChild(svg('text', { x: 2, y: 56, 'font-size': 80, 'font-family': 'serif' }, '𝄞'));
    var flats = wheel.signature(index)[0] && wheel.signature(index)[0][1] === '♭';
    var heights = flats ? [35, 23, 39, 27, 43, 31, 47] : [19, 31, 15, 27, 39, 23, 35];
    wheel.signature(index).forEach(function (note, i) {
      el.appendChild(svg('text', { x: 44 + i * 11, y: heights[i], 'font-size': 21, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'serif' }, note[1]));
    });
    // Diatonic steps above C4; the scales on B start below it to stay near the staff.
    var start = letters.indexOf(notes[0][0]);
    if (start === 6) start = -1;
    notes.concat(notes[0]).forEach(function (note, i) {
      var group = svg('g', { class: 'fifths-scale-step', 'data-pc': wheel.pc(note) });
      el.appendChild(group);
      var x = 130 + i * 36;
      var cy = 59 - (start + i) * 4;
      // Ledger lines: C4 and below, A5 and above.
      for (var low = 59; low <= cy; low += 8) el.appendChild(svg('line', { x1: x - 9, x2: x + 9, y1: low, y2: low, stroke: 'currentColor', 'stroke-width': 0.8 }));
      for (var high = 11; high >= cy; high -= 8) el.appendChild(svg('line', { x1: x - 9, x2: x + 9, y1: high, y2: high, stroke: 'currentColor', 'stroke-width': 0.8 }));
      group.appendChild(svg('ellipse', { cx: x, cy: cy, rx: 5.2, ry: 3.7, transform: 'rotate(-20 ' + x + ' ' + cy + ')', class: 'fifths-scale-note' }));
      group.appendChild(svg('text', { x: x, y: 83, 'font-size': 13, 'text-anchor': 'middle', class: 'fifths-scale-name' }, wheel.name(note)));
    });
    return el;
  }

  var tool = document.getElementById('fifths-tool');
  var list = document.createElement('ul');
  list.className = 'fifths-pins';
  list.setAttribute('aria-label', text.list);
  tool.insertBefore(list, tool.firstChild);
  // The wheel releases its selected region on any outside click; working with the rows is not one.
  list.addEventListener('click', function (event) { event.stopPropagation(); });

  // DIFF, at the right end of the title line: the first row is the reference, and in the others the
  // notes that do not sound in its scale are colored. Notes are compared by pitch, so F♯ and G♭
  // count as the same one. With a single row it is disabled with aria-disabled, not with the
  // attribute, so that its tooltip still shows on hover and focus. It turns on by itself when the
  // second row arrives; turned off by hand, it stays off while there are rows to compare.
  var heading = document.querySelector('h1');
  var header = document.createElement('div');
  header.className = 'fifths-heading';
  heading.replaceWith(header);
  var diffButton = document.createElement('button');
  diffButton.type = 'button';
  diffButton.setAttribute('role', 'switch');
  diffButton.className = 'fifths-diff tooltip';
  diffButton.textContent = 'DIFF';
  diffButton.setAttribute('aria-label', 'DIFF'); // or the tooltip's text would join the name
  // Lucide toggle-left / toggle-right, as in the arpeggio page's switches: only the knob moves.
  var toggleIcon = icon('fifths-diff-toggle');
  var knob = svg('circle', { cy: 12, r: 3 });
  toggleIcon.append(knob, svg('rect', { width: 22, height: 14, x: 1, y: 5, rx: 7 }));
  diffButton.appendChild(toggleIcon);
  header.append(heading, diffButton);
  var diffing = false;
  var comparable = false;
  function updateDiff() {
    var rows = Array.from(list.children);
    var enough = rows.length > 1;
    if (enough !== comparable) diffing = comparable = enough;
    diffButton.hidden = !rows.length;
    diffButton.setAttribute('aria-disabled', String(!enough));
    diffButton.setAttribute('aria-checked', String(diffing));
    knob.setAttribute('cx', diffing ? 16 : 8);
    diffButton.setAttribute('data-tooltip', enough ? text.diff : text.few);
    diffButton.setAttribute('aria-description', enough ? text.diff : text.few);
    var reference = rows.length ? wheel.scale(Number(rows[0].dataset.key)).map(wheel.pc) : [];
    rows.forEach(function (row) {
      row.querySelectorAll('.fifths-scale-step').forEach(function (step) {
        step.classList.toggle('is-different', diffing && reference.indexOf(Number(step.dataset.pc)) === -1);
      });
    });
  }
  diffButton.addEventListener('click', function (event) {
    event.stopPropagation(); // keep the wheel's selected region
    if (list.children.length < 2) return;
    diffing = !diffing;
    updateDiff();
  });

  function rowFor(index) { return list.querySelector('[data-key="' + index + '"]'); }
  function save() {
    var order = Array.from(list.children, function (row) { return Number(row.dataset.key); });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(order)); } catch (e) { /* storage unavailable */ }
  }
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved.filter(function (key) { return Number.isInteger(key) && key >= 0 && key < 12; }) : [];
    } catch (e) { return []; }
  }

  // The dragged row itself never moves in the DOM (that would drop the pointer capture and the
  // focus): its neighbor jumps over it instead.
  function swap(row, down) {
    var other = down ? row.nextElementSibling : row.previousElementSibling;
    if (!other) return false;
    if (down) list.insertBefore(other, row); else list.insertBefore(other, row.nextElementSibling);
    updateDiff();
    return true;
  }
  function makeDraggable(row, handle) {
    var startY = null;
    handle.addEventListener('pointerdown', function (event) {
      if (event.button !== 0) return;
      handle.setPointerCapture(event.pointerId);
      startY = event.clientY;
      row.classList.add('is-dragging');
    });
    handle.addEventListener('pointermove', function (event) {
      if (startY === null) return;
      var down = event.clientY > startY;
      var other = down ? row.nextElementSibling : row.previousElementSibling;
      while (other && Math.abs(event.clientY - startY) > other.offsetHeight / 2) {
        var before = row.offsetTop;
        swap(row, down);
        startY += row.offsetTop - before;
        other = down ? row.nextElementSibling : row.previousElementSibling;
        if (event.clientY > startY !== down) break;
      }
      row.style.transform = 'translateY(' + (event.clientY - startY) + 'px)';
    });
    function drop() {
      if (startY === null) return;
      startY = null;
      row.style.transform = '';
      row.classList.remove('is-dragging');
      save();
    }
    handle.addEventListener('pointerup', drop);
    handle.addEventListener('pointercancel', drop);
    handle.addEventListener('lostpointercapture', drop);
    handle.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      event.stopPropagation(); // arrows also walk the wheel
      if (swap(row, event.key === 'ArrowDown')) save();
    });
  }
  function rowButton(className, label, glyph) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.appendChild(glyph);
    return button;
  }
  function addRow(index) {
    var label = wheel.keyLabel(index);
    var row = document.createElement('li');
    row.className = 'fifths-pin-row';
    row.dataset.key = index;
    var actions = document.createElement('div');
    actions.className = 'fifths-pin-actions';
    var handle = rowButton('fifths-pin-handle', text.move + label, gripIcon());
    var unpin = rowButton('fifths-unpin', text.unpin + label, pinIcon());
    unpin.addEventListener('click', function () { toggle(index); });
    actions.append(handle, unpin);
    var title = document.createElement('strong');
    title.textContent = label;
    row.append(actions, title, scaleStaff(index));
    makeDraggable(row, handle);
    list.appendChild(row);
  }

  var staves = Array.from(document.querySelectorAll('.fifths-outer-signature'));
  function refresh(index) {
    var pinned = Boolean(rowFor(index));
    staves[index].setAttribute('aria-pressed', String(pinned));
    staves[index].querySelector('title').textContent = (pinned ? text.unpin : text.pin) + wheel.keyLabel(index);
  }
  function toggle(index) {
    var row = rowFor(index);
    if (row) row.remove(); else addRow(index);
    refresh(index);
    updateDiff();
    save();
  }

  load().forEach(function (index) { if (!rowFor(index)) addRow(index); });
  updateDiff();
  // The whole staff is the button, so it stays easy to hit on a phone; the pin is its sign. The
  // staves move a little outward to keep the pins clear of the ring when its keys are lifted.
  staves.forEach(function (staff, index) {
    var angle = index * Math.PI / 6;
    staff.setAttribute('transform', 'translate(' + (430 + Math.sin(angle) * 372 - 82) + ' ' + (430 - Math.cos(angle) * 372 - 57) + ')');
    staff.setAttribute('role', 'button');
    staff.setAttribute('tabindex', 0);
    staff.setAttribute('aria-label', text.pin + wheel.keyLabel(index));
    staff.insertBefore(svg('rect', { x: 0, y: -4, width: 165, height: 114, rx: 6, class: 'fifths-staff-hit' }), staff.firstChild);
    staff.insertBefore(svg('title'), staff.firstChild);
    var pin = pinIcon();
    [['x', 141], ['y', -6], ['width', 22], ['height', 22]].forEach(function (attr) { pin.setAttribute(attr[0], attr[1]); });
    staff.appendChild(pin);
    staff.addEventListener('click', function (event) { event.stopPropagation(); toggle(index); });
    staff.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      toggle(index);
    });
    refresh(index);
  });
})();
