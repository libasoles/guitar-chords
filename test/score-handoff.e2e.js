'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { playwrightExecutablePath } = require('../scripts/lib/chrome-path');
const { serveStatic } = require('../scripts/lib/static-server');
const { pagePath } = require('../scripts/lib/slugs');
const { readScoreStorage } = require('./score-storage-helpers');

// "I" in the sheet-music viewer hands the score's MusicXML to /partitura: it opens with its published TAB showing.
(async () => {
  const dir = path.join(__dirname, '..', 'downloads', 'sor-op44');
  const file = fs.readdirSync(dir).find((name) => name.includes(' 10 ') && name.endsWith('.musicxml'));
  const xml = fs.readFileSync(path.join(dir, file), 'utf8');
  const server = await serveStatic(path.join(__dirname, '..', 'dist/site'), 0);
  let browser;
  try {
    browser = await chromium.launch({ executablePath: playwrightExecutablePath() });
    const base = 'http://localhost:' + server.address().port;
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    await page.goto(base + pagePath('partitura', 'es'));
    await page.evaluate((x) => sessionStorage.setItem('partitura.handoff', JSON.stringify({ name: 'sor.musicxml', xml: x })), xml);
    await page.goto(base + pagePath('partitura', 'es'));
    const toast = page.locator('.toast-logo');
    await toast.waitFor();
    assert.ok((await toast.boundingBox()).width < 80, 'the import toast logo is small');
    assert.equal(await page.locator('#scoreTabToggle').getAttribute('aria-pressed'), 'true', 'TAB is on by default');
    // The first note is D4 on string 2, fret 3, as published; recalculating would put it on the open D string.
    await page.locator('.score-tab').first().waitFor();
    await page.waitForTimeout(500);
    const cells = (await page.locator('.score-tab').first().evaluate((el) => el.innerText)).split('\n');
    // Strings read e, B, G, D, A, E. The first note is D4 on string 2, fret 3 as published; recalculating
    // would finger it on the open D string, leaving the B row to start at a later note.
    assert.equal(cells[cells.indexOf('B') + 1], '3', 'the published fingering is kept');

    // Sagreras publishes the notation staff as printed, written an octave up under a plain G clef (the first note,
    // G string fret 2, is written A4). The editor's guitar clef holds sounding pitches, so it gets A3 under the 8.
    const lesson = fs.readFileSync(path.join(__dirname, '..', 'downloads', 'sagreras-segundas-lecciones', 'Lesson 04 - Julio Salvador Sagreras.musicxml'), 'utf8');
    assert.ok(!lesson.includes('clef-octave-change'), 'the fixture declares a plain G clef');
    assert.match(lesson, /<step>A<\/step>\s*<octave>4<\/octave>/, 'the fixture opens on a written A4');
    await page.evaluate((x) => sessionStorage.setItem('partitura.handoff', JSON.stringify({ name: 'sagreras.musicxml', xml: x })), lesson);
    await page.goto(base + pagePath('partitura', 'es'));
    await page.locator('.score-tab').first().waitFor();
    await page.waitForTimeout(500);
    const lessonTab = (await readScoreStorage(page)).scores.find((score) => score.title === 'Lesson 4');
    assert.ok(lessonTab, 'the lesson opens in a tab');
    assert.equal(lessonTab.clef, 'guitar', 'the G clef is an octave lower');
    const firstNote = lessonTab.rows.flat(2).find((ev) => !ev.rest);
    assert.equal(firstNote.n, 7 * 4 + 5, 'the first note is the sounding A3');
    console.log('ok score handoff');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((error) => { console.error(error); process.exit(1); });
