'use strict';
const { segundas } = require('../scripts/lib/article-sagreras');
const { run, checkCollection, checkLateralNav, checkPiecePage } = require('./articles-harness');

run('articles-sagreras-segundas', async (env) => {
  const published = segundas.publishedPieces();
  await checkCollection(env, {
    slug: 'articulo-segundas-lecciones-sagreras',
    published,
    collection: segundas,
    titles: (locale, published) => published.map((p) => new RegExp('^' + (locale === 'es' ? 'Lección ' : 'Lesson ') + p.number + '$')),
    firstSrc: new RegExp('/full/second-lesson-' + String(published[0].number).padStart(2, '0') + '-p1(?:\\.[a-f0-9]+)?\\.svg$'),
    steps: true,
    idPrefix: 'sagreras-segundas-score-',
    download: true,
  });
  await checkLateralNav(env, 'articulo-segundas-lecciones-sagreras');
  await checkPiecePage(env, segundas);
});
