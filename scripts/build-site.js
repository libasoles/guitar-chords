#!/usr/bin/env node
"use strict";
/* build-site.js — Generates dist/site from src/site + src/shared + src/i18n.
   Produces two locales:
     dist/site/index.html       (ES, at /)
     dist/site/en.html          (EN, at /en)
     dist/site/en/index.html    (EN, at /en/)
   Assets are shared via dist/site/assets/.

   Env vars:
     SITE_BASE_URL         Base URL without trailing slash (default: https://acordesdeguitarra.com.ar)
     EXTENSION_STORE_URL   Chrome Web Store URL — enables the "Add to Chrome" button
     SITE_OUT_DIR          Output directory (default: dist/site)
*/

(async function buildSite() {

const fs = require("fs");
const { localesFor, isTranslated } = require("./lib/translations");
const {
  LOCALE_CODES,
  localeConfig,
  publishedLocales,
  altLocale,
  ogImageLocale,
  hreflangLinks,
} = require("./lib/locales");
const path = require("path");
const { fingerprintAssets } = require("./lib/fingerprint");
const { CLOSE_ICON } = require("./lib/modal");
const { writeVerovioBrowser } = require("./lib/verovio-browser");
const { renderEmptyStaff } = require("./lib/score-initial-staff");
const { minifyAssets } = require("./lib/minify-assets");
const { readSiteCss } = require("./lib/site-css");
const { renderScoreTutorial } = require("./lib/score-tutorial");
const { normalizeScoreDirections } = require("./lib/score-svg");
const {
  resolveLastmods,
  loadManifest,
  saveManifest,
} = require("./lib/lastmod");
const {
  homeJsonLd,
  guideJsonLd,
  toolJsonLd,
  collectionJsonLd,
  pieceJsonLd,
  injectJsonLd,
} = require("./lib/structured-data");
const { renderSharedTabEditor } = require("./lib/tab-editor");
const { parseAsciiTab } = require("./lib/ascii-tab");
const articleArpeggios = require("./lib/article-arpeggios");
const articleCarcassi = require("./lib/article-carcassi");
const articlePreludes = require("./lib/article-carcassi-preludes");
const articleProgressive = require("./lib/article-carcassi-progressive");
const articleAguado = require("./lib/article-aguado");
const articleSagreras = require("./lib/article-sagreras");
const articleSor = require("./lib/article-sor");
const articleSorEstudios = require("./lib/article-sor-estudios");
const articleSorOp6 = require("./lib/article-sor-op6");
const articleSorOp44 = require("./lib/article-sor-op44");
const articleBarrios = require("./lib/article-barrios");
const articleFavorites = require("./lib/article-favorites");
const articleGiuliani = require("./lib/article-giuliani");
const articleGiulianiArpegios = require("./lib/article-giuliani-arpegios");
const articleHarmonicField = require("./lib/article-harmonic-field");
const articleChordScales = require("./lib/article-chord-scales");
const articleVoices = require("./lib/article-voices");
const { renderArticleLinks } = require("./lib/article-link");
// Score collections (scripts/lib/score-collection.js) -> prefix of their strings (<prefix>H1, <prefix>PageTitle). Each
// piece of each one also gets its own page under the collection's URL.
const SCORE_COLLECTIONS = [
  [articlePreludes, "artPreludes"],
  [articlePreludes.santisteban, "artSantisteban"],
  [articlePreludes.waltzes, "artWaltzes"],
  [articleProgressive, "artProgressive"],
  [articleAguado, "artAguado"],
  [articleSagreras, "artSagreras"],
  [articleSagreras.segundas, "artSagreras2"],
  [articleSor, "artSor"],
  [articleSorOp44, "artSorOp44"],
  [articleSorEstudios, "artSorEstudios"],
  [articleSorOp6, "artSorOp6"],
  [articleBarrios, "artBarrios"],
  [articleGiuliani, "artGiuliani"],
  [articleGiulianiArpegios, "artGiulianiArpegios"],
].map(function (entry) {
  return { collection: entry[0], prefix: entry[1], key: entry[0].collectionKey };
});
function scoreCollectionFor(key) {
  return SCORE_COLLECTIONS.find(function (c) { return c.key === key; });
}
const {
  pagePath,
  pageFile,
  slugFor,
  keyForFile,
  allRedirects,
  lastmodRenames,
  redirectHtml,
} = require("./lib/slugs");

const ROOT = path.join(__dirname, "..");
const SRC_SITE = path.join(ROOT, "src", "site");
const SRC_SHARED = path.join(ROOT, "src", "shared");
const SRC_I18N = path.join(ROOT, "src", "i18n");
const SRC_EXT = path.join(ROOT, "src", "extensions", "chords");
const SRC_VENDOR = path.join(ROOT, "vendor");
const SRC_STORE = path.join(ROOT, "store", "chords");
// SITE_OUT_DIR lets tests build variants (with/without the API URL) side by side.
const DIST_SITE = process.env.SITE_OUT_DIR
  ? path.resolve(process.env.SITE_OUT_DIR)
  : path.join(ROOT, "dist", "site");

// Base URL for canonical/OG tags (no trailing slash).
const SITE_BASE_URL = (
  process.env.SITE_BASE_URL || "https://acordesdeguitarra.com.ar"
).replace(/\/$/, "");
const SITE_HOSTNAME = new URL(SITE_BASE_URL).hostname;

// ---- helpers ---------------------------------------------------------------

function say(msg) {
  process.stdout.write("  " + msg + "\n");
}
function fail(msg) {
  process.stderr.write("ERROR: " + msg + "\n");
  process.exit(1);
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// Dev mode (npm run dev): keep dist/site between builds, skip assets that are
// already up to date, and leave out minify/fingerprint so a rebuild is cheap.
const DEV = process.argv.includes("--dev");
const DEV_MARKER = path.join(DIST_SITE, ".dev-build");

function copyFile(src, dst) {
  if (DEV && fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs) {
    return;
  }
  if (path.extname(src) === ".svg") {
    fs.writeFileSync(dst, normalizeScoreDirections(fs.readFileSync(src, "utf8")));
  } else {
    fs.copyFileSync(src, dst);
  }
  say(path.relative(ROOT, src) + " → " + path.relative(ROOT, dst));
}

// ---- validation ------------------------------------------------------------

const SVGUITAR = path.join(SRC_VENDOR, "svguitar.umd.js");
if (!fs.existsSync(SVGUITAR)) {
  fail("vendor/svguitar.umd.js not found. Run: npm run vendor");
}
const FUZZYSORT = path.join(SRC_VENDOR, "fuzzysort.js");
if (!fs.existsSync(FUZZYSORT)) {
  fail("vendor/fuzzysort.js not found. Run: npm run vendor");
}
const JSPDF = path.join(SRC_VENDOR, "jspdf.umd.min.js");
if (!fs.existsSync(JSPDF)) {
  fail("vendor/jspdf.umd.min.js not found. Run: npm run vendor");
}
// Only the dev server opts into the ignored local override. Production builds
// always use the committed release, even when a local symlink is present.
const LOCAL_ASCII_TABS = path.join(SRC_VENDOR, "ascii-tabs.local.js");
const ASCII_TABS =
  process.argv.includes("--local-ascii-tabs") && fs.existsSync(LOCAL_ASCII_TABS)
    ? LOCAL_ASCII_TABS
    : path.join(SRC_VENDOR, "ascii-tabs.js");
if (!fs.existsSync(ASCII_TABS)) {
  fail("vendor/ascii-tabs.js not found. Run: npm run vendor");
}

// ---- template rendering ----------------------------------------------------

const template = fs.readFileSync(path.join(SRC_SITE, "template.html"), "utf8");
const v7Template = fs.readFileSync(
  path.join(SRC_SITE, "v7-guide.html"),
  "utf8",
);
const circleTemplate = fs.readFileSync(
  path.join(SRC_SITE, "circle-fifths.html"),
  "utf8",
);
const fifthsTemplate = fs.readFileSync(
  path.join(SRC_SITE, "fifths-wheel.html"),
  "utf8",
);
const dimTemplate = fs.readFileSync(
  path.join(SRC_SITE, "dim-guide.html"),
  "utf8",
);
const noteFinderTemplate = fs.readFileSync(
  path.join(SRC_SITE, "note-finder.html"),
  "utf8",
);
const intervalsTemplate = fs.readFileSync(
  path.join(SRC_SITE, "picking-intervals.html"),
  "utf8",
);
const tabEditorTemplate = fs.readFileSync(
  path.join(SRC_SITE, "tab-editor.html"),
  "utf8",
);
const sixthsTemplate = fs.readFileSync(
  path.join(SRC_SITE, "sixths-exercise.html"),
  "utf8",
);
const notFoundTemplate = fs.readFileSync(
  path.join(SRC_SITE, "404.html"),
  "utf8",
);
const arpeggioPromoTemplate = fs.readFileSync(
  path.join(SRC_SITE, "arpeggio-promo.html"),
  "utf8",
);
const noteFinderPromoTemplate = fs.readFileSync(
  path.join(SRC_SITE, "note-finder-promo.html"),
  "utf8",
);
const tabEditorPromoTemplate = fs.readFileSync(
  path.join(SRC_SITE, "tab-editor-promo.html"),
  "utf8",
);
const privacyTemplate = fs.readFileSync(
  path.join(SRC_SITE, "privacy.html"),
  "utf8",
);
const scoreEditorTemplate = fs.readFileSync(
  path.join(SRC_SITE, "score-editor.html"),
  "utf8",
);
const scorePieceTemplate = fs.readFileSync(path.join(SRC_SITE, "score-piece.html"), "utf8");
const articleTemplate = fs.readFileSync(
  path.join(SRC_SITE, "article.html"),
  "utf8",
);
const LOCALES = publishedLocales().map(function (l) {
  return l.code;
});

// Build the chord-finder i18n subset (only the cfXxx keys).
function finderI18N(strings) {
  const keys = [
    "cfFilters",
    "cfFilterCategoryType",
    "cfFilterCategoryKey",
    "cfClearFilters",
    "cfRootLabels",
    "cfEmpty",
    "cfPinLabel",
    "cfPinnedLabel",
    "cfPinnedTitle",
    "cfClearPinned",
    "cfExportPdf",
    "cfExportLoading",
    "cfExportError",
    "cfToolbarAriaLabel",
    "cfUnpinAriaLabel",
    "cfAdvancedFiltersLabel",
    "cfNotationGroupLabel",
    "cfNotationAmerican",
    "cfNotationSpanish",
    "cfLoadMore",
    "cfPosPrevLabel",
    "cfPosNextLabel",
    "cfPosOpen",
    "cfPosBarre6",
    "cfPosBarre5",
  ];
  const out = {};
  keys.forEach(function (k) {
    if (strings[k] !== undefined) out[k] = strings[k];
  });
  out.cfWordmark = strings.wordmark;
  out.cfWordmarkSmall = strings.wordmarkSmall;
  return out;
}

// Build the decoder table rows from the row* keys.
const ROW_KEYS = [
  "rowRoot",
  "rowMajor",
  "rowMinor",
  "rowDom7",
  "rowMinor7",
  "rowMaj7",
  "rowDim",
  "rowHalfDim",
  "rowAug",
  "rowSus",
  "rowAdd",
  "rowExt",
  "rowSlash",
];
function decoderRows(strings) {
  return ROW_KEYS.map(function (key) {
    const row = strings[key] || ["", "", "", ""];
    return (
      "<tr><td>" +
      row[0] +
      "</td><td>" +
      row[1] +
      "</td><td>" +
      row[2] +
      "</td><td>" +
      row[3] +
      "</td></tr>"
    );
  }).join("\n    ");
}

function fifthsExtensionStoreUrl() {
  return "https://chromewebstore.google.com/detail/circle-of-fifths/ndbbdebigedeafdjdoodihmaigmjfiod";
}

function fifthsExtensionCta(strings) {
  return '<div class="extension-cta extension-cta-fifths">' +
    '<img class="ext-icon" src="/assets/circle-of-fifths.svg" alt="" width="64" height="64">' +
    '<div class="ext-body"><p class="ext-heading">' + escapeHtml(strings.fifthsExtensionHeading) +
    '</p><p class="ext-desc">' + escapeHtml(strings.fifthsExtensionDescription) + '</p>' +
    ctaButton(strings, fifthsExtensionStoreUrl()) + '</div></div>';
}

// Compact list of both extensions, as in the site menu.
function extensionsList(strings) {
  function row(url, name, description, icon) {
    return '<a class="footer-ext" href="' + escapeHtml(url) +
      '" target="_blank" rel="noopener"><span><strong>' + escapeHtml(name) +
      "</strong><small>" + escapeHtml(description) + '</small></span><img src="/assets/' +
      icon + '" alt="" width="48" height="48"></a>';
  }
  return '<div class="footer-exts"><p class="footer-exts-heading">' +
    escapeHtml(strings.menuExtensions) + "</p>" +
    row(fifthsExtensionStoreUrl(), strings.menuFifths, strings.fifthsExtensionDescription, "circle-of-fifths.svg") +
    row(extensionStoreUrl(), strings.menuChordFinder, strings.extensionDescription, "guitar-player-cubist-left-head.svg") +
    "</div>";
}

function fifthsExtensionFooter(strings) {
  return "<footer>" + fifthsExtensionCta(strings) + "</footer>";
}

// Build the extension CTA button.
function extensionStoreUrl() {
  return (
    process.env.EXTENSION_STORE_URL ||
    "https://chromewebstore.google.com/detail/guitar-chords/chigeaalpomifocjjhgcpblcepigajme"
  );
}

function ctaButton(strings, storeUrl = extensionStoreUrl()) {
  return (
    '<a class="ext-btn" href="' +
    escapeHtml(storeUrl) +
    '" target="_blank" rel="noopener">' +
    strings.extensionAddButton +
    "</a>"
  );
}

// Replace all %%KEY%% placeholders in the template.
function altLangHref(locale, outputMode) {
  if (locale === "es") return "en";
  if (locale === "pt") return "/en";
  return outputMode === "clean" ? "./" : "../";
}

// Assets prefix of a tool page: pages in a folder (recursos/x, en/resources/x)
// load them from the domain root, the others relative to their own folder.
function toolAssetsPrefix(locale, key) {
  if (slugFor(key, locale).indexOf("/") !== -1) return "/assets/";
  return locale === "es" ? "assets/" : "../assets/";
}

function canonicalUrl(locale) {
  return SITE_BASE_URL + homeHref(locale);
}

function v7PageHref(locale, slug) {
  return pagePath(slug || "v7", locale);
}

function v7CanonicalUrl(locale, slug) {
  return SITE_BASE_URL + v7PageHref(locale, slug);
}

function homeHref(locale) {
  return locale === "es" ? "/" : "/" + localeConfig(locale).prefix;
}

// Pages rendered from the shared src/site/v7-guide.html template — one for
// major chords, one for minor chords. Same layout, different i18n keys,
// data script, and cross-link to the other page.
const V7_PAGES = [
  {
    slug: "v7",
    scriptFile: "v7-guide.js",
    titleKey: "v7PageTitle",
    metaKey: "v7MetaDescription",
    h1Key: "v7H1",
    leadKey: "v7Lead",
    otherSlug: "v7-menor",
    otherLabelKey: "v7SeeMinorLink",
  },
  {
    slug: "v7-menor",
    scriptFile: "v7-minor.js",
    titleKey: "v7mPageTitle",
    metaKey: "v7mMetaDescription",
    h1Key: "v7mH1",
    leadKey: "v7mLead",
    otherSlug: "v7",
    otherLabelKey: "v7SeeMajorLink",
  },
];

// "Chords and their notes" pages rendered from src/site/circle-fifths.html —
// plus the interactive circle, which uses its own template and script.
const CIRCLE_PAGES = [
  {
    slug: "circulo-de-quintas",
    scriptFile: "fifths-wheel.js",
    titleKey: "fifthsTitle",
    metaKey: "fifthsDescription",
    h1Key: "fifthsH1",
    otherSlug: "acordes-mayores-y-sus-notas",
    otherLabelKey: "circleNavLabel",
  },
  {
    slug: "acordes-mayores-y-sus-notas",
    scriptFile: "circle-fifths.js",
    titleKey: "circlePageTitle",
    metaKey: "circleMetaDescription",
    h1Key: "circleH1",
    leadKey: "circleLead",
    otherSlug: "acordes-menores-y-sus-notas",
    otherLabelKey: "circleSeeMinorLink",
  },
  {
    slug: "acordes-menores-y-sus-notas",
    scriptFile: "circle-fifths-minor.js",
    titleKey: "circleMinorPageTitle",
    metaKey: "circleMinorMetaDescription",
    h1Key: "circleMinorH1",
    leadKey: "circleMinorLead",
    otherSlug: "acordes-mayores-y-sus-notas",
    otherLabelKey: "circleSeeMajorLink",
  },
];
// Hidden page: noindex, not in the sitemap, menu or any link; reached only by its URL.
// The circle of fifths page plus the experiments of src/site/fifths-experiment.js.
const FIFTHS_EXPERIMENT_PAGE = {
  ...CIRCLE_PAGES[0],
  slug: "circulo-de-quintas-experimental",
};
// Home-nav link points at the major "chords and their notes" page.
const CIRCLE_SLUG = "acordes-mayores-y-sus-notas";

// Diminished-chords page, rendered from src/site/dim-guide.html. Single
// page (no locale-agnostic pairing like V7/circle) with three movable dim7
// shapes grouped by root string (6th, 5th, 4th).
const DIM_SLUG = "acordes-disminuidos";
const NINTH_SLUG = "acordes-de-novena";
const NINTH_GROUPS = ["major", "minor", "dominant", "flat", "diminished", "add", "minorAdd"];
const ninthTemplate = fs.readFileSync(path.join(SRC_SITE, "ninth-guide.html"), "utf8");

// "Identify chords from notes" page, rendered from src/site/note-finder.html.
// Single page (no locale-agnostic pairing like V7/circle): a piano-style note
// picker filters chords-db.js client-side to the chords with a position that
// sounds every selected note (see src/shared/note-match.js).
const NOTE_FINDER_SLUG = "identificar-acordes-por-notas";

// "Tablatura ASCII" page, rendered from src/site/tab-editor.html: an editor
// to write guitar tabs and copy them as plain text (vendor/ascii-tabs.js).
const TAB_EDITOR_SLUG = "crear-tablaturas-de-guitarra";

// "Ejercicio de sextas" exercise page, rendered from src/site/sixths-exercise.html:
// a read-only <ascii-tabs> preloaded with the exercise, the exercise video,
// the tab-editor promo and the extension CTA.
// Split in three parts (up, high position, down) so each one fits on a single
// staff instead of wrapping.
const SIXTHS_SLUG = "ejercicio-de-sextas";

// Site-wide privacy policy (src/site/privacy.html).
const PRIVACY_SLUG = "politica-de-privacidad";

// Editor minimo de partituras (src/site/score-editor.html). Pagina indexable:
// en el sitemap, en el menu y con datos estructurados.
const SCORE_EDITOR_SLUG = "partitura";

// Articles section (src/site/article.html): an index and one article, found
// only through the sitemap — no link from the home page or the footer.
const ARTICLES_SLUG = "articulos";
const SCORES_SLUG = "partituras";
const ARTICLE_CARCASSI_SLUG = "articulo-carcassi";
const ARTICLE_HARMONIC_FIELD_SLUG = "articulo-campo-armonico";
const ARTICLE_CHORD_SCALES_SLUG = "articulo-acordes-escala";
const ARTICLE_ARPEGGIOS_SLUG = "articulo-tablaturas-arpegios";
const ARTICLE_PRELUDES_SLUG = "articulo-preludios-carcassi";
const ARTICLE_SANTISTEBAN_SLUG = "articulo-preludios-santisteban";
const ARTICLE_WALTZES_SLUG = "articulo-valses-carcassi";
const ARTICLE_PROGRESSIVE_SLUG = "articulo-piezas-progresivas-carcassi";
const ARTICLE_AGUADO_SLUG = "articulo-partituras-aguado";
const ARTICLE_SAGRERAS_SLUG = "articulo-lecciones-sagreras";
const ARTICLE_SAGRERAS_SEGUNDAS_SLUG = "articulo-segundas-lecciones-sagreras";
const ARTICLE_SOR_SLUG = "articulo-lecciones-sor";
const ARTICLE_SOR_OP44_SLUG = "articulo-piezas-sor-op44";
const ARTICLE_SOR_OP6_SLUG = "articulo-estudios-sor-op6";
const ARTICLE_SOR_ESTUDIOS_SLUG = "articulo-estudios-sor";
const ARTICLE_BARRIOS_SLUG = "articulo-partituras-barrios";
// Hidden page: noindex, not in the sitemap, menu or any link; reached only by its URL.
const ARTICLE_FAVORITES_SLUG = "articulo-favoritas";
const ARTICLE_GIULIANI_SLUG = "articulo-estudios-giuliani";
const ARTICLE_GIULIANI_ARPEGIOS_SLUG = "articulo-arpegios-giuliani";
// YouTube video the exercise was taken from, embedded below the tabs.
const SIXTHS_VIDEO_ID = "NNwTR8Q8JN4";
const SIXTHS_TABS = [
  `
e|---------------------------------------0
B|---------------------------0---1---3----
G|-------------------0---2---------------0
D|-------0---2---3-----------0---2---3----
A|---3---------------2---3----------------
E|---0---1---3---5------------------------
`,
  `
e|---1---3---5---7---8--10--12--10---8---7---5---3---1
B|----------------------------------------------------
G|---2---4---5---7---9--10--12--10---9---7---5---4---2
D|----------------------------------------------------
A|----------------------------------------------------
E|----------------------------------------------------
`,
  `
e|---0------------------------------------
B|-------3---1---0------------------------
G|---0---------------2---0----------------
D|-------3---2---0-----------3---2---0----
A|-------------------3---2---------------3
E|---------------------------5---3---1---0
`,
];

// Static lesson page rendered from src/site/picking-intervals.html — a major
// or minor key in thirds, sixths and tenths. i18n keys are namespaced by
// `prefix` (intervalsH1, intervalsPageTitle, ...).
const INTERVALS_PAGE = {
  slug: "punteo-terceras-sextas-decimas",
  mode: "ionian",
  prefix: "intervals",
};
const ALL_PICKING_PAGES = [INTERVALS_PAGE];

// Reserve the website screenshot for the home page. Other pages share
// raster previews of the existing notation + TAB examples (social crawlers
// do not reliably display SVG images).
function socialImage(url) {
  if (LOCALE_CODES.some(function (locale) {
    return url === SITE_BASE_URL + homeHref(locale);
  })) {
    return SITE_BASE_URL + "/assets/og-image.png";
  }
  for (const locale of LOCALE_CODES) {
    if (url === v7CanonicalUrl(locale, "circulo-de-quintas") || url === v7CanonicalUrl(locale, FIFTHS_EXPERIMENT_PAGE.slug)) {
      return SITE_BASE_URL + "/assets/og-fifths-" + ogImageLocale(locale) + ".png";
    }
    if (url === v7CanonicalUrl(locale, TAB_EDITOR_SLUG)) {
      return SITE_BASE_URL + "/assets/og-tab-editor.png";
    }
    if (url === v7CanonicalUrl(locale, ARTICLE_ARPEGGIOS_SLUG)) {
      return SITE_BASE_URL + "/assets/og-score-arpeggios.png";
    }
    if (url === v7CanonicalUrl(locale, ARTICLE_HARMONIC_FIELD_SLUG)) {
      return SITE_BASE_URL + "/assets/og-score-harmonic-field.png";
    }
    if (url === v7CanonicalUrl(locale, ARTICLE_CHORD_SCALES_SLUG)) {
      return SITE_BASE_URL + "/assets/og-score-chord-scales.png";
    }
    const theory = articleVoices.PAGES.find((page) => url === v7CanonicalUrl(locale, page.slug));
    if (theory) return SITE_BASE_URL + "/assets/og-score-" + theory.image + ".png";
    if (url === v7CanonicalUrl(locale, NOTE_FINDER_SLUG)) {
      return SITE_BASE_URL + "/assets/og-note-finder-" + ogImageLocale(locale) + ".png";
    }
  }
  const carcassi = LOCALE_CODES.some(function (locale) {
    return url === v7CanonicalUrl(locale, ARTICLE_CARCASSI_SLUG);
  });
  return SITE_BASE_URL + "/assets/og-score-" +
    (carcassi ? "carcassi" : "preludes") + ".png";
}

// JSON-LD options shared by the home and guide renderers; mirrors the values
// already used for canonical/hreflang/meta so structured data matches the page.
function structuredDataOpts(locale, url, name, description, homeUrl) {
  return {
    baseUrl: SITE_BASE_URL,
    siteName: "Guitar Chords",
    ogImage: socialImage(url),
    locale: localeConfig(locale).htmlLang,
    url: url,
    homeUrl: homeUrl || SITE_BASE_URL + homeHref(locale),
    name: name,
    description: description,
  };
}

function withGuideJsonLd(html, strings, locale, slug, titleKey, metaKey) {
  return injectJsonLd(
    html,
    guideJsonLd(
      structuredDataOpts(
        locale,
        v7CanonicalUrl(locale, slug),
        strings[titleKey] || "",
        strings[metaKey] || "",
      ),
    ),
  );
}

// Render the note-finder promo banner (src/site/note-finder-promo.html),
// shared by the home page and the 404 page.
function noteFinderPromo(strings, locale) {
  const keys = [
    "noteFinderPromoKicker",
    "noteFinderPromoTitle",
    "noteFinderPromoDescription",
    "noteFinderPromoCta",
    "promoNoteTop",
    "promoNoteUpperLeft",
    "promoNoteUpperRight",
    "promoNoteCenter",
    "promoNoteLowerLeft",
    "promoNoteLowerRight",
    "promoNoteBottom",
  ];
  let html = noteFinderPromoTemplate.trim();
  keys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });
  return html
    .split("%%NOTE_FINDER_PAGE_HREF%%")
    .join(v7PageHref(locale, NOTE_FINDER_SLUG));
}

// Render the tab-editor promo banner (src/site/tab-editor-promo.html) shown
// on the home page below the note-finder promo and on the sixths exercise page.
function tabEditorPromo(strings, locale) {
  let html = tabEditorPromoTemplate.trim();
  ["tabPromoKicker", "tabPromoTitle", "tabPromoCta"].forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });
  return html
    .split("%%TAB_EDITOR_PAGE_HREF%%")
    .join(v7PageHref(locale, TAB_EDITOR_SLUG));
}

