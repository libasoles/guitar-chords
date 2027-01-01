'use strict';
/* article-chord-scales.js — Cuerpo del articulo «Armonia por acordes-escala»: la prosa de
   src/site/articles/chord-scales/body.<locale>.html con las figuras de src/site/chord-scales.js. */

const path = require('path');
const cs = require('../../src/site/chord-scales');
const { KEYS } = require('../../src/site/harmonic-field');
const { SOLFEGE, escapeHtml, playButton, segmented, select, figure, legend, renderProse, figureScripts } = require('./article-figures');

const ARTICLE_DIR = path.join(__dirname, '..', '..', 'src', 'site', 'articles', 'chord-scales');
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

function figureTexts(locale, s) {
  const solfege = SOLFEGE[locale];
  const modes = ['Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Locrian'].map((mode) => s['artScales' + mode]);
  const root = (letter) => (solfege ? solfege['CDEFGAB'.indexOf(letter)] : letter);
  return {
    solfege,
    stop: s.artFieldStop,
    modes,
    tensions: s.artScalesTensions,
    avoid: s.artScalesAvoid,
    on: s.artScalesOn,
    roles: { chord: s.artScalesRoleChord, tension: s.artScalesRoleTension, avoid: s.artScalesRoleAvoid, caution: s.artScalesRoleCaution },
    clash: { label: s.artScalesClashLabel, names: [s.artScalesClashNatural, s.artScalesClashSharp], notes: [s.artScalesClashNaturalNote, s.artScalesClashSharpNote] },
    brightnessLabel: s.artScalesBrightnessLabel,
    cadence: { label: s.artScalesCadenceLabel, scales: [root('D') + ' ' + modes[1], root('G') + ' ' + modes[4], root('C') + ' ' + modes[0]] },
    resolves: s.artScalesResolves,
    unresolved: s.artScalesUnresolved,
    dominants: cs.DOMINANTS.map(({ id }) => {
      const key = 'artScales' + id[0].toUpperCase() + id.slice(1);
      return { name: s[key + 'Name'], origin: s[key + 'Origin'] };
    }),
  };
}

function modesTable(T, s) {
  const row = (cells, tag) => '<tr>' + cells.map((cell, i) => (i === 0 && tag === 'td' ? '<th scope="row">' + escapeHtml(cell) + '</th>' :
    '<' + tag + (tag === 'th' ? ' scope="col"' : '') + '>' + escapeHtml(cell) + '</' + tag + '>')).join('') + '</tr>';
  return '<div class="hf-table"><table><thead>' + row([s.artScalesChord, s.artScalesMode, T.tensions, T.avoid], 'th') + '</thead><tbody>' +
    NUMERALS.map((_, i) => {
      const scale = cs.modeScale('C', i);
      return row([scale.name, T.modes[i], cs.labels(scale, 'tension'), cs.labels(scale, 'avoid')], 'td');
    }).join('') + '</tbody></table></div>';
}

function renderBody(locale, s) {
  const T = figureTexts(locale, s);
  const ionian = cs.modeScale('C', 0);
  const colors = legend([['hf-t', s.artScalesRoleChord], ['hf-s', s.artScalesRoleTension], ['hf-d', s.artScalesAvoidLegend]]);
  const html = renderProse(ARTICLE_DIR, locale, {
    STACK: figure('stack', playButton(s.artScalesPlayChord) + playButton(s.artScalesPlayScale), cs.drawScale(cs.tower(), { label: cs.modeLabel(ionian, T), solfege: T.solfege })) + colors,
    CLASH: figure('clash', '', cs.drawClash(T.clash, { label: T.clash.label })),
    MODES: figure('modes', select(s.artFieldKey, KEYS) + segmented(s.artFieldDegree, NUMERALS.map((numeral, i) => [i, numeral])) + playButton(s.artFieldListen),
      cs.drawScale(ionian, { label: cs.modeLabel(ionian, T), solfege: T.solfege }), cs.modeDetail(ionian, T)) + colors,
    TABLE: modesTable(T, s),
    BRIGHTNESS: figure('brightness', '', cs.drawBrightness(T, { label: T.brightnessLabel })),
    CADENCE: figure('cadence', playButton(s.artScalesPlayChords) + playButton(s.artScalesPlayGuides), cs.drawCadence(T.cadence, { label: T.cadence.label, solfege: T.solfege })),
    DOMINANTS: figure('dominants', select(s.artScalesOverG7, T.dominants.map((d) => d.name)) + playButton(s.artFieldListen),
      cs.drawScale(cs.dominantScale(0), { label: cs.dominantLabel(0, T), solfege: T.solfege }), cs.dominantDetail(0, T)) + colors,
  });
  return html + figureScripts('chordScales', T, ['music-figures.js', 'harmonic-field.js', 'chord-scales.js']);
}

/* Ilustracion de la tarjeta del indice. El nombre es unico: fingerprint.js versiona por nombre de archivo. */
function cardImage() {
  return { name: 'chord-scales-card.svg', url: '/assets/articles/chord-scales/chord-scales-card.svg', size: [684, 204], content: cs.drawCard() };
}

module.exports = { renderBody, cardImage };
