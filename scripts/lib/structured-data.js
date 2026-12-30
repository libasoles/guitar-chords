'use strict';
/* structured-data.js — JSON-LD (schema.org) para la home y las guias.
   La home es una herramienta (WebApplication + WebSite); cada guia es
   contenido educativo (Article + BreadcrumbList); una pagina-herramienta
   (p. ej. el editor de tablaturas) es WebApplication + BreadcrumbList, y
   FAQPage si muestra preguntas frecuentes. Una coleccion de partituras suma la lista (ItemList) de sus piezas como
   MusicComposition, y la pagina propia de cada pieza la declara como tema principal. Todo se deriva de los mismos
   valores que alimentan canonical, hreflang y meta description, para que los
   datos estructurados coincidan con lo que la pagina muestra. */

function publisher(opts) {
  return { '@type': 'Organization', name: opts.siteName, url: opts.baseUrl + '/' };
}

function homeJsonLd(opts) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': opts.homeUrl + '#website',
        name: opts.siteName,
        url: opts.homeUrl,
        inLanguage: opts.locale,
      },
      {
        '@type': 'WebApplication',
        '@id': opts.homeUrl + '#app',
        name: opts.name,
        description: opts.description,
        url: opts.url,
        inLanguage: opts.locale,
        applicationCategory: 'MusicApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        image: opts.ogImage,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        isPartOf: { '@id': opts.homeUrl + '#website' },
      },
    ],
  };
}

function guideJsonLd(opts) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: opts.name,
        description: opts.description,
        url: opts.url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': opts.url },
        inLanguage: opts.locale,
        image: opts.ogImage,
        learningResourceType: 'guide',
        author: publisher(opts),
        publisher: publisher(opts),
      },
      breadcrumbs(opts),
    ],
  };
}

function breadcrumbs(opts) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: opts.siteName, item: opts.homeUrl },
      { '@type': 'ListItem', position: 2, name: opts.name, item: opts.url },
    ],
  };
}

const stripTags = (html) => html.replace(/<[^>]+>/g, '');

/* opts.faq: [{ q, a }] con el mismo texto (HTML) que se ve en la pagina. */
function toolJsonLd(opts) {
  const graph = [
    {
      '@type': 'WebApplication',
      name: opts.name,
      description: opts.description,
      url: opts.url,
      inLanguage: opts.locale,
      applicationCategory: 'MusicApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      image: opts.ogImage,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: publisher(opts),
    },
    breadcrumbs(opts),
  ];
  if (opts.faq && opts.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: opts.faq.map((item) => ({
        '@type': 'Question',
        name: stripTags(item.q),
        acceptedAnswer: { '@type': 'Answer', text: stripTags(item.a) },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/* Una partitura de una coleccion (score-collection.js composition()): MusicComposition con su pagina, compositor,
   numero, opus y tonalidad solo cuando el catalogo los trae, el revisor de la edicion si lo hay, y los archivos
   (PDF y MusicXML). `c.url`, `c.pdf` y `c.musicxml` son rutas del sitio. */
const person = (name) => ({ '@type': 'Person', name });

function musicComposition(baseUrl, c) {
  const node = {
    '@type': 'MusicComposition',
    '@id': baseUrl + c.url + '#composition',
    name: c.name,
    url: baseUrl + c.url,
    composer: person(c.composer),
  };
  if (c.editor) node.editor = person(c.editor);
  if (c.position !== undefined) node.position = c.position;
  if (c.musicalKey) node.musicalKey = c.musicalKey;
  if (c.opus !== undefined) node.isPartOf = { '@type': 'MusicComposition', name: c.composer + ', Op. ' + c.opus, composer: person(c.composer) };
  node.encoding = [
    { '@type': 'MediaObject', contentUrl: baseUrl + c.pdf, encodingFormat: 'application/pdf' },
    { '@type': 'MediaObject', contentUrl: baseUrl + c.musicxml, encodingFormat: 'application/vnd.recordare.musicxml+xml' },
  ];
  return node;
}

/* Pagina de una coleccion: la guia (Article + BreadcrumbList) mas la lista de sus partituras, en el orden de la pagina,
   cada una con la URL de su pagina propia y su PDF (el MusicXML y el resto, en la pagina de la pieza). El compositor y
   el opus se declaran una vez y las piezas los citan por @id: una coleccion de 120 piezas no repite 120 veces lo mismo. */
function collectionJsonLd(opts, compositions) {
  const data = guideJsonLd(opts);
  const shared = new Map();
  const ref = (node) => {
    const id = opts.url + '#' + (node['@type'] === 'Person' ? 'person-' : 'work-') + node.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (!shared.has(id)) shared.set(id, { '@id': id, ...node });
    return { '@id': id };
  };
  const items = compositions.map((c, i) => {
    const node = musicComposition(opts.baseUrl, c);
    node.composer = ref(node.composer);
    if (node.editor) node.editor = ref(node.editor);
    if (node.isPartOf) node.isPartOf = ref({ ...node.isPartOf, composer: node.composer });
    node.encoding = node.encoding.filter((media) => media.encodingFormat === 'application/pdf');
    return { '@type': 'ListItem', position: i + 1, item: node };
  });
  data['@graph'].push(...shared.values(), {
    '@type': 'ItemList',
    name: opts.listName || opts.name,
    numberOfItems: compositions.length,
    itemListElement: items,
  });
  return data;
}

/* Pagina propia de una partitura: la MusicComposition como tema principal de la pagina, y las migas de pan
   sitio > partituras > coleccion > pieza. opts.crumbs: [{name, url}] desde la segunda miga. */
function pieceJsonLd(opts, c) {
  const composition = musicComposition(opts.baseUrl, c);
  composition.mainEntityOfPage = { '@type': 'WebPage', '@id': opts.url, name: opts.name, description: opts.description, inLanguage: opts.locale };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      composition,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: opts.siteName, url: opts.homeUrl }].concat(opts.crumbs).map((crumb, i) =>
          ({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: crumb.url })),
      },
    ],
  };
}

function toScriptTag(data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return '<script type="application/ld+json">' + json + '</script>';
}

function injectJsonLd(html, data) {
  return html.replace('</head>', '    ' + toScriptTag(data) + '\n  </head>');
}

module.exports = { homeJsonLd, guideJsonLd, toolJsonLd, musicComposition, collectionJsonLd, pieceJsonLd, toScriptTag, injectJsonLd };
