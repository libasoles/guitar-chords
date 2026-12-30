'use strict';
const assert = require('node:assert/strict');
const sagreras = require('../scripts/lib/article-sagreras');
const { run, checkCollection, checkLateralNav } = require('./articles-harness');

run('articles-sagreras', async (env) => {
  const published = sagreras.publishedPieces();
  await checkCollection(env, {
    slug: 'articulo-lecciones-sagreras',
    published,
    titles: (locale, published) => published.map((p) => new RegExp('^' + (locale === 'es' ? 'Lecci\u00f3n ' : 'Lesson ') + p.number + '$')),
    firstSrc: new RegExp('/full/lesson-' + String(published[0].number).padStart(2, '0') + '-p1(?:\\.[a-f0-9]+)?\\.svg$'),
    steps: true,
    download: true,
  });
  await checkLateralNav(env, 'articulo-lecciones-sagreras');

  const { base, page } = env;
  const url = base + '/partituras/primeras-lecciones-de-sagreras';
  // Old #<modal id> links land on the lesson's own page; the arrow keys walk the neighbouring pages.
  async function expectLesson(number) {
    const lesson = sagreras.publishedPieces().find((p) => p.number === number);
    await page.waitForURL(base + sagreras.pieceUrl(lesson, 'es'));
    assert.equal(await page.locator('.modal-standalone').getAttribute('id'), 'sagreras-score-' + number);
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url + '#sagreras-score-52');
  await expectLesson(52);
  await page.keyboard.press('ArrowRight');
  await expectLesson(53);
  await page.keyboard.press('ArrowLeft');
  await expectLesson(52);
  await page.keyboard.press('ArrowLeft');
  await expectLesson(51);

  for (const [number, key] of [[published[0].number, 'ArrowLeft'], [published.at(-1).number, 'ArrowRight']]) {
    await page.goto(url + '?edge=' + number + '#sagreras-score-' + number);
    await expectLesson(number);
    await page.keyboard.press(key);
    await page.waitForTimeout(300);
    await expectLesson(number);
  }
  await page.keyboard.press('Escape');
  await page.waitForURL(url);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('.modal-full:popover-open').count(), 0);
});
