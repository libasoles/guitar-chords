'use strict';
/* Old score links (the collection with the modal id in the hash, in every language, the favorites page and the URLs
   from before docs/adr/0003) land on the piece's own page: the collection never paints, the address bar shows the new
   URL and Back does not return to the old one. */
const assert = require('node:assert/strict');
const preludes = require('../scripts/lib/article-carcassi-preludes');
const sagreras = require('../scripts/lib/article-sagreras');
const sor = require('../scripts/lib/article-sor');
const { pagePath } = require('../scripts/lib/slugs');
const { run } = require('./articles-harness');

run('articles-old-links', async ({ base, context }) => {
  const prelude = preludes.publishedPreludes().find((p) => p.number === 8);
  const lesson = sagreras.publishedPieces()[4];
  const sorFavorite = sor.publishedPieces().find((p) => p.number === 5);
  const cases = [
    [pagePath('articulo-preludios-carcassi', 'es') + '#prelude-score-8', preludes.pieceUrl(prelude, 'es')],
    [pagePath('articulo-preludios-carcassi', 'en') + '#prelude-score-8', preludes.pieceUrl(prelude, 'en')],
    [pagePath('articulo-preludios-carcassi', 'pt') + '#prelude-score-8', preludes.pieceUrl(prelude, 'pt')],
    [pagePath('articulo-lecciones-sagreras', 'es') + '?x=1#sagreras-score-' + lesson.number, sagreras.pieceUrl(lesson, 'es')],
    [pagePath('articulo-favoritas', 'es') + '#sor-score-5', sor.pieceUrl(sorFavorite, 'es')],
    [pagePath('articulo-favoritas', 'en') + '#prelude-score-2', preludes.pieceUrl(preludes.publishedPreludes().find((p) => p.number === 2), 'en')],
    // Before docs/adr/0003 the collections lived under /articulos (their redirect page keeps the hash).
    ['/articulos/preludios-de-carcassi#prelude-score-8', preludes.pieceUrl(prelude, 'es')],
    ['/en/articles/sagreras-first-lessons#sagreras-score-' + lesson.number, sagreras.pieceUrl(lesson, 'en')],
  ];
  for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 800 }]) {
    const page = await context.newPage();
    await page.setViewportSize(viewport);
    // Every contentful paint, per document, survives the redirect in sessionStorage.
    await page.addInitScript(() => {
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => {
        if (entry.name === 'first-contentful-paint') sessionStorage.setItem('fcp:' + location.pathname, '1');
      })).observe({ type: 'paint', buffered: true });
    });
    for (const [oldUrl, newUrl] of cases) {
      await page.goto('about:blank');
      await page.goto(base + oldUrl);
      await page.waitForURL(base + newUrl);
      await page.locator('.modal-standalone img.modal-page').first().waitFor();
      await page.waitForFunction(() => performance.getEntriesByType('paint').some((e) => e.name === 'first-contentful-paint'));
      const painted = await page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith('fcp:')));
      assert.deepEqual(painted, ['fcp:' + newUrl], oldUrl + ': only the piece page paints');
      await page.evaluate(() => sessionStorage.clear());
      await page.goBack();
      assert.equal(page.url(), 'about:blank', oldUrl + ': Back skips the old URL');
    }
    await page.close();
  }
});
