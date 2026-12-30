/* Paginas propias de cada partitura (scripts/lib/score-collection.js) y su lugar en las colecciones, el sitemap y el
   JSON-LD. Run: node --test test/score-pages.unit.js (tras npm run build:site) */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pagePath, pageFile, slugify, registerPiecePage, SLUGS } = require('../scripts/lib/slugs');
const { isTranslated } = require('../scripts/lib/translations');
const { publishedLocales } = require('../scripts/lib/locales');
const preludes = require('../scripts/lib/article-carcassi-preludes');
const sagreras = require('../scripts/lib/article-sagreras');

const DIST = path.join(__dirname, '..', 'dist', 'site');
const BASE = 'https://acordesdeguitarra.com.ar';
const read = (file) => fs.readFileSync(path.join(DIST, file), 'utf8');

const COLLECTIONS = [
  preludes, preludes.santisteban, preludes.waltzes, require('../scripts/lib/article-carcassi-progressive'),
  require('../scripts/lib/article-aguado'), sagreras, sagreras.segundas, require('../scripts/lib/article-sor'),
  require('../scripts/lib/article-sor-op44'), require('../scripts/lib/article-sor-estudios'), require('../scripts/lib/article-sor-op6'),
  require('../scripts/lib/article-barrios'), require('../scripts/lib/article-giuliani'), require('../scripts/lib/article-giuliani-arpegios'),
];
const LOCALES = publishedLocales().map((l) => l.code);

/* [{collection, piece, locale, url, file}] de todas las paginas de pieza que el build debe generar. */
const PAGES = COLLECTIONS.flatMap((collection) => LOCALES.filter((locale) => isTranslated(collection.collectionKey, locale))
  .flatMap((locale) => collection.publishedPieces().map((piece) => {
    const url = collection.pieceUrl(piece, locale);
    return { collection, piece, locale, url, file: url.slice(1) + '.html' };
  })));

function ldOf(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  assert.equal(blocks.length, 1);
  return JSON.parse(blocks[0][1])['@graph'];
}

test('slugify: sin acentos ni signos, y el sostenido en palabras', () => {
  assert.equal(slugify('Preludio 10 en Do# menor', 'es'), 'preludio-10-en-do-sostenido-menor');
  assert.equal(slugify('Prelude 8 in F# minor', 'en'), 'prelude-8-in-f-sharp-minor');
  assert.equal(slugify('Op. 35 n.º 4: Sol mayor', 'es'), 'op-35-n-4-sol-mayor');
  assert.equal(slugify('Peça 3: Andante (violão 2)', 'pt'), 'peca-3-andante-violao-2');
});

test('una pagina de pieza vive bajo su coleccion en cada idioma y no deja redireccion', () => {
  const key = registerPiecePage('articulo-segundas-lecciones-sagreras', { es: 'leccion-5', en: 'lesson-5', pt: 'licao-5' });
  assert.equal(pagePath(key, 'es'), '/partituras/segundas-lecciones-de-sagreras/leccion-5');
  assert.equal(pagePath(key, 'en'), '/en/sheet-music/sagreras-second-lessons/lesson-5');
  assert.equal(pageFile(key, 'pt'), 'pt/partituras/segundas-licoes-de-sagreras/licao-5.html');
  assert.equal(SLUGS[key].isNew, true);
  assert.throws(() => registerPiecePage('articulo-segundas-lecciones-sagreras', { es: 'leccion-5', en: 'other', pt: 'licao-5' }), /repetido/);
  assert.throws(() => registerPiecePage('articulo-segundas-lecciones-sagreras', { es: 'x', en: 'x' }), /pt/);
});

test('cada partitura publicada tiene su pagina, con canonical, titulo y descripcion propios', () => {
  assert.ok(PAGES.length > 1000, PAGES.length + ' paginas');
  const titles = new Map();
  const descriptions = new Map();
  for (const page of PAGES) {
    const html = read(page.file);
    assert.ok(html.includes('<link rel="canonical" href="' + BASE + page.url + '" />'), page.file);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(title.startsWith(page.collection.pieceName(page.piece, page.locale).replace(/&/g, '&amp;')), page.file + ': ' + title);
    assert.ok(!titles.has(title), 'titulo repetido: ' + title + ' (' + titles.get(title) + ', ' + page.file + ')');
    assert.ok(!descriptions.has(description), 'descripcion repetida: ' + description);
    titles.set(title, page.file);
    descriptions.set(description, page.file);
    assert.ok(html.includes('property="og:url" content="' + BASE + page.url + '"'), page.file);
  }
});

test('la pagina de una pieza es el visor abierto, legible sin JS, con solo su partitura', () => {
  for (const page of PAGES) {
    const html = read(page.file);
    assert.equal((html.match(/class="modal modal-full modal-standalone"/g) || []).length, 1, page.file);
    assert.ok(!html.includes(' popover'), page.file + ': sin popovers');
    assert.ok(/<img class="modal-page" src="\/assets\/articles\/[^"]+\/full\/[^"]+\.svg"/.test(html), page.file + ': paginas de la partitura en el HTML');
    assert.ok(html.includes('class="modal-download" href="' + page.collection.composition(page.piece, page.locale).pdf + '"'), page.file + ': PDF');
    assert.ok(html.includes('<a class="modal-close" href="' + pagePath(page.collection.collectionKey, page.locale) + '"'), page.file + ': la X vuelve a la coleccion');
    assert.ok(Buffer.byteLength(html) < 40000, page.file + ': ' + Buffer.byteLength(html) + ' bytes');
  }
});

