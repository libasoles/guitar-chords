#!/usr/bin/env node
'use strict';
/* capture-chords.js — Captures the real Guitar Chords popup (780 px wide at 2×) in English,
   Spanish, Portuguese and German into store/chords/screenshots/capture-{1,2,3}.png and es/capture-{1,2,3}.png, the
   source of the store images made by promo-chords.js:
     1  searching "C"
     2  G, D7 and Am pinned while searching Cmaj7
     3  the by-strings search open, with a note written in
   Usage: npm run build:ext:chords && node scripts/capture-chords.js [outDir] */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('./lib/chrome-path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist', 'extensions', 'chords');
const OUT = process.argv[2] || path.join(ROOT, 'store', 'chords', 'screenshots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };

const serve = () => new Promise(resolve => {
  const server = http.createServer((req, res) => {
    const file = path.join(DIST, decodeURIComponent(req.url.split('?')[0]));
    fs.readFile(file, (err, data) => {
      res.writeHead(err ? 404 : 200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  }).listen(0, () => resolve(server));
});

// The popup reads its texts through chrome.i18n; stand in for it with the packaged messages.
const stubChrome = ({ locale, messages }) => {
  window.chrome = { i18n: { getUILanguage: () => locale, getMessage: (key, sub) => {
    const m = (messages[key] || {}).message || '';
    return sub === undefined ? m : m.replace(/\$[A-Z_0-9]+\$/g, [].concat(sub)[0]);
  } } };
};

async function search(page, chord) {
  await page.locator('#q').fill(chord);
  await page.waitForFunction(name =>
    [...document.querySelectorAll('#results .card .name')].some(el => el.textContent.trim() === name), chord);
  await page.locator('#results .card .diagram svg').first().waitFor();
}

async function run() {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/popup.html`;
  const browser = await chromium.launch({ executablePath: playwrightExecutablePath() });
  for (const locale of ['en', 'es', 'pt', 'de']) {
    const dir = path.join(OUT, locale === 'en' ? '' : locale);
    fs.mkdirSync(dir, { recursive: true });
    const messages = JSON.parse(fs.readFileSync(path.join(DIST, '_locales', locale === 'pt' ? 'pt_BR' : locale, 'messages.json'), 'utf8'));
    const ctx = await browser.newContext({ viewport: { width: 780, height: 600 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(stubChrome, { locale, messages });
    const page = await ctx.newPage();
    await page.goto(url);
    await search(page, 'C');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(dir, 'capture-1.png') });
    for (const chord of ['G', 'D7', 'Am']) {
      await search(page, chord);
      await page.locator('#results .card').filter({ has: page.locator('.name', { hasText: new RegExp(`^${chord}$`) }) }).locator('.pin-button').click();
    }
    await search(page, 'Cmaj7');
    await page.locator('#pinned .pinned-card').nth(2).waitFor();
    await page.screenshot({ path: path.join(dir, 'capture-2.png') });
    // By strings: open the drop-down and write the shape of C (x32010); the column runs from string 1 down to string 6.
    await page.locator('#pinned-clear').click();
    await page.locator('#q').fill('');
    await page.locator('.fret-toggle').click();
    await page.locator('.fret-popup ascii-tabs .ascii-tabs-cell').first().waitFor();
    await page.waitForTimeout(400);
    for (const fret of ['0', '1', '0', '2', '3', null]) {
      if (fret !== null) await page.keyboard.type(fret);
      await page.keyboard.press('ArrowDown');
    }
    await page.waitForTimeout(500);
    await page.setViewportSize({ width: 780, height: 480 });
    await page.screenshot({ path: path.join(dir, 'capture-3.png') });
    await ctx.close();
    console.log('saved →', path.relative(ROOT, dir));
  }
  await browser.close();
  server.close();
}

run().catch(err => { console.error(err); process.exit(1); });
