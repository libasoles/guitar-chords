'use strict';
/* article-voices.js — Cuerpo de las paginas auxiliares de teoria: enlace de acordes, escala menor y linea melodica.
   Se indexan en buscadores pero no salen en el menu ni en el indice de articulos: se llega desde los articulos.
   La prosa (src/site/articles/<carpeta>/body.<locale>.html) ubica cada panel de src/site/voice-figures.js con
   %%PANEL:id|titulo|explicacion|texto bajo cada acorde;...%%. */

const path = require('path');
const vf = require('../../src/site/voice-figures');
const { SOLFEGE, escapeHtml, playButton, segmented, select, figure, renderProse, figureScripts } = require('./article-figures');

const ARTICLES = path.join(__dirname, '..', '..', 'src', 'site', 'articles');
/* Lucide `check` y `x`: el color no es la unica senal. */
const TONES = { ok: '<path d="M20 6 9 17l-5-5"/>', bad: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' };

const PAGES = [
  { slug: 'articulo-enlace-de-acordes', folder: 'voice-leading', prefix: 'artVoices', parent: 'articulo-campo-armonico', parentTitle: 'artFieldH1', image: 'harmonic-field' },
  { slug: 'articulo-escala-menor', folder: 'minor-scale', prefix: 'artMinor', parent: 'articulo-campo-armonico', parentTitle: 'artFieldH1', image: 'harmonic-field' },
  { slug: 'articulo-linea-melodica', folder: 'melodic-line', prefix: 'artLine', parent: 'articulo-acordes-escala', parentTitle: 'artScalesH1', image: 'chord-scales' },
];

function panelFigure(id, title, caption, subs, listen, solfege) {
  const tone = vf.PANELS[id] && vf.PANELS[id].tone;
  const texts = subs ? subs.split(';') : [];
  const svg = vf.drawPanel(id, { subs: texts, label: title + '. ' + caption, solfege });
  if (texts.length && texts.length !== vf.PANELS[id].events.length) throw new Error('Panel ' + id + ': un texto por acorde');
  return '<figure class="hf-figure vf-panel" data-hf="panel" data-panel="' + id + '" data-subs="' + escapeHtml(subs || '') + '"><div class="hf-controls"><strong class="vf-title' +
    (tone ? ' vf-' + tone + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + TONES[tone] + '</svg>' : '">') +
    escapeHtml(title) + '</strong>' + playButton(listen) + '</div><div class="hf-drawing">' + svg + '</div><figcaption>' + escapeHtml(caption) + '</figcaption></figure>';
}

function renderBody(page, locale, s) {
  const T = { solfege: SOLFEGE[locale], stop: s.artFieldStop, minors: [s.artFieldNatural, s.artFieldHarmonic, s.artFieldMelodic, s.artMinorDorian] };
  const figures = page.folder !== 'minor-scale' ? {} : {
    SCALES: figure('minor-scales', select(s.artFieldTonic, vf.TONICS) + segmented(s.artFieldScale, T.minors.map((name, i) => [i, name])) + playButton(s.artFieldListen),
      vf.drawMinorScale('A', 0, { label: vf.minorLabel('A', 0, T), solfege: T.solfege }), vf.minorDetail('A', 0, T)),
  };
  return renderProse(path.join(ARTICLES, page.folder), locale, figures)
    .replace(/%%PANEL:([^%]+)%%/g, (_, spec) => {
      const [id, title, caption, subs] = spec.replace(/\s+/g, ' ').split('|').map((part) => part.trim());
      return panelFigure(id, title, caption, subs, s.artFieldListen, T.solfege);
    }) + figureScripts('voiceFigures', T, ['music-figures.js', 'harmonic-field.js', 'voice-figures.js']);
}

module.exports = { PAGES, renderBody };