// Banner for the arpeggio finder page (404 page).
function arpeggioPromo(strings, locale) {
  let html = arpeggioPromoTemplate.trim();
  [
    "arpPromoKicker",
    "arpPromoTitle",
    "arpPromoDescription",
    "arpPromoCta",
  ].forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });
  return html
    .split("%%ARPEGGIO_PAGE_HREF%%")
    .join(v7PageHref(locale, ARTICLE_ARPEGGIOS_SLUG));
}

function render(template, strings, locale, assetsPrefix, outputMode) {
  const resolvedAssetsPrefix =
    assetsPrefix || (locale === "es" ? "assets/" : "../assets/");
  const ogImage = socialImage(canonicalUrl(locale));
  let html = template;

  // Simple key substitutions.
  const simpleKeys = [
    "htmlLang",
    "pageTitle",
    "metaDescription",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "h1",
    "lead",
    "h2Decoder",
    "decoderIntro",
    "thPart",
    "thSymbols",
    "thMeaning",
    "thExample",
    "extensionHeading",
    "extensionDescription",
    "v7NavLabel",
    "circleNavLabel",
    "fifthsH1",
    "dimNavLabel",
    "ninthNavLabel",
    "tabNavLabel",
    "sixthsH1",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });
  html = html.split("%%INTERVALS_PAGE_HREF%%").join(v7PageHref(locale, INTERVALS_PAGE.slug));
  html = html.split("%%intervalsNavLabel%%").join(strings.intervalsNavLabel || "");

  // Computed substitutions.
  html = html
    .split("%%NOTE_FINDER_PROMO%%")
    .join(noteFinderPromo(strings, locale));
  html = html
    .split("%%TAB_EDITOR_PROMO%%")
    .join(tabEditorPromo(strings, locale));
  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%altLangHref%%").join(altLangHref(locale, outputMode));
  html = html.split("%%canonicalUrl%%").join(canonicalUrl(locale));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + homeHref(loc); }));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%DECODER_ROWS%%").join(decoderRows(strings));
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%CHORD_FINDER_I18N%%")
    .join(JSON.stringify(finderI18N(strings)));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");
  html = html.split("%%V7_PAGE_HREF%%").join(v7PageHref(locale));
  html = html
    .split("%%FIFTHS_PAGE_HREF%%")
    .join(v7PageHref(locale, "circulo-de-quintas"))
    .split("%%CIRCLE_PAGE_HREF%%")
    .join(v7PageHref(locale, CIRCLE_SLUG));
  html = html.split("%%NINTH_PAGE_HREF%%").join(v7PageHref(locale, NINTH_SLUG));
  html = html.split("%%DIM_PAGE_HREF%%").join(v7PageHref(locale, DIM_SLUG));
  html = html
    .split("%%SIXTHS_PAGE_HREF%%")
    .join(v7PageHref(locale, SIXTHS_SLUG));
  html = html
    .split("%%TAB_EDITOR_PAGE_HREF%%")
    .join(v7PageHref(locale, TAB_EDITOR_SLUG));

  return injectJsonLd(
    html,
    homeJsonLd(
      structuredDataOpts(
        locale,
        canonicalUrl(locale),
        strings.pageTitle || "",
        strings.metaDescription || "",
      ),
    ),
  );
}

// Render a "chords and their V7" page (src/site/v7-guide.html, shared by all
// entries in V7_PAGES) for one locale.
function renderV7Page(template, strings, locale, page) {
  const resolvedAssetsPrefix = locale === "es" ? "assets/" : "../assets/";
  const ogImage = socialImage();
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "v7ColTonic",
    "v7ColDominant",
    "extensionHeading",
    "extensionDescription",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  const labels = {
    prevLabel: strings.cfPosPrevLabel || "Previous position",
    nextLabel: strings.cfPosNextLabel || "Next position",
    positionLabels: {
      open: strings.cfPosOpen || "Open position",
      barre6: strings.cfPosBarre6 || "Barre on the 6th string",
      barre5: strings.cfPosBarre5 || "Barre on the 5th string",
      upper: strings.cfPosUpper || "Higher on the neck",
    },
  };

  html = html.split("%%PAGE_TITLE%%").join(strings[page.titleKey] || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings[page.metaKey] || "");
  html = html.split("%%PAGE_H1%%").join(strings[page.h1Key] || "");
  html = html.split("%%PAGE_LEAD%%").join(strings[page.leadKey] || "");
  html = html
    .split("%%OTHER_PAGE_HREF%%")
    .join(v7PageHref(locale, page.otherSlug));
  html = html
    .split("%%OTHER_PAGE_LABEL%%")
    .join(strings[page.otherLabelKey] || "");
  html = html
    .split("%%PAGE_SCRIPT%%")
    .join(resolvedAssetsPrefix + page.scriptFile);
  html = html.split("%%V7_GUIDE_LABELS_JSON%%").join(JSON.stringify(labels));

  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), page.slug),
    );
  html = html.split("%%canonicalUrl%%").join(v7CanonicalUrl(locale, page.slug));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, page.slug); }, localesFor(page.slug)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return withGuideJsonLd(
    html,
    strings,
    locale,
    page.slug,
    page.titleKey,
    page.metaKey,
  );
}

