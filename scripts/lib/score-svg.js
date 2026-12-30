'use strict';
/* score-svg.js — Vistas previas de partitura de las tarjetas de las colecciones (score-collection.js).
   Cada vista previa de Verovio lleva metadatos, ids y estilos que no hacen falta: se quitan, y lo que se ve (glifos y
   las reglas de estilo necesarias) queda dentro del propio SVG, que la pagina carga como <img>. Antes iban en linea
   con los glifos compartidos en la pagina, y la coleccion mas grande pesaba 3,8 MB de HTML. */

const GLYPH_SUFFIX = /(E[0-9A-F]{3,4})-[a-z0-9]{6,9}/g;

/* Verovio's textual directions inherit bold/italic styles and may contain their
   own font attributes. Normalize the text itself before slimming previews or
   publishing standalone SVGs, so both use the same engraving-unit size. */
function normalizeScoreDirections(svg) {
  return svg.replace(/<g\b[^>]*\bclass="(?:dir|tempo)"[^>]*>[\s\S]*?<\/g>/g, (group) =>
    group.replace(/<(?:text|tspan)\b[^>]*>/g, (tag) => {
      const sized = /\bfont-size="(?!0(?:px)?")[^"]+"/.test(tag);
      return tag
        .replace(/\sfont-(?:family|weight|style)="[^"]*"/g, '')
        .replace(/\bfont-size="(?!0(?:px)?")[^"]+"/g, 'font-size="270px"')
        .replace(/>$/, ' font-family="Georgia, Times New Roman, serif" font-weight="normal" font-style="normal"' +
          (!sized && !/\bfont-size=/.test(tag) && tag.startsWith('<text') ? ' font-size="270px"' : '') + '>');
    }));
}

function escapeAttr(text) {
  return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function slimScore(svg, sharedGlyphs) {
  return svg
    .replace(GLYPH_SUFFIX, '$1')
    .replace(/<desc>[\s\S]*?<\/desc>/g, '')
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/g, '')
    .replace(/<style\b[\s\S]*?<\/style>/g, '')
    .replace(/<defs>([\s\S]*?)<\/defs>/g, function (_, body) {
      for (const glyph of body.matchAll(/<g id="(E[0-9A-F]{3,4})">[\s\S]*?<\/g>/g)) {
        sharedGlyphs.set(glyph[1], glyph[0].replace(/>\s+</g, '><'));
      }
      return '';
    })
    .replace(/ data-class="[^"]*"/g, '')
    .replace(/ class="(?!(?:fing|tabDurSym|tabRhythm)")[^"]*"/g, '')
    .replace(/ overflow="visible"/g, '')
    .replace(/ id="[a-z0-9]{6,9}"/g, '');
}

/* La misma vista previa como archivo propio, para un <img>: lleva sus glifos y, en un <style>, las reglas que
   11-articles.css aplica a la vista en linea (.example-card .score-svg). El color de los trazos es el del <svg> interno
   de Verovio (color="black"), igual que en linea. Memorizada: cada vista sale en varias paginas e idiomas. */
const standaloneCache = new Map();
const STANDALONE_STYLE = '<style>g.tabDurSym,g.tabRhythm{display:none}g.fing{font-weight:bold}' +
  'ellipse,path,polygon,polyline,rect{stroke:currentColor}</style>';
function standaloneScore(svg) {
  if (standaloneCache.has(svg)) return standaloneCache.get(svg);
  const glyphs = new Map();
  const out = slimScore(normalizeScoreDirections(svg), glyphs)
    .trim()
    .replace(/>\s+</g, '><')
    .replace(/^<svg\b([^>]*)>/, (_, attrs) => '<svg' + attrs + '>' + STANDALONE_STYLE + '<defs>' + Array.from(glyphs.values()).join('') + '</defs>');
  standaloneCache.set(svg, out);
  return out;
}

const DOWNLOAD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>';

module.exports = { escapeAttr, standaloneScore, DOWNLOAD_ICON, normalizeScoreDirections };
