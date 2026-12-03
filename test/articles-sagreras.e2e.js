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
  const openModal = page.locator('.modal-full:popover-open');
  async function expectLesson(number) {
    const hash = '#sagreras-score-' + number;
    await page.waitForFunction((hash) => location.hash === hash && document.querySelector(hash + ':popover-open'), hash);
    assert.equal(await openModal.count(), 1);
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
    assert.equal(await openModal.getAttribute('id'), 'sagreras-score-' + number);
  }
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await openModal.count(), 0);
});