// Render a "chords and their notes" page (src/site/circle-fifths.html, shared
// by all entries in CIRCLE_PAGES) for one locale. Same head/footer chrome as
// the V7 pages; a single-column grid of chords with the sounding pitch on each
// string and their root, third and fifth (computed client-side by the page's
// data script).
function renderCirclePage(template, strings, locale, page) {
  const resolvedAssetsPrefix = toolAssetsPrefix(locale, page.slug);
  const ogImage = socialImage(v7CanonicalUrl(locale, page.slug));
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "circleColChord",
    "circleColNotes",
    "extensionHeading",
    "extensionDescription",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  const labels = {
    prevLabel: strings.cfPosPrevLabel || "Posición anterior",
    nextLabel: strings.cfPosNextLabel || "Posición siguiente",
  };

  html = html.split("%%PAGE_TITLE%%").join(strings[page.titleKey] || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings[page.metaKey] || "");
  html = html.split("%%PAGE_H1%%").join(strings[page.h1Key] || "");
  html = html.split("%%PAGE_LEAD%%").join(strings[page.leadKey] || "");
  html = html.split("%%CIRCLE_LABELS_JSON%%").join(JSON.stringify(labels));
  html = html
    .split("%%CIRCLE_SCRIPT%%")
    .join(resolvedAssetsPrefix + page.scriptFile);
  html = html
    .split("%%OTHER_CIRCLE_HREF%%")
    .join(v7PageHref(locale, page.otherSlug));
  html = html
    .split("%%OTHER_CIRCLE_LABEL%%")
    .join(strings[page.otherLabelKey] || "");

  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), page.slug),
    );
  html = html.split("%%canonicalUrl%%").join(v7CanonicalUrl(locale, page.slug));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, page.slug); }, localesFor(page.slug)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%FIFTHS_EXTENSION_CTA%%").join(fifthsExtensionCta(strings));
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return withGuideJsonLd(
    html,
    strings,
    locale,
    page.slug,
    page.titleKey,
    page.metaKey,
  );
}

// Render chord catalogues with the shared guide shell and localized metadata.
// Defaults preserve the diminished guide; the ninth guide supplies its own
// translation prefix, slug and data script.
function renderDimPage(template, strings, locale, page = {}) {
  const slug = page.slug || DIM_SLUG;
  const prefix = page.prefix || "dim";
  const resolvedAssetsPrefix = locale === "es" ? "assets/" : "../assets/";
  const ogImage = socialImage();
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "extensionHeading",
    "extensionDescription",
    "dimSection6Title",
    "dimSection6Lead",
    "dimSection5Title",
    "dimSection5Lead",
    "dimSection4Title",
    "dimSection4Lead",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  html = html.split("%%PAGE_TITLE%%").join(strings[prefix + "PageTitle"] || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings[prefix + "MetaDescription"] || "");
  html = html.split("%%PAGE_H1%%").join(strings[prefix + "H1"] || "");
  html = html.split("%%PAGE_LEAD%%").join(strings[prefix + "Lead"] || "");
  html = html.split("%%PAGE_LEAD_FORMS%%").join(strings[prefix + "LeadForms"] || "");
  html = html
    .split("%%PAGE_SCRIPT%%")
    .join(resolvedAssetsPrefix + (page.script || "dim-guide.js"));

  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), slug),
    );
  html = html.split("%%canonicalUrl%%").join(v7CanonicalUrl(locale, slug));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, slug); }, localesFor(slug)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return withGuideJsonLd(
    html,
    strings,
    locale,
    slug,
    prefix + "PageTitle",
    prefix + "MetaDescription",
  );
}

// Render the "identify chords from notes" page (src/site/note-finder.html)
// for one locale. Single static page (no major/minor pairing): a piano-style
// note picker filters chords-db.js client-side (see src/site/note-finder.js
// and src/shared/note-match.js).
function renderNoteFinderPage(template, strings, locale) {
  const resolvedAssetsPrefix = toolAssetsPrefix(locale, NOTE_FINDER_SLUG);
  const ogImage = socialImage(v7CanonicalUrl(locale, NOTE_FINDER_SLUG));
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "extensionHeading",
    "extensionDescription",
    "noteFinderNotesLabel",
    "noteFinderAccidentalsLabel",
    "noteFinderClearLabel",
    "noteFinderResultsLabel",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  const noteFinderStrings = {
    noteFinderSelectPrompt: strings.noteFinderSelectPrompt || "",
    noteFinderEmpty: strings.noteFinderEmpty || "",
  };
  // Position-carousel labels, shared with the main chord finder.
  [
    "cfPosPrevLabel",
    "cfPosNextLabel",
    "cfPosOpen",
    "cfPosBarre6",
    "cfPosBarre5",
    "cfPosUpper",
    "cfPosDim4",
    "cfPosDim5",
    "cfPosDim6",
  ].forEach(function (key) {
    if (strings[key]) noteFinderStrings[key] = strings[key];
  });

  html = html.split("%%PAGE_TITLE%%").join(strings.noteFinderPageTitle || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings.noteFinderMetaDescription || "");
  html = html.split("%%PAGE_H1%%").join(strings.noteFinderH1 || "");
  html = html.split("%%PAGE_LEAD%%").join(strings.noteFinderLead || "");
  html = html
    .split("%%NOTE_FINDER_LABELS_JSON%%")
    .join(JSON.stringify(strings.cfRootLabels || []));
  html = html
    .split("%%NOTE_FINDER_STRINGS_JSON%%")
    .join(JSON.stringify(noteFinderStrings));

  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), NOTE_FINDER_SLUG),
    );
  html = html
    .split("%%canonicalUrl%%")
    .join(v7CanonicalUrl(locale, NOTE_FINDER_SLUG));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, NOTE_FINDER_SLUG); }, localesFor(NOTE_FINDER_SLUG)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return html;
}

// Render the tab editor page (src/site/tab-editor.html) for one locale.
function renderTabEditorPage(template, strings, locale) {
  const resolvedAssetsPrefix = toolAssetsPrefix(locale, TAB_EDITOR_SLUG);
  const ogImage = socialImage(v7CanonicalUrl(locale, TAB_EDITOR_SLUG));
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "tabDisplayOptions",
    "tabNoteNames",
    "tabLetterLabels",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  html = html.split("%%PAGE_TITLE%%").join(strings.tabPageTitle || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings.tabMetaDescription || "");
  html = html.split("%%PAGE_H1%%").join(strings.tabH1 || "");
  html = html.split("%%PAGE_LEAD%%").join(strings.tabLead || "");
  html = html.split("%%TAB_EDITOR%%").join(renderSharedTabEditor(strings, locale));
  html = html.split("%%EXTENSION_FOOTER%%").join(fifthsExtensionFooter(strings));
  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), TAB_EDITOR_SLUG),
    );
  html = html
    .split("%%canonicalUrl%%")
    .join(v7CanonicalUrl(locale, TAB_EDITOR_SLUG));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, TAB_EDITOR_SLUG); }, localesFor(TAB_EDITOR_SLUG)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  const opts = structuredDataOpts(
    locale,
    v7CanonicalUrl(locale, TAB_EDITOR_SLUG),
    strings.tabPageTitle || "",
    strings.tabMetaDescription || "",
  );
  return injectJsonLd(html, toolJsonLd(opts));
}

// Render the "Ejercicio de sextas" page (src/site/sixths-exercise.html) for one locale.
function renderSixthsPage(template, strings, locale) {
  const resolvedAssetsPrefix = locale === "es" ? "assets/" : "../assets/";
  const ogImage = socialImage();
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "extensionHeading",
    "extensionDescription",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  html = html.split("%%PAGE_TITLE%%").join(strings.sixthsPageTitle || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings.sixthsMetaDescription || "");
  html = html.split("%%PAGE_H1%%").join(strings.sixthsH1 || "");
  html = html.split("%%PAGE_LEAD%%").join(strings.sixthsLead || "");
  html = html.split("%%SIXTHS_SOURCE%%").join(strings.sixthsSource || "");
  html = html.split("%%SIXTHS_VIDEO_ID%%").join(SIXTHS_VIDEO_ID);
  html = html
    .split("%%TAB_EDITOR_PROMO%%")
    .join(tabEditorPromo(strings, locale));
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%SIXTHS_TABS_JSON%%")
    .join(JSON.stringify(SIXTHS_TABS.map(parseAsciiTab)));
  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), SIXTHS_SLUG),
    );
  html = html
    .split("%%canonicalUrl%%")
    .join(v7CanonicalUrl(locale, SIXTHS_SLUG));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, SIXTHS_SLUG); }, localesFor(SIXTHS_SLUG)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return withGuideJsonLd(
    html,
    strings,
    locale,
    SIXTHS_SLUG,
    "sixthsPageTitle",
    "sixthsMetaDescription",
  );
}

// Fill the document chrome shared by the standalone tool/policy templates.
function fillPageChrome(html, strings, locale, slug, ogImage) {
  const resolvedAssetsPrefix = locale === "es" ? "assets/" : "../assets/";
  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  ["htmlLang", "wordmark", "wordmarkSmall", "altLangLabel"].forEach(
    function (key) {
      html = html.split("%%" + key + "%%").join(strings[key] || "");
    },
  );
  return html
    .split("%%homeHref%%")
    .join(homeHref(locale))
    .split("%%altLangHref%%")
    .join(v7PageHref(altLocale(locale), slug))
    .split("%%canonicalUrl%%")
    .join(v7CanonicalUrl(locale, slug))
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, slug); }, localesFor(slug)))
    .split("%%ogImage%%")
    .join(ogImage || socialImage(v7CanonicalUrl(locale, slug)))
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest")
    .split("%%SW_PATH%%")
    .join("/sw.js");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Plain text with contact addresses turned into mailto links.
function linkifyEmails(text) {
  return escapeHtml(text).replace(
    /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g,
    '<a href="mailto:$1">$1</a>',
  );
}

// Render once during the build; GitHub Pages serves this as static SVG.
const initialStaff = await renderEmptyStaff();
const partituraPromoStaff = await require("./lib/score-partitura-promo").renderPartituraPromo();

// Render the score editor page (src/site/score-editor.html).
function renderScoreEditorPage(template, strings, locale) {
  let html = fillPageChrome(template, strings, locale, SCORE_EDITOR_SLUG).split("%%SCORE_INITIAL_STAFF%%").join(initialStaff)
    .split("%%scoreCloseLabel%%").join(escapeHtml(strings.artArpeggiosClose))
    .split("%%SCORE_CLOSE_ICON%%").join(CLOSE_ICON)
    .split("%%SCORE_PARTITURA_EXAMPLE%%").join(partituraPromoStaff)
    .split("%%scorePartituraTitle%%").join(escapeHtml(strings.scorePartituraTitle))
    .split("%%scorePartituraLink%%").join(escapeHtml(strings.scorePartituraLink))
    .split("%%scorePartituraExample%%").join(escapeHtml(strings.scorePartituraExample));
  // The sheet-to-tab page no longer exists: keep the link text only.
  const faq = (strings.scoreFaq || []).map(function (item) {
    return {
      q: item[0],
      a: item[1].replace(/<a [^>]*>(.*?)<\/a>/g, "$1"),
    };
  });
  const list = function (items) {
    return items.map(function (item) { return "<li>" + item + "</li>"; }).join("");
  };
  html = html
    .split("%%ogLocale%%")
    .join(localeConfig(locale).ogLocale)
    .split("%%scoreSeoH1%%")
    .join(escapeHtml(strings.scoreSeoH1 || ""))
    .split("%%scoreAboutLead%%")
    .join(escapeHtml(strings.scoreAboutLead || ""))
    .split("%%scoreShortcutsH2%%")
    .join(escapeHtml(strings.scoreShortcutsH2 || ""))
    .split("%%SCORE_TUTORIAL%%")
    .join(renderScoreTutorial(strings))
    .split("%%scoreFeaturesH2%%")
    .join(escapeHtml(strings.scoreFeaturesH2 || ""))
    .split("%%scoreHowH2%%")
    .join(escapeHtml(strings.scoreHowH2 || ""))
    .split("%%scoreFaqH2%%")
    .join(escapeHtml(strings.scoreFaqH2 || ""))
    .split("%%SCORE_FEATURES%%")
    .join(list(strings.scoreFeatures || []))
    .split("%%SCORE_HOW%%")
    .join(list(strings.scoreHow || []))
    .split("%%SCORE_FAQ%%")
    .join(
      faq
        .map(function (item) { return "<h3>" + item.q + "</h3>\n        <p>" + item.a + "</p>"; })
        .join("\n        "),
    );
  const toastStrings = {};
  Object.keys(strings).forEach(function (key) {
    if (key.indexOf("toast") === 0) toastStrings[key] = strings[key];
  });
  ["scoreImport", "scoreBetaP1", "scoreBetaP2", "scoreBetaP3", "scoreBetaP4", "scoreTitleLabel", "scoreAuthorLabel", "scoreAuthorPlaceholder", "scoreToolbar", "scoreBarlines", "scoreLabel", "scoreAddRow", "scoreRemoveRow", "scoreTabs", "scoreNewTab", "scoreClear", "partDownloadsHeading"].forEach(
    function (key) {
      html = html.split("%%" + key + "%%").join(escapeHtml(strings[key] || ""));
    },
  );
  html = html
    .split("%%PAGE_TITLE%%")
    .join(escapeHtml(strings.scorePageTitle || ""))
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(escapeHtml(strings.scoreMetaDescription || ""))
    .split("%%PAGE_H1%%")
    .join(escapeHtml(strings.scoreH1 || ""))
    .split("%%SCORE_STRINGS%%")
    .join(JSON.stringify(Object.assign({}, strings.scoreUiStrings, toastStrings)).replace(/</g, "\\u003c"));
  const opts = structuredDataOpts(
    locale,
    v7CanonicalUrl(locale, SCORE_EDITOR_SLUG),
    strings.scorePageTitle || "",
    strings.scoreMetaDescription || "",
  );
  opts.faq = faq;
  return injectJsonLd(html, toolJsonLd(opts));
}

// Render the bilingual privacy policy (src/site/privacy.html).
function renderPrivacyPage(template, strings, locale) {
  const sections = (strings.privSections || [])
    .map(function (section) {
      return (
        "<h2>" +
        escapeHtml(section.h) +
        "</h2>\n      " +
        section.p
          .map(function (para) {
            return "<p>" + linkifyEmails(para) + "</p>";
          })
          .join("\n      ")
      );
    })
    .join("\n      ");
  let html = fillPageChrome(template, strings, locale, PRIVACY_SLUG);
  html = html
    .split("%%PAGE_TITLE%%")
    .join(strings.privPageTitle || "")
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings.privMetaDescription || "")
    .split("%%PAGE_H1%%")
    .join(strings.privH1 || "")
    .split("%%PAGE_LEAD%%")
    .join(strings.privLead || "")
    .split("%%PRIVACY_SECTIONS%%")
    .join(sections);
  return withGuideJsonLd(
    html,
    strings,
    locale,
    PRIVACY_SLUG,
    "privPageTitle",
    "privMetaDescription",
  );
}

