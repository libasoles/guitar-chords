#!/usr/bin/env node
'use strict';
/* promo-chords.js — Generates the Guitar Chords Chrome Web Store images in
   store/chords/screenshots/ from the captures capture-{1,2,3}.png (made by capture-chords.js):
   01-search, 02-pinned, 03-strings (1280×800), promo-small-440x280 and promo-marquee-1400x560.
   The other languages go to store/chords/screenshots/{es,pt,de}/.
   Usage: node scripts/promo-chords.js */

const path = require('path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('./lib/chrome-path');

const ROOT = path.join(__dirname, '..');
const PAGE = 'file://' + path.join(ROOT, 'scripts', 'promo-chords.html');
const OUT = path.join(ROOT, 'store', 'chords', 'screenshots');

const IMAGES = [
  { file: '01-search.png', query: 'mode=shot&n=1', width: 1280, height: 800 },
  { file: '02-pinned.png', query: 'mode=shot&n=2', width: 1280, height: 800 },
  { file: '03-strings.png', query: 'mode=shot&n=3', width: 1280, height: 800 },
  { file: 'promo-small-440x280.png', query: 'mode=tile', width: 440, height: 280 },
  { file: 'promo-marquee-1400x560.png', query: 'mode=marquee', width: 1400, height: 560 },
];

async function run() {
  const browser = await chromium.launch({ executablePath: playwrightExecutablePath() });
  for (const lang of ['en', 'es', 'pt', 'de']) for (const { file, query, width, height } of IMAGES) {
    const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
    await page.goto(`${PAGE}?${query}&lang=${lang}`);
    await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth));
    await page.screenshot({ path: path.join(OUT, lang === 'en' ? '' : lang, file) });
    console.log('saved →', path.join('store/chords/screenshots', lang === 'en' ? '' : lang, file));
  }
  await browser.close();
}

run().catch((err) => { console.error(err); process.exit(1); });