test('anterior y siguiente enlazan a las paginas vecinas de la coleccion', () => {
  for (const collection of COLLECTIONS) {
    const pieces = collection.publishedPieces();
    for (const locale of LOCALES.filter((l) => isTranslated(collection.collectionKey, l))) {
      pieces.forEach((piece, i) => {
        const html = read(collection.pieceUrl(piece, locale).slice(1) + '.html');
        const steps = [...html.matchAll(/<(a|button)\b([^>]*)class="modal-step"([^>]*)>/g)].map((m) => m[0]);
        assert.equal(steps.length, 2);
        [pieces[i - 1], pieces[i + 1]].forEach((neighbour, side) => {
          if (neighbour) assert.ok(steps[side].includes('href="' + collection.pieceUrl(neighbour, locale) + '"'), steps[side]);
          else assert.ok(steps[side].includes('disabled'), steps[side]);
        });
      });
    }
  }
});

test('la coleccion enlaza a cada pieza con <a href> y no lleva las vistas previas en linea', () => {
  for (const collection of COLLECTIONS) {
    for (const locale of LOCALES.filter((l) => isTranslated(collection.collectionKey, l))) {
      const file = pageFile(collection.collectionKey, locale);
      const html = read(file);
      const links = [...html.matchAll(/<a class="prelude-open" href="([^"]+)" data-score="([^"]+)"/g)];
      assert.deepEqual(links.map((m) => m[1]), collection.publishedPieces().map((p) => collection.pieceUrl(p, locale)), file);
      links.forEach((m) => assert.ok(html.includes('<div id="' + m[2] + '" class="modal modal-full" data-url="' + m[1] + '" popover'), m[2]));
      assert.ok(!/<svg class="score-svg"/.test(html), file + ': sin SVG en linea');
      assert.equal((html.match(/<img class="score-svg" src="\/assets\/articles\/[^"]+\/cards\/[^"]+\.svg"/g) || []).length, links.length, file);
      assert.ok(Buffer.byteLength(html) < 1000000, file + ': ' + Buffer.byteLength(html) + ' bytes');
    }
  }
});

test('las favoritas no tienen paginas propias: enlazan a la pieza en su coleccion', () => {
  assert.ok(!fs.existsSync(path.join(DIST, 'partituras', 'favoritos')));
  const html = read(pageFile('articulo-favoritas', 'es'));
  const links = [...html.matchAll(/<a class="(?:prelude-open|modal-step|modal-key)" href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length > 0);
  const urls = new Set(PAGES.filter((p) => p.locale === 'es').map((p) => p.url));
  links.forEach((href) => assert.ok(urls.has(href), href));
});

test('el sitemap lista cada pagina de pieza con sus alternativas de idioma', () => {
  const xml = read('sitemap.xml');
  const entries = new Map([...xml.matchAll(/<url>(.*?)<\/url>/gs)].map((m) => [m[1].match(/<loc>(.*?)<\/loc>/)[1],
    [...m[1].matchAll(/hreflang="([\w-]+)" href="([^"]+)"/g)].map((a) => a[2])]));
  for (const page of PAGES) {
    const alternates = entries.get(BASE + page.url);
    assert.ok(alternates, page.url + ' en el sitemap');
    const expected = LOCALES.filter((l) => isTranslated(page.collection.collectionKey, l)).map((l) => BASE + page.collection.pieceUrl(page.piece, l));
    assert.deepEqual(alternates, expected, page.url);
  }
  assert.ok(![...entries.keys()].some((loc) => loc.includes('/favoritos/') || loc.includes('/favorites/')));
});

test('JSON-LD: la coleccion lista sus piezas como MusicComposition y cada pieza se declara en su pagina', () => {
  for (const collection of COLLECTIONS) {
    for (const locale of LOCALES.filter((l) => isTranslated(collection.collectionKey, l))) {
      const graph = ldOf(read(pageFile(collection.collectionKey, locale)));
      const list = graph.find((n) => n['@type'] === 'ItemList');
      const pieces = collection.publishedPieces();
      assert.equal(list.numberOfItems, pieces.length);
      assert.deepEqual(list.itemListElement.map((i) => i.item.url), pieces.map((p) => BASE + collection.pieceUrl(p, locale)));
      list.itemListElement.forEach((i) => {
        assert.equal(i.item['@type'], 'MusicComposition');
        assert.equal(graph.find((n) => n['@id'] === i.item.composer['@id']).name, collection.composition(pieces[0], locale).composer);
        assert.match(i.item.encoding[0].contentUrl, /\.pdf$/);
      });
    }
  }
  const prelude = preludes.santisteban.publishedPieces()[0];
  const graph = ldOf(read(preludes.santisteban.pieceUrl(prelude, 'en').slice(1) + '.html'));
  const composition = graph.find((n) => n['@type'] === 'MusicComposition');
  assert.equal(composition.composer.name, 'Matteo Carcassi');
  assert.equal(composition.editor.name, 'G. C. Santisteban');
  assert.equal(composition.musicalKey, 'C major');
  assert.equal(composition.isPartOf, undefined, 'la revision de Santisteban no declara opus');
  assert.equal(composition.mainEntityOfPage['@id'], BASE + preludes.santisteban.pieceUrl(prelude, 'en'));
  assert.deepEqual(composition.encoding.map((m) => m.encodingFormat), ['application/pdf', 'application/vnd.recordare.musicxml+xml']);
  const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.map((c) => c.item);
  assert.deepEqual(crumbs, [BASE + '/en', BASE + '/en/sheet-music', BASE + '/en/sheet-music/carcassi-preludes-santisteban', BASE + preludes.santisteban.pieceUrl(prelude, 'en')]);
});
