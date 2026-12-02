# Segundas lecciones de Sagreras (libro 2 de *Las lecciones de guitarra*)

Página: `/partituras/segundas-lecciones-de-sagreras`. Una tarjeta por lección (1–44), con vista previa, partitura
completa con TAB en un modal y descarga en PDF. El catálogo es `scripts/lib/article-sagreras.js` (`.segundas`), el mismo
módulo que las primeras lecciones.

## De dónde salen las notas y la TAB

La transcripción de **Marieh** (IMSLP487533, licencia CC BY-NC 4.0) es un PDF vectorial de **Guitar Pro 6**, no de
MuseScore como el libro 1. El original queda en `resources/sagreras/segundas-lecciones/fuentes/` (no se versiona; ver su
`README.md`). Guitar Pro escribe la TAB como texto (fuente `GuitarPro6Jazz`) y dibuja los glifos musicales como trazos
rellenos, cada uno dos veces.

1. `gp_notes.py` lee la geometría: pentagrama y TAB de cada sistema, barras, cifras de la TAB (cuerda, traste, entre
   paréntesis = ligada, `<N>` = armónico natural, cuerpo 7,8 = nota de adorno), corchetes de tresillo, y clasifica los
   trazos por firma (tramos y tamaño): cabezas, plicas, barras, corchetes, puntillos, silencios, alteraciones.
2. `gp_read.py` arma cada compás. **La altura sale de la TAB** (cuerda + traste); la cabeza solo da la letra (ortografía)
   y el ritmo: figura, barras o corchetes en el extremo libre de la plica, puntillo (simple o doble), tresillo. Las voces
   salen de una búsqueda de inicios por columnas: la columna siguiente empieza donde termina el evento más corto, o una
   figura después si Guitar Pro ocultó un silencio; cada evento debe terminar en una columna y el compás debe sumar su
   cifra (salvo anacrusa y cierre). Una cabeza sin cifra continúa una ligadura. Si notación y TAB no coinciden en altura
   manda la TAB, y se avisa.
3. `transcribe.py N …` escribe `sources/NN.musicxml` (48 divisiones por negra) con `<string>`/`<fret>` en cada nota, y
   `measures.json`. Las indicaciones dibujadas como trazos (segno, Fine, D.C./D.S., repeticiones y casillas: lecciones 19
   y 42) van a mano en `pieces.json`.
4. `build.py N …` pasa la fuente por el motor solo para el grabado: **la TAB no se recalcula**. Cada columna lleva la
   cuerda y el traste de la fuente; los armónicos de la edición en cualquier traste (`<7>`, `<12>`) van entre ángulos.
   Salida en `downloads/sagreras-segundas-lecciones/` y vistas en `src/site/articles/sagreras-segundas-lecciones/`.

`test/sagreras-segundas.unit.js` comprueba que la TAB publicada sea la de la fuente, nota a nota (compás, tiempo,
cuerda y traste).

## Límites

- La lección 44 está en Drop D (6.ª en re: `DROP_D` en `transcribe.py` y `build.py`) y termina con armónicos
  artificiales (A.H.), que la TAB no escribe: se omite el rombo (altura sonante) y queda la nota pisada con su cifra
  (`ARTIFICIAL_HARMONICS`). En su compás 48 la edición dibuja el bajo como negra con puntillo, que excede el 2/4; el
  libro impreso trae una corchea (`pieces.json`, `durations`).
- Las notas de adorno van en la notación pero no en la TAB: el motor las quita, y reponerlas (se probó) las encima a las
  cifras de su columna, porque Verovio no les da espacio en la TAB.
- No se leen las digitaciones, las cejillas ni los textos de la edición (tempo, carácter). Las cejillas se agregan a mano
  en `pieces.json` (`barres`, tramos de `backend/engine/barres.py`) y `transcribe.py` las escribe en la fuente.
- music21 da a un acorde la ligadura de cualquiera de sus notas y el motor (`build_columns`) toma entonces por
  continuación una nota nueva que suena junto a otra ligada; `build.py` lo evita durante su ejecución
  (`chord_ties_per_note`). El defecto sigue en el motor para las demás colecciones.

## Cotejo

Se compararon las lecciones generadas con el PDF de Marieh, página por página. El escaneo de la edición Muzyka
(`segundas-lecciones-escaneo.pdf`) queda para dudas sobre el texto del libro.