// Score viewer script, shared by the collection pages and the piece pages (scripts/lib/score-collection.js).
// Collection: each score modal (popover.modal-full) has its own page (data-url); while it is open the address bar shows
// that page, so a reload or a shared link opens the piece page (old #<modal id> links: withOldScoreLinkRedirect).
// Only on desktop: on mobile the cards download the PDF instead of opening the modal. The card titles, chevrons and key
// buttons are links to the piece pages (a[data-score]): here a plain click switches modals instead.
// Piece page: the same viewer, already open (.modal-standalone); its links are ordinary page loads.
const MODAL_HASH_SCRIPT = (locale, strings) =>
  "<script>(function(){" +
  'var modals=document.querySelectorAll(".modal-full[popover]");' +
  'var standalone=document.querySelector(".modal-standalone");' +
  'var desktop=window.matchMedia("(min-width: 48.01rem)");' +
  "var home=location.pathname+location.search;" +
  "function openViewer(){return document.querySelector('.modal-full:popover-open')||standalone;}" +
  "function sync(url){try{history.replaceState(null,'',url);}catch(e){}}" +
  // A link to another score of the page switches modals: the open one closes so the target replaces it instead of nesting.
  "document.addEventListener('click',function(e){" +
  "var a=e.target.closest&&e.target.closest('a[data-score]');" +
  "if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;" +
  "var t=document.getElementById(a.getAttribute('data-score'));if(!t||!t.hasAttribute('popover'))return;" +
  "e.preventDefault();var m=a.closest('.modal-full');if(m&&m!==t)m.hidePopover();try{t.showPopover();}catch(err){}});" +
  // Lazy score pages can take a while: flag each one until it loads so the CSS shows the loading animation.
  "document.querySelectorAll('.modal-page').forEach(function(img){if(img.complete)return;" +
  "img.setAttribute('data-loading','');" +
  "function done(){img.removeAttribute('data-loading');}" +
  "img.addEventListener('load',done);img.addEventListener('error',done);});" +
  "modals.forEach(function(m){var url=m.getAttribute('data-url');m.addEventListener('toggle',function(e){" +
  "if(e.newState==='open')sync(url||'#'+m.id);" +
  "else if((url&&location.pathname===url)||location.hash==='#'+m.id)sync(home);});});" +
  // On a piece page Escape leaves the viewer like the X: back to the collection.
  "document.addEventListener('keydown',function(e){" +
  "if(e.key!=='Escape'||!standalone||e.defaultPrevented)return;" +
  "var x=standalone.querySelector('a.modal-close');if(x)location.href=x.href;});" +
  // Arrow keys use the same score navigation as the chevrons, including the collection boundaries.
  "document.addEventListener('keydown',function(e){" +
  "var edge=e.key==='ArrowLeft'?'first-child':e.key==='ArrowRight'?'last-child':'';" +
  "if(!edge||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;" +
  "var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;" +
  "var open=openViewer();" +
  "var step=open&&open.querySelector('.modal-step:'+edge);if(!step||step.disabled)return;" +
  "e.preventDefault();step.click();});" +
  // "I" sends the open score to the internal editor: its MusicXML (next to the PDF) travels through sessionStorage
  // and the editor adapter (src/site/score-editor.js) opens it as a new tab.
  "document.addEventListener('keydown',function(e){" +
  "if((e.key!=='i'&&e.key!=='I')||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;" +
  "var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;" +
  "var open=openViewer();" +
  "var a=open&&open.querySelector('a.modal-download');if(!a)return;" +
  "var url=a.getAttribute('href').replace(/\\.pdf$/i,'.musicxml');e.preventDefault();" +
  "fetch(url).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(xml){" +
  "var name=decodeURIComponent(url.split('/').pop());" +
  "sessionStorage.setItem('partitura.handoff',JSON.stringify({name:name,xml:xml}));" +
  "location.href=" + JSON.stringify(pagePath("partitura", locale)) + ";" +
  "}).catch(function(){});});" +
  // Space plays the open score with guitar sound, or stops it (src/site/score-player.js, imported on first use).
  // Captured before a focused button sees it, so Space never re-toggles a popover; keyup is swallowed too.
  "var player,audio;" +
  "function spaceTarget(e){if(e.key!==' '||e.ctrlKey||e.metaKey||e.altKey)return null;" +
  "var t=e.target;if(t&&(t.isContentEditable||/^(TEXTAREA|SELECT)$/.test(t.tagName)||" +
  "(t.tagName==='INPUT'&&t.type!=='range')))return null;" +
  "return openViewer();}" +
  "document.addEventListener('keyup',function(e){if(spaceTarget(e))e.preventDefault();},true);" +
  "document.addEventListener('keydown',function(e){var open=spaceTarget(e);" +
  "if(!open||!open.querySelector('a.modal-download'))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;" +
  "try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();}catch(err){return;}" +
  "player=player||import('/assets/score-player.js');" +
  "player.then(function(m){m.toggle(open,audio," + JSON.stringify(PLAYER_LABELS[locale] || PLAYER_LABELS.en) + ");})" +
  ".catch(function(){player=null;});},true);" +
  // Educational toast: the third visit to a score page teaches the Space shortcut and stays until it is closed.
  // Closing it stores the preference and stops the count. Desktop only, like the viewer. An open modal sits in
  // the top layer, so the toast moves inside it (and back to the body), or it would be hidden behind.
  "var K='spaceTip',tip=null;" +
  "function placeTip(){if(!tip)return;var host=openViewer()||document.body;" +
  "if(tip.parentNode!==host)host.appendChild(tip);}" +
  "modals.forEach(function(m){m.addEventListener('toggle',placeTip);});" +
  "if(desktop.matches)try{var st=localStorage.getItem(K);if(st!=='dismissed'){var n=(parseInt(st,10)||0)+1;" +
  "localStorage.setItem(K,String(n));if(n>=3)showSpaceTip();}}catch(e){}" +
  "function showSpaceTip(){var vp=document.createElement('div');vp.className='toast-viewport';" +
  "vp.setAttribute('role','status');vp.setAttribute('aria-live','polite');" +
  "vp.innerHTML='<div class=\"toast toast-tip\"><svg class=\"toast-icon\" viewBox=\"0 0 24 24\" fill=\"none\" " +
  "stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" +
  "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/>" +
  "<path d=\"M9 18h6\"/><path d=\"M10 22h4\"/></svg><div class=\"toast-description\"><p></p></div>" +
  "<button type=\"button\" class=\"toast-close\"><span aria-hidden=\"true\">\u00d7</span></button></div>';" +
  "vp.querySelector('p').textContent=" + JSON.stringify(strings.spaceTipText) + ";" +
  "var b=vp.querySelector('button');b.setAttribute('aria-label'," + JSON.stringify(strings.toastClose) + ");" +
  "b.addEventListener('click',function(){try{localStorage.setItem(K,'dismissed');}catch(e){}vp.remove();tip=null;});" +
  "tip=vp;placeTip();}" +
  "})();</script>";

const PLAYER_LABELS = {
  es: { player: "Reproductor", stop: "Detener", tempo: "Tempo" },
  en: { player: "Player", stop: "Stop", tempo: "Tempo" },
  pt: { player: "Reprodutor", stop: "Parar", tempo: "Andamento" },
};

// Render a page of the articles section. These pages live one level deeper
// (/articulos/x, /en/articles/x), so they load assets from the domain root.
function renderArticlePage(strings, locale, slug, keys, bodyHtml, backHtml, headingActions = "") {
  let html = articleTemplate
    .split("%%ASSETS_PREFIX%%")
    .join("/assets/")
    .split("%%MANIFEST_HREF%%")
    .join("/assets/manifest." + locale + ".webmanifest");
  html = fillPageChrome(html, strings, locale, slug);
  html = html.split("%%EXTENSION_FOOTER%%").join(
    slug === ARTICLE_ARPEGGIOS_SLUG ? fifthsExtensionFooter(strings) : "",
  );
  html = html
    .split("%%PAGE_TITLE%%")
    .join(strings[keys.title])
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings[keys.meta])
    .split("%%PAGE_H1%%")
    .join(strings[keys.h1])
    .split("%%PAGE_H1_ACTIONS%%")
    .join(headingActions)
    .split("%%PAGE_LEAD%%")
    .join(strings[keys.lead])
    .split("%%ARTICLE_BACK%%")
    .join(backHtml)
    .split("%%ARTICLE_BODY%%")
    .join(renderArticleLinks(bodyHtml) + (bodyHtml.indexOf("modal-full") === -1 ? "" : MODAL_HASH_SCRIPT(locale, strings)));
  html = withOldScoreLinkRedirect(html, bodyHtml);
  const scores = scoreCollectionFor(slug);
  if (!scores) return withGuideJsonLd(html, strings, locale, slug, keys.title, keys.meta);
  // A score collection also lists its pieces (ItemList of MusicComposition), each with its own page.
  const opts = structuredDataOpts(locale, v7CanonicalUrl(locale, slug), strings[keys.title] || "", strings[keys.meta] || "");
  opts.listName = strings[keys.h1];
  return injectJsonLd(html, collectionJsonLd(opts, scores.collection.publishedPieces().map(function (piece) {
    return scores.collection.composition(piece, locale);
  })));
}

// Old links to a score were the collection with the modal's id in the hash (#prelude-score-8). Before anything renders,
// the head sends them to the piece's own page (location.replace: no visible collection, no history entry, so Back does
// not bounce). Favorites map their ids to the piece in its own collection.
function withOldScoreLinkRedirect(html, bodyHtml) {
  const targets = {};
  for (const m of bodyHtml.matchAll(/<div id="([^"]+)" class="modal modal-full" data-url="([^"]+)" popover/g)) targets[m[1]] = m[2];
  if (!Object.keys(targets).length) return html;
  const script = "<script>(function(){var u=" + JSON.stringify(targets).replace(/</g, "\\u003c") +
    "[decodeURIComponent(location.hash.slice(1))];if(u){document.documentElement.style.visibility='hidden';location.replace(u);}})();</script>";
  return html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    ' + script);
}

// The own page of one piece of a score collection: only the full-score viewer, already open, with the same
// previous/next links and PDF as the modal. Title, description and JSON-LD name the piece, its composer and collection.
function renderPiecePage(strings, locale, scores, page) {
  const collectionTitle = strings[scores.prefix + "PageTitle"];
  const collectionName = strings[scores.prefix + "H1"];
  const site = collectionTitle.slice(collectionTitle.lastIndexOf(" · ") + 3);
  const composition = scores.collection.composition(page.piece, locale);
  const fill = function (text) {
    return text.split("%%PIECE%%").join(page.name).split("%%COLLECTION%%").join(collectionName)
      .split("%%COMPOSER%%").join(composition.composer).split("%%EDITOR%%").join(composition.editor || "")
      .split("%%SITE%%").join(site);
  };
  const title = fill(strings.scorePiecePageTitle);
  const description = fill(composition.editor ? strings.scorePieceEditedMetaDescription : strings.scorePieceMetaDescription);
  let html = scorePieceTemplate
    .split("%%ASSETS_PREFIX%%")
    .join("/assets/")
    .split("%%MANIFEST_HREF%%")
    .join("/assets/manifest." + locale + ".webmanifest");
  html = fillPageChrome(html, strings, locale, page.key);
  html = html
    .split("%%PAGE_TITLE%%")
    .join(escapeHtml(title))
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(escapeHtml(description))
    .split("%%SCORE%%")
    .join(page.html + MODAL_HASH_SCRIPT(locale, strings));
  const opts = structuredDataOpts(locale, v7CanonicalUrl(locale, page.key), title, description);
  opts.crumbs = [
    { name: strings.scoresIndexH1, url: v7CanonicalUrl(locale, SCORES_SLUG) },
    { name: collectionName, url: v7CanonicalUrl(locale, scores.key) },
    { name: page.name, url: opts.url },
  ];
  return injectJsonLd(html, pieceJsonLd(opts, composition));
}

function writePiecePages(strings, locale) {
  SCORE_COLLECTIONS.forEach(function (scores) {
    if (!isTranslated(scores.key, locale)) return;
    scores.collection.piecePages(locale, strings).forEach(function (page) {
      const outFile = path.join(DIST_SITE, pageFile(page.key, locale));
      ensureDir(path.dirname(outFile));
      fs.writeFileSync(outFile, renderPiecePage(strings, locale, scores, page), "utf8");
    });
  });
}

function articleCard(slug, locale, image, size, title, summary) {
  if (!isTranslated(slug, locale)) return "";
  return (
    '<a class="article-card" href="' +
    pagePath(slug, locale) +
    '"><img class="article-card-image" src="' +
    image +
    '" alt="" width="' +
    size[0] +
    '" height="' +
    size[1] +
    '" loading="lazy"><h2>' +
    escapeHtml(title) +
    "</h2><p>" +
    escapeHtml(summary) +
    "</p></a>"
  );
}

function renderArticlesIndex(strings, locale) {
  const card =
    articleCard(
      ARTICLE_CARCASSI_SLUG,
      locale,
      articleCarcassi.cardImage().url,
      [539, 192],
      strings.artCarcH1,
      strings.artCarcCardSummary,
    ) +
    articleCard(
      ARTICLE_ARPEGGIOS_SLUG,
      locale,
      articleArpeggios.cardImage().url,
      [684, 240],
      strings.artArpeggiosH1,
      strings.artArpeggiosIntro,
    ) +
    articleCard(
      ARTICLE_HARMONIC_FIELD_SLUG,
      locale,
      articleHarmonicField.cardImage().url,
      articleHarmonicField.cardImage().size,
      strings.artFieldH1,
      strings.artFieldCardSummary,
    ) +
    articleCard(
      ARTICLE_CHORD_SCALES_SLUG,
      locale,
      articleChordScales.cardImage().url,
      articleChordScales.cardImage().size,
      strings.artScalesH1,
      strings.artScalesCardSummary,
    );
  return renderArticlePage(
    strings,
    locale,
    ARTICLES_SLUG,
    {
      title: "artIndexPageTitle",
      meta: "artIndexMetaDescription",
      h1: "artIndexH1",
      lead: "artIndexLead",
    },
    card,
    "",
  );
}

