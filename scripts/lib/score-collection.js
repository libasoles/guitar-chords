'use strict';
/* score-collection.js — Tarjetas y modal de partitura completa de una coleccion de partituras (Carcassi, Sor, Aguado,
   Sagreras, Barrios, Giuliani). Cada pieza publicada es un PDF y un MusicXML en downloads/<filesFolder> mas un SVG de
   vista previa (<scorePrefix>NN.svg) y las paginas SVG del modal (full/<scorePrefix>NN-pP.svg) en
   src/site/articles/<filesFolder>. Cada modulo article-*.js describe su coleccion y este arma el HTML.

   config:
     filesFolder  carpeta de downloads/, de src/site/articles/ y de assets/articles/
     marks        coleccion de editor-marks.js
     bodyDir      carpeta de la prosa (body.<idioma>.html); placeholder: marcador de la grilla en la prosa
     idPrefix     prefijo de los id de los modales (unico en la pagina de favoritas)
     scorePrefix  prefijo de los archivos de vista previa y de pagina
     publishedPieces() -> [{number, pdf, ...}] en el orden de la pagina
     pieceName(piece, locale)
     navInKeys    los chevrons van dentro de .modal-keys; navMobile: tambien se ven en el telefono (Sagreras)
     keyButtons(piece, all, locale, strings) -> HTML de .modal-keys (preludios: relativa y dominante)
     gridSuffix   HTML tras la grilla
     cardImageSize la imagen del indice lleva tamano */

const fs = require('fs');
const path = require('path');
const { modal, CLOSE_ICON } = require('./modal');
const { pagePath } = require('./slugs');
const { scoreNavigation } = require('./score-navigation');
const { escapeAttr, inlineScore, glyphDefs, DOWNLOAD_ICON } = require('./score-svg');
const { editorMarks } = require('./editor-marks');

const ROOT = path.join(__dirname, '..', '..');

