'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('../scripts/lib/chrome-path');
const { serveStatic } = require('../scripts/lib/static-server');
const { pathToFileURL } = require('node:url');
const { pagePath } = require('../scripts/lib/slugs');

// The partitura.com.ar banner carries the open score in the fragment (`#import=`), for Partitura to open it.
(async () => {
  const { decodeHandoff } = await import(pathToFileURL(path.join(__dirname, '..', 'node_modules', 'partitura', 'src', 'client', 'score-handoff.js')).href);
  const server = await serveStatic(path.join(__dirname, '..', 'dist/site'), 0);
  let browser;
  try {
    browser = await chromium.launch({ executablePath: playwrightExecutablePath() });
    const base = 'http://localhost:' + server.address().port;
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    await page.route('https://partitura.com.ar/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>partitura</p>' }));
    await page.goto(base + pagePath('partitura', 'es'));
    await page.waitForFunction(() => window.scoreEditor);
    const link = page.locator('.score-partitura-promo');

    // Without notes there is nothing to take: only the campaign parameters.
    await link.hover();
    await page.waitForTimeout(200);
    const empty = new URL(await link.getAttribute('href'));
    assert.equal(empty.searchParams.get('utm_source'), 'guitar-chords');
    assert.equal(empty.hash, '', 'an empty score is not sent');

    await page.evaluate(() => window.scoreEditor.apply({ ...window.scoreEditor.score, rows: [[[{ d: 'h', n: 35 }, { d: 'h', n: 37 }], [], [], []]] }));
    await page.mouse.move(0, 0);
    await link.hover();
    await page.waitForFunction(() => document.querySelector('.score-partitura-promo').href.includes('#import='));
    const sent = await decodeHandoff(new URL(await link.getAttribute('href')).hash);
    assert.deepEqual(sent.score.rows[0][0].map((e) => e.n), [35, 37], 'the hovered link carries the score');

    // A plain click waits for the latest score and leaves with it.
    await page.evaluate(() => window.scoreEditor.apply({ ...window.scoreEditor.score, rows: [[[{ d: 'w', n: 30 }], [], [], []]] }));
    await Promise.all([page.waitForURL(/partitura\.com\.ar/), link.click()]);
    const landed = await decodeHandoff(new URL(page.url()).hash);
    assert.deepEqual(landed.score.rows[0][0].map((e) => e.n), [30], 'the click sends the current score');
    console.log('ok score partitura promo');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((error) => { console.error(error); process.exit(1); });
