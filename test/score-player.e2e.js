'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('../scripts/lib/chrome-path');
const { serveStatic } = require('../scripts/lib/static-server');

// Stand-in guitar samples: each note is a silent 8 kHz WAV whose length (midi * 100 frames) tells its pitch.
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
function fakeSamples() {
  const samples = {};
  for (let midi = 21; midi <= 108; midi++) {
    const frames = midi * 100;
    const wav = Buffer.alloc(44 + frames, 128);
    wav.write('RIFF', 0); wav.writeUInt32LE(36 + frames, 4); wav.write('WAVEfmt ', 8);
    wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28); wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34);
    wav.write('data', 36); wav.writeUInt32LE(frames, 40);
    samples[NAMES[midi % 12] + (Math.floor(midi / 12) - 1)] = 'data:audio/wav;base64,' + wav.toString('base64');
  }
  return JSON.stringify(samples);
}

// Space in a score modal plays it with guitar samples and shows the player bar over the footer (stop + tempo);
// Space again, the stop button or closing the modal silences it and hides the bar.
(async () => {
  const server = await serveStatic(path.join(__dirname, '..', 'dist/site'), 0);
  let browser;
  try {
    browser = await chromium.launch({ executablePath: playwrightExecutablePath(), args: ['--autoplay-policy=no-user-gesture-required'] });
    const base = 'http://localhost:' + server.address().port;
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    const samples = fakeSamples();
    await page.route('**/vendor/audio/fluid-r3-v1/guitar.json', (route) => route.fulfill({ contentType: 'application/json', body: samples }));
    // Count scheduled sample sources and the ones still sounding.
    await page.addInitScript(() => {
      window.__audio = { started: 0, live: new Set(), rates: [], midis: [] };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.__audio.started += 1;
        window.__audio.live.add(this);
        window.__audio.rates.push(this.playbackRate.value);
        window.__audio.midis.push(Math.round(this.buffer.length * 8000 / this.context.sampleRate / 100) +
          Math.round(12 * Math.log2(this.playbackRate.value)));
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
    // An old #<id> link would land on the lesson's own page: this checks the collection's modal, opened from its card.
    await page.goto(base + '/partituras/segundas-lecciones-de-sagreras');
    await page.locator('a.prelude-open[data-score="' + id + '"]').click();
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
    // Sagreras writes the notation staff an octave up (plain G clef): it sounds as the TAB, from the open A2 to C5
    // (written A3 to C6).
    const total = await started();
    assert.deepEqual(await page.evaluate(() => [Math.min(...window.__audio.midis), Math.max(...window.__audio.midis)]), [45, 72], 'sounding range');

    // The tempo changes while it sounds, and the music goes on from where it was: only the notes still ahead
    // are scheduled again, at the new speed.
    await page.waitForTimeout(2500);
    const tempo = modal.locator('.modal-player-tempo input');
    await tempo.focus();
    for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => window.__audio.live.size > 0);
    const before = await started();
    await tempo.fill('160');
    await page.waitForFunction((n) => window.__audio.started > n, before);
    await page.waitForTimeout(300);
    assert.equal(await modal.locator('.modal-player-tempo output').innerText(), '♩ = 160');
    const rescheduled = (await started()) - before;
    assert.ok(rescheduled < total, 'the new tempo keeps the place (' + rescheduled + ' of ' + total + ' notes left)');
    assert.ok(await bar.isVisible(), 'still playing after the tempo changes');

    // Space again: silence and hide.
    await page.keyboard.press('Space');
    await bar.waitFor({ state: 'hidden' });
    assert.equal(await live(), 0, 'Space stops every sound');

    // Space plays again and the stop button stops it.
    const again = await started();
    await page.keyboard.press('Space');
    await bar.waitFor();
    await page.waitForFunction((n) => window.__audio.started > n, again);
    assert.equal(await modal.locator('.modal-player-tempo output').innerText(), '♩ = 160', 'plays again at the chosen tempo');
    // ...remembered per score in localStorage.
    const saved = await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('score-tempo:'))
      .map((key) => [key, localStorage.getItem(key)]));
    assert.equal(saved.length, 1, 'one tempo saved');
    assert.match(saved[0][0], /\.musicxml$/, 'keyed by the score');
    assert.equal(saved[0][1], '160');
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
