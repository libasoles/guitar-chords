'use strict';
/* article-giuliani.js — Pagina «24 Esercizi, Op. 48 de Giuliani» (estudios de Mauro Giuliani).
   Cada pieza publicada es un PDF y un MusicXML en downloads/giuliani (salida de scripts/giuliani/build.py) mas un SVG
   de vista previa y las paginas SVG del modal en src/site/articles/giuliani. El catalogo y los nombres salen de
   scripts/giuliani/pieces.json; la pagina lista las que tienen archivos, en el orden del catalogo.
   Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const FOLDER = 'giuliani';
const SCORE_PREFIX = 'giuliani-';
const AUTHOR = 'Mauro Giuliani';

const PIECES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', FOLDER, 'pieces.json'), 'utf8'));

/* Estudio N en espanol, Study N en ingles, Estudo N en portugues. */
const NAME_FIELD = { es: 'title', en: 'en', pt: 'pt' };

function pieceName(piece, locale) {
  const field = NAME_FIELD[locale];
  if (!field || !piece[field]) throw new Error('Giuliani: falta el nombre ' + locale + ' de la pieza ' + piece.number);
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
  filesFolder: FOLDER, marks: 'giuliani', idPrefix: 'giuliani-score-', scorePrefix: SCORE_PREFIX, publishedPieces, pieceName,
  bodyDir: path.join(ROOT, 'src', 'site', 'articles', FOLDER), placeholder: '%%PIECES%%',
  collectionKey: 'articulo-estudios-giuliani', composer: AUTHOR,
  /* Los 24 Esercizi, Op. 48 (artGiulianiLead); el numero es el del titulo («Estudio N»). */
  metadata: (piece) => ({ position: Number(piece.title.match(/^Estudio (\d+)$/)[1]), opus: 48 }),
});

module.exports = { ...collection, PIECES, AUTHOR };
