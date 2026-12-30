'use strict';
/* article-sor-collection.js — Pagina de una coleccion de partituras de Sor (lecciones del Op. 60, estudios de los
   Op. 6 y Op. 35). Cada pieza publicada es un PDF y un MusicXML en downloads/<carpeta> (salida de scripts/sor/build.py)
   mas un SVG de vista previa y las paginas SVG del modal en src/site/articles/<carpeta>. El catalogo y los nombres
   salen de scripts/sor/<catalogo>.json; la pagina lista las que tienen archivos, en el orden del catalogo.
   Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const AUTHOR = 'Fernando Sor';

/* options: folder (downloads, vistas y assets), catalog (JSON de scripts/sor), prefix (de los archivos de vista),
   opus: filtro opcional del catalogo; bodyFolder: prosa independiente con los mismos assets; collectionKey: clave de
   slugs.js de la pagina; catalogOpus: opus de todo el catalogo cuando sus piezas no lo traen (lecciones: Op. 60).
   pieceName(piece, locale): titulo de la pieza en cada idioma (el ingles fija los nombres de archivo). */
function createSorCollection({ folder, catalog, prefix, pieceName, opus, bodyFolder = folder, collectionKey, catalogOpus }) {
  const PIECES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'sor', catalog), 'utf8'));

  function fileBase(piece) {
    return pieceName(piece, 'en').replace(': ', ' - ') + ' - ' + AUTHOR;
  }

  /* [{number, base, pdf, ...pieza}] de las piezas con PDF, MusicXML y vista previa, en orden numerico. */
  function publishedPieces() {
    return Object.keys(PIECES)
      .map((key) => ({ number: Number(key), ...PIECES[key] }))
      .filter((piece) => opus === undefined || piece.opus === opus)
      .map((piece) => ({ ...piece, base: fileBase(piece), pdf: fileBase(piece) + '.pdf' }))
      .filter((p) => hasFiles(folder, prefix, p))
      .sort((a, b) => a.number - b.number);
  }

  const collection = createScoreCollection({
    filesFolder: folder, marks: folder, idPrefix: prefix + 'score-', scorePrefix: prefix, publishedPieces, pieceName,
    bodyDir: path.join(ROOT, 'src', 'site', 'articles', bodyFolder), placeholder: '%%PIECES%%',
    collectionKey, composer: AUTHOR,
    metadata: (piece) => ({ position: Number(piece.n), opus: piece.opus || catalogOpus }),
  });
  return { ...collection, PIECES, AUTHOR };
}

module.exports = { createSorCollection };
