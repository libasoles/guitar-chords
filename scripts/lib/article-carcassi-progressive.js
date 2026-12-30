'use strict';
/* article-carcassi-progressive.js — Pagina «Piezas progresivas de Carcassi» (Tercera Parte del Metodo, Op. 59).
   Cada pieza publicada es un PDF y un MusicXML en downloads/carcassi-progresivas (salida de
   scripts/carcassi-progresivas/build.py) mas un SVG de vista previa y las paginas SVG del modal en
   src/site/articles/carcassi-progresivas. La pagina lista las que existen, en orden numerico: publicar una
   nueva es agregar sus archivos. Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const FOLDER = 'carcassi-progresivas';
const DOWNLOADS_DIR = path.join(ROOT, 'downloads', FOLDER);
const SCORE_PREFIX = 'progressive-';

const PIECES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'carcassi-progresivas', 'pieces.json'), 'utf8'));

/* [{number, base, form, pdf}] de todas las piezas con PDF, MusicXML y vista previa, valses incluidos. */
function allPublishedPieces() {
  if (!fs.existsSync(DOWNLOADS_DIR)) return [];
  return fs.readdirSync(DOWNLOADS_DIR)
    .map((file) => file.match(/^(Progressive Piece (\d+) - (.+) - Matteo Carcassi)\.pdf$/))
    .filter(Boolean)
    .map((m) => ({ number: Number(m[2]), base: m[1], form: m[3], pdf: m[0] }))
    .filter((p) => hasFiles(FOLDER, SCORE_PREFIX, p))
    .sort((a, b) => a.number - b.number);
}

/* Los valses (con "key" en pieces.json) se listan en su propia pagina (article-carcassi-preludes.js, `waltzes`) con estos
   mismos archivos; esta pagina muestra las demas piezas. */
const isWaltz = (piece) => 'key' in PIECES[piece.number];
const publishedPieces = () => allPublishedPieces().filter((p) => !isWaltz(p));
const publishedWaltzes = () => allPublishedPieces().filter(isWaltz);

/* Prefijo y forma de cada pieza por idioma; las formas en es y pt salen de pieces.json. */
const PIECE_WORD = { es: 'Pieza', en: 'Piece', pt: 'Peça' };

function pieceName(piece, locale) {
  if (!(locale in PIECE_WORD)) throw new Error('article-carcassi-progressive: idioma sin nombres de pieza: ' + locale);
  const form = locale === 'en' ? piece.form : PIECES[piece.number][locale];
  if (!form) throw new Error('article-carcassi-progressive: la pieza ' + piece.number + ' no tiene forma en ' + locale);
  return PIECE_WORD[locale] + ' ' + piece.number + ': ' + form;
}

const collection = createScoreCollection({
  filesFolder: FOLDER, marks: 'carcassi-progresivas', idPrefix: 'progressive-score-', scorePrefix: SCORE_PREFIX,
  publishedPieces, pieceName, bodyDir: path.join(ROOT, 'src', 'site', 'articles', FOLDER), placeholder: '%%PIECES%%',
  collectionKey: 'articulo-piezas-progresivas-carcassi', composer: 'Matteo Carcassi',
  /* Tercera Parte del Metodo, Op. 59 (artProgressiveLead); el numero es el del libro. */
  metadata: (piece) => ({ position: piece.number, opus: 59 }),
});

module.exports = { ...collection, publishedWaltzes, allPublishedPieces, PIECES };
