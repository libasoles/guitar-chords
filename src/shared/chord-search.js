/* ----- chord-search.js -----
   Costura pura y testeable del buscador de acordes.
   Funciona como <script> en el popup (expone window.ChordSearch)
   y como módulo importado en Node (module.exports) para los tests.

   Es la MISMA normalización que usa el buscador web (reference/chord-finder.html):
   minúsculas; ♭→b, ♯→#, △/Δ→maj, ø→m7b5, °/º/˚→dim; sin espacios.

   Soporta buscar en cifrado español (Do, Re, Mi, Fa, Sol, La, Si) además del
   americano (C D E F G A B): la nota inicial en español se traduce a su
   equivalente americano antes de comparar, ya que la base sólo guarda nombres
   en cifrado americano (ver note-names.js para la conversión inversa, usada
   para MOSTRAR nombres en español).

   El ranking de relevancia usa fuzzysort (vendor/fuzzysort.js), cargado
   como <script> global en el navegador y vía require() en Node. */

(function (root, factory) {
  const fuzzysort = typeof module !== 'undefined' && module.exports
    ? require('../../vendor/fuzzysort.js')
    : root.fuzzysort;
  const api = factory(fuzzysort);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;           // Node (tests)
  }
  if (typeof window !== 'undefined') {
    window.ChordSearch = api;       // navegador (popup)
    // Conveniencia: exponer sueltas para paridad con el buscador web.
    window.normalize = window.normalize || api.normalize;
    window.matchChords = window.matchChords || api.matchChords;
  }
})(typeof self !== 'undefined' ? self : this, function (fuzzysort) {
  'use strict';

  // Nota inicial en español → letra americana equivalente. Ninguna candidata
  // (nombre/alias en la base) empieza con estas sílabas, así que aplicar esto
  // siempre es seguro: sólo puede matchear queries en cifrado español.
  //
  // También se acepta la abreviatura de una sola letra (r/m/l/s) para quien
  // busca "R" esperando Re, como con las letras americanas ("f" ya funciona
  // sin cambios: Fa y F son la misma letra). "d" y "do" quedan fuera: "d" ya
  // es la letra americana de Re, así que abreviar Do como "d" chocaría con
  // eso. "s" es ambigua entre Sol y Si; se prioriza Sol por ser la más
  // buscada, y Si sigue accesible escribiendo "si" completo.
  // La abreviatura de una sola letra sólo debe activarse cuando esa letra
  // no es en realidad el comienzo de otra palabra (p. ej. "sus", "maj",
  // "min", "dim"): por eso exige que NO le sigan 2+ letras consecutivas.
  // Sí permite una sola letra más (como la "m" de menor en "Rm" → Dm) o
  // dígitos/#/b/fin de string ("s7", "sm7", "s").
  const ES_NOTE_PREFIX = /^(sol|do|re|mi|fa|la|si|r(?![a-z]{2})|m(?![a-z]{2})|l(?![a-z]{2})|s(?![a-z]{2}))/;
  const ES_TO_EN_NOTE = {
    sol: 'g', do: 'c', re: 'd', mi: 'e', fa: 'f', la: 'a', si: 'b',
    r: 'd', m: 'e', l: 'a', s: 'g',
  };

  // "d" es la única letra española que choca con una letra americana real:
  // "D" ya es la raíz americana de Re, así que por defecto (o en modo
  // americano) "d" se deja tal cual. Sólo cuando el toggle está en "Do"
  // (notation === 'es') sabemos que el usuario está pensando en sílabas
  // españolas, y ahí "d" suelta debe ganarle a "D" y resolver a Do (c).
  //
  // La resolución del cifrado español debe hacerse en UNA sola pasada: si se
  // convirtiera "re" → "d" y luego, en un segundo reemplazo, "d" → "c", una
  // query como "Re7" ("re7" → "d7") terminaría como "c7" (Do7). Por eso en
  // modo español usamos un prefijo/mapa ampliado que incluye la "d" suelta,
  // con "do" y "re" listadas antes para que ganen la alternancia ("do7"
  // matchea "do", "re7" matchea "re", y sólo una "d" sin "o" cae en "d"→c).
  // Se aplica sólo a la QUERY, nunca a los nombres/alias de la base (siempre
  // en americano), para no romper el matching interno.
  const ES_NOTE_PREFIX_WITH_D = /^(sol|do|re|mi|fa|la|si|d(?![a-z]{2})|r(?![a-z]{2})|m(?![a-z]{2})|l(?![a-z]{2})|s(?![a-z]{2}))/;
  const ES_TO_EN_NOTE_WITH_D = Object.assign({ d: 'c' }, ES_TO_EN_NOTE);

  // Atajos de cifrado de MuseScore: "o" → ° (disminuido) y "0" → ø
  // (semidisminuido), sólo cuando siguen a la nota y, a lo sumo, a un 7.
  // "Do" y "Do7" se respetan: son la nota Do, no Re disminuido.
  const SHORTHAND_RE = /^(\s*(?!do7?\s*$)(?:do|re|mi|fa|sol|la|si|[a-g])[#b♯♭]?)([o0])(?=7?\s*$)/i;

  // Corrige lo escrito en el buscador; conserva el largo (y así el cursor).
  function correctShorthand(text) {
    return String(text == null ? '' : text).replace(SHORTHAND_RE, function (m, note, symbol) {
      return note + (symbol === '0' ? 'ø' : '°');
    });
  }

  // Normaliza un string de acorde/query a una forma comparable.
  //   ♭ → b, ♯ → #, △/Δ → maj, ø → m7b5, °/º/˚ → dim, minúsculas, sin espacios.
  // △ = U+25B3 (triángulo), Δ = U+0394 (delta griega): ambos significan maj7.
  // ° = U+00B0 (grado), º = U+00BA (ordinal, la tecla junto al 1 en teclados
  // españoles), ˚ = U+02DA (anillo): los tres se usan para escribir disminuido.
  // `notation`: 'es' cuando la query viene del toggle en modo español (ver
  // ES_NOTE_PREFIX_WITH_D arriba); se omite al normalizar nombres/alias.
  function normalize(s, notation) {
    const normalized = String(s == null ? '' : s)
      // Símbolos primero: toLowerCase() mapearía Δ (U+0394) a δ (U+03B4)
      // y ya no matchearía la clase, así que reemplazamos antes de bajar caso.
      .replace(/♭/g, 'b')
      .replace(/♯/g, '#')
      .replace(/[△Δ]/g, 'maj')
      .replace(/ø7?/g, 'm7b5')
      .replace(/[°º˚]/g, 'dim')
      .toLowerCase()
      // Tildes del solfejo portugués (Dó, Ré, Fá, Lá) y del español: se buscan sin ellas.
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '');
    const prefix = notation === 'es' ? ES_NOTE_PREFIX_WITH_D : ES_NOTE_PREFIX;
    const map = notation === 'es' ? ES_TO_EN_NOTE_WITH_D : ES_TO_EN_NOTE;
    return normalized.replace(prefix, function (m) { return map[m]; });
  }

  // Palabras de calidad que casualmente empiezan con una letra de nota
  // (a-g) — "dim"/"disminuido", "aug"/"aumentado" — y por eso NO deben
  // forzar el bloqueo por raíz de splitRoot() más abajo: si no, "dim"
  // sólo matchearía acordes con raíz D (Ddim7) y "aug" sólo raíz A (Aaug),
  // excluyendo Cdim7/Edim7/etc. Sólo aplica cuando la query completa (3+
  // letras, sin dígitos) es prefijo de alguna de estas palabras, para no
  // romper búsquedas legítimas de raíz sola como "d" o "a" (ver tests).
  const QUALITY_WORDS = ['dim', 'disminuido', 'aug', 'aumentado', 'add'];
  function isQualityWordPrefix(q) {
    return q.length >= 3 && /^[a-z]+$/.test(q) &&
      QUALITY_WORDS.some(function (w) { return w.indexOf(q) === 0; });
  }

  // Nota inicial de un nombre/alias normalizado (letra + # o b opcional).
  const ROOT_RE = /^[a-g](?:#|b)?/;

  // Separa un string normalizado en { root, rest }: la nota inicial (si la
  // tiene) y el resto (calidad/extensión). "cmaj9" → { root: 'c', rest: 'maj9' }.
  function splitRoot(s) {
    const m = s.match(ROOT_RE);
    return m ? { root: m[0], rest: s.slice(m[0].length) } : { root: '', rest: s };
  }

  // Devuelve los acordes cuyo nombre o algún alias, normalizados, matchean
  // la query normalizada, ordenados por relevancia (match más cercano al
  // exacto primero, vía fuzzysort). Ante empate de score se conserva el
  // orden estable de la base.
  //
  // Si la query empieza con una nota (p. ej. "c9", "cmaj"), la nota debe
  // matchear EXACTO (no alcanza con "c" para matchear "c#") y el resto de
  // la query sólo necesita aparecer como subsecuencia en el resto del
  // candidato: "c9" matchea "Cmaj9" (resto "9" es subsecuencia de "maj9").
  // Si la query no empieza con una nota (p. ej. "9", "sus4"), se busca esa
  // subsecuencia en el candidato completo, sin restricción de nota: "9"
  // matchea cualquier acorde de novena, sin importar la raíz.
  //
  // Query vacía (o sólo espacios/símbolos que colapsan a '') → [].
  //
  // `notation`: 'es' cuando el buscador está en modo español (toggle "Do"),
  // para que "d" resuelva a Do en vez de a la raíz americana D/Re (ver
  // ES_NOTE_PREFIX_WITH_D). No afecta cómo se normalizan los nombres/alias de
  // la base, que siempre están en americano.
  function matchChords(query, chords, notation) {
    const q = normalize(correctShorthand(query), notation);
    if (q === '') return [];
    const qSplit = isQualityWordPrefix(q) ? { root: '', rest: q } : splitRoot(q);
    const list = chords || [];
    const scored = [];
    list.forEach(function (chord, index) {
      const candidates = [chord.name].concat(chord.aliases || []);
      let bestScore = null;
      candidates.forEach(function (candidate) {
        const normalized = normalize(candidate);
        let included;
        if (qSplit.root !== '') {
          // "disminuido"/"aumentado" son alias genéricos (no llevan raíz
          // propia): sólo deben aportar en modo sin bloqueo de raíz (ver
          // isQualityWordPrefix), si no "am" matchearía Caug vía "aumentado".
          if (normalized === 'disminuido' || normalized === 'aumentado') return;
          const cSplit = splitRoot(normalized);
          included = cSplit.root === qSplit.root &&
            (qSplit.rest === '' || !!fuzzysort.single(qSplit.rest, cSplit.rest));
        } else {
          included = !!fuzzysort.single(q, normalized);
        }
        if (!included) return;
        const score = fuzzysort.single(q, normalized).score;
        if (bestScore === null || score > bestScore) bestScore = score;
      });
      if (bestScore !== null) scored.push({ chord: chord, score: bestScore, index: index });
    });
    scored.sort(function (a, b) {
      return b.score - a.score || a.index - b.index;
    });
    return scored.map(function (s) { return s.chord; });
  }

  return { normalize: normalize, matchChords: matchChords, correctShorthand: correctShorthand };
});