function renderScoresIndex(strings, locale) {
  const card =
    articleCard(
      ARTICLE_PRELUDES_SLUG,
      locale,
      articlePreludes.cardImage().url,
      [684, 204],
      strings.artPreludesH1,
      strings.artPreludesCardSummary,
    ) +
    articleCard(ARTICLE_SANTISTEBAN_SLUG, locale, articlePreludes.santisteban.cardImage().url, [684, 204], strings.artSantistebanH1, strings.artSantistebanCardSummary) +
    articleCard(ARTICLE_WALTZES_SLUG, locale, articlePreludes.waltzes.cardImage().url, articlePreludes.waltzes.cardImage().size, strings.artWaltzesH1, strings.artWaltzesCardSummary) +
    articleCard(ARTICLE_PROGRESSIVE_SLUG, locale, articleProgressive.cardImage().url, articleProgressive.cardImage().size, strings.artProgressiveH1, strings.artProgressiveCardSummary) +
    articleCard(ARTICLE_AGUADO_SLUG, locale, articleAguado.cardImage().url, articleAguado.cardImage().size, strings.artAguadoH1, strings.artAguadoCardSummary) +
    articleCard(ARTICLE_SAGRERAS_SLUG, locale, articleSagreras.cardImage().url, articleSagreras.cardImage().size, strings.artSagrerasH1, strings.artSagrerasCardSummary) +
    articleCard(ARTICLE_SAGRERAS_SEGUNDAS_SLUG, locale, articleSagreras.segundas.cardImage().url, articleSagreras.segundas.cardImage().size, strings.artSagreras2H1, strings.artSagreras2CardSummary) +
    articleCard(ARTICLE_SOR_SLUG, locale, articleSor.cardImage().url, articleSor.cardImage().size, strings.artSorH1, strings.artSorCardSummary) +
    articleCard(ARTICLE_SOR_OP44_SLUG, locale, articleSorOp44.cardImage().url, articleSorOp44.cardImage().size, strings.artSorOp44H1, strings.artSorOp44CardSummary) +
    articleCard(ARTICLE_SOR_OP6_SLUG, locale, articleSorOp6.cardImage().url, articleSorOp6.cardImage().size, strings.artSorOp6H1, strings.artSorOp6CardSummary) +
    articleCard(ARTICLE_SOR_ESTUDIOS_SLUG, locale, articleSorEstudios.cardImage().url, articleSorEstudios.cardImage().size, strings.artSorEstudiosH1, strings.artSorEstudiosCardSummary) +
    articleCard(ARTICLE_BARRIOS_SLUG, locale, articleBarrios.cardImage().url, articleBarrios.cardImage().size, strings.artBarriosH1, strings.artBarriosCardSummary) +
    articleCard(ARTICLE_GIULIANI_SLUG, locale, articleGiuliani.cardImage().url, articleGiuliani.cardImage().size, strings.artGiulianiH1, strings.artGiulianiCardSummary) +
    articleCard(ARTICLE_GIULIANI_ARPEGIOS_SLUG, locale, articleGiulianiArpegios.cardImage().url, articleGiulianiArpegios.cardImage().size, strings.artGiulianiArpegiosH1, strings.artGiulianiArpegiosCardSummary);
  return renderArticlePage(
    strings,
    locale,
    SCORES_SLUG,
    {
      title: "scoresIndexPageTitle",
      meta: "scoresIndexMetaDescription",
      h1: "scoresIndexH1",
      lead: "scoresIndexLead",
    },
    card,
    "",
  );
}

function renderCarcassiArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(ARTICLES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToIndex) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_CARCASSI_SLUG,
    {
      title: "artCarcPageTitle",
      meta: "artCarcMetaDescription",
      h1: "artCarcH1",
      lead: "artCarcLead",
    },
    articleCarcassi.renderBody(locale, strings),
    back,
  );
}

function renderHarmonicFieldArticle(strings, locale) {
  const back = '<p class="article-back"><a href="' + pagePath(ARTICLES_SLUG, locale) + '">' +
    escapeHtml(strings.artBackToIndex) + '</a></p>';
  return renderArticlePage(strings, locale, ARTICLE_HARMONIC_FIELD_SLUG, {
    title: "artFieldPageTitle",
    meta: "artFieldMetaDescription",
    h1: "artFieldH1",
    lead: "artFieldLead",
  }, articleHarmonicField.renderBody(locale, strings), back);
}

function renderChordScalesArticle(strings, locale) {
  const back = '<p class="article-back"><a href="' + pagePath(ARTICLES_SLUG, locale) + '">' +
    escapeHtml(strings.artBackToIndex) + '</a></p>';
  return renderArticlePage(strings, locale, ARTICLE_CHORD_SCALES_SLUG, {
    title: "artScalesPageTitle",
    meta: "artScalesMetaDescription",
    h1: "artScalesH1",
    lead: "artScalesLead",
  }, articleChordScales.renderBody(locale, strings), back);
}

// Supporting theory pages: indexed, but reached only from the theory articles (not in the menu or the articles index).
function renderTheoryPage(page, strings, locale) {
  const back = '<p class="article-back"><a href="' + pagePath(page.parent, locale) + '">← ' +
    escapeHtml(strings[page.parentTitle]) + '</a></p>';
  return renderArticlePage(strings, locale, page.slug, {
    title: page.prefix + "PageTitle",
    meta: page.prefix + "MetaDescription",
    h1: page.prefix + "H1",
    lead: page.prefix + "Lead",
  }, articleVoices.renderBody(page, locale, strings), back);
}

function renderArpeggiosArticle(strings, locale) {
  const back = '<p class="article-back"><a href="' + pagePath(ARTICLES_SLUG, locale) + '">' +
    escapeHtml(strings.artBackToIndex) + '</a></p>';
  // The Carcassi article may not exist in this locale yet: then the lead keeps its text without the link.
  if (!isTranslated(ARTICLE_CARCASSI_SLUG, locale)) {
    strings = Object.assign({}, strings, {
      artArpeggiosLead: strings.artArpeggiosLead.replace(/<a href="%%CARCASSI_HREF%%">([^<]*)<\/a>/, "$1"),
    });
  }
  return renderArticlePage(strings, locale, ARTICLE_ARPEGGIOS_SLUG, {
    title: "artArpeggiosPageTitle",
    meta: "artArpeggiosMetaDescription",
    h1: "artArpeggiosH1",
    lead: "artArpeggiosLead",
  }, articleArpeggios.renderBody(locale, strings), back, articleArpeggios.searchControl(strings))
    .split("%%CARCASSI_HREF%%").join(pagePath(ARTICLE_CARCASSI_SLUG, locale))
    .split("%%DIM_HREF%%").join(v7PageHref(locale, DIM_SLUG));
}

function renderWaltzesArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_WALTZES_SLUG,
    { title: "artWaltzesPageTitle", meta: "artWaltzesMetaDescription", h1: "artWaltzesH1", lead: "artWaltzesLead" },
    articlePreludes.waltzes.renderBody(locale, strings),
    back,
  );
}

function renderPreludesArticle(strings, locale, santisteban = false) {
  const edition = santisteban ? articlePreludes.santisteban : articlePreludes;
  const prefix = santisteban ? "artSantisteban" : "artPreludes";
  const other = santisteban ? ARTICLE_PRELUDES_SLUG : ARTICLE_SANTISTEBAN_SLUG;
  const otherLabel = santisteban ? strings.artPreludesOriginalLink : strings.artPreludesSantistebanLink;
  const crossLink = '<p class="article-back"><a href="' + pagePath(other, locale) + '">' + escapeHtml(otherLabel) + '</a></p>';
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    santisteban ? ARTICLE_SANTISTEBAN_SLUG : ARTICLE_PRELUDES_SLUG,
    {
      title: prefix + "PageTitle",
      meta: prefix + "MetaDescription",
      h1: prefix + "H1",
      lead: prefix + "Lead",
    },
    edition.renderBody(locale, strings) + crossLink,
    back,
  );
}

function renderProgressiveArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_PROGRESSIVE_SLUG,
    {
      title: "artProgressivePageTitle",
      meta: "artProgressiveMetaDescription",
      h1: "artProgressiveH1",
      lead: "artProgressiveLead",
    },
    articleProgressive.renderBody(locale, strings),
    back,
  ).split("%%PRELUDES_HREF%%").join(pagePath(ARTICLE_PRELUDES_SLUG, locale))
    .split("%%WALTZES_HREF%%").join(pagePath(ARTICLE_WALTZES_SLUG, locale));
}

function renderAguadoArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_AGUADO_SLUG,
    {
      title: "artAguadoPageTitle",
      meta: "artAguadoMetaDescription",
      h1: "artAguadoH1",
      lead: "artAguadoLead",
    },
    articleAguado.renderBody(locale, strings),
    back,
  );
}

function renderSagrerasArticle(strings, locale, book = 1) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  const prefix = book === 2 ? "artSagreras2" : "artSagreras";
  return renderArticlePage(
    strings,
    locale,
    book === 2 ? ARTICLE_SAGRERAS_SEGUNDAS_SLUG : ARTICLE_SAGRERAS_SLUG,
    {
      title: prefix + "PageTitle",
      meta: prefix + "MetaDescription",
      h1: prefix + "H1",
      lead: prefix + "Lead",
    },
    (book === 2 ? articleSagreras.segundas : articleSagreras).renderBody(locale, strings),
    back,
  );
}

function renderSorArticle(strings, locale, opus = 60) {
  const collection = opus === 44 ? articleSorOp44 : articleSor;
  const prefix = opus === 44 ? "artSorOp44" : "artSor";
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    opus === 44 ? ARTICLE_SOR_OP44_SLUG : ARTICLE_SOR_SLUG,
    {
      title: prefix + "PageTitle",
      meta: prefix + "MetaDescription",
      h1: prefix + "H1",
      lead: prefix + "Lead",
    },
    collection.renderBody(locale, strings),
    back,
  );
}

function renderSorEstudiosArticle(strings, locale, opus = 35) {
  const collection = opus === 6 ? articleSorOp6 : articleSorEstudios;
  const stringPrefix = opus === 6 ? "artSorOp6" : "artSorEstudios";
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    opus === 6 ? ARTICLE_SOR_OP6_SLUG : ARTICLE_SOR_ESTUDIOS_SLUG,
    {
      title: stringPrefix + "PageTitle",
      meta: stringPrefix + "MetaDescription",
      h1: stringPrefix + "H1",
      lead: stringPrefix + "Lead",
    },
    collection.renderBody(locale, strings),
    back,
  );
}

function renderGiulianiArpegiosArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_GIULIANI_ARPEGIOS_SLUG,
    {
      title: "artGiulianiArpegiosPageTitle",
      meta: "artGiulianiArpegiosMetaDescription",
      h1: "artGiulianiArpegiosH1",
      lead: "artGiulianiArpegiosLead",
    },
    articleGiulianiArpegios.renderBody(locale, strings),
    back,
  );
}

function renderBarriosArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_BARRIOS_SLUG,
    {
      title: "artBarriosPageTitle",
      meta: "artBarriosMetaDescription",
      h1: "artBarriosH1",
      lead: "artBarriosLead",
    },
    articleBarrios.renderBody(locale, strings),
    back,
  );
}

function renderFavoritesArticle(strings, locale) {
  const html = renderArticlePage(
    strings,
    locale,
    ARTICLE_FAVORITES_SLUG,
    {
      title: "artFavoritesPageTitle",
      meta: "artFavoritesMetaDescription",
      h1: "artFavoritesH1",
      lead: "artFavoritesLead",
    },
    articleFavorites.renderBody(locale, strings),
    "",
  );
  return withNoindex(html);
}

function withNoindex(html) {
  return html.replace(
    '<link rel="canonical"',
    '<meta name="robots" content="noindex, nofollow" />\n    <link rel="canonical"',
  );
}

function renderFifthsExperiment(strings, locale) {
  const script = '<script src="' + toolAssetsPrefix(locale, FIFTHS_EXPERIMENT_PAGE.slug) + 'fifths-wheel.js"></script>';
  const html = renderCirclePage(fifthsTemplate, strings, locale, FIFTHS_EXPERIMENT_PAGE);
  if (html.indexOf(script) === -1) fail("fifths-wheel.html: wheel script not found");
  return withNoindex(html)
    .replace('class="fifths-tool"', 'class="fifths-tool fifths-experiment"')
    .replace(script, script + "\n    " + script.replace("fifths-wheel.js", "fifths-experiment.js"));
}

function renderGiulianiArticle(strings, locale) {
  const back =
    '<p class="article-back"><a href="' +
    pagePath(SCORES_SLUG, locale) +
    '">' +
    escapeHtml(strings.artBackToScores) +
    "</a></p>";
  return renderArticlePage(
    strings,
    locale,
    ARTICLE_GIULIANI_SLUG,
    {
      title: "artGiulianiPageTitle",
      meta: "artGiulianiMetaDescription",
      h1: "artGiulianiH1",
      lead: "artGiulianiLead",
    },
    articleGiuliani.renderBody(locale, strings),
    back,
  );
}

function writeArticlePages(strings, locale) {
  [
    [ARTICLES_SLUG, renderArticlesIndex],
    [SCORES_SLUG, renderScoresIndex],
    [ARTICLE_CARCASSI_SLUG, renderCarcassiArticle],
    [ARTICLE_HARMONIC_FIELD_SLUG, renderHarmonicFieldArticle],
    [ARTICLE_CHORD_SCALES_SLUG, renderChordScalesArticle],
    ...articleVoices.PAGES.map((page) => [page.slug, (strings, locale) => renderTheoryPage(page, strings, locale)]),
    [ARTICLE_PRELUDES_SLUG, renderPreludesArticle],
    [ARTICLE_SANTISTEBAN_SLUG, (strings, locale) => renderPreludesArticle(strings, locale, true)],
    [ARTICLE_WALTZES_SLUG, renderWaltzesArticle],
    [ARTICLE_PROGRESSIVE_SLUG, renderProgressiveArticle],
    [ARTICLE_AGUADO_SLUG, renderAguadoArticle],
    [ARTICLE_SAGRERAS_SLUG, renderSagrerasArticle],
    [ARTICLE_SAGRERAS_SEGUNDAS_SLUG, (strings, locale) => renderSagrerasArticle(strings, locale, 2)],
    [ARTICLE_SOR_SLUG, renderSorArticle],
    [ARTICLE_SOR_OP44_SLUG, (strings, locale) => renderSorArticle(strings, locale, 44)],
    [ARTICLE_SOR_ESTUDIOS_SLUG, renderSorEstudiosArticle],
    [ARTICLE_SOR_OP6_SLUG, (strings, locale) => renderSorEstudiosArticle(strings, locale, 6)],
    [ARTICLE_BARRIOS_SLUG, renderBarriosArticle],
    [ARTICLE_GIULIANI_SLUG, renderGiulianiArticle],
    [ARTICLE_GIULIANI_ARPEGIOS_SLUG, renderGiulianiArpegiosArticle],
    [ARTICLE_ARPEGGIOS_SLUG, renderArpeggiosArticle],
    [ARTICLE_FAVORITES_SLUG, renderFavoritesArticle],
    [FIFTHS_EXPERIMENT_PAGE.slug, renderFifthsExperiment],
  ].forEach(function (entry) {
    if (!isTranslated(entry[0], locale)) return;
    const outFile = path.join(DIST_SITE, pageFile(entry[0], locale));
    ensureDir(path.dirname(outFile));
    fs.writeFileSync(outFile, entry[1](strings, locale), "utf8");
    say(path.relative(ROOT, outFile));
  });
  writePiecePages(strings, locale);
}

