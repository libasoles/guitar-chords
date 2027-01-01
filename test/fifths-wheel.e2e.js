'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('../scripts/lib/chrome-path');
const { serveStatic } = require('../scripts/lib/static-server');
const { pagePath } = require('../scripts/lib/slugs');

(async function () {
  const server = await serveStatic(path.join(__dirname, '..', 'dist/site'), 0);
  let browser;
  try {
    browser = await chromium.launch({ executablePath: playwrightExecutablePath() });
    const page = await browser.newPage({ viewport: { width: 1000, height: 1100 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = 'http://localhost:' + server.address().port;
    for (const locale of ['', '/en']) {
      await page.goto(base + pagePath('circulo-de-quintas', locale ? 'en' : 'es'));
      const key = label => page.getByRole('button', { name: label, exact: true });
      const es = !locale;
      // The sidebar updates after a short debounce and crossfade.
      const settled = () => page.waitForTimeout(600);
      const chords = () => page.locator('.fifths-chord strong').allTextContents();
      assert.equal(await page.locator('.fifths-key').count(), 24);
      assert.equal(await page.locator('.fifths-outer-signature .fifths-staff').count(), 12);
      assert.equal(await page.locator('.fifths-key.is-related').count(), 6);
      assert.deepEqual(await chords(), es ? ['Do', 'Rem', 'Mim', 'Fa', 'Sol', 'Lam', 'Si°'] : ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']);
      assert.equal(await page.locator('.fifths-key.is-diminished').count(), 1);
      assert.equal(await page.locator('.fifths-key.is-diminished .fifths-chord-name').textContent(), es ? 'Si°' : 'B°');
      assert.equal(await page.locator('.fifths-center-name').textContent(), es ? 'Do mayor' : 'C major');
      await key(es ? 'Sol mayor' : 'G major').hover();
      await settled();
      assert.equal(await page.locator('.fifths-key.is-diminished .fifths-chord-name').textContent(), es ? 'Fa♯°' : 'F♯°');
      assert.equal(await page.locator('#fifths-signature span').textContent(), es ? 'Fa♯' : 'F♯');
      assert.deepEqual(await chords(), es ? ['Sol', 'Lam', 'Sim', 'Do', 'Re', 'Mim', 'Fa♯°'] : ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°']);
      await page.locator('h1').hover();
      await settled();
      assert.equal(await page.locator('#fifths-key').textContent(), es ? 'Sol mayor' : 'G major', 'leaving a key keeps its selection');
      await key(es ? 'La menor' : 'A minor').click();
      await page.locator('h1').hover();
      await settled();
      assert.deepEqual(await chords(), es ? ['Lam', 'Si°', 'Do', 'Rem', 'Mim', 'Fa', 'Sol'] : ['Am', 'B°', 'C', 'Dm', 'Em', 'F', 'G']);
      // While a key is pinned, pointer and focus changes do nothing until a click releases it.
      await key(es ? 'Fa♯ mayor' : 'F♯ major').hover();
      await settled();
      assert.equal(await page.locator('#fifths-key').textContent(), es ? 'La menor' : 'A minor');
      assert.equal(await page.locator('.fifths-lift.is-pinned .fifths-lifted').count(), 7);
      assert.equal(await page.locator('.fifths-lifted.is-diminished').count(), 1);
      await page.locator('h1').click();
      await key(es ? 'Fa♯ mayor' : 'F♯ major').focus();
      await settled();
      assert.deepEqual(await chords(), es ? ['Fa♯', 'Sol♯m', 'La♯m', 'Si', 'Do♯', 'Re♯m', 'Mi♯°'] : ['F♯', 'G♯m', 'A♯m', 'B', 'C♯', 'D♯m', 'E♯°']);
      await page.keyboard.press('ArrowRight');
      await settled();
      assert.equal(await page.locator('#fifths-key').textContent(), es ? 'Re♭ mayor' : 'D♭ major');
      assert.deepEqual(await chords(), es ? ['Re♭', 'Mi♭m', 'Fam', 'Sol♭', 'La♭', 'Si♭m', 'Do°'] : ['D♭', 'E♭m', 'Fm', 'G♭', 'A♭', 'B♭m', 'C°']);
      // Arrows work with nothing focused, and up or down swap a major key for its relative minor.
      await page.evaluate(() => document.activeElement.blur());
      await page.keyboard.press('ArrowDown');
      await settled();
      assert.equal(await page.locator('#fifths-key').textContent(), es ? 'Si♭ menor' : 'B♭ minor');
      await page.keyboard.press('ArrowUp');
      await settled();
      assert.equal(await page.locator('#fifths-key').textContent(), es ? 'Re♭ mayor' : 'D♭ major');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      await page.locator('h1').hover();
      await page.evaluate(() => document.activeElement.blur());
      await settled();
      assert.equal(await page.locator('#fifths-key').textContent(), es ? 'Re♭ mayor' : 'D♭ major');
      for (const button of await page.locator('.fifths-key').all()) {
        await button.focus();
        assert.equal(await page.locator('.fifths-key.is-related').count(), 6);
        assert.equal(await page.locator('.fifths-chord').count(), 7);
      }
      await page.locator('h1').hover();
      await page.evaluate(() => document.activeElement.blur());
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await page.locator('.lead').count(), 0);
      assert.ok(!(await page.content()).includes('%%'));
    }
    // Staves around the wheel pin their scale above it.
    await page.setViewportSize({ width: 1000, height: 1100 });
    await page.goto(base + pagePath('circulo-de-quintas', 'es'));
    const rows = () => page.locator('.fifths-pin-row strong').allTextContents();
    const stave = label => page.locator('.fifths-outer-signature[aria-label="Pinear ' + label + '"]');
    const names = row => page.locator('.fifths-pin-row').nth(row).locator('.fifths-scale-name').allTextContents();
    assert.equal(await page.locator('.fifths-outer-signature .fifths-pin-icon').count(), 12);
    assert.deepEqual(await rows(), []);
    assert.equal(await page.locator('.fifths-diff').isVisible(), false);
    const key = label => page.getByRole('button', { name: label, exact: true });
    await key('Sol mayor').click(); // fixes the key the rows are compared with
    for (const label of ['Sol mayor', 'Mi♭ mayor', 'Fa♯ mayor']) await stave(label).locator('.fifths-pin-icon').click();
    assert.deepEqual(await rows(), ['Sol mayor', 'Mi♭ mayor', 'Fa♯ mayor']);
    const diff = page.getByRole('switch', { name: 'DIFF', exact: true });
    const different = row => page.locator('.fifths-pin-row').nth(row).locator('.is-different .fifths-scale-name').allTextContents();
    assert.equal(await diff.getAttribute('aria-checked'), 'true', 'on by default');
    assert.equal(await page.locator('.is-different .fifths-scale-note').first().evaluate(el => getComputedStyle(el).fill), 'rgb(0, 102, 204)');
    await diff.click();
    assert.equal(await diff.getAttribute('aria-checked'), 'false');
    assert.deepEqual(await different(1), []);
    await diff.click();
    assert.deepEqual(await different(0), [], 'the active key has no differences with itself');
    assert.deepEqual(await different(1), ['Mi♭', 'Fa', 'La♭', 'Si♭', 'Mi♭']);
    assert.deepEqual(await different(2), ['Sol♯', 'La♯', 'Do♯', 'Re♯', 'Mi♯']);
    await key('Fa♯ mayor').click();
    assert.deepEqual(await different(0), ['Sol', 'La', 'Do', 'Re', 'Mi', 'Sol'], 'fixing another key recolors every row');
    assert.deepEqual(await different(2), []);
    await key('Mi♭ mayor').hover();
    assert.deepEqual(await different(2), [], 'a fixed key ignores the pointer');
    await page.locator('h1').click();
    await key('Do menor').hover();
    assert.deepEqual(await different(1), [], 'hovering compares too, and a minor key has the notes of its relative');
    assert.deepEqual(await different(0), ['La', 'Si', 'Mi', 'Fa♯']);
    assert.equal(await stave('Sol mayor').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await names(0), ['Sol', 'La', 'Si', 'Do', 'Re', 'Mi', 'Fa♯', 'Sol']);
    assert.deepEqual(await names(1), ['Mi♭', 'Fa', 'Sol', 'La♭', 'Si♭', 'Do', 'Re', 'Mi♭']);
    const handle = label => page.getByRole('button', { name: 'Reordenar ' + label, exact: true });
    const middle = async locator => { const b = await locator.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    await page.evaluate(() => scrollTo(0, 0)); // the last pin was below the fold
    await page.mouse.move(...await middle(handle('Sol mayor')));
    await page.mouse.down();
    await page.mouse.move(...await middle(handle('Fa♯ mayor')), { steps: 8 });
    await page.mouse.up();
    assert.deepEqual(await rows(), ['Mi♭ mayor', 'Fa♯ mayor', 'Sol mayor'], 'dragged to the end');
    await page.mouse.move(...await middle(handle('Sol mayor')));
    await page.mouse.down();
    await page.mouse.move(...await middle(handle('Mi♭ mayor')));
    await page.mouse.up();
    assert.deepEqual(await rows(), ['Sol mayor', 'Mi♭ mayor', 'Fa♯ mayor'], 'dragged to the top in one move');
    await handle('Sol mayor').focus();
    await page.keyboard.press('ArrowDown');
    assert.deepEqual(await rows(), ['Mi♭ mayor', 'Sol mayor', 'Fa♯ mayor']);
    await page.reload();
    assert.deepEqual(await rows(), ['Mi♭ mayor', 'Sol mayor', 'Fa♯ mayor'], 'pins survive a reload');
    await page.getByRole('button', { name: 'Despinear Sol mayor', exact: true }).click();
    assert.deepEqual(await rows(), ['Mi♭ mayor', 'Fa♯ mayor']);
    assert.equal(await stave('Sol mayor').getAttribute('aria-pressed'), 'false');
    await stave('Fa♯ mayor').focus();
    await page.keyboard.press('Enter');
    assert.deepEqual(await rows(), ['Mi♭ mayor'], 'the staff also unpins');
    assert.equal(await diff.getAttribute('aria-checked'), 'true', 'one row is enough to compare');
    await stave('Mi♭ mayor').click();
    assert.equal(await diff.isVisible(), false, 'nothing to compare without rows');
    await stave('Mi♭ mayor').click();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log('Fifths wheel E2E passed');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
