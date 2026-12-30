'use strict';
/* article-giuliani-arpegios.js — Pagina «Los 120 arpegios de Giuliani» (Op. 1, parte 1: ejercicios para la mano derecha).
   Cada ejercicio publicado es un PDF y un MusicXML en downloads/giuliani-arpegios (salida de
   scripts/giuliani-arpegios/build.py) mas un SVG de vista previa y las paginas SVG del modal en
   src/site/articles/giuliani-arpegios. La pagina lista las que existen, en orden numerico: publicar una
   nueva es agregar sus archivos. Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const FOLDER = 'giuliani-arpegios';
const SCORE_PREFIX = 'arpeggio-';
const AUTHOR = 'Mauro Giuliani';
const DOWNLOADS_DIR = path.join(ROOT, 'downloads', FOLDER);

/* [{number, base, pdf}] de las lecciones con PDF, MusicXML y vista previa. */
function publishedPieces() {
  if (!fs.existsSync(DOWNLOADS_DIR)) return [];
  return fs.readdirSync(DOWNLOADS_DIR)
    .map((file) => file.match(/^(Arpeggio Exercise (\d+) - Mauro Giuliani)\.pdf$/))
    .filter(Boolean)
    .map((m) => ({ number: Number(m[2]), base: m[1], pdf: m[0] }))
    .filter((p) => hasFiles(FOLDER, SCORE_PREFIX, p))
    .sort((a, b) => a.number - b.number);
}

const EXERCISE_LABEL = { es: 'Ejercicio ', en: 'Exercise ', pt: 'Exercício ' };

function pieceName(piece, locale) {
  if (!EXERCISE_LABEL[locale]) throw new Error('Giuliani arpegios: falta la etiqueta ' + locale);
  return EXERCISE_LABEL[locale] + piece.number;
}

const collection = createScoreCollection({
  filesFolder: FOLDER, marks: 'giuliani-arpegios', idPrefix: 'giuliani-arpegios-score-', scorePrefix: SCORE_PREFIX,
  publishedPieces, pieceName, bodyDir: path.join(ROOT, 'src', 'site', 'articles', FOLDER), placeholder: '%%EXERCISES%%',
  navInKeys: true, collectionKey: 'articulo-arpegios-giuliani', composer: AUTHOR,
  /* Los 120 arpegios del Op. 1 (artGiulianiArpegiosLead), con su numero. */
  metadata: (piece) => ({ position: piece.number, opus: 1 }),
});

module.exports = { ...collection, AUTHOR };
