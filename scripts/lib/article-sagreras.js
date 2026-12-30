'use strict';
/* article-sagreras.js — Paginas de Las lecciones de guitarra de Sagreras: «Primeras lecciones» (libro 1, el modulo
   mismo) y «Segundas lecciones» (libro 2, `.segundas`).
   Cada leccion publicada es un PDF y un MusicXML en downloads/<carpeta> (salida de scripts/sagreras/build.py o
   scripts/sagreras-segundas/build.py) mas un SVG de vista previa y las paginas SVG del modal en
   src/site/articles/<carpeta>. La pagina lista las que existen, en orden numerico: publicar una
   nueva es agregar sus archivos. Las tarjetas y el modal salen de score-collection.js. */

const fs = require('fs');
const path = require('path');
const { createScoreCollection, hasFiles, ROOT } = require('./score-collection');

const AUTHOR = 'Julio Salvador Sagreras';

/* `folder`: carpeta de downloads/ y de src/site/articles/; `marks`: coleccion de editor-marks.js; `idPrefix`: prefijo
   de los id de los modales; `prefix`: prefijo de las vistas SVG, distinto en cada libro porque el fingerprinting
   del build renombra los assets por su nombre de archivo, sin la carpeta. */
function createEdition({ folder, marks, idPrefix, prefix, collectionKey }) {
  const DOWNLOADS_DIR = path.join(ROOT, 'downloads', folder);

  /* [{number, base, pdf}] de las lecciones con PDF, MusicXML y vista previa. */
  function publishedPieces() {
    if (!fs.existsSync(DOWNLOADS_DIR)) return [];
    return fs.readdirSync(DOWNLOADS_DIR)
      .map((file) => file.match(/^(Lesson (\d+) - Julio Salvador Sagreras)\.pdf$/))
      .filter(Boolean)
      .map((m) => ({ number: Number(m[2]), base: m[1], pdf: m[0] }))
      .filter((p) => hasFiles(folder, prefix, p))
      .sort((a, b) => a.number - b.number);
  }

  function pieceName(piece, locale) {
    const label = { es: 'Lección ', en: 'Lesson ', pt: 'Lição ' }[locale];
    if (!label) throw new Error('article-sagreras: sin etiqueta de leccion para ' + locale);
    return label + piece.number;
  }

  const collection = createScoreCollection({
    filesFolder: folder, marks, idPrefix, scorePrefix: prefix, publishedPieces, pieceName,
    bodyDir: path.join(ROOT, 'src', 'site', 'articles', folder), placeholder: '%%LESSONS%%', navInKeys: true, navMobile: true,
    collectionKey, composer: AUTHOR, metadata: (piece) => ({ position: piece.number }),
  });
  return { ...collection, AUTHOR };
}

const primeras = createEdition({ folder: 'sagreras-lecciones', marks: 'sagreras', idPrefix: 'sagreras-score-', prefix: 'lesson-', collectionKey: 'articulo-lecciones-sagreras' });
const segundas = createEdition({ folder: 'sagreras-segundas-lecciones', marks: 'sagreras-segundas', idPrefix: 'sagreras-segundas-score-', prefix: 'second-lesson-', collectionKey: 'articulo-segundas-lecciones-sagreras' });

module.exports = { ...primeras, segundas };
