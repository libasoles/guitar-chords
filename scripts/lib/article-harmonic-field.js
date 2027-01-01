'use strict';
/* article-harmonic-field.js — Cuerpo del articulo «Campo armonico». La prosa vive en
   src/site/articles/harmonic-field/body.<locale>.html y cada %%FIGURA%% se reemplaza por un SVG ya dibujado con
   src/site/harmonic-field.js; ese mismo archivo, en el navegador, agrega los cambios de tonalidad y el sonido. */

const path = require('path');
const hf = require('../../src/site/harmonic-field');
const { hasChord, chordObject, chordCard, CHORD_CARD_LOADER } = require('./chord-forms');
const { SOLFEGE, escapeHtml, playButton, segmented, select, figure, legend, renderProse, figureScripts } = require('./article-figures');

const ARTICLE_DIR = path.join(__dirname, '..', '..', 'src', 'site', 'articles', 'harmonic-field');
/* La base escribe cada acorde con un solo nombre, no siempre el de la tonalidad: tiene C♯m7 pero D♭maj7. */
const DB_ROOTS = [['C'], ['C♯', 'D♭'], ['D'], ['D♯', 'E♭'], ['E'], ['F'], ['F♯', 'G♭'], ['G'], ['G♯', 'A♭'], ['A'], ['A♯', 'B♭'], ['B']];

function dbChord(id) {
  const [pitch, quality] = id.split(':');
  const names = DB_ROOTS[pitch].map((root) => root + quality);
  const name = names.find(hasChord);
  if (!name) throw new Error('Acorde fuera de la base: ' + names.join(' / '));
  return chordObject(name);
}

/* Posiciones de los acordes de septima de todas las tonalidades, por hf.shapeKey. */
function shapes() {
  const found = {};
  hf.KEYS.forEach((key) => hf.field(key, 'major', 4).forEach((chord) => {
    const id = hf.shapeKey(chord);
    if (found[id]) return;
    const { fingers, barres, position } = dbChord(id);
    found[id] = { fingers, barres, position };
  }));
  return found;
}

/* Textos que las figuras necesitan en el build y en el navegador. */
function figureTexts(locale, s) {
  return {
    solfege: SOLFEGE[locale],
    stop: s.artFieldStop,
    buildLabel: s.artFieldBuildLabel,
    fieldLabel: s.artFieldLabel,
    diagram: s.artChordDiagramLabel,
    types: {
      label: s.artFieldTypesLabel,
      names: [s.artFieldMajor, s.artFieldMinor, s.artFieldDiminished, s.artFieldAugmented],
      thirdMajor: s.artFieldThirdMajor,
      thirdMinor: s.artFieldThirdMinor,
      semitones: s.artFieldSemitones,
    },
    functions: {
      label: s.artFieldFunctionsLabel,
      names: { t: s.artFieldTonic, s: s.artFieldSubdominant, d: s.artFieldDominant },
      leave: s.artFieldLeave,
      tense: s.artFieldTense,
      plagal: s.artFieldPlagal,
      authentic: s.artFieldAuthentic,
    },
    tritone: { label: s.artFieldTritoneLabel, up: s.artFieldTritoneUp, down: s.artFieldTritoneDown },
  };
}

function functionLegend(s) {
  return legend([['hf-t', s.artFieldTonicLegend], ['hf-s', s.artFieldSubdominantLegend], ['hf-d', s.artFieldDominantLegend]]);
}

function fieldFigure(name, size, T, s) {
  const chords = hf.field('C', 'major', size);
  return figure(name, select(s.artFieldKey, hf.KEYS) + playButton(s.artFieldListen), hf.drawField(chords, { label: hf.fieldLabel(chords, T), selected: 0 }),
    hf.chordDetail(chords[0], T)) + functionLegend(s);
}

function keysTable(s) {
  const romans = ['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'VII°'];
  return '<div class="hf-table"><table><thead><tr>' + romans.map((roman) => '<th scope="col">' + roman + '</th>').join('') + '</tr></thead><tbody>' +
    ['C', 'G', 'D', 'A', 'E', 'F'].map((key) => '<tr>' + hf.field(key, 'major', 3).map((chord, i) =>
      i === 0 ? '<th scope="row">' + chord.name + '</th>' : '<td>' + chord.name + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}

function guitarFigure(s) {
  return '<figure class="hf-figure" data-hf="guitar"><div class="hf-cards">' + hf.field('C', 'major', 4).map((chord) =>
    chordCard(chordObject(chord.name), s.artChordDiagramLabel + ' ' + chord.name)).join('') + '</div></figure>';
}

function renderBody(locale, s) {
  const T = figureTexts(locale, s);
  const minor = hf.field('A', 'natural', 4);
  const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].map((numeral, i) => [i, numeral]);
  const figures = {
    BUILD: figure('build', segmented(s.artFieldDegree, numerals) + playButton(s.artFieldListen), hf.drawBuild(0, hf.buildLabel(0, T)), hf.buildDetail(0, T)),
    TRIADS: fieldFigure('triads', 3, T, s),
    TYPES: figure('types', '', hf.drawTriads(T.types, { label: T.types.label })),
    TABLE: keysTable(s),
    SEVENTHS: fieldFigure('sevenths', 4, T, s),
    GUITAR: guitarFigure(s),
    FUNCTIONS: figure('functions', hf.PROGRESSIONS.map((steps) => playButton(steps.map((i) => hf.field('C', 'major', 3)[i].roman).join(' – '))).join(''),
      hf.drawFunctions(T.functions, { label: T.functions.label }), escapeHtml(s.artFieldFunctionsHint)),
    TRITONE: figure('tritone', playButton(s.artFieldListen), hf.drawTritone(T.tritone, T.tritone.label)),
    MINOR: figure('minor', segmented(s.artFieldScale, [['natural', s.artFieldNatural], ['harmonic', s.artFieldHarmonic], ['melodic', s.artFieldMelodic]]) + playButton(s.artFieldListen),
      hf.drawMinor('natural', { label: hf.fieldLabel(minor, T), selected: 0 }), hf.chordDetail(minor[0], T)),
  };
  return renderProse(ARTICLE_DIR, locale, figures) + CHORD_CARD_LOADER +
    figureScripts('harmonicField', { ...T, shapes: shapes() }, ['music-figures.js', 'harmonic-field.js']);
}

/* Ilustracion de la tarjeta del indice; el build la escribe en assets/articles/harmonic-field/. */
function cardImage() {
  return { name: 'harmonic-field-card.svg', url: '/assets/articles/harmonic-field/harmonic-field-card.svg', size: [684, 204], content: hf.drawCard() };
}

module.exports = { renderBody, cardImage, shapes };
