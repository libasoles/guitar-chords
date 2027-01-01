#!/usr/bin/env node
/* Decides which e2e suites a change needs. Reads changed file paths (one per
   line) from stdin and prints the CI matrix as JSON. With no input, or with
   `--all`, prints every suite. A file matched by SHARED, or claimed by no
   suite, runs all of them; docs, backend and unit tests run none. With
   `--since-green <file>` (pushes to main) each suite is diffed against the last
   commit where it passed, read from a JSON map {suite: sha|null}, so a suite
   skipped or still running on earlier pushes is not skipped now. */

/* The article suites (test/articles-<name>.e2e.js) share the page template, the
   score renderers and the harness, so those fan out to all of them; a score or
   a collection-specific renderer runs only its own suite. */
const ARTICLE_COMMON = [
  /^src\/site\/(article\.html|score-piece\.html|score-fingering\.js)$/,
  /^src\/shared\//,
  /^scripts\/lib\/(score-|editor-marks|chord-forms|structured-data|lastmod|fingerprint|article-(link|carcassi)\.js)/,
  /^scripts\/og-articles/,
  /^test\/articles-harness\./,
];
const articleSuite = (...specific) => ({ build: 'site', paths: [...specific, ...ARTICLE_COMMON] });
const ARTICLE_SUITES = {
  'articles-carcassi': articleSuite(/^src\/site\/(articles\/carcassi\/|og-score-carcassi\.)/, /^scripts\/articles\/carcassi\//, /^test\/articles-carcassi\./),
  // chord-scales.js draws with music-figures.js and takes its chords from harmonic-field.js.
  'articles-harmonic-field': articleSuite(/^src\/site\/(articles\/harmonic-field\/|(harmonic-field|music-figures)\.js$|og-score-harmonic-field\.)/, /^scripts\/lib\/article-(harmonic-field|figures)\.js$/, /^test\/articles-harmonic-field\./),
  'articles-chord-scales': articleSuite(/^src\/site\/(articles\/chord-scales\/|(chord-scales|harmonic-field|music-figures)\.js$|og-score-chord-scales\.)/, /^scripts\/lib\/article-(chord-scales|figures)\.js$/, /^test\/articles-chord-scales\./),
  'articles-voices': articleSuite(/^src\/site\/(articles\/(voice-leading|minor-scale|melodic-line)\/|(voice-figures|harmonic-field|music-figures)\.js$)/, /^scripts\/lib\/article-(voices|figures)\.js$/, /^test\/articles-voices\./),
  'articles-arpeggios': articleSuite(/^src\/site\/(articles\/arpeggios\/|og-score-arpeggios\.)/, /^scripts\/lib\/article-arpeggio/, /^test\/articles-arpeggios\./),
  'articles-arpeggio-layout': articleSuite(/^src\/site\/(articles\/arpeggios\/|og-score-arpeggios\.)/, /^scripts\/lib\/article-arpeggio/, /^test\/articles-arpeggio-layout\./),
  'articles-preludios': articleSuite(/^src\/site\/(articles\/(carcassi|santisteban)-preludios\/|og-score-preludes\.)/, /^scripts\/carcassi-preludios\//, /^scripts\/lib\/article-carcassi-preludes\.js$/, /^test\/articles-preludios\./),
  'articles-progresivas': articleSuite(/^src\/site\/articles\/carcassi-progresivas\//, /^scripts\/carcassi-progresivas\//, /^scripts\/lib\/article-carcassi-progressive\.js$/, /^test\/articles-progresivas\./),
  // Los valses comparten los archivos de las progresivas (downloads/ y vistas previas): un cambio ahi tambien la afecta.
  'articles-valses': articleSuite(/^src\/site\/articles\/carcassi-(valses|progresivas)\//, /^scripts\/carcassi-progresivas\//, /^scripts\/lib\/article-carcassi-(preludes|progressive)\.js$/, /^test\/articles-valses\./),
  'articles-aguado': articleSuite(/^src\/site\/articles\/aguado\//, /^scripts\/aguado\//, /^scripts\/lib\/article-aguado\.js$/, /^test\/articles-aguado\./),
  'articles-sagreras': articleSuite(/^src\/site\/articles\/sagreras-lecciones\//, /^scripts\/sagreras\//, /^scripts\/lib\/article-sagreras\.js$/, /^test\/articles-sagreras\./),
  'articles-sagreras-segundas': articleSuite(/^src\/site\/articles\/sagreras-segundas-lecciones\//, /^scripts\/sagreras-segundas\//, /^scripts\/lib\/article-sagreras\.js$/, /^test\/articles-sagreras-segundas\./),
  'articles-sor': articleSuite(/^src\/site\/articles\/sor\//, /^scripts\/sor\//, /^scripts\/lib\/article-sor(-collection)?\.js$/, /^test\/articles-sor\./),
  'articles-sor-op44': articleSuite(/^src\/site\/articles\/sor-op44\//, /^scripts\/sor\//, /^scripts\/lib\/article-sor(-collection|-op44)\.js$/, /^test\/articles-sor-op44\./),
  'articles-sor-estudios': articleSuite(/^src\/site\/articles\/sor-(estudios|op6)\//, /^scripts\/sor\//, /^scripts\/lib\/article-sor(-collection|-estudios|-op6)\.js$/, /^test\/articles-sor-estudios\./),
  'articles-barrios': articleSuite(/^src\/site\/articles\/barrios\//, /^scripts\/barrios\//, /^scripts\/lib\/article-barrios\.js$/, /^test\/articles-barrios\./),
  'articles-giuliani': articleSuite(/^src\/site\/articles\/giuliani\//, /^scripts\/giuliani\//, /^scripts\/lib\/article-giuliani\.js$/, /^test\/articles-giuliani\./),
  'articles-giuliani-arpegios': articleSuite(/^src\/site\/articles\/giuliani-arpegios\//, /^scripts\/giuliani-arpegios\//, /^scripts\/lib\/article-giuliani-arpegios\.js$/, /^test\/articles-giuliani-arpegios\./),
  'articles-site': articleSuite(/^test\/articles-site\./),
  // Old #<score id> links and the redirect pages that carry them to the piece pages.
  'articles-old-links': articleSuite(/^scripts\/lib\/(slugs|translations)\.js$/, /^test\/articles-old-links\./),
};

const SUITES = {
  'chord-pinned-migration': {
    build: false,
    paths: [
      /^src\/site\/chord-finder\.js$/,
      /^src\/extensions\/chords\//,
      /^src\/shared\//,
      /^test\/chord-pinned-migration\./,
      /^test\/chord-finder\.fixture\.html$/,
      /^scripts\/build-ext\.js$/,
      /^scripts\/lib\/extension-products\.js$/,
      /^vendor\//,
    ],
  },
  'chord-finder': {
    build: false,
    paths: [
      /^src\/site\/chord-finder\.js$/,
      /^src\/shared\/(chords-db|chord-positions|chord-search|note-names)\.js$/,
      /^test\/chord-finder\./,
      /^vendor\//,
    ],
  },
  'note-finder': {
    build: false,
    paths: [
      /^src\/site\/note-finder\.js$/,
      /^src\/shared\/(chords-db|chord-positions|note-match|note-names)\.js$/,
      /^test\/note-finder\./,
    ],
  },
  'tab-editor': {
    build: 'site',
    paths: [
      /^src\/shared\/tab-(editor|demo)\./,
      /^src\/site\/(tab-editor|tab-editor-promo|sixths-exercise)\.html$/,
      /^scripts\/lib\/(tab-editor|tab-tutorial|tab-icon|ascii-tab|modal)\.js$/,
      /^test\/tab-editor\./,
    ],
  },
  'not-found': {
    build: 'site',
    paths: [/^src\/site\/404\.html$/, /^src\/i18n\/strings\./, /^test\/not-found\.e2e\./],
  },
  'picking-intervals': {
    build: 'site',
    paths: [/^src\/site\/picking-/, /^test\/picking-intervals\./],
  },
  'ninth-guide': {
    build: 'site',
    paths: [
      /^src\/site\/(ninth-guide|dim-guide)\./,
      /^src\/shared\/(dim-page-render|chords-db|chord-diagram)\.js$/,
      /^test\/ninth-guide\./,
    ],
  },
  'fifths-wheel': {
    build: 'site',
    paths: [
      /^src\/site\/(fifths-wheel|circle-fifths|fifths-experiment)/,
      /^src\/shared\/(circle-render|note-names)\.js$/,
      /^scripts\/og-fifths\.js$/,
      /^test\/fifths-wheel\./,
    ],
  },
  'score-editor': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model|confirm)\./,
      /^test\/score-editor\./,
    ],
  },
  'score-loading': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model|storage)\./,
      /^scripts\/lib\/(verovio-browser|score-initial-staff)\.js$/,
      /^test\/score-loading\./,
    ],
  },
  'score-migration': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model|fingering|io|export|storage|beta)\./,
      /^test\/score-(migration|storage-helpers)\./,
    ],
  },
  'score-beam-selection': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model)\./,
      /^test\/score-beam-selection\./,
    ],
  },
  'score-document-tabs': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model)\./,
      /^test\/score-document-tabs\./,
    ],
  },
  'score-navigation': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model)\./,
      /^test\/score-navigation\./,
    ],
  },
  'score-paste-signatures': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model)\./,
      /^test\/score-paste-signatures\./,
    ],
  },
  'score-signature-preview': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model)\./,
      /^test\/score-signature-preview\./,
    ],
  },
  'score-reorder': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model)\./,
      /^test\/score-reorder\./,
    ],
  },
  'score-tab-tool': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model|fingering)\./,
      /^vendor\/ascii-tabs\.js$/,
      /^test\/score-tab-tool\./,
    ],
  },
  'score-tab-pdf': {
    build: 'site',
    paths: [
      /^src\/site\/score-(editor|model|fingering)\./,
      /^test\/score-tab-pdf\./,
    ],
  },
  'score-player': {
    build: 'site',
    paths: [
      /^src\/site\/score-player\./,
      /^test\/score-player\./,
    ],
  },
  extensions: {
    build: 'ext',
    paths: [
      /^src\/extensions\//,
      /^src\/shared\//,
      /^src\/site\/fifths-wheel\.js$/,
      /^scripts\/build-ext\.js$/,
      /^scripts\/lib\/(extension-products|icon-png|fifths-icon|tab-icon|article-arpeggios)\.js$/,
      /^test\/extensions\./,
    ],
  },
  ...ARTICLE_SUITES,
};