// Render the intervals lesson page (src/site/picking-intervals.html) for one
// locale. Fretboard diagrams are computed client-side by
// src/site/picking-render.js; no client-side data script.
function renderPickingPage(template, strings, locale, page) {
  const resolvedAssetsPrefix = locale === "es" ? "assets/" : "../assets/";
  const ogImage = socialImage();
  const p = page.prefix;
  let html = template;

  const simpleKeys = [
    "htmlLang",
    "wordmark",
    "wordmarkSmall",
    "altLangLabel",
    "extensionHeading",
    "extensionDescription",
    "intervalsKeyLabel",
    "intervalsInitialKey",
    "intervalsMajor",
    "intervalsMinor",
    "intervalsFig1",
    "intervalsFig2",
    "intervalsFig3",
    "intervalsFig4",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  html = html.split("%%PAGE_TITLE%%").join(strings[p + "PageTitle"] || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings[p + "MetaDescription"] || "");
  html = html.split("%%PAGE_H1%%").join(strings[p + "H1"] || "");
  html = html.split("%%PAGE_LEAD%%").join(strings[p + "Lead"] || "");

  html = html.split("%%PICKING_MODE%%").join(page.mode);

  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html
    .split("%%altLangHref%%")
    .join(
      v7PageHref(altLocale(locale), page.slug),
    );
  html = html.split("%%canonicalUrl%%").join(v7CanonicalUrl(locale, page.slug));
  html = html
    .split("%%hreflangLinks%%")
    .join(hreflangLinks(function (loc) { return SITE_BASE_URL + v7PageHref(loc, page.slug); }, localesFor(page.slug)));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return withGuideJsonLd(
    html,
    strings,
    locale,
    page.slug,
    p + "PageTitle",
    p + "MetaDescription",
  );
}

// Render the site-wide 404 page (src/site/404.html) for GitHub Pages. A
// single Spanish page at the root — GitHub Pages only serves one 404.html
// at the domain root, so there's no per-locale variant.
function render404Page(template, strings, locale = "es") {
  // Pages serves this document at the missing URL, potentially nested.
  const resolvedAssetsPrefix = "/assets/";
  const ogImage = socialImage();
  let html = template;

  const simpleKeys = [
    "wordmark",
    "wordmarkSmall",
    "extensionHeading",
    "extensionDescription",
    "notFoundExploreLabel",
    "notFoundHomeLink",
    "notFoundPickingLink",
    "notFoundV7Link",
  ];
  simpleKeys.forEach(function (key) {
    html = html.split("%%" + key + "%%").join(strings[key] || "");
  });

  html = html.split("%%PAGE_TITLE%%").join(strings.notFoundPageTitle || "");
  html = html
    .split("%%PAGE_META_DESCRIPTION%%")
    .join(strings.notFoundMetaDescription || "");
  html = html.split("%%PAGE_H1%%").join(strings.notFoundH1 || "");
  html = html.split("%%PAGE_LEAD%%").join(strings.notFoundLead || "");
  html = html
    .split("%%NOTE_FINDER_PROMO%%")
    .join(noteFinderPromo(strings, locale))
    .split("%%ARPEGGIO_PROMO%%")
    .join(arpeggioPromo(strings, locale))
    .split("%%TAB_EDITOR_PROMO%%")
    .join(tabEditorPromo(strings, locale))
    .split("%%EXTENSIONS_LIST%%")
    .join(extensionsList(strings));

  html = html.replace(
    '<html lang="es">',
    '<html lang="' + localeConfig(locale).htmlLang + '">',
  );
  html = html.split("%%ASSETS_PREFIX%%").join(resolvedAssetsPrefix);
  html = html.split("%%homeHref%%").join(homeHref(locale));
  html = html.split("%%V7_PAGE_HREF%%").join(v7PageHref(locale));
  html = html
    .split("%%PICKING_PAGE_HREF%%")
    .join(v7PageHref(locale, INTERVALS_PAGE.slug));
  html = html.split("%%ogImage%%").join(ogImage);
  html = html.split("%%EXTENSION_CTA_BUTTON%%").join(ctaButton(strings));
  html = html
    .split("%%MANIFEST_HREF%%")
    .join(resolvedAssetsPrefix + "manifest." + locale + ".webmanifest");
  html = html.split("%%SW_PATH%%").join("/sw.js");

  return html;
}

// ---- build -----------------------------------------------------------------

console.log("==> Building site assets...");

// A dev build reuses the previous output only if that was a dev build too:
// a production output holds fingerprinted file names.
if (!DEV || !fs.existsSync(DEV_MARKER)) {
  fs.rmSync(DIST_SITE, { recursive: true, force: true });
}
const ASSETS_DIST = path.join(DIST_SITE, "assets");
const VENDOR_DIST = path.join(ASSETS_DIST, "vendor");
ensureDir(ASSETS_DIST);
ensureDir(VENDOR_DIST);
copyFile(
  path.join(ROOT, "src/extensions/fifths/icon.svg"),
  path.join(ASSETS_DIST, "circle-of-fifths.svg"),
);

// Shared JS.
[
  "chords-db.js",
  "chord-diagram.js",
  "chord-card.js",
  "chord-positions.js",
  "chord-search.js",
  "note-names.js",
  "note-match.js",
  "tab-editor.js",
].forEach(function (f) {
  copyFile(path.join(SRC_SHARED, f), path.join(ASSETS_DIST, f));
});
// Site-specific JS and CSS.
copyFile(
  path.join(SRC_SITE, "chord-finder.js"),
  path.join(ASSETS_DIST, "chord-finder.js"),
);
copyFile(
  path.join(SRC_SITE, "v7-guide.js"),
  path.join(ASSETS_DIST, "v7-guide.js"),
);
copyFile(
  path.join(SRC_SITE, "v7-minor.js"),
  path.join(ASSETS_DIST, "v7-minor.js"),
);
copyFile(
  path.join(SRC_SHARED, "v7-page-render.js"),
  path.join(ASSETS_DIST, "v7-page-render.js"),
);
copyFile(
  path.join(SRC_SHARED, "v7-chord-overrides.js"),
  path.join(ASSETS_DIST, "v7-chord-overrides.js"),
);
copyFile(
  path.join(SRC_SITE, "fifths-wheel.js"),
  path.join(ASSETS_DIST, "fifths-wheel.js"),
);
copyFile(
  path.join(SRC_SITE, "fifths-experiment.js"),
  path.join(ASSETS_DIST, "fifths-experiment.js"),
);
copyFile(
  path.join(SRC_SITE, "circle-fifths.js"),
  path.join(ASSETS_DIST, "circle-fifths.js"),
);
copyFile(
  path.join(SRC_SITE, "circle-fifths-minor.js"),
  path.join(ASSETS_DIST, "circle-fifths-minor.js"),
);
copyFile(
  path.join(SRC_SHARED, "circle-render.js"),
  path.join(ASSETS_DIST, "circle-render.js"),
);
copyFile(
  path.join(SRC_SITE, "ninth-guide.js"),
  path.join(ASSETS_DIST, "ninth-guide.js"),
);
copyFile(
  path.join(SRC_SITE, "dim-guide.js"),
  path.join(ASSETS_DIST, "dim-guide.js"),
);
copyFile(
  path.join(SRC_SHARED, "dim-page-render.js"),
  path.join(ASSETS_DIST, "dim-page-render.js"),
);
copyFile(
  path.join(SRC_SITE, "note-finder.js"),
  path.join(ASSETS_DIST, "note-finder.js"),
);
fs.writeFileSync(path.join(ASSETS_DIST, "site.css"), readSiteCss(), "utf8");
copyFile(
  path.join(SRC_SITE, "picking-render.js"),
  path.join(ASSETS_DIST, "picking-render.js"),
);
copyFile(
  path.join(SRC_SITE, "guitar-player-cubist-left-head.svg"),
  path.join(ASSETS_DIST, "guitar-player-cubist-left-head.svg"),
);
copyFile(
  path.join(SRC_SITE, "guitar-player-cubist-left-head.svg"),
  path.join(ASSETS_DIST, "favicon.svg"),
);
// Vendored svguitar, fuzzysort, and jsPDF.
copyFile(
  path.join(SRC_VENDOR, "svguitar.umd.js"),
  path.join(VENDOR_DIST, "svguitar.umd.js"),
);
copyFile(
  path.join(SRC_VENDOR, "fuzzysort.js"),
  path.join(VENDOR_DIST, "fuzzysort.js"),
);
copyFile(
  path.join(SRC_VENDOR, "jspdf.umd.min.js"),
  path.join(VENDOR_DIST, "jspdf.umd.min.js"),
);
// The pinned ascii-tabs release only ships es/en message presets: add the
// pt-BR one at copy time so the editor's own labels are in Portuguese.
{
  const presets = "const PRESETS = { en: MESSAGES_EN, es: MESSAGES_ES };";
  const source = fs.readFileSync(ASCII_TABS, "utf8");
  if (source.indexOf(presets) === -1) {
    fail("ascii-tabs.js: PRESETS declaration not found; update the pt-BR patch in build-site.js");
  }
  const messagesPt = `const MESSAGES_PT = {
  hint: 'Clique em uma corda e digite o número da casa.',
  copy: 'Copiar tablatura',
  copied: 'Copiado',
  delete: 'Excluir tablatura',
  add: 'Nova tablatura',
  fret: 'Casa',
  annotation: 'Editar anotação da coluna',
  tabTitle: 'Editar título da tablatura',
  spacing: 'Espaçamento',
  notation: 'Notação',
  frets: 'Números das casas',
  letters: 'Letras (E D F)',
  solfege: 'Notas em solfejo (mi ré fá)',
};
`;
  fs.writeFileSync(
    path.join(VENDOR_DIST, "ascii-tabs.js"),
    source.replace(
      presets,
      messagesPt + "const PRESETS = { en: MESSAGES_EN, es: MESSAGES_ES, pt: MESSAGES_PT };",
    ),
    "utf8",
  );
}
// Shared editor is compiled locally from the pinned Git dependency.
["score-editor.css", "score-beta.js"].forEach(function (f) {
  copyFile(path.join(SRC_SITE, f), path.join(ASSETS_DIST, f));
});
const { buildEditor } = await import("partitura/build");
await buildEditor({ entryPoint: path.join(SRC_SITE, "score-editor.js"), outdir: ASSETS_DIST });
// Space-bar player of the score modals: Partitura's model, MusicXML reader and playback engine (the samples are the
// vendor/audio files buildEditor just published). The engine is not a package export, so it is aliased by path.
require("esbuild").buildSync({
  entryPoints: [path.join(SRC_SITE, "score-player.js")],
  outfile: path.join(ASSETS_DIST, "score-player.js"),
  bundle: true,
  minify: !DEV,
  format: "esm",
  platform: "browser",
  alias: {
    "partitura-playback": path.join(
      path.dirname(require.resolve("partitura/model")), "..", "src", "client", "score-playback.js",
    ),
  },
});
require("esbuild").buildSync({
  entryPoints: [path.join(SRC_SITE, "toast.js")],
  outfile: path.join(ASSETS_DIST, "toast.js"),
  bundle: true,
  minify: true,
  format: "iife",
  define: { "process.env.NODE_ENV": '"production"' },
});
writeVerovioBrowser(path.join(SRC_VENDOR, "verovio-toolkit-wasm.js"), VENDOR_DIST);
// Raster score previews used by article and guide link cards.
["carcassi", "preludes", "arpeggios", "harmonic-field", "chord-scales"].forEach(function (name) {
  copyFile(
    path.join(SRC_SITE, "og-score-" + name + ".png"),
    path.join(ASSETS_DIST, "og-score-" + name + ".png"),
  );
});
["note-finder-empty.png", "og-tab-editor.png", "og-note-finder-es.png", "og-note-finder-en.png",
  "og-fifths-es.png", "og-fifths-en.png"].forEach(function (name) {
  copyFile(path.join(SRC_SITE, name), path.join(ASSETS_DIST, name));
});
// OG image (optional — skip silently if not present yet).
const ogImageSrc = path.join(SRC_SITE, "og-image.png");
if (fs.existsSync(ogImageSrc)) {
  copyFile(ogImageSrc, path.join(ASSETS_DIST, "og-image.png"));
} else {
  say("(src/site/og-image.png not found — og:image will 404 until added)");
}
// Score PDFs the article examples download.
const articlePdfDist = path.join(ASSETS_DIST, "articles", "carcassi");
ensureDir(articlePdfDist);
articleCarcassi.pdfFiles().forEach(function (pdf) {
  copyFile(pdf.src, path.join(articlePdfDist, pdf.name));
});
copyFile(
  articleCarcassi.cardImage().src,
  path.join(articlePdfDist, articleCarcassi.cardImage().name),
);
// Independent score downloads and modal pages for each edition.
[articlePreludes, articlePreludes.santisteban, articlePreludes.waltzes, articleProgressive, articleAguado, articleSagreras, articleSagreras.segundas, articleSor, articleSorEstudios, articleSorOp6, articleSorOp44, articleBarrios, articleGiuliani, articleGiulianiArpegios].forEach(function (edition) {
  const folder = path.basename(edition.PREVIEW_DIR);
  const target = path.join(ASSETS_DIST, "articles", folder);
  ensureDir(path.join(target, "full"));
  edition.pdfFiles().forEach((pdf) => {
    copyFile(pdf.src, path.join(target, pdf.name));
    // The viewer's "I" shortcut opens the score in the editor from its MusicXML, which sits next to the PDF.
    const xml = pdf.src.replace(/\.pdf$/i, ".musicxml");
    if (fs.existsSync(xml)) copyFile(xml, path.join(target, pdf.name.replace(/\.pdf$/i, ".musicxml")));
  });
  const image = edition.cardImage();
  copyFile(image.src, path.join(target, image.name));
  edition.pageSvgFiles().forEach((page) => copyFile(page.src, path.join(target, "full", page.name)));
  // Card previews as their own files: the collection pages load them as <img> instead of inlining them.
  ensureDir(path.join(target, "cards"));
  edition.cardSvgFiles().forEach((card) => fs.writeFileSync(path.join(target, "cards", card.name), card.content, "utf8"));
});
// Music theory articles: their figures' scripts and the generated card images.
["music-figures.js", "harmonic-field.js", "chord-scales.js", "voice-figures.js"].forEach(function (name) {
  copyFile(path.join(SRC_SITE, name), path.join(ASSETS_DIST, name));
});
[articleHarmonicField, articleChordScales].forEach(function (article) {
  const image = article.cardImage();
  const file = path.join(DIST_SITE, image.url.slice(1));
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, image.content, "utf8");
});
const arpeggiosDist = path.join(ASSETS_DIST, "articles", "arpeggios");
ensureDir(arpeggiosDist);
copyFile(articleArpeggios.cardImage().src, path.join(arpeggiosDist, articleArpeggios.cardImage().name));
// Store-facing static pages.
const storeDist = path.join(DIST_SITE, "store");
ensureDir(storeDist);
copyFile(
  path.join(SRC_STORE, "privacy-policy.html"),
  path.join(storeDist, "privacy-policy.html"),
);
// Circle of Fifths has its own privacy policy, which the Chrome Web Store requires.
const storeFifthsDist = path.join(storeDist, "fifths");
ensureDir(storeFifthsDist);
copyFile(
  path.join(ROOT, "store", "fifths", "privacy-policy.html"),
  path.join(storeFifthsDist, "privacy-policy.html"),
);

// ---- PWA: icons ------------------------------------------------------------
// Use the committed logo renders on every machine, including deployment
// runners without rsvg-convert. Regenerate with node scripts/generate-pwa-icons.js.
console.log("==> Copying PWA icons...");
const ICONS_DIST = path.join(ASSETS_DIST, "icons");
ensureDir(ICONS_DIST);
[192, 512].forEach(function (size) {
  const file = "icon-" + size + ".png";
  copyFile(path.join(SRC_SITE, "icons", file), path.join(ICONS_DIST, file));
});

// ---- PWA: web app manifest (one per locale) --------------------------------

