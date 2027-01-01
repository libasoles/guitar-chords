'use strict';
const assert = require('node:assert/strict');
const { pagePath } = require('../scripts/lib/slugs');
const { run, overflowOf } = require('./articles-harness');

run('articles-chord-scales', async ({ base, page }) => {
  for (const locale of ['es', 'en', 'pt']) {
    await page.goto(base + pagePath('articulo-acordes-escala', locale));
    const html = await page.content();
    assert.ok(!html.includes('%%') && !html.includes('undefined'), locale);
    assert.ok(await overflowOf(page) <= 0, locale + ': scroll horizontal');
  }

  await page.goto(base + pagePath('articulo-acordes-escala', 'es'));
  const figure = (name) => page.locator('[data-hf="' + name + '"]');
  const detail = (name) => figure(name).locator('.hf-detail').textContent();

  // Key and degree choose the chord and its mode.
  await figure('modes').locator('[data-value="1"]').click();
  assert.equal(await detail('modes'), 'Dm7 · Re dóricoTensiones: 9, 11, 13* · Evitar: —');
  await figure('modes').locator('select').selectOption('G');
  assert.match(await detail('modes'), /^Am7 · La dórico/);

  // Picking a note explains its role; focus survives the redraw.
  await figure('modes').locator('select').selectOption('C');
  await figure('modes').locator('[data-value="0"]').click();
  await figure('modes').locator('.hf-narrow [data-note="3"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await detail('modes'), 'Fa (11) sobre Cmaj7nota a evitar: está un semitono por encima de Mi');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-note')), '3');

  await figure('dominants').locator('select').selectOption('Alterada');
  assert.equal(await detail('dominants'), 'G7 · Alterada · resuelve en Cm7mo modo de La♭ menor melódica');

  // Play walks the scale and stopping restores the description.
  const play = figure('dominants').locator('.hf-play');
  await play.click();
  assert.equal(await play.textContent(), 'Detener');
  await page.waitForFunction(() => document.querySelector('[data-hf="dominants"] .is-selected'));
  await play.click();
  assert.equal(await play.textContent(), 'Escuchar');
  assert.match(await detail('dominants'), /^G7 · Alterada/);

  await figure('brightness').locator('[data-mode="2"]').click();
  assert.equal(await figure('brightness').locator('.is-selected').getAttribute('data-mode'), '2');
  await figure('clash').locator('[data-clash="0"]').click();
});
