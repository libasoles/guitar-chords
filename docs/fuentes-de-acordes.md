# Fuentes de los acordes

`src/shared/chords-db.js` es la única base de acordes. Los acordes y posiciones curados a mano están escritos en el archivo; dos bloques marcados `GENERADO` los producen scripts que se pueden volver a correr y que **no tocan** lo curado.

## Acordes con bajo invertido (D7/A, C/B, Am/C...)

- Fuente: [pepperhorn/openchords](https://github.com/pepperhorn/openchords) v2026.11.2, licencia CC0.
- Script: `scripts/import-slash-chords.js`. Agrega acordes nuevos (familia `slash`).

## Posiciones más arriba en el mástil

- Fuente: [tombatossals/chords-db](https://github.com/tombatossals/chords-db) (`lib/guitar.json`), licencia MIT, Copyright (c) 2016 David Rubert.
- Script: `scripts/import-upper-positions.js`. No agrega acordes: cuelga cada posición como `alternatePositions` (`kind: 'upper'`, o `barre6`/`barre5` si lleva cejilla) del acorde que ya existe con la misma raíz, calidad y bajo.
- Qué se descarta: posiciones cuyas alturas (`midi` del origen) no coinciden con sus trastes; las que suenan una nota ajena al acorde o no suenan todas las que declara el catálogo para esa calidad (`test/note-match.unit.js`); las de menos de tres cuerdas; las que estiran la mano más de cuatro trastes o usan más de cuatro dedos; y las que el acorde ya tiene (mismos trastes que suenan).
- Para regenerar:

      git clone --depth 1 https://github.com/tombatossals/chords-db <directorio>
      node scripts/import-upper-positions.js <directorio>

- Calidades del origen sin equivalente en el catálogo todavía (dim, 5, 69, 7sus4, 7♭5, aug7, 9♭5, 7♯9, 9♯11, maj7♭5, maj7♯5, maj7sus2, m69, mmaj9...): sus posiciones no se importan. Para sumarlas hay que crear primero el acorde en el catálogo.

## Buscador por cuerdas de la extensión

Indexa las posiciones de arpegio del artículo de arpegios y, además, todas las posiciones de `chords-db.js` (`addCatalogPositions` en `src/extensions/chords/popup.js`), así que cada posición nueva del catálogo se encuentra también por trastes.
