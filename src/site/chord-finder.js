/* chord-finder.js — Custom element <chord-finder>.
   Reads window.CHORD_FINDER_I18N for localized strings (injected by build).
   Falls back to Spanish if the object is absent. */

(function () {
  'use strict';

  var I18N = window.CHORD_FINDER_I18N || {};
  // jsPDF is only needed when exporting, so it is fetched on demand from the
  // vendor/ folder next to this script instead of blocking the initial load.
  var SCRIPT_SRC = document.currentScript && document.currentScript.src;
  if (!SCRIPT_SRC) {
    var own = document.querySelector('script[src*="chord-finder.js"]');
    SCRIPT_SRC = own && own.src;
  }
  // Heavy renderers are fetched from the vendor/ folder next to this script on
  // demand instead of blocking the initial load.
  function vendorUrl(file) {
    return SCRIPT_SRC
      ? SCRIPT_SRC.replace(/[^\/?#]*([?#].*)?$/, 'vendor/' + file)
      : 'vendor/' + file;
  }

  function lazyVendorLoader(file, isReady) {
    var promise = null;
    return function () {
      if (isReady()) return Promise.resolve();
      if (promise) return promise;
      promise = new Promise(function (resolve, reject) {
        var el = document.createElement('script');
        el.src = vendorUrl(file);
        el.onload = function () {
          if (isReady()) resolve();
          else reject(new Error(file + ' missing'));
        };
        el.onerror = function () { reject(new Error(file + ' failed to load')); };
        document.head.appendChild(el);
      }).catch(function (err) {
        promise = null; // allow retry
        throw err;
      });
      return promise;
    };
  }

  var loadJsPdf = lazyVendorLoader('jspdf.umd.min.js', function () {
    return !!(window.jspdf && window.jspdf.jsPDF);
  });
  var loadSvguitar = lazyVendorLoader('svguitar.umd.js', function () {
    return typeof window.svguitar !== 'undefined';
  });

  // Runs fn once the diagram renderer is available (synchronously if it
  // already is), so the finder UI can paint before svguitar is downloaded.
  function whenDiagramsReady(fn) {
    if (typeof window.svguitar !== 'undefined') { fn(); return; }
    loadSvguitar().then(fn, function (err) {
      if (window.console) console.error('svguitar failed to load', err);
    });
  }

  function t(key, fallback) {
    return I18N[key] !== undefined ? I18N[key] : fallback;
  }

  var FILTER_DEFS = [
    { filter: 'all',   i18n: 0 },
    { filter: 'major', i18n: 1 },
    { filter: 'minor', i18n: 2 },
    { filter: 'dom7',  i18n: 3 },
    { filter: 'm7',    i18n: 4 },
    { filter: 'maj7',  i18n: 5 },
    { filter: 'mmaj7', i18n: 6 },
    { filter: '6ta',   i18n: 7 },
    { filter: 'm6ta',  i18n: 12 },
    { filter: 'sus',   i18n: 8 },
    { filter: 'slash', i18n: 9 },
    { filter: 'maj9',  i18n: 10 },
    { filter: 'otros', i18n: 11 },
    { filter: 'dom9',  i18n: 13 },
    { filter: 'm9',    i18n: 14 },
    { filter: 'b9',    i18n: 15 },
  ];

  var DEFAULT_FILTER_LABELS = ['Todos', 'Mayores', 'Menores', 'Con 7ª (dom.)', 'Menor 7ª', 'Mayor 7ª', 'Menor con 7ª mayor', 'Con 6ª', 'Sus', 'Con bajo (/)', 'Mayor 9ª', 'Otros', 'Menor con 6ª', '9ª (dom.)', 'Menor 9ª', '9ª bemol'];

  function filterLabel(index) {
    var labels = t('cfFilters', DEFAULT_FILTER_LABELS);
    return labels[index] || DEFAULT_FILTER_LABELS[index];
  }

  function filterDisplayName(filter) {
    var match = FILTER_DEFS.find(function (item) { return item.filter === filter; });
    return match ? filterLabel(match.i18n) : filterLabel(0);
  }

  var ROOT_DEFS = [
    { root: 'all' },
    { root: 0 }, { root: 1 }, { root: 2 }, { root: 3 },
    { root: 4 }, { root: 5 }, { root: 6 }, { root: 7 },
    { root: 8 }, { root: 9 }, { root: 10 }, { root: 11 },
  ];

  var DEFAULT_ROOT_LABELS = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];

  var ROOT_PITCH_CLASS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // Extracts the root note (leading letter + optional accidental) from a chord
  // name and maps it to a pitch class 0-11, ignoring quality and slash bass.
  function rootPitchClass(name) {
    var m = /^([A-G])([♯♭]?)/.exec(String(name || ''));
    if (!m) return -1;
    var base = ROOT_PITCH_CLASS[m[1]];
    if (m[2] === '♯') base += 1;
    else if (m[2] === '♭') base -= 1;
    return ((base % 12) + 12) % 12;
  }

  function rootLabel(root) {
    var labels = t('cfRootLabels', DEFAULT_ROOT_LABELS);
    return labels[root] || DEFAULT_ROOT_LABELS[root];
  }

  function rootDisplayName(root) {
    return root === 'all' ? filterLabel(0) : rootLabel(root);
  }

  var STYLES = [
    ':host { display: block; }',
    '*, *::before, *::after { box-sizing: border-box; }',
    '',
    '.controls {',
    '  display: flex; flex-direction: column; gap: 0.75rem;',
    '  margin: 1rem 0 1.5rem; padding: 0.8rem 1rem;',
    '  background: #fff;',
    '  border: 1px solid var(--rule, #d8d2c4);',
    '  border-radius: 6px; position: sticky; top: 0; z-index: 10;',
    '}',
    '.controls-main {',
    '  display: flex; gap: 0.75rem; align-items: center;',
    '}',
    '.title-row {',
    '  display: flex; align-items: center; justify-content: space-between;',
    '  gap: 0.75rem; margin-bottom: 0.75rem;',
    '}',
    '.title-row ::slotted(h1) { margin: 0; }',
    '.search {',
    '  flex: 1 1 auto; min-width: 0;',
    '  font-family: var(--mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace);',
    '  font-size: 1rem; padding: 0.45rem 0.6rem;',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 4px;',
    '  background: var(--paper, #fdfaf5);',
    '  color: var(--ink, #1a1a1a);',
    '}',
    '.search:focus {',
    '  outline: 2px solid var(--accent, #8b0000); outline-offset: -1px;',
    '  border-color: var(--accent, #8b0000);',
    '}',
    '.advanced-toggle {',
    '  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 0.55rem;',
    '  min-height: 2.5rem; padding: 0.45rem 0.8rem;',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.9rem; white-space: nowrap;',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 999px;',
    '  background: var(--paper, #fdfaf5); color: var(--ink, #1a1a1a); cursor: pointer;',
    '}',
    '.advanced-toggle:hover { border-color: var(--ink-soft, #555); }',
    '.advanced-toggle:focus-visible {',
    '  outline: 2px solid var(--accent, #8b0000); outline-offset: 2px;',
    '}',
    '.advanced-toggle svg { width: 1rem; height: 1rem; stroke: currentColor; }',
    '.advanced-toggle-label { font-weight: 600; }',
    '.advanced-toggle-value { color: var(--ink-soft, #555); }',
    '.advanced-toggle[aria-expanded="true"] .advanced-toggle-value { color: var(--accent, #8b0000); }',
    '.notation-group {',
    '  flex: 0 0 auto; display: inline-flex;',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 999px;',
    '  background: var(--paper, #fdfaf5); overflow: hidden;',
    '}',
    '.notation-option {',
    '  min-height: 1.9rem; padding: 0.3rem 0.65rem;',
    '  font-family: var(--mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace);',
    '  font-size: 0.9rem; font-weight: 600;',
    '  border: none; background: transparent; color: var(--ink-soft, #555); cursor: pointer;',
    '}',
    '.notation-option:hover { color: var(--ink, #1a1a1a); }',
    '.notation-option:focus-visible {',
    '  outline: 2px solid var(--accent, #8b0000); outline-offset: -2px;',
    '}',
    '.notation-option[aria-pressed="true"] {',
    '  background: var(--ink, #1a1a1a); color: var(--paper, #fdfaf5);',
    '}',
    '.advanced-panel {',
    '  display: flex; flex-direction: column; gap: 0.6rem;',
    '  padding-top: 0.1rem;',
    '}',
    '.advanced-panel[hidden] { display: none; }',
    '.filter-group {',
    '  display: flex; flex-direction: column; gap: 0.35rem;',
    '}',
    '.filter-group-label {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.72rem; font-weight: 600; text-transform: uppercase;',
    '  letter-spacing: 0.05em; color: var(--ink-soft, #555); margin: 0;',
    '}',
    '.filter-group-pills {',
    '  display: flex; flex-wrap: wrap; gap: 0.6rem;',
    '}',
    '.pill {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.78rem; padding: 0.3rem 0.65rem;',
    '  background: var(--paper, #fdfaf5);',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 999px;',
    '  cursor: pointer; color: var(--ink-soft, #555); user-select: none;',
    '}',
    '.pill[aria-pressed="true"] {',
    '  background: var(--ink, #1a1a1a); color: var(--paper, #fdfaf5);',
    '  border-color: var(--ink, #1a1a1a);',
    '}',
    '.filter-panel-header {',
    '  display: flex; justify-content: flex-end;',
    '}',
    '.clear-filters {',
    '  border: 0; background: transparent; padding: 0; cursor: pointer;',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.72rem; font-weight: 600; text-transform: uppercase;',
    '  letter-spacing: 0.05em; color: var(--ink-soft, #555);',
    '}',
    '.clear-filters:hover { color: var(--accent, #8b0000); }',
    '',
    '.grid {',
    '  display: grid;',
    '  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));',
    '  gap: 1rem;',
    '}',
    '.card {',
    '  background: #fff; border: 1px solid var(--rule, #d8d2c4);',
    '  border-radius: 6px; padding: 0.6rem 0.5rem 0.4rem; text-align: center;',
    '  display: flex; flex-direction: column; align-items: center;',
    '}',
    '.card.hidden { display: none; }',
    '.card .name {',
    '  font-family: var(--mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace);',
    '  font-weight: 600; font-size: 1.05rem; margin-top: 0.3rem;',
    '}',
    '.card .aka {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.72rem; color: var(--ink-soft, #555); min-height: 1em;',
    '}',
    '.card .diagram {',
    '  width: 150px; height: 176px; margin: 0 auto;',
    '}',
    '.card .diagram svg { display: block; width: 100%; height: 100%; }',
    '.card .diagram-wrap {',
    '  position: relative; width: 150px; margin: 0 auto;',
    '}',
    '.card .pos-nav {',
    '  position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;',
    '  display: inline-flex; align-items: center; justify-content: center;',
    '  width: 1.6rem; height: 1.6rem; padding: 0;',
    '  background: var(--paper, #fdfaf5); color: var(--ink-soft, #555);',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 999px; cursor: pointer;',
    '}',
    '.card .pos-prev { left: -0.5rem; }',
    '.card .pos-next { right: -0.5rem; }',
    '.card .pos-nav[hidden] { display: none; }',
    '.card .pos-nav svg {',
    '  width: 1rem; height: 1rem; fill: none; stroke: currentColor;',
    '  stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;',
    '}',
    '.card .pos-nav:hover, .card .pos-nav:focus-visible {',
    '  color: var(--accent, #8b0000); background: rgba(139, 0, 0, 0.08);',
    '  border-color: rgba(139, 0, 0, 0.12); outline: none;',
    '}',
    '.card .pos-label {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.66rem; color: var(--ink-soft, #555); margin-top: 0.1rem;',
    '}',
    '.card .pos-label[hidden] { display: none; }',
    '',
    '.empty {',
    '  grid-column: 1 / -1; text-align: center;',
    '  color: var(--ink-soft, #555); padding: 2rem 1rem;',
    '}',
    '.empty-image {',
    '  display: block; width: 240px; max-width: 100%; height: auto;',
    '  margin: 0 auto 0.75rem;',
    '}',
    '.load-more {',
    '  display: flex; justify-content: center; margin: 1.5rem 0 0.5rem;',
    '}',
    '.load-more[hidden] { display: none; }',
    '.load-more-btn {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.85rem; font-weight: 600;',
    '  padding: 0.5rem 1.4rem;',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 999px;',
    '  background: var(--paper, #fdfaf5); color: var(--ink, #1a1a1a); cursor: pointer;',
    '}',
    '.load-more-btn:hover { border-color: var(--ink-soft, #555); }',
    '.load-more-btn:focus-visible {',
    '  outline: 2px solid var(--accent, #8b0000); outline-offset: 2px;',
    '}',
    '.error {',
    '  border: 1px solid var(--accent, #8b0000);',
    '  border-left: 3px solid var(--accent, #8b0000);',
    '  border-radius: 6px; padding: 1rem 1.2rem; margin: 1rem 0;',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  color: var(--ink, #1a1a1a); background: #fff;',
    '}',
    '.error strong { color: var(--accent, #8b0000); }',
    '',
    '.pinned-strip {',
    '  position: relative;',
    '  margin: 1rem 0 1.5rem; padding: 0.8rem 1rem 2.1rem;',
    '  background: var(--paper, #fdfaf5);',
    '  border: 1px solid var(--accent-brand, #d85b70);',
    '  border-radius: 6px;',
    '}',
    '.pinned-strip[hidden] { display: none; }',
    '.pinned-title-row {',
    '  display: flex; align-items: baseline; justify-content: space-between;',
    '  margin: 0 0 1.4rem;',
    '}',
    '.pinned-title {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.78rem; font-weight: 600; text-transform: uppercase;',
    '  letter-spacing: 0.05em; color: var(--accent, #8b0000);',
    '  margin: 0;',
    '}',
    '.pinned-clear {',
    '  border: 0; background: transparent; padding: 0; cursor: pointer;',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.72rem; font-weight: 600; text-transform: uppercase;',
    '  letter-spacing: 0.05em; color: var(--ink-soft, #555);',
    '}',
    '.pinned-clear:hover { color: var(--accent, #8b0000); }',
    '.pinned-list {',
    '  display: flex; flex-wrap: wrap; gap: 0.8rem;',
    '}',
    '.pinned-card {',
    '  position: relative; background: #fff;',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 6px;',
    '  padding: 0.5rem 0.5rem 0.3rem; text-align: center;',
    '  display: flex; flex-direction: column; align-items: center;',
    '  cursor: grab;',
    '}',
    '.pinned-card.dragging { opacity: 0.4; cursor: grabbing; }',
    '.pinned-card.drag-over { border-color: var(--accent, #8b0000); box-shadow: -2px 0 0 var(--accent, #8b0000); }',
    '.pinned-card .diagram { width: 110px; height: 130px; }',
    '.pinned-card .diagram svg { display: block; width: 100%; height: 100%; }',
    '.pinned-card .name {',
    '  font-family: var(--mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace);',
    '  font-weight: 600; font-size: 0.95rem; margin-top: 0.2rem;',
    '}',
    '.pinned-card .pinned-notes {',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.68rem; color: var(--ink-soft, #555); margin-top: 0.1rem;',
    '}',
    '.pinned-card .pinned-notes[hidden] { display: none; }',
    '.pinned-notes-toggle {',
    '  position: absolute; left: 0.7rem; bottom: 0.5rem;',
    '  display: inline-flex; align-items: center; justify-content: center;',
    '  width: 1.7rem; height: 1.7rem; padding: 0;',
    '  background: transparent; border: none; cursor: pointer;',
    '  color: var(--ink-soft, #999); opacity: 0.55;',
    '}',
    '.pinned-notes-toggle svg { width: 1.05rem; height: 1.05rem; }',
    '.pinned-notes-toggle:hover { opacity: 1; color: var(--accent, #8b0000); }',
    '.pinned-notes-toggle[aria-pressed="true"] { opacity: 0.9; color: var(--accent, #8b0000); }',
    '.pinned-remove {',
    '  position: absolute; top: -0.5rem; right: -0.5rem;',
    '  width: 1.4rem; height: 1.4rem; line-height: 1; padding: 0;',
    '  font-size: 1rem; cursor: pointer;',
    '  background: var(--accent, #8b0000); color: #fff;',
    '  border: none; border-radius: 999px;',
    '}',
    '.pinned-actions {',
    '  display: flex; justify-content: flex-end; margin: 0.6rem 0 0;',
    '}',
    '.pinned-actions[hidden] { display: none; }',
    '.pinned-export {',
    '  display: inline-flex; align-items: center; gap: 0.35rem;',
    '  border: 1px solid var(--accent, #8b0000); background: transparent;',
    '  color: var(--accent, #8b0000); border-radius: 4px; cursor: pointer;',
    '  padding: 0.35rem 0.6rem;',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '  font-size: 0.72rem; font-weight: 600; text-transform: uppercase;',
    '  letter-spacing: 0.05em;',
    '}',
    '.pinned-export[aria-busy="true"] { opacity: 0.6; cursor: progress; }',
    '.pinned-export-status { font-size: 0.8rem; color: var(--muted, #6b6558); }',
    '.pinned-export-status.error { color: var(--accent, #8b0000); }',
    '.pinned-export:hover { background: var(--accent, #8b0000); color: #fff; }',
    '.pinned-export svg { width: 14px; height: 14px; flex: none; }',
    '.card .pin-button { display: none; }',
    ':host([pinnable]) .card .pin-button {',
    '  display: inline-flex; align-items: center; justify-content: center;',
    '  align-self: flex-end; margin: 0 0 -0.2rem; padding: 0;',
    '  width: 2.8rem; height: 2.8rem; cursor: pointer;',
    '  background: transparent; color: var(--ink-soft, #555);',
    '  border: 1px solid transparent; border-radius: 999px;',
    '}',
    ':host([pinnable]) .card .pin-button svg {',
    '  width: 1.5rem; height: 2.4rem; fill: none; stroke: currentColor;',
    '  stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;',
    '  transform: rotate(30deg); transition: transform 0.15s ease;',
    '}',
    ':host([pinnable]) .card .pin-button:hover,',
    ':host([pinnable]) .card .pin-button:focus-visible {',
    '  color: var(--accent, #8b0000); background: rgba(139, 0, 0, 0.08);',
    '  border-color: rgba(139, 0, 0, 0.12); outline: none;',
    '}',
    ':host([pinnable]) .card .pin-button[aria-pressed="true"] {',
    '  color: var(--accent, #8b0000);',
    '}',
    ':host([pinnable]) .card .pin-button[aria-pressed="true"] svg {',
    '  transform: rotate(0deg);',
    '}',
    '@media (max-width: 700px) {',
    '  .controls-main { flex-direction: column; align-items: stretch; }',
    '  .advanced-toggle { justify-content: center; }',
    '}',
    '.export-overlay {',
    '  position: fixed; inset: 0; z-index: 1000;',
    '  display: flex; align-items: center; justify-content: center;',
    '  padding: 1rem;',
    '  background: rgba(0, 0, 0, 0.5);',
    '}',
    '.export-dialog {',
    '  width: 100%; max-width: 34rem;',
    '  max-height: 90vh; overflow-y: auto;',
    '  display: flex; flex-direction: column;',
    '  box-sizing: border-box;',
    '  background: var(--paper, #fdfaf5); color: var(--ink, #222);',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 8px;',
    '  padding: 1.4rem; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);',
    '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif);',
    '}',
    '.export-dialog h2 {',
    '  margin: 0 0 1rem; font-size: 1.1rem; font-weight: 700;',
    '  color: var(--ink, #222);',
    '}',
    '.export-field { display: flex; flex-direction: column; margin-bottom: 1rem; }',
    '.export-field label {',
    '  font-size: 0.72rem; font-weight: 600; text-transform: uppercase;',
    '  letter-spacing: 0.05em; color: var(--ink-soft, #555);',
    '  margin-bottom: 0.35rem;',
    '}',
    '.export-field input, .export-field textarea {',
    '  box-sizing: border-box; width: 100%;',
    '  font-family: inherit; font-size: 0.95rem; color: var(--ink, #222);',
    '  background: var(--paper, #fff);',
    '  border: 1px solid var(--rule, #d8d2c4); border-radius: 4px;',
    '  padding: 0.5rem 0.6rem;',
    '}',
    '.export-field textarea { min-height: 16rem; resize: vertical; line-height: 1.4; flex: 1; }',
    '.export-field:has(textarea) { flex: 1; }',
    '.export-field input:focus, .export-field textarea:focus {',
    '  outline: 2px solid var(--accent, #8b0000); outline-offset: 0;',
    '  border-color: var(--accent, #8b0000);',
    '}',
    '.export-buttons {',
    '  display: flex; justify-content: flex-end; gap: 0.6rem; margin-top: 0.4rem;',
    '}',
    '.export-buttons button {',
    '  font-family: inherit; font-size: 0.72rem; font-weight: 600;',
    '  text-transform: uppercase; letter-spacing: 0.05em;',
    '  border-radius: 4px; padding: 0.5rem 0.9rem; cursor: pointer;',
    '}',
    '.export-cancel {',
    '  background: transparent; color: var(--ink-soft, #555);',
    '  border: 1px solid var(--rule, #d8d2c4);',
    '}',
    '.export-cancel:hover { background: var(--rule, #d8d2c4); }',
    '.export-confirm {',
    '  background: var(--accent, #8b0000); color: #fff;',
    '  border: 1px solid var(--accent, #8b0000);',
    '}',
    '.export-confirm:hover { opacity: 0.9; }',
  ].join('\n');

  class ChordFinder extends HTMLElement {}

  ChordFinder.prototype.connectedCallback = function () {
    if (this._mounted) return;
    this._mounted = true;

    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });

    var missing = this._missingDeps();
    if (missing.length) {
      this._renderError(missing);
      return;
    }

    this._activeFilter = 'all';
    this._activeRoot = 'all';
    this._pageSize = 12;
    this._visibleLimit = this._pageSize;
    this._cards = [];
    this._pinnedNames = this._loadPinned();
    this._pinnedNotesShown = false;
    this._notation = this._loadNotation();
    this._buildUI();
    this._renderCards();
    this._renderPinned();
    this._applyFilter();
    this._bindKeyboardShortcut();
  };

  ChordFinder.prototype.disconnectedCallback = function () {
    if (this._onKeydown) {
      document.removeEventListener('keydown', this._onKeydown);
      this._onKeydown = null;
    }
  };

  ChordFinder.prototype._missingDeps = function () {
    var missing = [];
    if (!Array.isArray(window.CHORDS)) missing.push('window.CHORDS (chords-db.js)');
    if (!window.ChordDiagram || typeof window.ChordDiagram.render !== 'function') {
      missing.push('window.ChordDiagram (chord-diagram.js)');
    }
    if (!window.ChordSearch || typeof window.ChordSearch.matchChords !== 'function') {
      missing.push('window.ChordSearch (chord-search.js)');
    }
    return missing;
  };

  var NOTATION_STORAGE_KEY = 'chordNotation';
  var PINNED_STORAGE_KEY = 'pinnedChords';
  var SEARCH_EXAMPLE_CHORDS = ['Cmaj7', 'Am7', 'D/F#'];

  ChordFinder.prototype._loadPinned = function () {
    try {
      var stored = window.localStorage.getItem(PINNED_STORAGE_KEY);
      var parsed = stored ? JSON.parse(stored) : [];
      return parsed.map(function (entry) {
        var pinned = typeof entry === 'string' ? { name: entry, positionIndex: 0 } : entry;
        var chord = window.CHORDS.find(function (c) { return c.name === pinned.name; }) ||
          window.CHORDS.find(function (c) { return (c.aliases || []).indexOf(pinned.name) !== -1; });
        return chord ? Object.assign({}, pinned, { name: chord.name }) : pinned;
      });
    } catch (e) {
      return [];
    }
  };

  ChordFinder.prototype._savePinned = function () {
    try {
      window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(this._pinnedNames));
    } catch (e) {
      // localStorage puede no estar disponible; ignorar.
    }
  };

  ChordFinder.prototype._loadNotation = function () {
    try {
      return window.localStorage.getItem(NOTATION_STORAGE_KEY) === 'es' ? 'es' : 'en';
    } catch (e) {
      return 'en';
    }
  };

  ChordFinder.prototype._saveNotation = function (notation) {
    try {
      window.localStorage.setItem(NOTATION_STORAGE_KEY, notation);
    } catch (e) {
      // localStorage puede no estar disponible (modo privado, etc.); ignorar.
    }
  };

  ChordFinder.prototype._searchPlaceholder = function () {
    var self = this;
    var examples = SEARCH_EXAMPLE_CHORDS.map(function (chord) {
      return self._notation === 'es' && window.NoteNames ? window.NoteNames.toSolfegeName(chord, document.documentElement.lang) : chord;
    });
    return examples.join(', ') + '…';
  };

  ChordFinder.prototype._displayName = function (chord) {
    if (this._notation === 'es' && window.NoteNames) return window.NoteNames.toSolfegeName(chord.name, document.documentElement.lang);
    return chord.name;
  };

  ChordFinder.prototype._displayNotes = function (chord) {
    if (this._notation === 'es' && window.NoteNames) return window.NoteNames.toSolfegeNotes(chord.notes || '', document.documentElement.lang);
    return chord.notes || '';
  };

  ChordFinder.prototype._renderError = function (missing) {
    var items = missing
      .map(function (m) { return '<li>' + m + '</li>'; })
      .join('');
    this.shadowRoot.innerHTML =
      '<style>' + STYLES + '</style>' +
      '<div class="error" role="alert">' +
      '<strong>Could not initialize the chord finder.</strong>' +
      '<p>Missing:</p><ul>' + items + '</ul>' +
      '</div>';
  };

  ChordFinder.prototype._buildUI = function () {
    var root = this.shadowRoot;
    root.innerHTML = '<style>' + STYLES + '</style>';

    var titleRow = document.createElement('div');
    titleRow.className = 'title-row';
    var titleSlot = document.createElement('slot');
    titleSlot.name = 'title';
    titleRow.appendChild(titleSlot);

    var controls = document.createElement('div');
    controls.className = 'controls';
    controls.setAttribute('role', 'toolbar');
    controls.setAttribute('aria-label', t('cfToolbarAriaLabel', 'Filtros y búsqueda'));

    var mainRow = document.createElement('div');
    mainRow.className = 'controls-main';

    var input = document.createElement('input');
    input.type = 'search';
    input.className = 'search';
    input.placeholder = this._searchPlaceholder();
    input.autocomplete = 'off';
    input.spellcheck = false;
    mainRow.appendChild(input);

    var notationGroup = document.createElement('div');
    notationGroup.className = 'notation-group';
    notationGroup.setAttribute('role', 'group');
    notationGroup.setAttribute('aria-label', t('cfNotationGroupLabel', 'Notación de acordes'));

    var self0 = this;
    var americanOption = document.createElement('button');
    americanOption.type = 'button';
    americanOption.className = 'notation-option';
    americanOption.textContent = 'C';
    americanOption.title = t('cfNotationAmerican', 'Notación americana (C D E)');
    americanOption.setAttribute('aria-label', americanOption.title);

    var spanishOption = document.createElement('button');
    spanishOption.type = 'button';
    spanishOption.className = 'notation-option';
    spanishOption.textContent = /^pt/i.test(document.documentElement.lang) ? 'Dó' : 'Do';
    spanishOption.title = t('cfNotationSpanish', 'Notación en español (Do Re Mi)');
    spanishOption.setAttribute('aria-label', spanishOption.title);

    function syncNotationToggle() {
      var isSpanish = self0._notation === 'es';
      americanOption.setAttribute('aria-pressed', String(!isSpanish));
      spanishOption.setAttribute('aria-pressed', String(isSpanish));
    }
    syncNotationToggle();

    function selectNotation(notation) {
      if (self0._notation === notation) return;
      self0._notation = notation;
      self0._saveNotation(notation);
      syncNotationToggle();
      self0._applyNotation();
    }
    americanOption.addEventListener('click', function () { selectNotation('en'); });
    spanishOption.addEventListener('click', function () { selectNotation('es'); });

    notationGroup.appendChild(americanOption);
    notationGroup.appendChild(spanishOption);
    titleRow.appendChild(notationGroup);

    var panelId = 'advanced-filters-' + Math.random().toString(36).slice(2, 9);
    var advancedToggle = document.createElement('button');
    advancedToggle.type = 'button';
    advancedToggle.className = 'advanced-toggle';
    advancedToggle.setAttribute('aria-expanded', 'false');
    advancedToggle.setAttribute('aria-controls', panelId);
    advancedToggle.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="21" y1="4" x2="14" y2="4"></line>' +
      '<line x1="10" y1="4" x2="3" y2="4"></line>' +
      '<line x1="21" y1="12" x2="12" y2="12"></line>' +
      '<line x1="8" y1="12" x2="3" y2="12"></line>' +
      '<line x1="21" y1="20" x2="16" y2="20"></line>' +
      '<line x1="12" y1="20" x2="3" y2="20"></line>' +
      '<line x1="14" y1="2" x2="14" y2="6"></line>' +
      '<line x1="8" y1="10" x2="8" y2="14"></line>' +
      '<line x1="16" y1="18" x2="16" y2="22"></line>' +
      '</svg>' +
      '<span class="advanced-toggle-label">' + t('cfAdvancedFiltersLabel', 'Filtros') + '</span>' +
      '<span class="advanced-toggle-value">' + filterDisplayName(this._activeFilter) + '</span>';
    mainRow.appendChild(advancedToggle);
    controls.appendChild(mainRow);

    var advancedPanel = document.createElement('div');
    advancedPanel.className = 'advanced-panel';
    advancedPanel.id = panelId;
    advancedPanel.hidden = true;

    var self = this;

    var panelHeader = document.createElement('div');
    panelHeader.className = 'filter-panel-header';
    var clearFiltersBtn = document.createElement('button');
    clearFiltersBtn.type = 'button';
    clearFiltersBtn.className = 'clear-filters';
    clearFiltersBtn.textContent = t('cfClearFilters', 'Limpiar filtros');
    clearFiltersBtn.addEventListener('click', function () {
      self._activeFilter = 'all';
      self._activeRoot = 'all';
      self._visibleLimit = self._pageSize;
      self._syncPillStates();
      self._syncAdvancedToggle();
      self._applyFilter();
    });
    panelHeader.appendChild(clearFiltersBtn);
    advancedPanel.appendChild(panelHeader);

    var typeGroup = document.createElement('div');
    typeGroup.className = 'filter-group';
    var typeLabel = document.createElement('p');
    typeLabel.className = 'filter-group-label';
    typeLabel.textContent = t('cfFilterCategoryType', 'Tipo');
    var typePills = document.createElement('div');
    typePills.className = 'filter-group-pills';
    typeGroup.appendChild(typeLabel);
    typeGroup.appendChild(typePills);

    this._pills = FILTER_DEFS.filter(function (f) { return f.filter !== 'all'; }).map(function (f) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'pill';
      pill.dataset.filter = f.filter;
      pill.textContent = filterLabel(f.i18n);
      pill.setAttribute('aria-pressed', 'false');
      pill.addEventListener('click', function () {
        self._activeFilter = f.filter;
        self._activeRoot = 'all';
        self._visibleLimit = self._pageSize;
        self._syncPillStates();
        self._syncAdvancedToggle();
        self._applyFilter();
      });
      typePills.appendChild(pill);
      return pill;
    });
    advancedPanel.appendChild(typeGroup);

    var keyGroup = document.createElement('div');
    keyGroup.className = 'filter-group';
    var keyLabel = document.createElement('p');
    keyLabel.className = 'filter-group-label';
    keyLabel.textContent = t('cfFilterCategoryKey', 'Tonalidad');
    var keyPills = document.createElement('div');
    keyPills.className = 'filter-group-pills';
    keyGroup.appendChild(keyLabel);
    keyGroup.appendChild(keyPills);

    this._rootPills = ROOT_DEFS.filter(function (r) { return r.root !== 'all'; }).map(function (r) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'pill';
      pill.dataset.root = String(r.root);
      pill.textContent = rootDisplayName(r.root);
      pill.setAttribute('aria-pressed', 'false');
      pill.addEventListener('click', function () {
        self._activeRoot = r.root;
        self._activeFilter = 'all';
        self._visibleLimit = self._pageSize;
        self._syncPillStates();
        self._syncAdvancedToggle();
        self._applyFilter();
      });
      keyPills.appendChild(pill);
      return pill;
    });
    advancedPanel.appendChild(keyGroup);

    controls.appendChild(advancedPanel);
    this._syncPillStates();

    var strip = document.createElement('div');
    strip.className = 'pinned-strip';
    strip.hidden = true;
    var stripTitleRow = document.createElement('div');
    stripTitleRow.className = 'pinned-title-row';
    var stripTitle = document.createElement('p');
    stripTitle.className = 'pinned-title';
    stripTitle.textContent = t('cfPinnedTitle', 'Acordes pineados');
    var stripClear = document.createElement('button');
    stripClear.type = 'button';
    stripClear.className = 'pinned-clear';
    stripClear.textContent = t('cfClearPinned', 'Limpiar');
    stripClear.addEventListener('click', function () { self._clearPinned(); });
    stripTitleRow.appendChild(stripTitle);
    stripTitleRow.appendChild(stripClear);
    var stripList = document.createElement('div');
    stripList.className = 'pinned-list';
    var stripActions = document.createElement('div');
    stripActions.className = 'pinned-actions';
    stripActions.hidden = true;
    var stripExport = document.createElement('button');
    stripExport.type = 'button';
    stripExport.className = 'pinned-export';
    stripExport.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M12 11v6"></path><path d="M9.5 14.5 12 17l2.5-2.5"></path></svg><span></span>';
    stripExport.querySelector('span').textContent = t('cfExportPdf', 'Exportar PDF');
    stripExport.addEventListener('click', function () { self._openExportDialog(); });
    stripActions.appendChild(stripExport);
    var exportStatus = document.createElement('span');
    exportStatus.className = 'pinned-export-status';
    exportStatus.setAttribute('role', 'status');
    stripActions.appendChild(exportStatus);
    this._exportStatus = exportStatus;
    this._exportButton = stripExport;

    var notesToggle = document.createElement('button');
    notesToggle.type = 'button';
    notesToggle.className = 'pinned-notes-toggle';
    notesToggle.innerHTML = [
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">',
      '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
      '</svg>'
    ].join('');
    notesToggle.addEventListener('click', function () { self._toggleAllPinnedNotes(); });
    this._pinnedNotesToggle = notesToggle;

    strip.appendChild(stripTitleRow);
    strip.appendChild(stripList);
    strip.appendChild(stripActions);
    strip.appendChild(notesToggle);

    var grid = document.createElement('div');
    grid.className = 'grid';
    grid.setAttribute('aria-live', 'polite');

    var moreRow = document.createElement('div');
    moreRow.className = 'load-more';
    moreRow.hidden = true;
    var moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'load-more-btn';
    moreBtn.textContent = t('cfLoadMore', 'Más');
    moreBtn.addEventListener('click', function () {
      self._visibleLimit += self._pageSize;
      self._applyFilter();
    });
    moreRow.appendChild(moreBtn);

    root.appendChild(titleRow);
    root.appendChild(controls);
    root.appendChild(strip);
    root.appendChild(grid);
    root.appendChild(moreRow);

    this._input = input;
    this._grid = grid;
    this._moreRow = moreRow;
    this._strip = strip;
    this._stripList = stripList;
    this._stripActions = stripActions;
    this._advancedPanel = advancedPanel;
    this._advancedToggle = advancedToggle;

    input.addEventListener('input', function () {
      var fixed = window.ChordSearch.correctShorthand(input.value);
      if (fixed !== input.value) {
        var caret = input.selectionStart;
        input.value = fixed;
        input.setSelectionRange(caret, caret);
      }
      self._activeFilter = 'all';
      self._activeRoot = 'all';
      self._visibleLimit = self._pageSize;
      self._syncPillStates();
      self._syncAdvancedToggle();
      self._applyFilter();
    });
    advancedToggle.addEventListener('click', function () {
      var isOpen = advancedToggle.getAttribute('aria-expanded') === 'true';
      advancedToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      advancedPanel.hidden = isOpen;
    });
  };

  ChordFinder.prototype._syncPillStates = function () {
    var self = this;
    if (this._pills) {
      this._pills.forEach(function (p) {
        p.setAttribute('aria-pressed', p.dataset.filter === self._activeFilter ? 'true' : 'false');
      });
    }
    if (this._rootPills) {
      this._rootPills.forEach(function (p) {
        p.setAttribute('aria-pressed', p.dataset.root === String(self._activeRoot) ? 'true' : 'false');
      });
    }
  };

  ChordFinder.prototype._syncAdvancedToggle = function () {
    if (!this._advancedToggle) return;
    var value = this._advancedToggle.querySelector('.advanced-toggle-value');
    if (!value) return;
    var parts = [];
    if (this._activeFilter !== 'all') parts.push(filterDisplayName(this._activeFilter));
    if (this._activeRoot !== 'all') parts.push(rootDisplayName(this._activeRoot));
    value.textContent = parts.length ? parts.join(' · ') : filterLabel(0);
  };

  var POSITION_LABEL_KEYS = {
    open: ['cfPosOpen', 'Posición abierta'],
    barre6: ['cfPosBarre6', 'Cejilla en la 6ª cuerda'],
    barre5: ['cfPosBarre5', 'Cejilla en la 5ª cuerda'],
    upper: ['cfPosUpper', 'Más arriba en el mástil'],
    dim4: ['cfPosDim4', 'Raíz en la 4ª cuerda'],
    dim5: ['cfPosDim5', 'Raíz en la 5ª cuerda'],
    dim6: ['cfPosDim6', 'Raíz en la 6ª cuerda'],
  };

  function chordPositions(chord) {
    if (window.ChordPositions && typeof window.ChordPositions.getPositions === 'function') {
      return window.ChordPositions.getPositions(chord);
    }
    return [{ fingers: chord.fingers, barres: chord.barres || [], position: chord.position || 1, kind: 'open' }];
  }

  ChordFinder.prototype._renderCards = function () {
    var grid = this._grid;
    var self = this;
    this._cards = window.CHORDS.map(function (chord) {
      var card = document.createElement('div');
      card.className = 'card';
      card._chord = chord;
      card._families = chord.families || [];
      card._root = rootPitchClass(chord.name);
      card._positions = chordPositions(chord);
      card._positionIndex = 0;

      var pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'pin-button';
      pin.innerHTML = [
        '<svg viewBox="0 0 24 24" aria-hidden="true">',
        '<path d="M9 3.5h6"/><path d="M10 3.5v5.2l-2.8 3.1v0.9h9.6v-0.9L14 8.7V3.5"/><path d="M12 12.7v7.8"/>',
        '</svg>'
      ].join('');
      pin.setAttribute('aria-label', t('cfPinLabel', 'Pinear'));
      pin.title = t('cfPinLabel', 'Pinear');
      pin.setAttribute('aria-pressed', 'false');
      pin.addEventListener('click', function () { self._togglePin(chord, card._positionIndex); });
      card._pinBtn = pin;
      card.appendChild(pin);

      var diagramWrap = document.createElement('div');
      diagramWrap.className = 'diagram-wrap';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'pos-nav pos-prev';
      prevBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
      prevBtn.setAttribute('aria-label', t('cfPosPrevLabel', 'Posición anterior'));
      prevBtn.title = t('cfPosPrevLabel', 'Posición anterior');
      prevBtn.addEventListener('click', function () { self._stepPosition(card, -1); });
      card._prevBtn = prevBtn;
      diagramWrap.appendChild(prevBtn);

      var target = document.createElement('div');
      target.className = 'diagram';
      diagramWrap.appendChild(target);
      card._diagramTarget = target;

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'pos-nav pos-next';
      nextBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
      nextBtn.setAttribute('aria-label', t('cfPosNextLabel', 'Posición siguiente'));
      nextBtn.title = t('cfPosNextLabel', 'Posición siguiente');
      nextBtn.addEventListener('click', function () { self._stepPosition(card, 1); });
      card._nextBtn = nextBtn;
      diagramWrap.appendChild(nextBtn);

      card.appendChild(diagramWrap);

      var posLabel = document.createElement('div');
      posLabel.className = 'pos-label';
      card.appendChild(posLabel);
      card._posLabel = posLabel;

      var name = document.createElement('div');
      name.className = 'name';
      name.textContent = self._displayName(chord);
      card.appendChild(name);
      card._nameEl = name;

      var aka = document.createElement('div');
      aka.className = 'aka';
      aka.textContent = self._displayNotes(chord);
      card.appendChild(aka);
      card._akaEl = aka;

      grid.appendChild(card);

      return card;
    });
  };

  ChordFinder.prototype._renderPosition = function (card) {
    card._drawn = true;
    var positions = card._positions;
    var pos = positions[card._positionIndex];
    var multi = positions.length > 1;

    card._prevBtn.hidden = !multi;
    card._nextBtn.hidden = !multi;
    card._posLabel.hidden = !multi;
    if (multi) {
      var labelKey = POSITION_LABEL_KEYS[pos.kind] || POSITION_LABEL_KEYS.open;
      card._posLabel.textContent = t(labelKey[0], labelKey[1]);
    }

    var chord = card._chord;
    var renderChord = {
      name: chord.name, families: chord.families, aliases: chord.aliases, notes: chord.notes,
      fingers: pos.fingers, barres: pos.barres, position: pos.position,
    };

    whenDiagramsReady(function () {
      card._diagramTarget.innerHTML = '';
      try {
        window.ChordDiagram.render(card._diagramTarget, renderChord, 'finder');
      } catch (err) {
        card._diagramTarget.innerHTML = '<small style="color:#999">(error)</small>';
        if (window.console) console.error('svguitar error for', chord.name, err);
      }
    });
  };

  ChordFinder.prototype._stepPosition = function (card, delta) {
    var n = card._positions.length;
    if (n <= 1) return;
    card._positionIndex = (card._positionIndex + delta + n) % n;
    this._renderPosition(card);
  };

  ChordFinder.prototype._applyFilter = function () {
    var q = this._input.value || '';
    var fam = this._activeFilter;
    var key = this._activeRoot;

    var matched = window.ChordSearch.matchChords(q, window.CHORDS, this._notation);
    var matchedSet = null;
    var hasQuery = q.trim() !== '';
    if (hasQuery) matchedSet = new Set(matched);

    // Only paginate the pristine initial view; searches and filters show all matches.
    var limited = !hasQuery && fam === 'all' && key === 'all';
    var self = this;

    var passCount = 0;
    this._cards.forEach(function (card) {
      var matchesFamily = fam === 'all' || card._families.indexOf(fam) !== -1;
      var matchesKey = key === 'all' || card._root === key;
      var matchesSearch = !hasQuery || matchedSet.has(card._chord);
      var pass = matchesFamily && matchesKey && matchesSearch;
      var show = pass && (!limited || passCount < self._visibleLimit);
      if (pass) passCount++;
      card.classList.toggle('hidden', !show);
      // Diagrams are drawn lazily, the first time a card is actually shown.
      if (show && !card._drawn) self._renderPosition(card);
    });

    this._moreRow.hidden = !(limited && passCount > this._visibleLimit);

    var empty = this._grid.querySelector('.empty');
    if (passCount === 0) {
      if (!empty) {
        empty = document.createElement('div');
        empty.className = 'empty';
        var image = document.createElement('img');
        image.className = 'empty-image';
        image.src = '/assets/note-finder-empty.png';
        image.alt = '';
        image.width = 1301;
        image.height = 1209;
        empty.appendChild(image);
        var text = document.createElement('div');
        text.textContent = t('cfEmpty', 'No hay acordes que coincidan.');
        empty.appendChild(text);
        this._grid.appendChild(empty);
      }
    } else if (empty) {
      empty.remove();
    }
  };

  ChordFinder.prototype._pinnedIndexOf = function (name) {
    for (var i = 0; i < this._pinnedNames.length; i++) {
      if (this._pinnedNames[i].name === name) return i;
    }
    return -1;
  };

  ChordFinder.prototype._isPinned = function (chord) {
    return this._pinnedIndexOf(chord.name) !== -1;
  };

  ChordFinder.prototype._togglePin = function (chord, positionIndex) {
    if (!this.hasAttribute('pinnable')) return;
    var i = this._pinnedIndexOf(chord.name);
    if (i === -1) this._pinnedNames.push({ name: chord.name, positionIndex: positionIndex || 0 });
    else this._pinnedNames.splice(i, 1);
    this._savePinned();
    this._renderPinned();
  };

  ChordFinder.prototype._clearPinned = function () {
    this._pinnedNames.length = 0;
    this._savePinned();
    this._renderPinned();
  };

  ChordFinder.prototype._toggleAllPinnedNotes = function () {
    this._pinnedNotesShown = !this._pinnedNotesShown;
    this._syncPinnedNotesToggle();
    this._stripList.querySelectorAll('.pinned-card').forEach(function (item) {
      item._notesEl.hidden = !this._pinnedNotesShown;
    }, this);
  };

  ChordFinder.prototype._syncPinnedNotesToggle = function () {
    var shown = this._pinnedNotesShown;
    var label = shown ? t('cfHideNotesLabel', 'Ocultar notas') : t('cfShowNotesLabel', 'Mostrar notas');
    this._pinnedNotesToggle.setAttribute('aria-label', label);
    this._pinnedNotesToggle.title = label;
    this._pinnedNotesToggle.setAttribute('aria-pressed', shown ? 'true' : 'false');
  };

  ChordFinder.prototype._renderPinned = function () {
    var self = this;
    var strip = this._strip;
    var list = this._stripList;

    this._cards.forEach(function (card) {
      var pinned = self._isPinned(card._chord);
      card._pinBtn.setAttribute('aria-pressed', pinned ? 'true' : 'false');
      var pinLabel = pinned ? t('cfPinnedLabel', 'Pineado') : t('cfPinLabel', 'Pinear');
      card._pinBtn.setAttribute('aria-label', pinLabel);
      card._pinBtn.title = pinLabel;
    });

    if (!this.hasAttribute('pinnable') || this._pinnedNames.length === 0) {
      list.textContent = '';
      strip.hidden = true;
      this._stripActions.hidden = true;
      return;
    }
    strip.hidden = false;
    this._syncPinnedNotesToggle();
    this._stripActions.hidden = this._pinnedNames.length < 2;

    list.textContent = '';
    this._pinnedNames.forEach(function (pinnedEntry) {
      var name = pinnedEntry.name;
      var chord = window.CHORDS.find(function (c) { return c.name === name; });
      if (!chord) return;
      var positions = chordPositions(chord);
      var pos = positions[pinnedEntry.positionIndex] || positions[0];
      var renderChord = {
        name: chord.name, families: chord.families, aliases: chord.aliases, notes: chord.notes,
        fingers: pos.fingers, barres: pos.barres, position: pos.position,
      };

      var item = document.createElement('div');
      item.className = 'pinned-card';
      item.draggable = true;
      item.addEventListener('dragstart', function (e) {
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', chord.name);
      });
      item.addEventListener('dragend', function () {
        item.classList.remove('dragging');
        list.querySelectorAll('.pinned-card.drag-over').forEach(function (el) {
          el.classList.remove('drag-over');
        });
      });
      item.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        item.classList.add('drag-over');
      });
      item.addEventListener('dragleave', function () {
        item.classList.remove('drag-over');
      });
      item.addEventListener('drop', function (e) {
        e.preventDefault();
        item.classList.remove('drag-over');
        var draggedName = e.dataTransfer.getData('text/plain');
        if (!draggedName || draggedName === chord.name) return;
        var from = self._pinnedIndexOf(draggedName);
        var to = self._pinnedIndexOf(chord.name);
        if (from === -1 || to === -1) return;
        var draggedEntry = self._pinnedNames[from];
        self._pinnedNames.splice(from, 1);
        self._pinnedNames.splice(to, 0, draggedEntry);
        self._savePinned();
        self._renderPinned();
      });

      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'pinned-remove';
      var unpinTpl = t('cfUnpinAriaLabel', 'Despinear {name}');
      remove.setAttribute('aria-label', unpinTpl.replace('{name}', chord.name));
      remove.title = unpinTpl.replace('{name}', chord.name);
      remove.textContent = '×';
      remove.addEventListener('click', function () { self._togglePin(chord); });
      item.appendChild(remove);

      var target = document.createElement('div');
      target.className = 'diagram';
      item.appendChild(target);

      var nm = document.createElement('div');
      nm.className = 'name';
      nm.textContent = self._displayName(chord);
      item.appendChild(nm);

      var notesLine = document.createElement('div');
      notesLine.className = 'pinned-notes';
      notesLine.textContent = self._displayNotes(chord);
      notesLine.hidden = !self._pinnedNotesShown;
      item.appendChild(notesLine);
      item._notesEl = notesLine;

      list.appendChild(item);

      whenDiagramsReady(function () {
        try {
          window.ChordDiagram.render(target, renderChord, 'finder');
        } catch (err) {
          target.innerHTML = '<small style="color:#999">(error)</small>';
          if (window.console) console.error('svguitar error for', chord.name, err);
        }
      });
    });
  };

  function svgToPngDataUrl(svg) {
    return new Promise(function (resolve) {
      var clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      var svgStr = new XMLSerializer().serializeToString(clone);
      var svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
      var img = new Image();
      img.onload = function () {
        var scale = 3;
        var w = img.width || 110;
        var h = img.height || 130;
        var canvas = document.createElement('canvas');
        canvas.width = w * scale;
        canvas.height = h * scale;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ dataUrl: canvas.toDataURL('image/png'), width: w, height: h });
      };
      img.onerror = function () { resolve(null); };
      img.src = svgUrl;
    });
  }

  function escapeXml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch];
    });
  }

  var LOGO_W = 260;
  var LOGO_H = 48;
  // The PDF exporter serializes its logo as a data: SVG before drawing it on a
  // canvas. Referencing the site SVG with <image> from there produces a broken
  // image in Chromium, so this is the same artwork inlined at export time.
  var PDF_LOGO_ART =
    '<g transform="scale(0.09375)"><g stroke="#293044" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path fill="#4A7C93" d="M107 121c-3-39 30-70 69-66 31 3 57 26 61 57l-13 28-111 5z"/>' +
    '<path fill="#F6C85F" d="M124 101c17-24 55-29 78-9 19 17 23 46 9 67l-24 31-42-7-27-34c-10-15-8-34 6-48z"/>' +
    '<path fill="#E96D50" d="M145 183l42 7-17 26-35-16z"/>' +
    '<circle cx="174" cy="112" r="7" fill="#293044" stroke="none"/>' +
    '<path fill="none" d="M177 147l18 3"/>' +
    '<path fill="#D85B70" d="M151 202l73-16 70 43-27 95-104 6-42-63z"/>' +
    '<path fill="#4A7C93" d="M224 186l70 43 35 64-62 31-31-72z"/>' +
    '<path fill="#F6C85F" d="M151 202l-30 65 42 63 39-54z"/>' +
    '<path fill="#E96D50" d="M280 216l42 6 72 47-22 34-74-37-39-17z"/>' +
    '<path fill="#F6C85F" d="M379 275l31-22 27 30-18 23-25 1z"/>' +
    '<path fill="#F6C85F" d="M165 302c-28-10-57 12-57 43 0 31 27 54 57 44 6 42 55 59 84 31 30-30 11-78-31-77-10-19-28-33-53-41z"/>' +
    '<path fill="#4A7C93" d="M218 343c42-1 61 47 31 77-29 28-78 11-84-31 26-9 42-27 53-46z"/>' +
    '<circle cx="188" cy="357" r="18" fill="#293044"/>' +
    '<path fill="none" stroke="#FAF0D3" stroke-width="5" d="M155 332c22 25 50 46 83 62"/>' +
    '<path fill="#FAF0D3" d="M209 322l190-120 22 35-190 120z"/>' +
    '<path fill="#D85B70" d="M396 203l47-29 27 40-48 29z"/>' +
    '<path fill="#F6C85F" d="M438 177l20-13 29 39-19 14z"/>' +
    '<path fill="none" stroke="#293044" stroke-width="5" d="M228 324l189-120M236 336l189-120"/>' +
    '<path fill="#4A7C93" d="M465 172l21-9 10 17-21 10zM475 201l23 7-6 19-23-7zM456 222l17 18-14 14-17-17z"/>' +
    '<path fill="#E96D50" d="M98 254l34-22 86 70-24 34-70-51z"/>' +
    '<path fill="#F6C85F" d="M98 254l26 31-16 22-25-27z"/>' +
    '</g></g>';

  function buildLogoSvg(wordmark, wordmarkSmall) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', String(LOGO_W));
    svg.setAttribute('height', String(LOGO_H));
    svg.setAttribute('viewBox', '0 0 ' + LOGO_W + ' ' + LOGO_H);
    svg.innerHTML =
      PDF_LOGO_ART +
      '<text x="56" y="24" font-family="Georgia, \'Times New Roman\', serif" font-weight="700" font-size="19" fill="#1a1a1a">' + escapeXml(wordmark) + '</text>' +
      '<text x="56" y="39" font-family="Arial, Helvetica, sans-serif" font-weight="400" font-size="10" letter-spacing="1.5" fill="#555555">' + escapeXml(String(wordmarkSmall).toUpperCase()) + '</text>';
    return svg;
  }

  ChordFinder.prototype._openExportDialog = function () {
    var self = this;
    if (this._pinnedNames.length < 2) return;
    if (this._exportOverlay) return;

    var overlay = document.createElement('div');
    overlay.className = 'export-overlay';

    var dialog = document.createElement('div');
    dialog.className = 'export-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    var heading = document.createElement('h2');
    heading.textContent = t('cfExportDialogTitle', 'Exportar a PDF');
    dialog.appendChild(heading);

    var titleField = document.createElement('div');
    titleField.className = 'export-field';
    var titleLabel = document.createElement('label');
    var titleId = 'export-title-' + Math.random().toString(36).slice(2, 8);
    titleLabel.setAttribute('for', titleId);
    titleLabel.textContent = t('cfExportTitleLabel', 'Título de la página');
    var titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.id = titleId;
    titleInput.placeholder = t('cfExportTitlePlaceholder', 'Opcional');
    titleField.appendChild(titleLabel);
    titleField.appendChild(titleInput);
    dialog.appendChild(titleField);

    var notesField = document.createElement('div');
    notesField.className = 'export-field';
    var notesLabel = document.createElement('label');
    var notesId = 'export-notes-' + Math.random().toString(36).slice(2, 8);
    notesLabel.setAttribute('for', notesId);
    notesLabel.textContent = t('cfExportNotesLabel', 'Letra');
    var notesInput = document.createElement('textarea');
    notesInput.id = notesId;
    notesInput.placeholder = t('cfExportNotesPlaceholder', 'Opcional');
    notesField.appendChild(notesLabel);
    notesField.appendChild(notesInput);
    dialog.appendChild(notesField);

    var buttons = document.createElement('div');
    buttons.className = 'export-buttons';
    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'export-cancel';
    cancelBtn.textContent = t('cfExportCancel', 'Cancelar');
    var confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'export-confirm';
    confirmBtn.textContent = t('cfExportConfirm', 'Exportar');
    buttons.appendChild(cancelBtn);
    buttons.appendChild(confirmBtn);
    dialog.appendChild(buttons);

    overlay.appendChild(dialog);

    function close() {
      if (!self._exportOverlay) return;
      document.removeEventListener('keydown', onKeydown);
      self.shadowRoot.removeChild(overlay);
      self._exportOverlay = null;
    }
    function onKeydown(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    }
    cancelBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', onKeydown);
    confirmBtn.addEventListener('click', function () {
      var title = titleInput.value.trim();
      var notes = notesInput.value;
      close();
      self._exportPinnedPdf(title, notes);
    });

    this._exportOverlay = overlay;
    this.shadowRoot.appendChild(overlay);
    titleInput.focus();
  };

  ChordFinder.prototype._exportPinnedPdf = function (title, notes) {
    var self = this;
    var btn = this._exportButton;
    var status = this._exportStatus;
    if (!btn || btn.hasAttribute('aria-busy')) return;
    status.textContent = t('cfExportLoading', 'Preparando PDF…');
    status.classList.remove('error');
    btn.setAttribute('aria-busy', 'true');
    loadJsPdf().then(function () {
      status.textContent = '';
      btn.removeAttribute('aria-busy');
      self._buildPinnedPdf(title, notes);
    }, function () {
      btn.removeAttribute('aria-busy');
      status.classList.add('error');
      status.textContent = t('cfExportError', 'No se pudo cargar el exportador de PDF. Reintentá.');
    });
  };

  ChordFinder.prototype._buildPinnedPdf = function (title, notes) {
    var self = this;
    var items = this._pinnedNames
      .map(function (entry) { return window.CHORDS.find(function (c) { return c.name === entry.name; }); })
      .filter(Boolean);
    if (items.length < 2) return;

    var cards = Array.prototype.slice.call(this._stripList.querySelectorAll('.pinned-card'));
    var logoSvg = buildLogoSvg(t('cfWordmark', 'Acordes'), t('cfWordmarkSmall', 'para la guitarra'));

    Promise.all(
      cards.map(function (card) {
        var svg = card.querySelector('.diagram svg');
        return svg ? svgToPngDataUrl(svg) : Promise.resolve(null);
      }).concat([svgToPngDataUrl(logoSvg)])
    ).then(function (results) {
      var images = results.slice(0, cards.length);
      var logoImg = results[results.length - 1];

      var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
      var pageWidth = doc.internal.pageSize.getWidth();
      var pageHeight = doc.internal.pageSize.getHeight();
      var margin = 15;
      var cols = 3;
      var cellW = (pageWidth - margin * 2) / cols;
      var cellH = 55;
      var imgSize = 35;

      var logoH = 12;
      var logoW = logoH * (LOGO_W / LOGO_H);
      if (logoImg) {
        doc.addImage(logoImg.dataUrl, 'PNG', margin - 4, margin - 6, logoW, logoH);
      }
      var startY = margin + logoH + 4;

      if (title) {
        doc.setFont(undefined, 'bold');
        doc.setFontSize(18);
        var titleLines = doc.splitTextToSize(title, pageWidth - margin * 2);
        doc.text(titleLines, margin, startY);
        startY += titleLines.length * 8 + 4;
        doc.setFont(undefined, 'normal');
      }

      var row = 0;
      var col = 0;
      items.forEach(function (chord, i) {
        var x = margin + col * cellW;
        var y = startY + row * cellH;
        if (y + cellH > pageHeight - margin) {
          doc.addPage();
          row = 0;
          col = 0;
          y = startY;
          x = margin;
        }
        var img = images[i];
        if (img) {
          doc.addImage(img.dataUrl, 'PNG', x + (cellW - imgSize) / 2, y, imgSize, imgSize);
        }
        doc.setFontSize(11);
        doc.text(self._displayName(chord), x + cellW / 2, y + imgSize + 6, { align: 'center' });

        col += 1;
        if (col >= cols) { col = 0; row += 1; }
      });

      if (notes && notes.trim()) {
        var notesY = startY + (col > 0 ? row + 1 : row) * cellH;
        var lineHeight = 5;
        doc.setFontSize(11);
        // Preserve the user's line breaks; wrap long lines to fit the page.
        notes.replace(/\r\n/g, '\n').split('\n').forEach(function (paragraph) {
          var wrapped = paragraph.length
            ? doc.splitTextToSize(paragraph, pageWidth - margin * 2)
            : [''];
          wrapped.forEach(function (line) {
            if (notesY + lineHeight > pageHeight - margin) {
              doc.addPage();
              notesY = margin;
            }
            doc.text(line, margin, notesY);
            notesY += lineHeight;
          });
        });
      }

      var totalPages = doc.getNumberOfPages();
      if (totalPages > 1) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(102);
        for (var page = 1; page <= totalPages; page += 1) {
          doc.setPage(page);
          doc.text(page + '-' + totalPages, pageWidth / 2, pageHeight - 7, { align: 'center' });
        }
      }
      doc.save('acordes-pineados.pdf');
    });
  };

  ChordFinder.prototype._applyNotation = function () {
    var self = this;
    this._input.placeholder = this._searchPlaceholder();
    this._cards.forEach(function (card) {
      card._nameEl.textContent = self._displayName(card._chord);
      card._akaEl.textContent = self._displayNotes(card._chord);
    });
    this._renderPinned();
  };

  ChordFinder.prototype._bindKeyboardShortcut = function () {
    var self = this;
    this._onKeydown = function (e) {
      if (e.key !== '/') return;
      var active = document.activeElement;
      if (active === self) active = self.shadowRoot.activeElement;
      var tag = active && active.tagName ? active.tagName.toLowerCase() : '';
      var isTyping =
        tag === 'input' || tag === 'textarea' ||
        (active && active.isContentEditable);
      if (isTyping) return;
      e.preventDefault();
      self._input.focus();
    };
    document.addEventListener('keydown', this._onKeydown);
  };

  if (typeof customElements !== 'undefined' && !customElements.get('chord-finder')) {
    customElements.define('chord-finder', ChordFinder);
  }
})();
