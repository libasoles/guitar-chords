'use strict';
/* article-figures.js — HTML comun de los articulos con figuras interactivas (article-harmonic-field.js,
   article-chord-scales.js): la figura con sus controles y la prosa con %%FIGURA%% y %%HREF:clave%%. */

const fs = require('fs');
const path = require('path');
const { pagePath } = require('./slugs');

const SOLFEGE = { es: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], pt: ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'], en: null };
/* Lucide `play`. */
const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>';

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/* Los controles salen deshabilitados: sin JavaScript no hacen nada. */
function playButton(label) {
  return '<button type="button" class="hf-play" data-label="' + escapeHtml(label) + '" disabled>' + PLAY_ICON + '<span>' + escapeHtml(label) + '</span></button>';
}
function segmented(label, options) {
  return '<div class="hf-segmented" role="group" aria-label="' + escapeHtml(label) + '">' + options.map(([value, text], i) =>
    '<button type="button" data-value="' + value + '" aria-pressed="' + (i === 0) + '" disabled>' + escapeHtml(text) + '</button>').join('') + '</div>';
}
function select(label, options) {
  return '<label class="hf-key">' + escapeHtml(label) + ' <select disabled>' + options.map((option) => '<option>' + escapeHtml(option) + '</option>').join('') + '</select></label>';
}
function figure(name, controls, drawing, detail) {
  return '<figure class="hf-figure" data-hf="' + name + '">' + (controls ? '<div class="hf-controls">' + controls + '</div>' : '') +
    '<div class="hf-drawing">' + drawing + '</div>' + (detail ? '<p class="hf-detail" aria-live="polite">' + detail + '</p>' : '') + '</figure>';
}
/* items: [clase de color (hf-t, hf-s, hf-d), texto]. */
function legend(items) {
  return '<ul class="hf-legend">' + items.map(([cls, text]) => '<li class="' + cls + '">' + escapeHtml(text) + '</li>').join('') + '</ul>';
}

/* Los numeros romanos de grado (I, IIm, V7, VII°, ♭VII...) dentro de parrafos y listas van en bordo (.degree).
   Solo se tocan los nodos de texto de <p> y <li>: los marcadores %%...%% y las etiquetas quedan como estan. */
const DEGREE = /(?<![\p{L}\p{N}])[♭♯]?(?:VII|VI|IV|V|III|II|I)(?:m7♭5|maj7|m7|°7|m|°|ø|\+|7)?(?![\p{L}\p{N}])/gu;
function markDegrees(html) {
  return html.replace(/<(p|li)\b[^>]*>[\s\S]*?<\/\1>/g, (block) => block.split(/(<[^>]+>|%%[^%]*%%)/).map((part) =>
    part.startsWith('<') || part.startsWith('%%') ? part : part.replace(DEGREE, '<span class="degree">$&</span>')).join(''));
}

/* body.<locale>.html de `dir` con cada figura en su lugar; falla si falta alguna. */
function renderProse(dir, locale, figures) {
  let html = markDegrees(fs.readFileSync(path.join(dir, 'body.' + locale + '.html'), 'utf8'));
  Object.entries(figures).forEach(([name, figureHtml]) => {
    if (!html.includes('%%' + name + '%%')) throw new Error(dir + '/body.' + locale + '.html sin la figura ' + name);
    html = html.split('%%' + name + '%%').join(figureHtml);
  });
  return html.replace(/%%HREF:([\w-]+)%%/g, (_, key) => pagePath(key, locale));
}

/* Datos de las figuras y los scripts de /assets/ que las animan, en orden. */
function figureScripts(id, data, files) {
  return '<script type="application/json" id="' + id + '">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>' +
    files.map((file) => '<script src="/assets/' + file + '"></script>').join('');
}

module.exports = { markDegrees, SOLFEGE, escapeHtml, playButton, segmented, select, figure, legend, renderProse, figureScripts };
