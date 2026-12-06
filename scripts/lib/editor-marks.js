'use strict';
/* editor-marks.js — Marcas del editor (el autor del sitio) sobre las partituras. Cada una es un icono Lucide sin
   texto visible a la izquierda del titulo de la tarjeta y, en el modal, sobre la partitura:
     favorite   — estrella negra rellena («favorita del editor»)
     insightful — cuadrado con estrella («insightful»)
     effort     — cuadrado con pulso («effort»)
     bookmark   — marcador («marcador»)
     pending    — hoja con signo de exclamacion («revision pendiente»): la transcripcion no paso el control automatico
   Para marcar otra pieza, agregar su numero a la lista de su coleccion (ver AGENTS.md). */

const MARKS = {
  favorite: {
    labelKey: 'artEditorFavorite',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>',
  },
  insightful: {
    labelKey: 'artEditorInsightful',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.035 7.69a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.866l-1.156-1.153a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z"/><rect x="3" y="3" width="18" height="18" rx="2"/></svg>',
  },
  effort: {
    labelKey: 'artEditorEffort',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M17 12h-2l-2 5-2-10-2 5H7"/></svg>',
  },
  bookmark: {
    labelKey: 'artEditorBookmark',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/></svg>',
  },
  pending: {
    labelKey: 'artEditorPending',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  },
};

const PIECES = {
  sor: { favorite: [5], effort: [1] },
  'sor-estudios': { pending: [...Array.from({ length: 12 }, (_, i) => i + 601), ...Array.from({ length: 24 }, (_, i) => i + 3501)] },
  'carcassi-preludios': { favorite: [2, 4], insightful: [9], effort: [10], pending: [11, 13, 14, 15, 16] },
  'carcassi-progresivas': { favorite: [1, 12] },
  /* Numeros del libro: los valses salen de las piezas progresivas (2, 5, 7, 10, 15, 26, 34 y 36) pero solo se muestran en su pagina. */
  'carcassi-valses': { favorite: [10], pending: [15, 26] },
  'santisteban-preludios': { favorite: [2, 3, 4], effort: [8], pending: [10, 13] },
  'sagreras-segundas': { favorite: [7], insightful: [5] },
  sagreras: { favorite: [36, 40, 42, 49, 59, 62, 70, 73, 75, 76, 82], insightful: [16, 61], effort: [38, 43], bookmark: [2, 9, 17, 25, 31], pending: [81, 84, 85] },
  aguado: { pending: Object.keys(require('../aguado/pieces.json')).map(Number) },
  barrios: { pending: Array.from({ length: 18 }, (_, i) => i + 1) },
  giuliani: { pending: Array.from({ length: 24 }, (_, i) => i + 1) },
  'giuliani-arpegios': { pending: Array.from({ length: 70 }, (_, i) => i + 51) },
  // Lecciones 7, 8 y 10-13 transcritas a mano del facsimil (claves 21-27 de scripts/aguado/pieces.json): sin cotejar con el editor, salvo la 22, 25, 26 y 27 (ya revisadas).
  // La 23 (clave 3): digitacion del acorde la-do# de los compases 1 y 5 por revisar.
  aguado: { favorite: [2], pending: [3, 21, 23, 24] },
};

/* Iconos de las marcas de la pieza dentro de un <span class="editor-marks">; vacio si no tiene ninguna. */
function editorMarks(collection, number, strings) {
  const marks = Object.keys(MARKS).filter((mark) => ((PIECES[collection] || {})[mark] || []).includes(number));
  return marks.length
    ? '<span class="editor-marks">' + marks.map((mark) =>
      '<span class="editor-mark editor-mark-' + mark + ' tooltip" role="img" tabindex="0" aria-label="' + strings[MARKS[mark].labelKey].replace(/"/g, '&quot;') + '" ' +
      'data-tooltip="' + strings[MARKS[mark].labelKey].replace(/"/g, '&quot;') + '">' + MARKS[mark].icon + '</span>').join('') + '</span>'
    : '';
}

module.exports = { MARKS, PIECES, editorMarks };
