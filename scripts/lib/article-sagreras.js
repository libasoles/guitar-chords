'use strict';
/* article-sagreras.js — Paginas de Las lecciones de guitarra de Sagreras: «Primeras lecciones» (libro 1, el modulo
   mismo) y «Segundas lecciones» (libro 2, `.segundas`).
   Cada leccion publicada es un PDF y un MusicXML en downloads/<carpeta> (salida de scripts/sagreras/build.py o
   scripts/sagreras-segundas/build.py) mas un SVG de vista previa y las paginas SVG del modal en
   src/site/articles/<carpeta>. La pagina lista las que existen, en orden numerico: publicar una
   nueva es agregar sus archivos. */

const fs = require('fs');
const path = require('path');
const { modal, CLOSE_ICON } = require('./modal');
const { pagePath } = require('./slugs');
const { scoreNavigation } = require('./score-navigation');
const { escapeAttr, inlineScore, glyphDefs, DOWNLOAD_ICON } = require('./score-svg');
const { editorMarks } = require('./editor-marks');

const ROOT = path.join(__dirname, '..', '..');
const AUTHOR = 'Julio Salvador Sagreras';

/* `folder`: carpeta de downloads/ y de src/site/articles/; `marks`: coleccion de editor-marks.js; `idPrefix`: prefijo
   de los id de los modales; `prefix`: prefijo de las vistas SVG, distinto en cada libro porque el fingerprinting
   del build renombra los assets por su nombre de archivo, sin la carpeta. */
function createEdition({ folder, marks, idPrefix, prefix }) {
  const SCORE_PREFIX = prefix;
  const FOLDER = folder;
  const DOWNLOADS_DIR = path.join(ROOT, 'downloads', FOLDER);
  const PREVIEW_DIR = path.join(ROOT, 'src', 'site', 'articles', FOLDER);
  const ASSETS_URL = '/assets/articles/' + FOLDER + '/';
  const FULL_DIR = path.join(PREVIEW_DIR, 'full');

  /* [{number, base, pdf}] de las lecciones con PDF, MusicXML y vista previa. */
  function publishedPieces() {
    if (!fs.existsSync(DOWNLOADS_DIR)) return [];
    return fs.readdirSync(DOWNLOADS_DIR)
      .map((file) => file.match(/^(Lesson (\d+) - Julio Salvador Sagreras)\.pdf$/))
      .filter(Boolean)
      .map((m) => ({ number: Number(m[2]), base: m[1], pdf: m[0] }))
      .filter((p) => fs.existsSync(path.join(DOWNLOADS_DIR, p.base + '.musicxml')) &&
        fs.existsSync(path.join(PREVIEW_DIR, SCORE_PREFIX + String(p.number).padStart(2, '0') + '.svg')))
      .sort((a, b) => a.number - b.number);
  }

  function pieceName(piece, locale) {
    const label = { es: 'Lección ', en: 'Lesson ', pt: 'Lição ' }[locale];
    if (!label) throw new Error('article-sagreras: sin etiqueta de leccion para ' + locale);
    return label + piece.number;
  }

  function card(piece, locale, strings, sharedGlyphs, pieces) {
    const name = pieceName(piece, locale);
    const svg = fs.readFileSync(path.join(PREVIEW_DIR, SCORE_PREFIX + String(piece.number).padStart(2, '0') + '.svg'), 'utf8');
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

  /* Paginas de la partitura completa (full/lesson-NN-pP.svg, ver build.py) como <img> perezosas: dentro del
     modal cerrado (display: none) el navegador no las pide hasta que se abre. */
  function pageFiles(piece) {
    const prefix = SCORE_PREFIX + String(piece.number).padStart(2, '0') + '-p';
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
    return '<div class="modal-pages">' + editorMarks(marks, piece.number, strings) + pages.join('') + '</div>' +
      '<div class="modal-footer"><div class="modal-keys">' +
      scoreNavigation(pieces, piece, idPrefix, pieceName, locale, { mobile: true }) + '</div><a class="modal-download" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' +
      DOWNLOAD_ICON + '<span>' + strings.artPreludesDownload + '</span></a></div>';
  }

  /* Solo las tarjetas de las piezas indicadas (pagina de favoritas), sin la prosa del articulo. */
  function renderCards(locale, strings, numbers) {
    const sharedGlyphs = new Map();
    const pieces = publishedPieces().filter((p) => numbers.includes(p.number));
    const cards = pieces.map((p) => card(p, locale, strings, sharedGlyphs, pieces)).join('');
    return glyphDefs(sharedGlyphs) + '<div class="prelude-grid">' + cards + '</div>';
  }

  function renderBody(locale, strings) {
    const prose = fs.readFileSync(path.join(PREVIEW_DIR, 'body.' + locale + '.html'), 'utf8');
    const sharedGlyphs = new Map();
    const pieces = publishedPieces();
    const cards = pieces.map((p) => card(p, locale, strings, sharedGlyphs, pieces)).join('');
    const grid = glyphDefs(sharedGlyphs) + '<div class="prelude-grid">' + cards + '</div>';
    return prose.split('%%LESSONS%%').join(grid);
  }

  /* Archivos que el build copia a dist/site/assets/articles/<carpeta>/. */
  function pdfFiles() {
    return publishedPieces().map((p) => ({ src: path.join(DOWNLOADS_DIR, p.pdf), name: p.pdf }));
  }

  /* Paginas SVG de la partitura completa, que el build copia a .../<carpeta>/full/. */
  function pageSvgFiles() {
    return publishedPieces().flatMap((p) => pageFiles(p).map((name) => ({ src: path.join(FULL_DIR, name), name })));
  }

  /* Imagen de la tarjeta del indice: la vista previa de la primera pieza. */
  function cardImage() {
    const first = publishedPieces()[0];
    const name = SCORE_PREFIX + String(first.number).padStart(2, '0') + '.svg';
    const src = path.join(PREVIEW_DIR, name);
    const [, width, height] = fs.readFileSync(src, 'utf8').slice(0, 200).match(/viewBox="0 0 (\d+) (\d+)"/);
    return { src, name, url: ASSETS_URL + name, size: [684, Math.round(684 * height / width)] };
  }

  return { publishedPieces, renderCards, renderBody, pdfFiles, pageSvgFiles, cardImage, DOWNLOADS_DIR, PREVIEW_DIR, SCORE_PREFIX, AUTHOR };
}

const primeras = createEdition({ folder: 'sagreras-lecciones', marks: 'sagreras', idPrefix: 'sagreras-score-', prefix: 'lesson-' });
const segundas = createEdition({ folder: 'sagreras-segundas-lecciones', marks: 'sagreras-segundas', idPrefix: 'sagreras-segundas-score-', prefix: 'second-lesson-' });

module.exports = { ...primeras, segundas };
