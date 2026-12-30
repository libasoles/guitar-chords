'use strict';
/* article-barrios.js — Pagina «Partituras de Barrios» (piezas didacticas de Agustin Barrios Mangore).
   Cada pieza publicada es un PDF y un MusicXML en downloads/barrios (salida de scripts/barrios/build.py) mas un SVG
   de vista previa y las paginas SVG del modal en src/site/articles/barrios. El catalogo y los nombres salen de
   scripts/barrios/pieces.json; la pagina lista las que tienen archivos, en el orden del catalogo.
   Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const FOLDER = 'barrios';
const SCORE_PREFIX = 'barrios-';
const AUTHOR = 'Agustín Barrios Mangoré';

const PIECES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', FOLDER, 'pieces.json'), 'utf8'));

/* es: titulos de Barrios; en: solo traduce la tonalidad; pt: titulos traducidos (pieces.json, campo pt). */
const TITLE_FIELD = { es: 'title', en: 'en', pt: 'pt' };
function pieceName(piece, locale) {
  const field = TITLE_FIELD[locale];
  if (!field) throw new Error('article-barrios: idioma sin titulos de piezas: ' + locale);
  return piece[field];
}

function fileBase(piece) {
  return piece.title + ' - ' + AUTHOR;
}

/* [{number, base, pdf, ...pieza}] de las piezas con PDF, MusicXML y vista previa, en orden numerico. */
function publishedPieces() {
  return Object.keys(PIECES)
    .map((key) => ({ number: Number(key), ...PIECES[key] }))
    .map((piece) => ({ ...piece, base: fileBase(piece), pdf: fileBase(piece) + '.pdf' }))
    .filter((p) => hasFiles(FOLDER, SCORE_PREFIX, p))
    .sort((a, b) => a.number - b.number);
}

const collection = createScoreCollection({
  filesFolder: FOLDER, marks: 'barrios', idPrefix: 'barrios-score-', scorePrefix: SCORE_PREFIX, publishedPieces, pieceName,
  bodyDir: path.join(ROOT, 'src', 'site', 'articles', FOLDER), placeholder: '%%PIECES%%',
  collectionKey: 'articulo-partituras-barrios', composer: AUTHOR,
});

module.exports = { ...collection, PIECES, AUTHOR };
