'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('../scripts/lib/chrome-path');
const { serveStatic } = require('../scripts/lib/static-server');

// Space in a score modal plays it with guitar samples and shows the player bar over the footer (stop + tempo);
// Space again, the stop button or closing the modal silences it and hides the bar.
(async () => {
  const server = await serveStatic(path.join(__dirname, '..', 'dist/site'), 0);
  let browser;
  try {
    browser = await chromium.launch({ executablePath: playwrightExecutablePath(), args: ['--autoplay-policy=no-user-gesture-required'] });
    const base = 'http://localhost:' + server.address().port;
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    // Count scheduled sample sources and the ones still sounding.
    await page.addInitScript(() => {
      window.__audio = { started: 0, live: new Set(), rates: [] };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.__audio.started += 1;
        window.__audio.live.add(this);
        window.__audio.rates.push(this.playbackRate.value);
        this.addEventListener('ended', () => window.__audio.live.delete(this));
        return start.apply(this, args);
      };
      const stop = AudioScheduledSourceNode.prototype.stop;
      AudioScheduledSourceNode.prototype.stop = function (when) {
        if (when === undefined) window.__audio.live.delete(this);
        return stop.call(this, when);
      };
    });
    const id = 'sagreras-segundas-score-4';
    await page.goto(base + '/partituras/segundas-lecciones-de-sagreras#' + id);
    const modal = page.locator('#' + id);
    await modal.waitFor();
    const bar = modal.locator('.modal-player');
    const started = () => page.evaluate(() => window.__audio.started);
    const live = () => page.evaluate(() => window.__audio.live.size);

    await page.keyboard.press('Space');
    await bar.waitFor();
    await page.waitForFunction(() => window.__audio.started > 0, null, { timeout: 30000 });
    assert.ok(await page.evaluate(() => document.querySelector('#' + 'sagreras-segundas-score-4').matches(':popover-open')), 'Space does not close the modal');
    const zBar = await bar.evaluate((el) => Number(getComputedStyle(el).zIndex));
    assert.ok(zBar > 2, 'the bar sits above the footer');
    const footer = await modal.locator('.modal-footer').boundingBox();
    const box = await bar.boundingBox();
    assert.ok(Math.abs(box.y + box.height - (footer.y + footer.height)) < 2, 'the bar covers the footer');
    assert.ok(await modal.locator('.modal-player-stop').isVisible(), 'stop button shown');
    assert.match(await modal.locator('.modal-player-tempo output').innerText(), /= \d+/, 'tempo readout');

    // Tempo slider reschedules the remaining notes at the new speed.
    const before = await started();
    await modal.locator('.modal-player-tempo input').fill('160');
    await page.waitForFunction((n) => window.__audio.started > n, before);
    assert.equal(await modal.locator('.modal-player-tempo output').innerText(), '♩ = 160');

    // Space again: silence and hide.
    await page.keyboard.press('Space');
    await bar.waitFor({ state: 'hidden' });
    assert.equal(await live(), 0, 'Space stops every sound');

    // Space plays again and the stop button stops it.
    const again = await started();
    await page.keyboard.press('Space');
    await bar.waitFor();
    await page.waitForFunction((n) => window.__audio.started > n, again);
    await modal.locator('.modal-player-stop').click();
    await bar.waitFor({ state: 'hidden' });
    assert.equal(await live(), 0, 'stop button silences');

    // With the stop button focused, Space stops once and leaves the modal open.
    await page.keyboard.press('Space');
    await bar.waitFor();
    await page.waitForFunction(() => window.__audio.live.size > 0);
    await modal.locator('.modal-player-stop').focus();
    await page.keyboard.press('Space');
    await bar.waitFor({ state: 'hidden' });
    assert.ok(await modal.evaluate((el) => el.matches(':popover-open')), 'modal stays open');

    // Closing the modal stops the music.
    await page.keyboard.press('Space');
    await bar.waitFor();
    await page.waitForFunction(() => window.__audio.live.size > 0);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__audio.live.size === 0);
    console.log('ok score player');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