/* Touching any of these can affect every page or every suite. */
const SHARED = [
  /^package(-lock)?\.json$/,
  /^\.nvmrc$/,
  /^\.github\/workflows\/ci\.yml$/,
  /^scripts\/(build-site|vendor|ci-e2e-targets)\.js$/,
  /^scripts\/lib\/(static-server|slugs|chrome-path|minify-assets|site-css)\.js$/,
  /^src\/i18n\//,
  /^src\/site\/(template\.html|sw\.js|toast\.js|css\/)/,
];

/* Paths that never affect an e2e test. */
const IRRELEVANT = [
  /^(docs|store|backend|infra|downloads)\//,
  /\.md$/,
  /^test\/.*\.unit\.js$/,
];

const claimedBy = (file) => Object.keys(SUITES).filter((n) => SUITES[n].paths.some((re) => re.test(file)));

function targets(files) {
  const names = Object.keys(SUITES);
  const relevant = files.filter((f) => claimedBy(f).length || !IRRELEVANT.some((re) => re.test(f)));
  if (relevant.some((f) => SHARED.some((re) => re.test(f)))) return names;
  if (relevant.some((f) => !claimedBy(f).length)) return names;
  return names.filter((n) => relevant.some((f) => claimedBy(f).includes(n)));
}

/* `green` maps each suite to the last main commit where it passed (null if
   unknown); `changedSince(sha)` lists the files changed from that commit to
   HEAD, or null when it cannot (commit gone). Such a suite runs. */
function targetsSinceGreen(green, changedSince) {
  const cache = new Map();
  const changed = (sha) => {
    if (!cache.has(sha)) cache.set(sha, changedSince(sha));
    return cache.get(sha);
  };
  return Object.keys(SUITES).filter((name) => {
    const files = green[name] && changed(green[name]);
    return !files || targets(files).includes(name);
  });
}

function matrix(names) {
  return { include: names.map((name) => ({ name, build: SUITES[name].build })) };
}

function gitChangedSince(sha) {
  try {
    return require('node:child_process').execFileSync('git', ['diff', '--name-only', sha, 'HEAD'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    return null;
  }
}

if (require.main === module && process.argv.includes('--since-green')) {
  const green = JSON.parse(require('node:fs').readFileSync(process.argv[process.argv.indexOf('--since-green') + 1], 'utf8'));
  process.stdout.write(JSON.stringify(matrix(targetsSinceGreen(green, gitChangedSince))) + '\n');
} else if (require.main === module) {
  const input = require('node:fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
  const all = process.argv.includes('--all') || !input.length;
  process.stdout.write(JSON.stringify(matrix(all ? Object.keys(SUITES) : targets(input))) + '\n');
}

module.exports = { SUITES, targets, targetsSinceGreen, matrix };
