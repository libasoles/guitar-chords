'use strict';
/* Paginas auxiliares de teoria. Run: node --test test/article-voices.unit.js (tras npm run build:site) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vf = require('../src/site/voice-figures');
const { noteName } = require('../src/site/music-figures');
const { PAGES } = require('../scripts/lib/article-voices');
const { pagePath, pageFile } = require('../scripts/lib/slugs');

const DIST = path.join(__dirname, '..', 'dist', 'site');
const LOCALES = ['es', 'en', 'pt'];
const CHORDS = { C: 'CEG', F: 'FAC', G: 'GBD', Am: 'ACE', Em: 'EGB', Dm: 'DFA', 'B°': 'BDF', Dm7: 'DFAC', E: 'EG♯B', D: 'DF♯A', Gm: 'GB♭D' };
const pitches = (id, i) => vf.list(vf.PANELS[id].events[i][0]);
const names = (notes) => new Set(notes.map((n) => noteName(n)));

test('cada acorde cifrado de los paneles tiene exactamente sus notas', () => {
  Object.entries(vf.PANELS).filter(([, panel]) => !panel.harmony).forEach(([id, panel]) => panel.events.forEach(([notes, info]) => {
    if (!info.name) return;
    const all = vf.list(notes).concat(info.b ? [vf.parse(info.b)] : []);
    assert.deepEqual([...names(all)].sort(), CHORDS[info.name].match(/[A-G][♯♭]?/g).sort(), id + ' ' + info.name);
  }));
});

test('las notas en comun de los pasos: fuerte y debil comparten, fortisimo ninguna', () => {
  const common = (id, i) => [...names(pitches(id, i))].filter((n) => names(pitches(id, i + 1)).has(n)).length;
  assert.deepEqual([common('step-strong', 0), common('step-strong', 2), common('step-weak', 0), common('step-weak', 2)], [1, 2, 2, 1]);
  assert.deepEqual([common('step-super', 0), common('step-super', 2)], [0, 0]);
});

test('el ejemplo a cuatro voces no tiene 5tas ni 8vas paralelas; el panel en paralelo si', () => {
  const parallels = (id) => {
    const chords = vf.PANELS[id].events.map(([notes, info]) => [vf.parse(info.b), ...vf.list(notes)].map((n) => n.midi));
    let count = 0;
    chords.slice(1).forEach((to, i) => to.forEach((_, a) => to.forEach((__, b) => {
      const gap = (chord) => (chord[b] - chord[a]) % 12;
      if (b > a && to[a] !== chords[i][a] && gap(to) === gap(chords[i]) && [0, 7].includes(gap(to))) count++;
    })));
    return count;
  };
  assert.equal(parallels('four-voices'), 0);
  assert.equal(parallels('contrary'), 0);
  assert.ok(parallels('parallel') > 0);
});

test('las menores solo cambian en la 6ta y la 7ma', () => {
  const spelled = vf.MINORS.map((_, kind) => vf.minorNotes('A', kind).map((n) => noteName(n)).join(' '));
  assert.deepEqual(spelled, ['A B C D E F G A', 'A B C D E F G♯ A', 'A B C D E F♯ G♯ A', 'A B C D E F♯ G A']);
  vf.TONICS.forEach((tonic) => [0, 1, 2, 3].forEach((kind) => {
    const steps = vf.minorNotes(tonic, kind).map((n, i, all) => n.midi - all[0].midi);
    assert.deepEqual(steps.slice(0, 5), [0, 2, 3, 5, 7], tonic);
    assert.deepEqual(steps.slice(5), [[8, 10], [8, 11], [9, 11], [9, 10]][kind].concat(12), tonic);
  }));
});

test('se indexan pero no salen en el menu ni en el indice: se llega desde los articulos', () => {
  const read = (slug, locale) => fs.readFileSync(path.join(DIST, pageFile(slug, locale)), 'utf8');
  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  LOCALES.forEach((locale) => {
    const articles = read('articulo-campo-armonico', locale) + read('articulo-acordes-escala', locale);
    PAGES.forEach((page) => {
      const href = 'href="' + pagePath(page.slug, locale) + '"';
      assert.ok(sitemap.includes(pagePath(page.slug, locale) + '</loc>'), href);
      assert.ok(!/<meta[^>]+noindex/.test(read(page.slug, locale)), href);
      assert.ok(articles.includes(href), 'sin enlace desde los articulos: ' + href);
      assert.ok(!read('articulos', locale).includes(href), 'en el indice o el menu: ' + href);
    });
  });
});