function createScoreCollection(config) {
  const { filesFolder, marks, bodyDir, placeholder, idPrefix, scorePrefix, publishedPieces, pieceName } = config;
  const DOWNLOADS_DIR = path.join(ROOT, 'downloads', filesFolder);
  const PREVIEW_DIR = path.join(ROOT, 'src', 'site', 'articles', filesFolder);
  const ASSETS_URL = '/assets/articles/' + filesFolder + '/';
  const FULL_DIR = path.join(PREVIEW_DIR, 'full');

  const previewFile = (piece) => scorePrefix + String(piece.number).padStart(2, '0') + '.svg';

  function card(piece, locale, strings, sharedGlyphs, pieces) {
    const name = pieceName(piece, locale);
    const svg = fs.readFileSync(path.join(PREVIEW_DIR, previewFile(piece)), 'utf8');
    const id = idPrefix + piece.number;
    const href = ASSETS_URL + encodeURIComponent(piece.pdf);
    const download = '<a class="example-download" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' + strings.artPreludesDownload + '</a>';
    /* El titulo es el boton que abre la partitura completa en un modal; su ::after cubre toda la tarjeta.
       El enlace de descarga del pie queda por encima. */
    return '<article class="example-card prelude-card">' +
      '<h2 class="prelude-card-title">' + editorMarks(marks, piece.number, strings) + '<button type="button" class="prelude-open" popovertarget="' + id + '" aria-haspopup="dialog" ' +
        'aria-label="' + escapeAttr(strings.artPreludesView + ' ' + name) + '">' + name + '</button>' +
        '<a class="prelude-pdf-link" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' + name + '</a></h2>' +
      inlineScore(svg, strings.artPreludesAltPrefix + ' ' + name, sharedGlyphs) +
      download +
      modal({ id, label: name, closeLabel: strings.artArpeggiosClose, className: 'modal-full', closeContent: CLOSE_ICON, locale, strings, logoHref: pagePath('articulos', locale), content: fullScore(piece, name, href, strings, pieces, locale) }) +
      '</article>';
  }

  /* Paginas de la partitura completa como <img> perezosas: dentro del modal cerrado (display: none) el navegador no
     las pide hasta que se abre. width/height evitan saltos de layout. */
  function pageFiles(piece) {
    const prefix = scorePrefix + String(piece.number).padStart(2, '0') + '-p';
    return fs.existsSync(FULL_DIR)
      ? fs.readdirSync(FULL_DIR).filter((file) => file.startsWith(prefix) && file.endsWith('.svg'))
        .sort((a, b) => parseInt(a.slice(prefix.length), 10) - parseInt(b.slice(prefix.length), 10))
      : [];
  }

  function fullScore(piece, name, href, strings, pieces, locale) {
    const pages = pageFiles(piece).map((file, i, all) => {
      const head = fs.readFileSync(path.join(FULL_DIR, file), 'utf8').slice(0, 300);
      const [, width, height] = head.match(/<svg width="(\d+)(?:\.\d+)?px" height="(\d+)(?:\.\d+)?px"/);
      return '<img class="modal-page" src="' + ASSETS_URL + 'full/' + file + '" width="' + width + '" height="' + height +
        '" loading="lazy" decoding="async" alt="' + escapeAttr(name + (all.length > 1 ? ' (' + (i + 1) + '/' + all.length + ')' : '')) + '">';
    });
    const navigation = scoreNavigation(pieces, piece, idPrefix, pieceName, locale, config.navMobile ? { mobile: true } : undefined);
    /* El boton azul de descarga va en un pie fijo, como el de Partitura y tablatura. */
    const footer = config.navInKeys
      ? '<div class="modal-keys">' + navigation + '</div>'
      : navigation + '<div class="modal-keys">' + (config.keyButtons ? config.keyButtons(piece, pieces, locale, strings) : '') + '</div>';
    return '<div class="modal-pages">' + editorMarks(marks, piece.number, strings) + pages.join('') + '</div>' +
      '<div class="modal-footer">' + footer + '<a class="modal-download" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' +
      DOWNLOAD_ICON + '<span>' + strings.artPreludesDownload + '</span></a></div>';
  }

  function renderGrid(locale, strings, pieces) {
    const sharedGlyphs = new Map();
    const cards = pieces.map((p) => card(p, locale, strings, sharedGlyphs, pieces)).join('');
    return glyphDefs(sharedGlyphs) + '<div class="prelude-grid">' + cards + '</div>' + (config.gridSuffix || '');
  }

  /* Solo las tarjetas de las piezas indicadas (pagina de favoritas), sin la prosa del articulo. */
  function renderCards(locale, strings, numbers) {
    return renderGrid(locale, strings, publishedPieces().filter((p) => numbers.includes(p.number)));
  }

  function renderBody(locale, strings) {
    const prose = fs.readFileSync(path.join(bodyDir, 'body.' + locale + '.html'), 'utf8');
    return prose.split(placeholder).join(renderGrid(locale, strings, publishedPieces()));
  }

  /* Archivos que el build copia a dist/site/assets/articles/<filesFolder>/. */
  function pdfFiles() {
    return publishedPieces().map((p) => ({ src: path.join(DOWNLOADS_DIR, p.pdf), name: p.pdf }));
  }

  /* Paginas SVG de la partitura completa, que el build copia a .../<filesFolder>/full/. */
  function pageSvgFiles() {
    return publishedPieces().flatMap((p) => pageFiles(p).map((name) => ({ src: path.join(FULL_DIR, name), name })));
  }

  /* Imagen de la tarjeta del indice: la vista previa de la primera pieza. */
  function cardImage() {
    const name = previewFile(publishedPieces()[0]);
    const src = path.join(PREVIEW_DIR, name);
    if (config.cardImageSize === false) return { src, name, url: ASSETS_URL + name };
    const [, width, height] = fs.readFileSync(src, 'utf8').slice(0, 200).match(/viewBox="0 0 (\d+) (\d+)"/);
    return { src, name, url: ASSETS_URL + name, size: [684, Math.round(684 * height / width)] };
  }

  return { publishedPieces, renderCards, renderBody, pdfFiles, pageSvgFiles, cardImage, pieceName, DOWNLOADS_DIR, PREVIEW_DIR, SCORE_PREFIX: scorePrefix };
}

/* Archivos en downloads/<folder> con PDF, MusicXML y vista previa: el filtro comun de publishedPieces. */
function hasFiles(folder, scorePrefix, piece) {
  const downloads = path.join(ROOT, 'downloads', folder);
  return fs.existsSync(path.join(downloads, piece.pdf)) &&
    fs.existsSync(path.join(downloads, piece.pdf.replace(/\.pdf$/, '.musicxml'))) &&
    fs.existsSync(path.join(ROOT, 'src', 'site', 'articles', folder, scorePrefix + String(piece.number).padStart(2, '0') + '.svg'));
}

module.exports = { createScoreCollection, hasFiles, ROOT };