console.log("==> Writing web app manifests...");
function writeManifest(locale, strings) {
  const name = {
    es: "Acordes para la guitarra",
    en: "Guitar Chords",
    pt: "Acordes para violão",
  }[locale];
  const shortName = strings.wordmark || name;
  const manifest = {
    name: name,
    short_name: shortName,
    description: strings.metaDescription || "",
    lang: strings.htmlLang || locale,
    start_url: homeHref(locale),
    scope: "/",
    display: "standalone",
    background_color: "#fdfaf5",
    theme_color: "#fdfaf5",
    icons: [
      {
        src: "favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };
  const out = path.join(ASSETS_DIST, "manifest." + locale + ".webmanifest");
  fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  say(path.relative(ROOT, out));
}

// ---- PWA: service worker (root scope, offline app-shell) -------------------

console.log("==> Writing service worker...");
const swTemplate = fs.readFileSync(path.join(SRC_SITE, "sw.js"), "utf8");
const cacheVersion = new Date()
  .toISOString()
  .replace(/[^0-9]/g, "")
  .slice(0, 14);
const precacheUrls = [
  "/",
  "/en",
  "/assets/site.css",
  "/assets/favicon.svg",
  "/assets/chords-db.js",
  "/assets/chord-diagram.js",
  "/assets/chord-positions.js",
  "/assets/chord-search.js",
  "/assets/note-names.js",
  "/assets/chord-finder.js",
  "/assets/fifths-wheel.js",
  "/assets/circle-render.js",
  "/assets/circle-fifths.js",
  "/assets/circle-fifths-minor.js",
  "/assets/dim-guide.js",
  "/assets/ninth-guide.js",
  "/assets/dim-page-render.js",
  "/assets/note-match.js",
  "/assets/note-finder.js",
  "/assets/vendor/svguitar.umd.js",
  "/assets/vendor/fuzzysort.js",
  "/assets/vendor/ascii-tabs.js",
  "/assets/tab-editor.js",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
  "/assets/picking-render.js",
  "/404.html",
];
const swOut = swTemplate
  .split("%%CACHE_VERSION%%")
  .join(cacheVersion)
  .split("%%PRECACHE_URLS%%")
  .join(JSON.stringify(precacheUrls))
  .split("%%START_URL%%")
  .join("/");
const swFile = path.join(DIST_SITE, "sw.js");
fs.writeFileSync(
  swFile,
  DEV
    ? // Unfingerprinted assets would go stale in a precache, so dev drops the worker.
      "self.addEventListener('install',()=>self.skipWaiting());" +
        "self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));"
    : swOut,
  "utf8",
);
say(path.relative(ROOT, swFile));

console.log("==> Rendering locale pages...");

// Every catalog must have exactly the same keys as the Spanish one: a missing
// or extra key means untranslated (or stale) text would ship.
{
  const catalogKeys = function (locale) {
    const file = path.join(SRC_I18N, "strings." + locale + ".json");
    if (!fs.existsSync(file)) fail("Missing: " + file);
    return Object.keys(JSON.parse(fs.readFileSync(file, "utf8")));
  };
  const reference = new Set(catalogKeys("es"));
  LOCALES.forEach(function (locale) {
    const keys = new Set(catalogKeys(locale));
    const missing = [...reference].filter(function (k) { return !keys.has(k); });
    const extra = [...keys].filter(function (k) { return !reference.has(k); });
    if (missing.length || extra.length) {
      fail(
        "strings." + locale + ".json keys differ from strings.es.json" +
          (missing.length ? " | missing: " + missing.join(", ") : "") +
          (extra.length ? " | extra: " + extra.join(", ") : ""),
      );
    }
  });
}

LOCALES.forEach(function (locale) {
  const stringsPath = path.join(SRC_I18N, "strings." + locale + ".json");
  if (!fs.existsSync(stringsPath)) fail("Missing: " + stringsPath);
  const strings = JSON.parse(fs.readFileSync(stringsPath, "utf8"));

  writeManifest(locale, strings);

  {
    const sections = NINTH_GROUPS.map(function (group) {
      return `<section aria-labelledby="ninth-${group}"><h2 id="ninth-${group}">${strings["ninth" + group + "Title"]}</h2><p class="dim-section-lead">${strings["ninth" + group + "Lead"]}</p><div class="dim-grid ninth-grid" id="ninthGrid-${group}"></div></section>`;
    }).join("\n");
    const html = renderDimPage(ninthTemplate.replace("%%NINTH_SECTIONS%%", sections), strings, locale, { slug: NINTH_SLUG, prefix: "ninth", script: "ninth-guide.js" });
    const outFile = path.join(DIST_SITE, pageFile(NINTH_SLUG, locale));
    ensureDir(path.dirname(outFile));
    fs.writeFileSync(outFile, html, "utf8");
    say(path.relative(ROOT, outFile));
  }

  if (locale === "es") {
    const html = render(template, strings, locale, "assets/", "root");
    const outFile = path.join(DIST_SITE, "index.html");
    fs.writeFileSync(outFile, html, "utf8");
    say(path.relative(ROOT, outFile));

    V7_PAGES.forEach(function (page) {
      const v7Html = renderV7Page(v7Template, strings, locale, page);
      const v7OutFile = path.join(DIST_SITE, page.slug + ".html");
      fs.writeFileSync(v7OutFile, v7Html, "utf8");
      say(path.relative(ROOT, v7OutFile));
    });

    CIRCLE_PAGES.forEach(function (page) {
      const circleHtml = renderCirclePage(
        page.slug === "circulo-de-quintas" ? fifthsTemplate : circleTemplate,
        strings,
        locale,
        page,
      );
      const circleOutFile = path.join(DIST_SITE, pageFile(page.slug, locale));
      ensureDir(path.dirname(circleOutFile));
      fs.writeFileSync(circleOutFile, circleHtml, "utf8");
      say(path.relative(ROOT, circleOutFile));
    });

    {
      const dimHtml = renderDimPage(dimTemplate, strings, locale);
      const dimOutFile = path.join(DIST_SITE, DIM_SLUG + ".html");
      fs.writeFileSync(dimOutFile, dimHtml, "utf8");
      say(path.relative(ROOT, dimOutFile));
    }

    {
      const noteFinderHtml = renderNoteFinderPage(
        noteFinderTemplate,
        strings,
        locale,
      );
      const noteFinderOutFile = path.join(
        DIST_SITE,
        pageFile(NOTE_FINDER_SLUG, locale),
      );
      ensureDir(path.dirname(noteFinderOutFile));
      fs.writeFileSync(noteFinderOutFile, noteFinderHtml, "utf8");
      say(path.relative(ROOT, noteFinderOutFile));
    }

    {
      const tabEditorHtml = renderTabEditorPage(
        tabEditorTemplate,
        strings,
        locale,
      );
      const tabEditorOutFile = path.join(DIST_SITE, pageFile(TAB_EDITOR_SLUG, locale));
      ensureDir(path.dirname(tabEditorOutFile));
      fs.writeFileSync(tabEditorOutFile, tabEditorHtml, "utf8");
      say(path.relative(ROOT, tabEditorOutFile));
    }

    {
      const sixthsHtml = renderSixthsPage(sixthsTemplate, strings, locale);
      const sixthsOutFile = path.join(DIST_SITE, SIXTHS_SLUG + ".html");
      fs.writeFileSync(sixthsOutFile, sixthsHtml, "utf8");
      say(path.relative(ROOT, sixthsOutFile));
    }

    {
      const privacyOutFile = path.join(DIST_SITE, PRIVACY_SLUG + ".html");
      fs.writeFileSync(
        privacyOutFile,
        renderPrivacyPage(privacyTemplate, strings, locale),
        "utf8",
      );
      say(path.relative(ROOT, privacyOutFile));
    }

    writeArticlePages(strings, locale);

    {
      const scoreOutFile = path.join(DIST_SITE, SCORE_EDITOR_SLUG + ".html");
      fs.writeFileSync(
        scoreOutFile,
        renderScoreEditorPage(scoreEditorTemplate, strings, locale),
        "utf8",
      );
      say(path.relative(ROOT, scoreOutFile));
    }

    ALL_PICKING_PAGES.forEach(function (page) {
      const pickingHtml = renderPickingPage(
        intervalsTemplate,
        strings,
        locale,
        page,
      );
      const pickingOutFile = path.join(DIST_SITE, page.slug + ".html");
      fs.writeFileSync(pickingOutFile, pickingHtml, "utf8");
      say(path.relative(ROOT, pickingOutFile));
    });
    return;
  }

  const localeDir = path.join(DIST_SITE, locale);
  ensureDir(localeDir);

  const cleanHtml = render(template, strings, locale, "assets/", "clean");
  const cleanUrlFile = path.join(DIST_SITE, locale + ".html");
  fs.writeFileSync(cleanUrlFile, cleanHtml, "utf8");
  say(path.relative(ROOT, cleanUrlFile));

  const html = render(template, strings, locale, "../assets/", "nested");
  const outFile = path.join(localeDir, "index.html");
  fs.writeFileSync(outFile, html, "utf8");
  say(path.relative(ROOT, outFile));

  V7_PAGES.forEach(function (page) {
    const v7Html = renderV7Page(v7Template, strings, locale, page);
    const v7OutFile = path.join(DIST_SITE, pageFile(page.slug, locale));
    fs.writeFileSync(v7OutFile, v7Html, "utf8");
    say(path.relative(ROOT, v7OutFile));
  });

  CIRCLE_PAGES.forEach(function (page) {
    const circleHtml = renderCirclePage(
      page.slug === "circulo-de-quintas" ? fifthsTemplate : circleTemplate,
      strings,
      locale,
      page,
    );
    const circleOutFile = path.join(DIST_SITE, pageFile(page.slug, locale));
    ensureDir(path.dirname(circleOutFile));
    fs.writeFileSync(circleOutFile, circleHtml, "utf8");
    say(path.relative(ROOT, circleOutFile));
  });

  {
    const dimHtml = renderDimPage(dimTemplate, strings, locale);
    const dimOutFile = path.join(DIST_SITE, pageFile(DIM_SLUG, locale));
    fs.writeFileSync(dimOutFile, dimHtml, "utf8");
    say(path.relative(ROOT, dimOutFile));
  }

  {
    const noteFinderHtml = renderNoteFinderPage(
      noteFinderTemplate,
      strings,
      locale,
    );
    const noteFinderOutFile = path.join(DIST_SITE, pageFile(NOTE_FINDER_SLUG, locale));
    ensureDir(path.dirname(noteFinderOutFile));
    fs.writeFileSync(noteFinderOutFile, noteFinderHtml, "utf8");
    say(path.relative(ROOT, noteFinderOutFile));
  }

  {
    const tabEditorHtml = renderTabEditorPage(
      tabEditorTemplate,
      strings,
      locale,
    );
    const tabEditorOutFile = path.join(DIST_SITE, pageFile(TAB_EDITOR_SLUG, locale));
    ensureDir(path.dirname(tabEditorOutFile));
    fs.writeFileSync(tabEditorOutFile, tabEditorHtml, "utf8");
    say(path.relative(ROOT, tabEditorOutFile));
  }

  {
    const sixthsHtml = renderSixthsPage(sixthsTemplate, strings, locale);
    const sixthsOutFile = path.join(DIST_SITE, pageFile(SIXTHS_SLUG, locale));
    fs.writeFileSync(sixthsOutFile, sixthsHtml, "utf8");
    say(path.relative(ROOT, sixthsOutFile));
  }

  {
    const privacyOutFile = path.join(DIST_SITE, pageFile(PRIVACY_SLUG, locale));
    fs.writeFileSync(
      privacyOutFile,
      renderPrivacyPage(privacyTemplate, strings, locale),
      "utf8",
    );
    say(path.relative(ROOT, privacyOutFile));
  }

  writeArticlePages(strings, locale);

  {
    const scoreOutFile = path.join(DIST_SITE, pageFile(SCORE_EDITOR_SLUG, locale));
    fs.writeFileSync(
      scoreOutFile,
      renderScoreEditorPage(scoreEditorTemplate, strings, locale),
      "utf8",
    );
    say(path.relative(ROOT, scoreOutFile));
  }

  ALL_PICKING_PAGES.forEach(function (page) {
    const pickingHtml = renderPickingPage(
      intervalsTemplate,
      strings,
      locale,
      page,
    );
    const pickingOutFile = path.join(DIST_SITE, pageFile(page.slug, locale));
    fs.writeFileSync(pickingOutFile, pickingHtml, "utf8");
    say(path.relative(ROOT, pickingOutFile));
  });
});

console.log("==> Rendering 404 page...");
{
  const esStringsPath = path.join(SRC_I18N, "strings.es.json");
  const esStrings = JSON.parse(fs.readFileSync(esStringsPath, "utf8"));
  const notFoundHtml = render404Page(notFoundTemplate, esStrings);
  const notFoundOutFile = path.join(DIST_SITE, "404.html");
  fs.writeFileSync(notFoundOutFile, notFoundHtml, "utf8");
  say(path.relative(ROOT, notFoundOutFile));
}

// ---- Hamburger menu in the header of every page ----------------------------
// Replaces the old EN/ES toggle. Runs on the built HTML, like the privacy
// link below, so every template only carries the <!--SITE_MENU--> marker.

const SITE_MENU_SCRIPT =
  "<script>(function(){var m=document.currentScript.previousElementSibling;" +
  "function c(){m.removeAttribute('open')}" +
  "document.addEventListener('click',function(e){if(!m.contains(e.target))c()});" +
  "document.addEventListener('keydown',function(e){if(e.key==='Escape')c()});" +
  "})()</script>";

function siteMenu(strings, locale, file) {
  const link = function (href, label, beta = false, desktopOnly = false) {
    const externalLabel =
      label + " — " + ({ es: "Abrir en otra pestaña", en: "Open in a new tab", pt: "Abrir em outra aba" }[locale]);
    return '<div class="site-menu-row' + (desktopOnly ? ' desktop-only' : '') + '"><a href="' + href + '">' + escapeHtml(label) +
      (beta ? ' <span class="beta-badge">Beta</span>' : '') +
      '</a><a class="site-menu-external" href="' + href +
      '" target="_blank" rel="noopener" aria-label="' + escapeHtml(externalLabel) +
      '" title="' + escapeHtml(externalLabel) +
      '"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/></svg></a></div>';
  };
  const items = [
    link(homeHref(locale), strings.menuChordFinder),
    link(pagePath(TAB_EDITOR_SLUG, locale), strings.menuCreateTabs),
    link(pagePath("identificar-acordes-por-notas", locale), strings.menuIdentifyChords),
  ];
  items.push(link(pagePath(SCORE_EDITOR_SLUG, locale), strings.menuScoreEditor, true, true));
  items.push(link(pagePath("circulo-de-quintas", locale), strings.menuFifths));
  if (isTranslated(ARTICLE_ARPEGGIOS_SLUG, locale))
    items.push(link(pagePath(ARTICLE_ARPEGGIOS_SLUG, locale), strings.artArpeggiosH1));
  const carcassiScores = [
    [ARTICLE_PRELUDES_SLUG, strings.artPreludesH1],
    [ARTICLE_SANTISTEBAN_SLUG, strings.artSantistebanH1],
    [ARTICLE_WALTZES_SLUG, strings.artWaltzesH1],
    [ARTICLE_PROGRESSIVE_SLUG, strings.artProgressiveH1],
  ];
  const sorScores = [
    [ARTICLE_SOR_SLUG, strings.artSorH1],
    [ARTICLE_SOR_OP44_SLUG, strings.artSorOp44H1],
    [ARTICLE_SOR_ESTUDIOS_SLUG, strings.artSorEstudiosH1],
    [ARTICLE_SOR_OP6_SLUG, strings.artSorOp6H1],
  ];
  const giulianiScores = [
    [ARTICLE_GIULIANI_SLUG, strings.artGiulianiH1],
    [ARTICLE_GIULIANI_ARPEGIOS_SLUG, strings.artGiulianiArpegiosH1],
  ];
  const sagrerasScores = [
    [ARTICLE_SAGRERAS_SLUG, strings.artSagrerasH1],
    [ARTICLE_SAGRERAS_SEGUNDAS_SLUG, strings.artSagreras2H1],
  ];
  const otherScores = [
    [ARTICLE_AGUADO_SLUG, strings.artAguadoH1],
    [ARTICLE_BARRIOS_SLUG, strings.artBarriosH1],
  ];
  const menuLinks = function (pages) {
    return pages
      .filter(function (a) {
        return isTranslated(a[0], locale);
      })
      .map(function (a) {
        return link(pagePath(a[0], locale), a[1]);
      })
      .join("");
  };
  const scoreGroup = function (label, pages) {
    const links = menuLinks(pages);
    return links
      ? '<p class="site-menu-heading site-menu-score-heading">' +
        escapeHtml(label) +
        "</p>" +
        links
      : "";
  };
  const articleLinks = menuLinks([
    [ARTICLE_CARCASSI_SLUG, strings.artCarcH1],
    [ARTICLE_HARMONIC_FIELD_SLUG, strings.artFieldH1],
    [ARTICLE_CHORD_SCALES_SLUG, strings.artScalesH1],
  ]);
  const scoreLinks =
    scoreGroup(strings.menuScoresCarcassi, carcassiScores) +
    scoreGroup(strings.menuScoresSor, sorScores) +
    scoreGroup(strings.menuScoresGiuliani, giulianiScores) +
    scoreGroup(strings.menuScoresSagreras, sagrerasScores) +
    scoreGroup(strings.menuScoresOther, otherScores);
  return (
    '<details class="site-menu"><summary aria-label="' +
    escapeHtml(strings.menuButtonLabel) +
    '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></summary>' +
    '<nav class="site-menu-panel" aria-label="' +
    escapeHtml(strings.menuButtonLabel) +
    '">' +
    '<div class="site-menu-col"><p class="site-menu-heading">' +
    escapeHtml(strings.menuResources) +
    "</p>" +
    items.join("") +
    (articleLinks
      ? '<p class="site-menu-heading">' +
        escapeHtml(strings.menuArticles) +
        "</p>" +
        articleLinks
      : "") +
    "</div>" +
    (scoreLinks
      ? '<div class="site-menu-col"><p class="site-menu-heading">' +
        escapeHtml(strings.menuScores) +
        "</p>" +
        scoreLinks +
        "</div>"
      : "") +
    '<div class="site-menu-wide"><p class="site-menu-heading">' +
    escapeHtml(strings.menuExtensions) +
    "</p>" +
    '<a class="site-menu-ext" href="' + escapeHtml(fifthsExtensionStoreUrl()) +
    '" target="_blank" rel="noopener"><span><strong>' + escapeHtml(strings.menuFifths) + '</strong><small>' +
    escapeHtml(strings.fifthsExtensionDescription) +
    '</small></span><img src="/assets/circle-of-fifths.svg" alt="" width="48" height="48"></a>' +
    '<a class="site-menu-ext" href="' +
    extensionStoreUrl() +
    '" target="_blank" rel="noopener"><span><strong>' +
    escapeHtml(strings.menuChordFinder) +
    "</strong><small>" +
    escapeHtml(strings.extensionDescription) +
    '</small></span><img src="/assets/guitar-player-cubist-left-head.svg" alt="" width="48" height="48"></a></div>' +
    "</nav></details>" +
    SITE_MENU_SCRIPT
  );
}

// Idioma de un archivo construido, por su ruta relativa a dist/site.
function localeOfFile(rel) {
  const found = LOCALE_CODES.find(function (code) {
    const prefix = localeConfig(code).prefix;
    return prefix && (rel === prefix + ".html" || rel.indexOf(prefix + "/") === 0);
  });
  return found || "es";
}

console.log("==> Adding the hamburger menu to every page...");
{
  const menuStrings = {};
  LOCALES.forEach(function (locale) {
    menuStrings[locale] = JSON.parse(
      fs.readFileSync(path.join(SRC_I18N, "strings." + locale + ".json"), "utf8"),
    );
  });
  const addSiteMenu = function (dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (entry) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "assets" || entry.name === "store") return;
        addSiteMenu(full);
        return;
      }
      if (!entry.name.endsWith(".html")) return;
      const rel = path.relative(DIST_SITE, full).split(path.sep).join("/");
      const locale = localeOfFile(rel);
      const html = fs.readFileSync(full, "utf8");
      if (html.indexOf("<!--SITE_MENU-->") === -1) return;
      fs.writeFileSync(
        full,
        html.split("<!--SITE_MENU-->").join(siteMenu(menuStrings[locale], locale, rel)),
        "utf8",
      );
    });
  };
  addSiteMenu(DIST_SITE);
}

