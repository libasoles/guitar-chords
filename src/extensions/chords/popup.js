/* popup.js — Thin adapter between chord-search and the DOM/svguitar.
   Uses chrome.i18n for all user-visible strings (falls back to English). */

(function () {
  'use strict';

  // chrome.i18n is available in extension context; fall back to English in tests.
  function i18n(key, fallback, substitution) {
    if (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getMessage) {
      const msg = chrome.i18n.getMessage(key, substitution);
      if (msg) return msg;
    }
    return fallback;
  }

  // Solfège notes follow the browser language: accents in Portuguese (Dó Ré), plain otherwise.
  const uiLanguage = typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getUILanguage
    ? chrome.i18n.getUILanguage() : 'en';

  // Apply i18n strings to static DOM elements.
  document.getElementById('pinned-header-label').textContent = i18n('pinnedHeader', 'Pinned chords');
  document.getElementById('pinned-clear').textContent = i18n('clearPinned', 'Clear');
  document.title = i18n('appName', 'Guitar Chords');
  document.getElementById('note-finder-label').textContent = i18n('noteFinderLabel', 'Identify chords by note');
  document.getElementById('note-finder-link').href = i18n('noteFinderUrl', 'https://acordesdeguitarra.com.ar/en/resources/identify-chords-by-notes');

  document.getElementById('tab-finder-label').textContent = i18n('tabFinderLabel', 'Identify chords by tabs');

  document.getElementById('fret-toggle-label').textContent = i18n('fretToggleText', 'By strings');
  document.getElementById('contact-label').textContent = i18n('contactLabel', 'Write to us');

  document.getElementById('reference-label').textContent = i18n('referenceLabel', 'reference');
  document.getElementById('reference-link').href = i18n('referenceUrl', 'https://acordesdeguitarra.com.ar/en/#decoder');

  const input = document.getElementById('q');
  const results = document.getElementById('results');
  const resultsShell = document.getElementById('results-shell');
  const pinned = document.getElementById('pinned');
  const pinnedShell = document.getElementById('pinned-shell');
  const pinnedClear = document.getElementById('pinned-clear');
  const notationAmerican = document.getElementById('notation-american');
  const notationSpanish = document.getElementById('notation-spanish');
  const { matchChords } = window.ChordSearch;
  const arpeggioRoots = window.ARPEGGIO_ROOTS.map(({ root, variants }) => ({
    root,
    chords: variants.flatMap((variant) => variant.chords),
  }));
  const MAX_POPUP_HEIGHT = 600;
  const NOTATION_STORAGE_KEY = 'chordNotation';
  const PINNED_STORAGE_KEY = 'pinnedChords';
  const DEFAULT_CHORDS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const SEARCH_EXAMPLE_CHORDS = ['Cmaj7', 'Am7', 'D/F#'];

  function loadPinned() {
    try {
      const stored = window.localStorage.getItem(PINNED_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      return parsed.map((entry) => {
        const pinned = typeof entry === 'string' ? { name: entry, positionIndex: 0 } : entry;
        if (pinned.form) return pinned;
        const chord = window.CHORDS.find((c) => c.name === pinned.name) ||
          window.CHORDS.find((c) => (c.aliases || []).includes(pinned.name));
        return chord ? { ...pinned, name: chord.name } : pinned;
      });
    } catch (e) {
      return [];
    }
  }

  function savePinned() {
    try {
      window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedChordNames));
    } catch (e) {
      // localStorage puede no estar disponible; ignorar.
    }
  }

  const pinnedChordNames = loadPinned();

  let fretTimer;
  const fretSearch = window.FretSearch.create({
    container: document.getElementById('fret-search'),
    labels: {
      search: i18n('fretSearchLabel', 'Search by notes on the strings'),
      clearSearch: i18n('fretClearSearch', 'Clear search'),
      clearNotes: i18n('fretClearNotes', 'Clear notes'),
    },
    onChange() {
      input.value = '';
      clearTimeout(fretTimer);
      fretTimer = setTimeout(() => { render(); results.scrollTop = 0; }, fretSearch.active() ? 200 : 0);
    },
  });

  function loadNotation() {
    try {
      return window.localStorage.getItem(NOTATION_STORAGE_KEY) === 'es' ? 'es' : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function saveNotation(notation) {
    try {
      window.localStorage.setItem(NOTATION_STORAGE_KEY, notation);
    } catch (e) {
      // localStorage puede no estar disponible; ignorar.
    }
  }

  let notation = loadNotation();

  function searchPlaceholder() {
    const examples = SEARCH_EXAMPLE_CHORDS.map((chord) =>
      notation === 'es' && window.NoteNames ? window.NoteNames.toSolfegeName(chord, uiLanguage) : chord
    );
    return i18n('searchPlaceholderPrefix', 'Type') + ' ' + examples.join(', ') + '…';
  }
  input.placeholder = searchPlaceholder();

  function displayName(chord) {
    if (notation === 'es' && window.NoteNames) return window.NoteNames.toSolfegeName(chord.name, uiLanguage);
    return chord.name;
  }

  function displayNotes(chord) {
    if (notation === 'es' && window.NoteNames) return window.NoteNames.toSolfegeNotes(chord.notes || '', uiLanguage);
    return chord.notes || '';
  }

  notationAmerican.title = i18n('notationAmerican', 'American notation (C D E)');
  notationAmerican.setAttribute('aria-label', notationAmerican.title);
  notationSpanish.textContent = window.NoteNames ? window.NoteNames.toSolfegeName('C', uiLanguage) : 'Do';
  notationSpanish.title = i18n('notationSpanish', 'Spanish notation (Do Re Mi)');
  notationSpanish.setAttribute('aria-label', notationSpanish.title);

  function syncNotationToggle() {
    notationAmerican.setAttribute('aria-pressed', String(notation !== 'es'));
    notationSpanish.setAttribute('aria-pressed', String(notation === 'es'));
  }

  function drawDiagram(target, chord) {
    target.innerHTML = '';
    try {
      window.ChordDiagram.render(target, chord, 'finder');
    } catch (err) {
      target.innerHTML = '<small style="color:#999">(error)</small>';
      console.error('svguitar error for', chord.name, err);
    }
  }

  // Cards are rebuilt from scratch on every keystroke (renderResults), so the
  // "which position is showing" state can't live on the DOM node — keep it
  // here, keyed by chord name, so it survives re-renders.
  const positionIndexByName = new Map();

  const POSITION_LABELS = {
    open: ['posOpen', 'Open position'],
    barre6: ['posBarre6', 'Barre on the 6th string'],
    barre5: ['posBarre5', 'Barre on the 5th string'],
    upper: ['posUpper', 'Higher on the neck'],
    dim4: ['posRoot4', 'Root on the 4th string'],
    dim5: ['posRoot5', 'Root on the 5th string'],
    dim6: ['posRoot6', 'Root on the 6th string'],
  };

  function chordPositions(chord) {
    if (window.ChordPositions && typeof window.ChordPositions.getPositions === 'function') {
      return window.ChordPositions.getPositions(chord);
    }
    return [{ fingers: chord.fingers, barres: chord.barres || [], position: chord.position || 1, kind: 'open' }];
  }

  function renderPosition(card, chord, positions) {
    const idx = positionIndexByName.get(chord.name) || 0;
    const pos = positions[idx];
    const multi = positions.length > 1;

    card._prevBtn.hidden = !multi;
    card._nextBtn.hidden = !multi;
    card._posLabel.hidden = !multi;
    if (multi) {
      const [key, fallback] = POSITION_LABELS[pos.kind] || POSITION_LABELS.open;
      card._posLabel.textContent = i18n(key, fallback);
    }

    drawDiagram(card._diagramTarget, {
      name: chord.name, families: chord.families, aliases: chord.aliases, notes: chord.notes,
      fingers: pos.fingers, barres: pos.barres, position: pos.position,
    });
  }

  function stepPosition(card, chord, positions, delta) {
    const n = positions.length;
    if (n <= 1) return;
    const idx = ((positionIndexByName.get(chord.name) || 0) + delta + n) % n;
    positionIndexByName.set(chord.name, idx);
    renderPosition(card, chord, positions);
  }

  // The search by strings also reads every position of the chord catalog, as the arpeggio page's
  // positions are mostly low on the neck: a form higher up (frets 7-12) has to be found as well.
  (function addCatalogPositions() {
    const ROOT_PITCH = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
    const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const OPEN_PITCH = [4, 11, 7, 2, 9, 4]; // String 1 first, as the forms are.
    const mod = (n) => ((n % 12) + 12) % 12;
    const pitchOf = (note) => {
      const m = /^([A-G])([♯♭#b]?)$/.exec(note);
      return m ? mod(NATURAL[m[1]] + (/[♯#]/.test(m[2]) ? 1 : /[♭b]/.test(m[2]) ? -1 : 0)) : null;
    };
    const normal = (name) => name.replace(/♯/g, '#').replace(/♭/g, 'b');
    const groupOf = new Map(arpeggioRoots.map((group) => [ROOT_PITCH[group.root], group]));

    // Fret on each string (string 1 first, null = not played): the barre is a floor, fingers press over it.
    function formOf(position) {
      const frets = {};
      (position.barres || []).forEach((barre) => {
        for (let s = barre.toString; s <= barre.fromString; s++) frets[s] = barre.fret;
      });
      position.fingers.forEach(([string, fret]) => {
        if (fret === 'x') delete frets[string];
        else frets[string] = fret === 'o' ? 0 : fret;
      });
      return [1, 2, 3, 4, 5, 6].map((string) => (string in frets ? frets[string] : null));
    }

    function stringNotesOf(chord, form) {
      const spelled = new Map();
      (chord.notes || '').split(' ').forEach((note) => {
        const pitch = pitchOf(note);
        if (pitch !== null && !spelled.has(pitch)) spelled.set(pitch, note);
      });
      const flats = /^[A-G]♭|^F/.test(chord.name);
      const names = flats ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
        : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
      return form.map((fret, s) => {
        if (fret === null) return '';
        const pitch = mod(OPEN_PITCH[s] + fret);
        return spelled.get(pitch) || names[pitch];
      });
    }

    const seen = new Set();
    arpeggioRoots.forEach((group) => group.chords.forEach((chord) => seen.add(normal(chord.name) + '|' + chord.form.join(','))));
    window.CHORDS.forEach((chord) => {
      const root = /^[A-G][♯♭]?/.exec(chord.name);
      const group = root && groupOf.get(pitchOf(root[0]));
      if (!group) return;
      chordPositions(chord).forEach((position) => {
        const form = formOf(position);
        const key = normal(chord.name) + '|' + form.join(',');
        if (form.filter((fret) => fret !== null).length < 3 || seen.has(key)) return;
        seen.add(key);
        group.chords.push({
          name: chord.name,
          form,
          card: { name: chord.name, fingers: position.fingers, barres: position.barres, position: position.position, stringNotes: stringNotesOf(chord, form) },
        });
      });
    });
  })();

  const arpeggioByKey = new Map(arpeggioRoots.flatMap((root) => root.chords).map((chord) => [pinKey(chord), chord]));

  // A chord of the text search is pinned by name; one of the fret search by name and form,
  // since the same name has several positions there.
  function pinKey(chord) {
    return chord.form ? chord.name + '|' + chord.form.join(',') : chord.name;
  }

  function isPinned(chord) {
    return pinnedChordNames.some((entry) => pinKey(entry) === pinKey(chord));
  }

  // Pinning rebuilds the results: keep the reader where they were.
  function renderInPlace() {
    const scrollTop = results.scrollTop;
    render();
    results.scrollTop = scrollTop;
    syncResultsFade();
  }

  function pinChord(chord) {
    if (isPinned(chord)) return;
    pinnedChordNames.push(chord.form
      ? { name: chord.name, form: chord.form }
      : { name: chord.name, positionIndex: positionIndexByName.get(chord.name) || 0 });
    savePinned();
    renderInPlace();
  }

  function unpinChord(key) {
    const index = pinnedChordNames.findIndex((entry) => pinKey(entry) === key);
    if (index === -1) return;
    pinnedChordNames.splice(index, 1);
    savePinned();
    renderInPlace();
  }

  function clearPinned() {
    pinnedChordNames.length = 0;
    savePinned();
    renderInPlace();
  }

  pinnedClear.addEventListener('click', clearPinned);

  function getPinnedChords() {
    return pinnedChordNames
      .map((entry) => {
        if (entry.form) {
          const found = arpeggioByKey.get(pinKey(entry));
          // The labels under the strings are unreadable at the pinned size.
          return found ? { ...found.card, stringNotes: undefined, key: pinKey(entry) } : null;
        }
        const chord = window.CHORDS.find((c) => c.name === entry.name);
        if (!chord) return null;
        const positions = chordPositions(chord);
        const pos = positions[entry.positionIndex] || positions[0];
        return {
          key: chord.name, name: chord.name, families: chord.families, aliases: chord.aliases, notes: chord.notes,
          fingers: pos.fingers, barres: pos.barres, position: pos.position,
        };
      })
      .filter(Boolean);
  }

  function buildPinButton(chord) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'pin-button';
    const pinLabel = i18n('pinAriaLabel', 'Pin ' + chord.name, displayName(chord));
    pin.setAttribute('aria-label', pinLabel);
    pin.title = pinLabel;
    pin.innerHTML = [
      '<svg viewBox="0 0 24 24" aria-hidden="true">',
      '<path d="M9 3.5h6"/><path d="M10 3.5v5.2l-2.8 3.1v0.9h9.6v-0.9L14 8.7V3.5"/><path d="M12 12.7v7.8"/>',
      '</svg>',
    ].join('');
    if (isPinned(chord)) {
      pin.disabled = true;
      pin.hidden = true;
    } else {
      pin.addEventListener('click', () => pinChord(chord));
    }
    return pin;
  }

  function buildCard(chord, grid) {
    const card = document.createElement('div');
    card.className = 'card';
    card.appendChild(buildPinButton(chord));

    const positions = chordPositions(chord);

    const diagramWrap = document.createElement('div');
    diagramWrap.className = 'diagram-wrap';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'pos-nav pos-prev';
    prevBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
    prevBtn.setAttribute('aria-label', i18n('posPrevAriaLabel', 'Previous position'));
    prevBtn.title = i18n('posPrevAriaLabel', 'Previous position');
    prevBtn.addEventListener('click', () => stepPosition(card, chord, positions, -1));
    card._prevBtn = prevBtn;
    diagramWrap.appendChild(prevBtn);

    const diagram = document.createElement('div');
    diagram.className = 'diagram';
    diagramWrap.appendChild(diagram);
    card._diagramTarget = diagram;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'pos-nav pos-next';
    nextBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
    nextBtn.setAttribute('aria-label', i18n('posNextAriaLabel', 'Next position'));
    nextBtn.title = i18n('posNextAriaLabel', 'Next position');
    nextBtn.addEventListener('click', () => stepPosition(card, chord, positions, 1));
    card._nextBtn = nextBtn;
    diagramWrap.appendChild(nextBtn);

    card.appendChild(diagramWrap);

    const posLabel = document.createElement('div');
    posLabel.className = 'pos-label';
    card.appendChild(posLabel);
    card._posLabel = posLabel;

    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = displayName(chord);
    card.appendChild(name);

    const notes = document.createElement('div');
    notes.className = 'notes';
    notes.textContent = displayNotes(chord);
    card.appendChild(notes);

    grid.appendChild(card);
    renderPosition(card, chord, positions);
    return card;
  }

  function buildPinnedCard(chord) {
    const item = document.createElement('div');
    item.className = 'pinned-card';

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'pinned-remove';
    const unpinLabel = i18n('unpinAriaLabel', 'Unpin ' + chord.name, displayName(chord));
    remove.setAttribute('aria-label', unpinLabel);
    remove.title = unpinLabel;
    remove.textContent = '×';
    remove.addEventListener('click', () => unpinChord(chord.key));
    item.appendChild(remove);

    const diagram = document.createElement('div');
    diagram.className = 'pinned-diagram';
    item.appendChild(diagram);

    const name = document.createElement('div');
    name.className = 'pinned-name';
    name.textContent = displayName(chord);
    item.appendChild(name);

    pinned.appendChild(item);
    drawDiagram(diagram, chord);
    return item;
  }

  function syncResultsFade() {
    const hasOverflow = results.scrollHeight > results.clientHeight + 1;
    const atBottom = results.scrollTop + results.clientHeight >= results.scrollHeight - 1;
    resultsShell.dataset.hasOverflow = String(hasOverflow);
    resultsShell.dataset.atBottom = String(atBottom);
  }

  function syncPopupHeight() {
    const bodyStyles = window.getComputedStyle(document.body);
    const bodyPaddingBottom = parseFloat(bodyStyles.paddingBottom) || 0;
    const shellTop = resultsShell.offsetTop;
    const footerHeight = document.getElementById('panel-footer').offsetHeight;
    const available = Math.max(160, Math.floor(MAX_POPUP_HEIGHT - shellTop - bodyPaddingBottom - footerHeight));
    results.style.setProperty('--results-max-height', `${available}px`);
  }

  function renderPinned() {
    pinned.textContent = '';
    const chords = getPinnedChords();
    pinnedShell.hidden = chords.length === 0;
    chords.forEach(buildPinnedCard);
  }

  function cardGrid(parent) {
    const grid = document.createElement('div');
    grid.className = 'card-grid';
    parent.appendChild(grid);
    return grid;
  }

  function showNoResults(key, fallback) {
    const msg = document.createElement('div');
    msg.className = 'msg';
    const image = document.createElement('img');
    image.className = 'empty-image';
    image.src = 'note-finder-empty.png';
    image.alt = '';
    image.width = 1301;
    image.height = 1209;
    msg.appendChild(image);
    const text = document.createElement('div');
    text.textContent = i18n(key, fallback);
    msg.appendChild(text);
    results.appendChild(msg);
  }

  // A single fret can match hundreds of positions: diagrams are drawn when they scroll into view.
  const lazyDiagrams = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      lazyDiagrams.unobserve(entry.target);
      drawDiagram(entry.target, entry.target.chord);
    });
  }, { root: results, rootMargin: '200px' });

  function buildArpeggioCard(chord, grid) {
    const card = document.createElement('div');
    card.className = 'card fret-card';
    card.appendChild(buildPinButton(chord));

    const diagram = document.createElement('div');
    diagram.className = 'diagram';
    const stringNotes = notation === 'es' && window.NoteNames
      ? chord.card.stringNotes.map((note) => window.NoteNames.toSolfegeName(note, uiLanguage))
      : chord.card.stringNotes;
    diagram.chord = { ...chord.card, stringNotes };
    card.appendChild(diagram);

    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = displayName(chord);
    card.appendChild(name);

    grid.appendChild(card);
    lazyDiagrams.observe(diagram);
  }

  function rootTitle(root) {
    if (root === 'Dim7') return 'dim7';
    const name = root.replace('b', '♭').replace('#', '♯');
    return displayName({ name });
  }

  // Every position that has all the written frets, grouped by root.
  function renderFretResults() {
    const frets = fretSearch.frets();
    let found = false;
    arpeggioRoots.forEach(({ root, chords }) => {
      const matches = chords.filter((chord) => frets.every((fret, s) => fret === null || chord.form[s] === fret));
      if (!matches.length) return;
      found = true;
      const group = document.createElement('section');
      group.className = 'root-group';
      const title = document.createElement('h2');
      title.className = 'root-title';
      title.textContent = rootTitle(root);
      group.appendChild(title);
      results.appendChild(group);
      const grid = cardGrid(group);
      matches.forEach((chord) => buildArpeggioCard(chord, grid));
    });
    if (!found) showNoResults('noFretResults', 'No chord matches those notes.');
  }

  function renderResults() {
    lazyDiagrams.disconnect();
    results.textContent = '';
    if (fretSearch.active()) return renderFretResults();
    const query = input.value;
    const matches = matchChords(query, window.CHORDS, notation);

    // With no search the natural major chords are listed.
    if (query.trim() === '') {
      const grid = cardGrid(results);
      DEFAULT_CHORDS.forEach((name) => buildCard(window.CHORDS.find((chord) => chord.name === name), grid));
      return;
    }

    if (matches.length === 0) return showNoResults('noResults', 'No matching chords.');

    const grid = cardGrid(results);
    matches.forEach((chord) => buildCard(chord, grid));
  }

  function render() {
    renderPinned();
    renderResults();
    syncPopupHeight();
    syncResultsFade();
  }

  window.addEventListener('resize', () => { syncPopupHeight(); syncResultsFade(); });
  results.addEventListener('scroll', syncResultsFade, { passive: true });
  // One search at a time: whichever is used last takes over.
  input.addEventListener('input', () => {
    const fixed = window.ChordSearch.correctShorthand(input.value);
    if (fixed !== input.value) {
      const caret = input.selectionStart;
      input.value = fixed;
      input.setSelectionRange(caret, caret);
    }
    fretSearch.reset();
    render();
  });
  function selectNotation(next) {
    if (notation === next) return;
    notation = next;
    saveNotation(notation);
    syncNotationToggle();
    input.placeholder = searchPlaceholder();
    render();
  }
  notationAmerican.addEventListener('click', () => selectNotation('en'));
  notationSpanish.addEventListener('click', () => selectNotation('es'));
  syncNotationToggle();
  input.focus();
  render();
})();
