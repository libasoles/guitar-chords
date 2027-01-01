'use strict';
const assert = require('node:assert/strict');
const { pagePath } = require('../scripts/lib/slugs');
const { PAGES } = require('../scripts/lib/article-voices');
const { run, overflowOf } = require('./articles-harness');

run('articles-voices', async ({ base, page }) => {
  for (const { slug } of PAGES) for (const locale of ['es', 'en', 'pt']) {
    await page.goto(base + pagePath(slug, locale));
    const html = await page.content();
    assert.ok(!html.includes('%%') && !html.includes('undefined'), slug + ' ' + locale);
    assert.ok(await overflowOf(page) <= 0, slug + ' ' + locale + ': scroll horizontal');
  }

  // A panel plays, marks the sounding chord and stops; picking a chord keeps the focus after the redraw.
  await page.goto(base + pagePath('articulo-enlace-de-acordes', 'es'));
  const panel = page.locator('[data-panel="contrary"]');
  const play = panel.locator('.hf-play');
  await play.click();
  assert.equal(await play.textContent(), 'Detener');
  await panel.locator('.is-selected').waitFor();
  await play.click();
  assert.equal(await play.textContent(), 'Escuchar');
  await panel.locator('[data-event="1"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await panel.locator('.is-selected').getAttribute('aria-label'), 'G: Sol Si Re Sol');

  await page.goto(base + pagePath('articulo-escala-menor', 'es'));
  const scales = page.locator('[data-hf="minor-scales"]');
  await scales.locator('select').selectOption('D');
  await scales.locator('[data-value="1"]').click();
  assert.equal(await scales.locator('.hf-detail').textContent(), 'Re · Armónica (xy)Re Mi Fa Sol La Si♭ Do♯ Re');
});