// ---- Privacy policy link at the bottom of every page -------------------------
// Runs on the built HTML so every page, including pages without a footer,
// links to the policy in its own language.

function withPrivacyLink(html, locale) {
  const label = {
    es: "Política de privacidad",
    en: "Privacy policy",
    pt: "Política de privacidade",
  }[locale];
  const href = pagePath(PRIVACY_SLUG, locale);
  if (html.indexOf('class="privacy-link"') !== -1) return html;
  const link =
    '<p class="privacy-link"><a href="' + href + '">' + label + "</a></p>";
  const bodyEnd = html.lastIndexOf("</body>");
  if (bodyEnd === -1) return html;
  return html.slice(0, bodyEnd) + link + "\n  " + html.slice(bodyEnd);
}

console.log("==> Linking the privacy policy at the bottom of every page...");
function addPrivacyLinks(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (entry) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "assets" || entry.name === "store") return;
      addPrivacyLinks(full);
      return;
    }
    if (!entry.name.endsWith(".html")) return;
    const rel = path.relative(DIST_SITE, full).split(path.sep).join("/");
    const locale = localeOfFile(rel);
    const html = fs.readFileSync(full, "utf8");
    const linked = withPrivacyLink(html, locale);
    if (linked !== html) fs.writeFileSync(full, linked, "utf8");
  });
}
addPrivacyLinks(DIST_SITE);

// ---- Portuguese 404 --------------------------------------------------------
// GitHub Pages serves one 404.html for every missing URL, so the Spanish page
// carries the Portuguese one and swaps to it, before first paint, when the
// requested path is under /pt/. Crawlers never index either (noindex).

console.log("==> Embedding the Portuguese 404 page...");
{
  const ptStrings = JSON.parse(
    fs.readFileSync(path.join(SRC_I18N, "strings.pt.json"), "utf8"),
  );
  let ptHtml = render404Page(notFoundTemplate, ptStrings, "pt");
  ptHtml = ptHtml
    .split("<!--SITE_MENU-->")
    .join(siteMenu(ptStrings, "pt", "404.html"));
  ptHtml = withPrivacyLink(ptHtml, "pt");
  const swap =
    "<script>if(/^\\/pt(\\/|$)/.test(location.pathname)){" +
    // document.open() is ignored while the parser is still running, so the swap
    // waits for DOMContentLoaded; meanwhile the Spanish page stays hidden.
    "document.documentElement.style.visibility='hidden';" +
    "document.addEventListener('DOMContentLoaded',function(){document.open();document.write(" +
    JSON.stringify(ptHtml).replace(/<\//g, "<\\/").replace(/<!--/g, "<\\!--") +
    ");document.close()})}</script>\n    ";
  const file = path.join(DIST_SITE, "404.html");
  const esHtml = fs.readFileSync(file, "utf8");
  const headEnd = esHtml.indexOf('<meta name="robots"');
  if (headEnd === -1) fail("404.html: robots meta not found");
  fs.writeFileSync(file, esHtml.slice(0, headEnd) + swap + esHtml.slice(headEnd), "utf8");
}

// ---- Redirects for the old URLs (Spanish slugs under /en/, moved folders) ----
// GitHub Pages has no server redirects: minimal HTML with canonical, meta
// refresh and noindex. Not in the sitemap. See docs/adr/0003.

console.log("==> Writing redirects for the old URLs...");
allRedirects().forEach(function (redirect) {
  const redirectFile = path.join(DIST_SITE, redirect.file);
  ensureDir(path.dirname(redirectFile));
  fs.writeFileSync(redirectFile, redirectHtml(SITE_BASE_URL, redirect.to), "utf8");
  say(path.relative(ROOT, redirectFile));
});

// ---- robots.txt ------------------------------------------------------------

console.log("==> Writing robots.txt...");
const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "",
  "Sitemap: " + SITE_BASE_URL + "/sitemap.xml",
  "",
].join("\n");
const robotsFile = path.join(DIST_SITE, "robots.txt");
fs.writeFileSync(robotsFile, robotsTxt, "utf8");
say(path.relative(ROOT, robotsFile));

// ---- sitemap.xml -----------------------------------------------------------

console.log("==> Writing sitemap.xml...");
const today = new Date().toISOString().slice(0, 10);

// Each entry: URL path, the built file whose content defines "modified", and
// (for translated pages) the alternates per locale. lastmod comes from the
// build-generated content-hash manifest.
const sitemapEntries = [];
// pages: [{ locale, loc, file, priority }] one per published language.
function addTranslated(pages) {
  const alternates = pages.map(function (page) {
    return { hreflang: localeConfig(page.locale).hreflang, loc: page.loc };
  });
  pages.forEach(function (page) {
    sitemapEntries.push({
      loc: page.loc,
      file: page.file,
      changefreq: "monthly",
      priority: page.priority,
      alternates: alternates,
    });
  });
}
// Priority of the first language, then a lower one for the rest.
function priorityFor(locale, priorities) {
  return locale === "es" ? priorities[0] : priorities[1];
}
function addHome() {
  addTranslated(
    LOCALES.map(function (locale) {
      return {
        locale: locale,
        loc: locale === "es" ? "/" : homeHref(locale),
        file: locale === "es" ? "index.html" : localeConfig(locale).prefix + ".html",
        priority: priorityFor(locale, ["1.0", "0.9"]),
      };
    }),
  );
}
addHome();
// Pages are keyed by their registered slug (scripts/lib/slugs.js).
function addSlugPages(slugs, priorities) {
  slugs.forEach(function (slug) {
    addTranslated(
      LOCALES.filter(function (locale) {
        return isTranslated(slug, locale);
      }).map(function (locale) {
        return {
          locale: locale,
          loc: pagePath(slug, locale),
          file: pageFile(slug, locale),
          priority: priorityFor(locale, priorities || ["0.5", "0.4"]),
        };
      }),
    );
  });
}
addSlugPages(["v7"], ["0.6", "0.5"]);
addSlugPages(["v7-menor"]);
addSlugPages(
  CIRCLE_PAGES.map(function (page) {
    return page.slug;
  }),
);
addSlugPages([NINTH_SLUG, DIM_SLUG, NOTE_FINDER_SLUG, SIXTHS_SLUG]);
addSlugPages([TAB_EDITOR_SLUG], ["0.7", "0.6"]);
addSlugPages([SCORE_EDITOR_SLUG], ["0.8", "0.7"]);
addSlugPages([PRIVACY_SLUG], ["0.3", "0.3"]);
addSlugPages(articleVoices.PAGES.map((page) => page.slug));
addSlugPages([ARTICLES_SLUG, SCORES_SLUG, ARTICLE_CARCASSI_SLUG, ARTICLE_HARMONIC_FIELD_SLUG, ARTICLE_CHORD_SCALES_SLUG, ARTICLE_PRELUDES_SLUG, ARTICLE_SANTISTEBAN_SLUG, ARTICLE_WALTZES_SLUG, ARTICLE_PROGRESSIVE_SLUG, ARTICLE_AGUADO_SLUG, ARTICLE_SAGRERAS_SLUG, ARTICLE_SAGRERAS_SEGUNDAS_SLUG, ARTICLE_SOR_SLUG, ARTICLE_SOR_OP44_SLUG, ARTICLE_SOR_ESTUDIOS_SLUG, ARTICLE_SOR_OP6_SLUG, ARTICLE_BARRIOS_SLUG, ARTICLE_GIULIANI_SLUG, ARTICLE_GIULIANI_ARPEGIOS_SLUG, ARTICLE_ARPEGGIOS_SLUG]);
addSlugPages(
  ALL_PICKING_PAGES.map(function (page) {
    return page.slug;
  }),
);
// The own page of every piece of every score collection, in the languages of its collection.
SCORE_COLLECTIONS.forEach(function (scores) {
  addSlugPages(scores.collection.publishedPieces().map(function (piece) {
    return scores.collection.pieceKey(piece);
  }), ["0.5", "0.4"]);
});
sitemapEntries.push({
  loc: "/store/privacy-policy.html",
  file: "store/privacy-policy.html",
  changefreq: "yearly",
  priority: "0.3",
});
sitemapEntries.push({
  loc: "/store/fifths/privacy-policy.html",
  file: "store/fifths/privacy-policy.html",
  changefreq: "yearly",
  priority: "0.3",
});
const lastmodManifestFile = path.join(
  ROOT,
  "src",
  "site",
  "sitemap-lastmod.json",
);
const lastmodContent = {};
sitemapEntries.forEach(function (entry) {
  lastmodContent[entry.loc] = fs.readFileSync(path.join(DIST_SITE, entry.file));
});
const resolvedLastmods = resolveLastmods(
  loadManifest(lastmodManifestFile),
  lastmodContent,
  today,
  lastmodRenames(),
);
saveManifest(lastmodManifestFile, resolvedLastmods.manifest);

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...sitemapEntries.flatMap(function (entry) {
    return [
      "  <url>",
      "    <loc>" + SITE_BASE_URL + entry.loc + "</loc>",
      "    <lastmod>" + resolvedLastmods.lastmods[entry.loc] + "</lastmod>",
      "    <changefreq>" + entry.changefreq + "</changefreq>",
      "    <priority>" + entry.priority + "</priority>",
      ...(entry.alternates || []).map(function (alt) {
        return (
          '    <xhtml:link rel="alternate" hreflang="' +
          alt.hreflang +
          '" href="' +
          SITE_BASE_URL +
          alt.loc +
          '"/>'
        );
      }),
      "  </url>",
    ];
  }),
  "</urlset>",
  "",
].join("\n");
const sitemapFile = path.join(DIST_SITE, "sitemap.xml");
fs.writeFileSync(sitemapFile, sitemapXml, "utf8");
say(path.relative(ROOT, sitemapFile));

// ---- CNAME (GitHub Pages custom domain) -----------------------------------

const cnameFile = path.join(DIST_SITE, "CNAME");
fs.writeFileSync(cnameFile, SITE_HOSTNAME + "\n", "utf8");
say(path.relative(ROOT, cnameFile));

// ---- .nojekyll (GitHub Pages) ----------------------------------------------

const noJekyll = path.join(DIST_SITE, ".nojekyll");
fs.writeFileSync(noJekyll, "", "utf8");
say(path.relative(ROOT, noJekyll));

// ---- Fingerprinted assets ---------------------------------
// Last step: every reference (HTML, JS, manifests, sw.js precache) is rewritten
// to content-hashed URLs, so a changed file always gets a new URL.

if (DEV) {
  fs.writeFileSync(DEV_MARKER, "", "utf8");
  console.log("==> Done (dev build, no minify/fingerprint).");
  process.exit(0);
}

console.log("==> Minifying assets...");
const minified = minifyAssets(ASSETS_DIST);
say(
  minified.files +
    " files, " +
    Math.round(minified.before / 1024) +
    " KiB -> " +
    Math.round(minified.after / 1024) +
    " KiB",
);

console.log("==> Fingerprinting assets...");
const fingerprinted = fingerprintAssets(DIST_SITE);
say(fingerprinted.size + " assets versioned");

console.log("==> Done. Site output: dist/site/");

})().catch(error => { console.error(error); process.exitCode = 1; });
