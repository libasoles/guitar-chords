'use strict';
const assert = require('node:assert/strict');
const { pagePath } = require('../scripts/lib/slugs');
const { run, overflowOf } = require('./articles-harness');

run('articles-harmonic-field', async ({ base, page }) => {
  for (const locale of ['es', 'en', 'pt']) {
    await page.goto(base + pagePath('articulo-campo-armonico', locale));
    assert.ok(!(await page.content()).includes('%%'), locale);
    assert.ok(await overflowOf(page) <= 0, locale + ': scroll horizontal');
    await page.waitForFunction(() => document.querySelectorAll('.hf-cards .finder-card svg').length === 7);
    // Phones show only the narrow drawing.
    assert.equal(await page.locator('[data-hf="triads"] svg.hf-narrow').isVisible(), true);
    assert.equal(await page.locator('[data-hf="triads"] svg.hf-wide').isVisible(), false);
  }

  await page.goto(base + pagePath('articulo-campo-armonico', 'es'));
  const figure = (name) => page.locator('[data-hf="' + name + '"]');
  const chord = (name, i) => figure(name).locator('.hf-narrow [data-chord="' + i + '"]');

  // The key changes both staves and the guitar shapes.
  await figure('triads').locator('select').selectOption('B♭');
  assert.match(await figure('triads').locator('.hf-narrow').getAttribute('aria-label'), /B♭, Cm, Dm, E♭, F, Gm, A°$/);
  assert.equal(await figure('sevenths').locator('select').inputValue(), 'B♭');
  assert.deepEqual(await page.locator('.hf-cards .name').allTextContents(), ['B♭maj7', 'Cm7', 'Dm7', 'E♭maj7', 'F7', 'Gm7', 'Am7♭5']);

  // Mouse and keyboard select a chord; focus survives the redraw.
  await chord('sevenths', 4).click();
  assert.match(await figure('sevenths').locator('.hf-detail').textContent(), /^F7 · V7 · dominante/);
  // While it sounds, the red line is the only mark: no background, not even under the pointer.
  await figure('sevenths').locator('.hf-playhead').waitFor({ state: 'attached' });
  const fill = await chord('sevenths', 4).locator('.hf-hit').evaluate((el) => getComputedStyle(el).fill);
  assert.ok(['transparent', 'rgba(0, 0, 0, 0)'].includes(fill), fill);
  await chord('triads', 1).focus();
  await page.keyboard.press('Enter');
  assert.match(await figure('triads').locator('.hf-detail').textContent(), /^Cm · IIm · subdominanteDo \(1\) · Mi♭ \(♭3\) · Sol \(5\)/);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-chord')), '1');

  await figure('build').locator('[data-value="6"]').click();
  assert.match(await figure('build').locator('.hf-detail').textContent(), /B°.*Bm7♭5/);

  await figure('minor').locator('[data-value="harmonic"]').click();
  assert.match(await figure('minor').locator('.hf-narrow').getAttribute('aria-label'), /E7, Fmaj7, G♯°7$/);

  // Play turns into stop, and stopping restores the map of functions.
  const progression = figure('functions').locator('.hf-play').first();
  await progression.click();
  assert.equal(await progression.textContent(), 'Detener');
  await page.waitForFunction(() => document.querySelector('[data-hf="functions"] .hf-detail strong'));
  await progression.click();
  assert.equal(await progression.textContent(), 'I – IV – V – I');
  assert.equal(await figure('functions').locator('[opacity]').count(), 0);
});
