'use strict';
/* score-collection.js — Tarjetas, modal de partitura completa y paginas propias de las piezas de una coleccion de
   partituras (Carcassi, Sor, Aguado, Sagreras, Barrios, Giuliani). Cada pieza publicada es un PDF y un MusicXML en
   downloads/<filesFolder> mas un SVG de vista previa (<scorePrefix>NN.svg) y las paginas SVG del modal
   (full/<scorePrefix>NN-pP.svg) en src/site/articles/<filesFolder>. Cada modulo article-*.js describe su coleccion y
   este arma el HTML.

   Cada pieza tiene ademas su propia pagina, /<coleccion>/<pieza> (slugs.js, registerPiecePage): el mismo visor ya
   abierto, sin popover y con solo esa partitura. En la coleccion, el titulo de la tarjeta, los chevrons y los botones
   de tonalidad son enlaces a esas paginas que el script de la coleccion (MODAL_SCRIPT en build-site.js) convierte en
   un cambio de modal, como antes; sin JS llevan a la pagina de la pieza.

   config:
     filesFolder  carpeta de downloads/, de src/site/articles/ y de assets/articles/
     marks        coleccion de editor-marks.js
     collectionKey clave de slugs.js de la pagina de la coleccion
     bodyDir      carpeta de la prosa (body.<idioma>.html); placeholder: marcador de la grilla en la prosa
     idPrefix     prefijo de los id de los modales (unico en la pagina de favoritas)
     scorePrefix  prefijo de los archivos de vista previa y de pagina
     publishedPieces() -> [{number, pdf, ...}] en el orden de la pagina
     pieceName(piece, locale)
     navInKeys    los chevrons van dentro de .modal-keys; navMobile: tambien se ven en el telefono (Sagreras)
     keyButtons(piece, all, locale, strings, link) -> HTML de .modal-keys (preludios: relativa y dominante);
                  link(target) -> {id, url} del enlace a otra pieza
     cardImageSize la imagen del indice lleva tamano
     composer     nombre del compositor; editor: revisor de la edicion, si la coleccion es una edicion revisada
     metadata(piece) -> {position, opus, musicalKey}: solo los datos que el catalogo trae de verdad */

const fs = require('fs');
const path = require('path');
const { modal, CLOSE_ICON } = require('./modal');
const { pagePath, registerPiecePage, slugify } = require('./slugs');
const { LOCALE_CODES } = require('./locales');
const { scoreNavigation } = require('./score-navigation');
const { escapeAttr, standaloneScore, DOWNLOAD_ICON } = require('./score-svg');
const { editorMarks } = require('./editor-marks');

const ROOT = path.join(__dirname, '..', '..');

/* Las primeras tarjetas se ven al abrir la pagina: se piden enseguida; el resto, al acercarse al scroll. */
const EAGER_CARDS = 4;

