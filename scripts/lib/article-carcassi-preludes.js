'use strict';
/* article-carcassi-preludes.js — Pagina «Preludios de Carcassi». Cada preludio
   publicado es un PDF y un MusicXML en downloads/carcassi-preludios (salida de
   scripts/carcassi-preludios/extract.py) mas un SVG de vista previa en
   src/site/articles/carcassi-preludios. La pagina lista los que existen, en
   orden numerico: publicar uno nuevo es agregar sus tres archivos. */

const fs = require('fs');
const path = require('path');
const { escapeAttr } = require('./score-svg');
const { createScoreCollection, hasFiles } = require('./score-collection');
const progressive = require('./article-carcassi-progressive');

const ROOT = path.join(__dirname, '..', '..');
function createEdition(edition) {
  const waltzes = edition === 'valses';
  const folder = waltzes ? 'carcassi-valses' : edition === 'santisteban' ? 'santisteban-preludios' : 'carcassi-preludios';
  /* Los valses son piezas de las progresivas (mismos numeros que el libro): comparten con esa pagina el PDF, el
     MusicXML, la vista previa y las paginas del modal, y no tienen archivos propios. Solo la prosa y las marcas del
     editor llevan la clave `folder`. */
  const filesFolder = waltzes ? 'carcassi-progresivas' : folder;
  const DOWNLOADS_DIR = path.join(ROOT, 'downloads', filesFolder);
  const BODY_DIR = path.join(ROOT, 'src', 'site', 'articles', folder);
  const SCORE_PREFIX = waltzes ? 'progressive-' : edition === 'santisteban' ? 'santisteban-prelude-' : 'prelude-';
  /* Prefijo del id de cada modal: distinto del de la pagina de progresivas, porque la pagina de favoritas muestra ambas. */
  const ID_PREFIX = waltzes ? 'waltz-score-' : SCORE_PREFIX + 'score-';
  const PIECE = waltzes ? 'Waltz' : 'Prelude';

  const KEYS = {
    es: { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si', Major: 'mayor', Minor: 'menor' },
    pt: { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si', Major: 'maior', Minor: 'menor' },
  };

  /* [{number, base, key, pdf, preview}] de los preludios con PDF, MusicXML y vista previa. */
  function publishedPreludes() {
    if (waltzes) {
      return progressive.publishedWaltzes().map((p) => {
        const [tonic, mode] = progressive.PIECES[p.number].key.split(' ');
        return { number: p.number, base: p.base, tonic, mode, pdf: p.pdf };
      });
    }
    if (!fs.existsSync(DOWNLOADS_DIR)) return [];
    return fs.readdirSync(DOWNLOADS_DIR)
      .map((file) => file.match(new RegExp('^(' + PIECE + ' (\\d+) in ([A-G][#b]?) (Major|Minor) - Matteo Carcassi(?: - Santisteban)?)\\.pdf$')))
      .filter(Boolean)
      .map((m) => ({ number: Number(m[2]), base: m[1], tonic: m[3], mode: m[4], pdf: m[0] }))
      .filter((p) => hasFiles(filesFolder, SCORE_PREFIX, p))
      .sort((a, b) => a.number - b.number);
  }

  function keyName(prelude, locale) {
    const accidental = prelude.tonic.slice(1) === '#' ? '#' : prelude.tonic.slice(1) === 'b' ? 'b' : '';
    if (locale === 'en') return prelude.tonic + ' ' + (prelude.mode === 'Major' ? 'major' : 'minor');
    const k = KEYS[locale];
    if (!k) throw new Error('article-carcassi-preludes: idioma sin nombres de tonalidad: ' + locale);
    return k[prelude.tonic[0]] + accidental + ' ' + k[prelude.mode];
  }

  const PITCH_CLASS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function pitchClass(tonic) {
    return (PITCH_CLASS[tonic[0]] + (tonic[1] === '#' ? 1 : tonic[1] === 'b' ? -1 : 0) + 12) % 12;
  }

  /* El preludio publicado en la tonalidad relativa (menor de un mayor y viceversa), o undefined si no esta. */
  function relativeOf(prelude, all) {
    const major = prelude.mode === 'Major';
    const target = (pitchClass(prelude.tonic) + (major ? 9 : 3)) % 12;
    return all.find((p) => p.mode !== prelude.mode && pitchClass(p.tonic) === target);
  }

  /* El preludio publicado en la tonalidad dominante (una quinta arriba, mismo modo), o undefined si no esta. */
  function dominantOf(prelude, all) {
    const target = (pitchClass(prelude.tonic) + 7) % 12;
    return all.find((p) => p.mode === prelude.mode && pitchClass(p.tonic) === target);
  }

  const MUSIC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18"/><circle cx="9" cy="18" r="4"/></svg>';

  function preludeName(prelude, locale) {
    const word = {
      es: waltzes ? 'Vals' : 'Preludio',
      en: PIECE,
      pt: waltzes ? 'Valsa' : 'Prelúdio',
    }[locale];
    const preposition = { es: 'en', en: 'in', pt: 'em' }[locale];
    if (!word) throw new Error('article-carcassi-preludes: idioma sin nombres de pieza: ' + locale);
    return word + ' ' + prelude.number + ' ' + preposition + ' ' + keyName(prelude, locale);
  }

  /* Los preludios suman en .modal-keys la tonalidad relativa y la dominante: enlaces a sus paginas, que en la
     coleccion cambian de modal como los chevrons. */
  function keyButtons(prelude, all, locale, strings, link) {
    const keyButton = (target, label) => target
      ? '<a class="modal-key" href="' + escapeAttr(link(target).url) + '" data-score="' + link(target).id + '">' +
        MUSIC_ICON + '<span>' + escapeAttr(preludeName(target, locale)) + '</span><span class="modal-key-label">' + label + '</span></a>'
      : '';
    const relative = relativeOf(prelude, all);
    return keyButton(relative, relative && relative.mode === 'Minor' ? strings.artPreludesRelativeMinor : strings.artPreludesRelativeMajor) +
      keyButton(dominantOf(prelude, all), strings.artPreludesDominant);
  }

  const collection = createScoreCollection({
    filesFolder, marks: folder, idPrefix: ID_PREFIX, scorePrefix: SCORE_PREFIX, publishedPieces: publishedPreludes,
    pieceName: preludeName, bodyDir: BODY_DIR, placeholder: '%%PRELUDES%%', keyButtons, cardImageSize: waltzes,
    collectionKey: waltzes ? 'articulo-valses-carcassi' : edition === 'santisteban' ? 'articulo-preludios-santisteban' : 'articulo-preludios-carcassi',
    composer: 'Matteo Carcassi',
    /* La revision de 1906 (el MusicXML la acredita: «Ed. G. C. Santisteban (1906)»). */
    editor: edition === 'santisteban' ? 'G. C. Santisteban' : undefined,
    /* Numero y tonalidad salen del nombre de archivo (o de pieces.json en los valses). Los textos de los preludios
       originales y de los valses los ubican en el Op. 59; los de la revision de Santisteban no lo dicen. */
    metadata: (prelude) => ({ position: prelude.number, opus: edition === 'santisteban' ? undefined : 59, musicalKey: keyName(prelude, 'en') }),
  });

  return { ...collection, publishedPreludes, keyName };
}

module.exports = { ...createEdition('carcassi'), santisteban: createEdition('santisteban'), waltzes: createEdition('valses') };
