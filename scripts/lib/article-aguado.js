'use strict';
/* article-aguado.js — Pagina «Partituras de Aguado» (Nuevo metodo para guitarra, 1843).
   Cada pieza publicada es un PDF y un MusicXML en downloads/aguado (salida de scripts/aguado/build.py) mas un SVG
   de vista previa y las paginas SVG del modal en src/site/articles/aguado. El catalogo y los nombres salen de
   scripts/aguado/pieces.json; la pagina lista las que tienen archivos, en el orden del catalogo.
   Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const FOLDER = 'aguado';
const SCORE_PREFIX = 'aguado-';
const AUTHOR = 'Dionisio Aguado';

const PIECES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', FOLDER, 'pieces.json'), 'utf8'));

const LABELS = {
  lesson: { en: 'Lesson', es: 'Lección', pt: 'Lição' },
  righthand: { en: 'Right Hand Exercises', es: 'Ejercicios de mano derecha', pt: 'Exercícios de mão direita' },
  study: { en: 'Study', es: 'Estudio', pt: 'Estudo' },
};

/* Campo de pieces.json con la forma de la pieza en cada idioma (`form` es la inglesa). */
const FORM_FIELD = { en: 'form', es: 'es', pt: 'pt' };

/* Titulo de la pieza: «Lesson 14: Waltz in G» / «Lección 14: Vals en Sol» / «Lição 14: Valsa em Sol» (el /Title del PDF es el ingles). */
function pieceName(piece, locale) {
  const label = LABELS[piece.kind][locale];
  const field = FORM_FIELD[locale];
  if (!label || !field) throw new Error('article-aguado: idioma sin etiquetas: ' + locale);
  const base = label + ' ' + piece.n;
  if (!piece.form) return base;
  if (!piece[field]) throw new Error('article-aguado: falta ' + field + ' en pieces.json para ' + base);
  return base + ': ' + piece[field];
}

function fileBase(piece) {
  return pieceName(piece, 'en').replace(': ', ' - ') + ' - ' + AUTHOR;
}

/* Orden en la pagina: lecciones por numero, luego ejercicios de mano derecha y estudios por numero. La clave del
   catalogo solo da el nombre de los archivos (aguado-NN), asi una leccion nueva puede ir antes de las ya publicadas. */
const KIND_ORDER = { lesson: 0, righthand: 1, study: 2 };

function pageOrder(a, b) {
  return KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || parseInt(a.n, 10) - parseInt(b.n, 10);
}

/* [{number, base, pdf, ...pieza}] de las piezas con PDF, MusicXML y vista previa, en el orden de la pagina. */
function publishedPieces() {
  return Object.keys(PIECES)
    .map((key) => ({ number: Number(key), ...PIECES[key] }))
    .map((piece) => ({ ...piece, base: fileBase(piece), pdf: fileBase(piece) + '.pdf' }))
    .filter((p) => hasFiles(FOLDER, SCORE_PREFIX, p))
    .sort(pageOrder);
}

const collection = createScoreCollection({
  filesFolder: FOLDER, marks: 'aguado', idPrefix: 'aguado-score-', scorePrefix: SCORE_PREFIX, publishedPieces, pieceName,
  bodyDir: path.join(ROOT, 'src', 'site', 'articles', FOLDER), placeholder: '%%PIECES%%',
  collectionKey: 'articulo-partituras-aguado', composer: AUTHOR,
});

module.exports = { ...collection, PIECES, AUTHOR };