function createScoreCollection(config) {
  const { filesFolder, marks, bodyDir, placeholder, idPrefix, scorePrefix, publishedPieces, pieceName, collectionKey } = config;
  const DOWNLOADS_DIR = path.join(ROOT, 'downloads', filesFolder);
  const PREVIEW_DIR = path.join(ROOT, 'src', 'site', 'articles', filesFolder);
  const ASSETS_URL = '/assets/articles/' + filesFolder + '/';
  const FULL_DIR = path.join(PREVIEW_DIR, 'full');

  const previewFile = (piece) => scorePrefix + String(piece.number).padStart(2, '0') + '.svg';
  /* Vista previa de la tarjeta como archivo propio (assets/articles/<filesFolder>/cards/): la pagina de la coleccion
     no la lleva en linea. El nombre no repite el de la vista previa original (el fingerprinting va por nombre). */
  const cardFile = (piece) => previewFile(piece).replace(/\.svg$/, '-card.svg');

  /* Clave de slugs.js de la pagina de la pieza; el slug sale del titulo en cada idioma. */
  function pieceKey(piece) {
    const slugs = {};
    LOCALE_CODES.forEach((code) => { slugs[code] = slugify(pieceName(piece, code), code); });
    return registerPiecePage(collectionKey, slugs);
  }
  const pieceUrl = (piece, locale) => pagePath(pieceKey(piece), locale);
  const pdfUrl = (piece) => ASSETS_URL + encodeURIComponent(piece.pdf);

  function card(piece, locale, strings, pieces, index) {
    const name = pieceName(piece, locale);
    const svg = standaloneScore(fs.readFileSync(path.join(PREVIEW_DIR, previewFile(piece)), 'utf8'));
    const [, width, height] = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    const id = idPrefix + piece.number;
    const href = pdfUrl(piece);
    const download = '<a class="example-download" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' + strings.artPreludesDownload + '</a>';
    /* El titulo es el enlace que abre la partitura completa en un modal; su ::after cubre toda la tarjeta.
       El enlace de descarga del pie queda por encima. */
    return '<article class="example-card prelude-card">' +
      '<h2 class="prelude-card-title">' + editorMarks(marks, piece.number, strings) + '<a class="prelude-open" href="' + escapeAttr(pieceUrl(piece, locale)) + '" data-score="' + id + '" aria-haspopup="dialog" ' +
        'aria-label="' + escapeAttr(strings.artPreludesView + ' ' + name) + '">' + name + '</a>' +
        '<a class="prelude-pdf-link" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' + name + '</a></h2>' +
      '<img class="score-svg" src="' + ASSETS_URL + 'cards/' + cardFile(piece) + '" width="' + width + '" height="' + height + '"' +
        (index < EAGER_CARDS ? '' : ' loading="lazy"') + ' decoding="async" alt="' + escapeAttr(strings.artPreludesAltPrefix + ' ' + name) + '">' +
      download +
      viewer(piece, locale, strings, pieces) +
      '</article>';
  }

  /* El visor de la partitura completa: modal de la coleccion o, con `standalone`, la pagina propia de la pieza. */
  function viewer(piece, locale, strings, pieces, standalone = false) {
    const name = pieceName(piece, locale);
    return modal({
      id: idPrefix + piece.number, label: name, closeLabel: strings.artArpeggiosClose, className: 'modal-full', closeContent: CLOSE_ICON,
      locale, strings, logoHref: pagePath('articulos', locale), url: pieceUrl(piece, locale),
      standalone, closeHref: pagePath(collectionKey, locale),
      content: fullScore(piece, name, pdfUrl(piece), strings, pieces, locale),
    });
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
    const navigation = scoreNavigation(pieces, piece, idPrefix, pieceName, locale,
      { mobile: Boolean(config.navMobile), href: (target) => pieceUrl(target, locale) });
    const link = (target) => ({ id: idPrefix + target.number, url: pieceUrl(target, locale) });
    /* El boton azul de descarga va en un pie fijo, como el de Partitura y tablatura. */
    const footer = config.navInKeys
      ? '<div class="modal-keys">' + navigation + '</div>'
      : navigation + '<div class="modal-keys">' + (config.keyButtons ? config.keyButtons(piece, pieces, locale, strings, link) : '') + '</div>';
    return '<div class="modal-pages">' + editorMarks(marks, piece.number, strings) + pages.join('') + '</div>' +
      '<div class="modal-footer">' + footer + '<a class="modal-download" href="' + href + '" download="' + escapeAttr(piece.pdf) + '">' +
      DOWNLOAD_ICON + '<span>' + strings.artPreludesDownload + '</span></a></div>';
  }

  function renderGrid(locale, strings, pieces) {
    const cards = pieces.map((p, i) => card(p, locale, strings, pieces, i)).join('');
    return '<div class="prelude-grid">' + cards + '</div>';
  }

  /* Solo las tarjetas de las piezas indicadas (pagina de favoritas), sin la prosa del articulo. Enlazan a las paginas
     de las piezas en su coleccion: las favoritas no tienen paginas propias. */
  function renderCards(locale, strings, numbers) {
    return renderGrid(locale, strings, publishedPieces().filter((p) => numbers.includes(p.number)));
  }

  function renderBody(locale, strings) {
    const prose = fs.readFileSync(path.join(bodyDir, 'body.' + locale + '.html'), 'utf8');
    return prose.split(placeholder).join(renderGrid(locale, strings, publishedPieces()));
  }

  /* Las paginas propias de las piezas en un idioma: [{key, piece, name, url, html}], `html` es el visor. Los
     chevrons recorren la coleccion completa, como en su pagina. */
  function piecePages(locale, strings) {
    const pieces = publishedPieces();
    return pieces.map((piece) => ({
      key: pieceKey(piece), piece, name: pieceName(piece, locale), url: pieceUrl(piece, locale),
      html: viewer(piece, locale, strings, pieces, true),
    }));
  }

  /* Datos de schema.org de la pieza (MusicComposition, structured-data.js), sin nada que el repo no traiga. */
  function composition(piece, locale) {
    const meta = config.metadata ? config.metadata(piece) : {};
    return {
      name: pieceName(piece, locale), url: pieceUrl(piece, locale), composer: config.composer, editor: config.editor,
      position: meta.position, opus: meta.opus, musicalKey: meta.musicalKey,
      pdf: pdfUrl(piece), musicxml: ASSETS_URL + encodeURIComponent(piece.pdf.replace(/\.pdf$/, '.musicxml')),
    };
  }

  /* Archivos que el build copia a dist/site/assets/articles/<filesFolder>/. */
  function pdfFiles() {
    return publishedPieces().map((p) => ({ src: path.join(DOWNLOADS_DIR, p.pdf), name: p.pdf }));
  }

  /* Paginas SVG de la partitura completa, que el build copia a .../<filesFolder>/full/. */
  function pageSvgFiles() {
    return publishedPieces().flatMap((p) => pageFiles(p).map((name) => ({ src: path.join(FULL_DIR, name), name })));
  }

  /* Vistas previas de las tarjetas, que el build escribe en .../<filesFolder>/cards/. */
  function cardSvgFiles() {
    return publishedPieces().map((p) => ({
      name: cardFile(p), content: standaloneScore(fs.readFileSync(path.join(PREVIEW_DIR, previewFile(p)), 'utf8')),
    }));
  }

  /* Imagen de la tarjeta del indice: la vista previa de la primera pieza. */
  function cardImage() {
    const name = previewFile(publishedPieces()[0]);
    const src = path.join(PREVIEW_DIR, name);
    if (config.cardImageSize === false) return { src, name, url: ASSETS_URL + name };
    const [, width, height] = fs.readFileSync(src, 'utf8').slice(0, 200).match(/viewBox="0 0 (\d+) (\d+)"/);
    return { src, name, url: ASSETS_URL + name, size: [684, Math.round(684 * height / width)] };
  }

  return {
    publishedPieces, renderCards, renderBody, piecePages, composition, pdfFiles, pageSvgFiles, cardSvgFiles, cardImage,
    pieceName, pieceKey, pieceUrl, collectionKey, DOWNLOADS_DIR, PREVIEW_DIR, SCORE_PREFIX: scorePrefix,
  };
}

/* Archivos en downloads/<folder> con PDF, MusicXML y vista previa: el filtro comun de publishedPieces. */
function hasFiles(folder, scorePrefix, piece) {
  const downloads = path.join(ROOT, 'downloads', folder);
  return fs.existsSync(path.join(downloads, piece.pdf)) &&
    fs.existsSync(path.join(downloads, piece.pdf.replace(/\.pdf$/, '.musicxml'))) &&
    fs.existsSync(path.join(ROOT, 'src', 'site', 'articles', folder, scorePrefix + String(piece.number).padStart(2, '0') + '.svg'));
}

module.exports = { createScoreCollection, hasFiles, ROOT };
