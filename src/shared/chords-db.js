/* ----- Chord database -----
   Única fuente de verdad de acordes para el workspace "acordes":
   la consume el buscador web (reference/chord-finder.html) y la extensión de Chrome.

   Cobertura: para las 12 fundamentales — mayor, menor, 7, m7, maj7, 6, maj9, 9,
   m9, 7♭9, sus2, sus4, 11, m11, maj11, add11, 13, m13, maj13, m7♭5, add9, m(add9),
   dim7 y aug — más slash y tensiones comunes.
   Posiciones abiertas donde existen; formas movibles con cejilla para el resto.

   Voicings notation per svguitar: fingers = [[string, fret|'x'|'o', fingerLabel?], ...]
   Strings: 1 = high E (mi agudo), 6 = low E (mi grave). Frets count from nut.
   `position` (opcional, default 1) = traste más bajo mostrado, para formas subidas.
   `barres` (opcional) = [{ fromString, toString, fret }, ...] para cejillas.
   `families` is used by filter pills. `aliases` powers search. */

/* En el navegador define window.CHORDS; en Node (require('guitar-chords')) exporta { CHORDS }. */
(typeof window !== 'undefined' ? window : module.exports).CHORDS = [
  // ----- MAYORES -----
  { name: 'C', families: ['major'], aliases: ['CM','Cmaj'],
    notes: 'C E G',
    fingers: [[6,'x'],[5,3,'3'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,'o']] },
  { name: 'D', families: ['major'], aliases: ['DM','Dmaj'],
    notes: 'D A D F♯',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'1'],[2,3,'3'],[1,2,'2']] },
  { name: 'E', families: ['major'], aliases: ['EM','Emaj'],
    notes: 'E B E G♯ B E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'G', families: ['major'], aliases: ['GM','Gmaj'],
    notes: 'G B D G B G',
    fingers: [[6,3,'2'],[5,2,'1'],[4,'o'],[3,'o'],[2,3,'3'],[1,3,'4']] },
  { name: 'A', families: ['major'], aliases: ['AM','Amaj'],
    notes: 'A E A C♯ E',
    fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,2,'3'],[1,'o']] },
  { name: 'F', families: ['major'], aliases: [],
    notes: 'F C F A C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,3,'3'],[4,3,'4'],[3,2,'2']] },
  { name: 'F♯', families: ['major'], aliases: ['G♭'],
    notes: 'F♯ C♯ F♯ A♯ C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'3'],[4,4,'4'],[3,3,'2']] },
  { name: 'A♭', families: ['major'], aliases: ['G♯'],
    notes: 'A♭ E♭ A♭ C E♭ A♭', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'3'],[4,6,'4'],[3,5,'2']] },
  { name: 'B♭', families: ['major'], aliases: ['A♯'],
    notes: 'B♭ F B♭ D F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'2'],[3,3,'3'],[2,3,'4']] },
  { name: 'B', families: ['major'], aliases: [],
    notes: 'B F♯ B D♯ F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'2'],[3,4,'3'],[2,4,'4']] },
  { name: 'D♭', families: ['major'], aliases: ['C♯'],
    notes: 'D♭ A♭ D♭ F A♭', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'2'],[3,6,'3'],[2,6,'4']] },
  { name: 'E♭', families: ['major'], aliases: ['D♯'],
    notes: 'E♭ B♭ E♭ G B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'2'],[3,8,'3'],[2,8,'4']] },

  // ----- MENORES -----
  { name: 'Am', families: ['minor'], aliases: ['Amin','A-'],
    notes: 'A E A C E',
    fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,'o']] },
  { name: 'Dm', families: ['minor'], aliases: ['Dmin','D-'],
    notes: 'D A D F',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'2'],[2,3,'3'],[1,1,'1']] },
  { name: 'Em', families: ['minor'], aliases: ['Emin','E-'],
    notes: 'E B E G B E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Fm', families: ['minor'], aliases: [],
    notes: 'F C F G♯ C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,3,'2'],[4,3,'3']] },
  { name: 'F♯m', families: ['minor'], aliases: ['G♭m'],
    notes: 'F♯ C♯ F♯ A C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'2'],[4,4,'3']] },
  { name: 'Gm', families: ['minor'], aliases: [],
    notes: 'G D G A♯ D G', position: 1, barres: [{fromString:6,toString:1,fret:3}],
    fingers: [[5,5,'2'],[4,5,'3']] },
  { name: 'G♯m', families: ['minor'], aliases: ['A♭m'],
    notes: 'G♯ D♯ G♯ B D♯ G♯', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'2'],[4,6,'3']] },
  { name: 'B♭m', families: ['minor'], aliases: ['A♯m'],
    notes: 'B♭ F B♭ D♭ F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'3'],[3,3,'4'],[2,2,'2']] },
  { name: 'Bm', families: ['minor'], aliases: [],
    notes: 'B F♯ B D F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'3'],[3,4,'4'],[2,3,'2']] },
  { name: 'C♯m', families: ['minor'], aliases: ['D♭m'],
    notes: 'C♯ G♯ C♯ E G♯', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'3'],[3,6,'4'],[2,5,'2']] },
  { name: 'E♭m', families: ['minor'], aliases: ['D♯m'],
    notes: 'E♭ B♭ E♭ G♭ B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'3'],[3,8,'4'],[2,7,'2']] },
  { name: 'Cm', families: ['minor'], aliases: [],
    notes: 'C G C D♯ G', position: 1, barres: [{fromString:5,toString:1,fret:3}],
    fingers: [[6,'x'],[4,5,'3'],[3,5,'4'],[2,4,'2']] },

  // ----- DOMINANTES 7 (7) -----
  { name: 'A7', families: ['dom7'], aliases: [],
    notes: 'A E G C♯ E',
    fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,'o'],[2,2,'3'],[1,'o']] },
  { name: 'B7', families: ['dom7'], aliases: [],
    notes: 'B D♯ A B F♯',
    fingers: [[6,'x'],[5,2,'2'],[4,1,'1'],[3,2,'3'],[2,'o'],[1,2,'4']] },
  { name: 'C7', families: ['dom7'], aliases: [],
    notes: 'C E B♭ C E',
    fingers: [[6,'x'],[5,3,'3'],[4,2,'2'],[3,3,'4'],[2,1,'1'],[1,'o']] },
  { name: 'D7', families: ['dom7'], aliases: [],
    notes: 'D A C F♯',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'2'],[2,1,'1'],[1,2,'3']] },
  { name: 'E7', families: ['dom7'], aliases: [],
    notes: 'E B D G♯ B E',
    alternatePositions: [{
      fingers: [[6,'o'],[5,2,'2'],[4,'o'],[3,1,'1'],[2,3,'3'],[1,'o']],
      barres: [], position: 1, hasBarre: false, kind: 'open',
    }],
    fingers: [[6,'o'],[5,2,'2'],[4,'o'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'G7', families: ['dom7'], aliases: [],
    notes: 'G B D G B F',
    fingers: [[6,3,'3'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,1,'1']] },
  { name: 'F7', families: ['dom7'], aliases: [],
    notes: 'F C D♯ A C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,3,'3'],[3,2,'2']] },
  { name: 'F♯7', families: ['dom7'], aliases: ['G♭7'],
    notes: 'F♯ C♯ E A♯ C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'3'],[3,3,'2']] },
  { name: 'A♭7', families: ['dom7'], aliases: ['G♯7'],
    notes: 'A♭ E♭ G♭ C E♭ A♭', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'3'],[3,5,'2']] },
  { name: 'B♭7', families: ['dom7'], aliases: ['A♯7'],
    notes: 'B♭ F A♭ D F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'2'],[2,3,'3']] },
  { name: 'D♭7', families: ['dom7'], aliases: ['C♯7'],
    notes: 'D♭ A♭ B F A♭', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'2'],[2,6,'3']] },
  { name: 'E♭7', families: ['dom7'], aliases: ['D♯7'],
    notes: 'E♭ B♭ D♭ G B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'2'],[2,8,'3']] },

  // ----- MENORES 7 (m7) -----
  { name: 'Am7', families: ['m7'], aliases: ['A-7'],
    notes: 'A E G C E',
    fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,'o']] },
  { name: 'Dm7', families: ['m7'], aliases: ['D-7'],
    notes: 'D A C F',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'2'],[2,1,'1'],[1,1,'1']] },
  { name: 'Em7', families: ['m7'], aliases: ['E-7'],
    notes: 'E B E G D E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,'o'],[2,3,'4'],[1,'o']] },
  { name: 'Fm7', families: ['m7'], aliases: [],
    notes: 'F C D♯ G♯ C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,3,'2']] },
  { name: 'F♯m7', families: ['m7'], aliases: ['G♭m7'],
    notes: 'F♯ C♯ E A C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'2']] },
  { name: 'Gm7', families: ['m7'], aliases: [],
    notes: 'G D F A♯ D G', position: 1, barres: [{fromString:6,toString:1,fret:3}],
    fingers: [[5,5,'2']] },
  { name: 'G♯m7', families: ['m7'], aliases: ['A♭m7'],
    notes: 'G♯ D♯ F♯ B D♯ G♯', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'2']] },
  { name: 'B♭m7', families: ['m7'], aliases: ['A♯m7'],
    notes: 'B♭ F A♭ D♭ F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'3'],[2,2,'2']] },
  { name: 'Bm7', families: ['m7'], aliases: [],
    notes: 'B F♯ A D F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'3'],[2,3,'2']] },
  { name: 'C♯m7', families: ['m7'], aliases: ['D♭m7'],
    notes: 'C♯ G♯ B E G♯', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'3'],[2,5,'2']] },
  { name: 'E♭m7', families: ['m7'], aliases: ['D♯m7'],
    notes: 'E♭ B♭ D♭ G♭ B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'3'],[2,7,'2']] },
  { name: 'Cm7', families: ['m7'], aliases: [],
    notes: 'C G A♯ D♯ G', position: 1, barres: [{fromString:5,toString:1,fret:3}],
    fingers: [[6,'x'],[4,5,'3'],[2,4,'2']] },

  // ----- MAYORES 7 (maj7) -----
  { name: 'Cmaj7', families: ['maj7'], aliases: ['CM7','CΔ7','CΔ'],
    notes: 'C E G B E',
    fingers: [[6,'x'],[5,3,'3'],[4,2,'2'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Fmaj7', families: ['maj7'], aliases: ['FM7','FΔ7'],
    notes: 'F A C E',
    fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,2,'2'],[2,1,'1'],[1,'o']] },
  { name: 'Gmaj7', families: ['maj7'], aliases: ['GM7','GΔ7'],
    notes: 'G B D F♯ B',
    fingers: [[6,3,'3'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,2,'1']] },
  { name: 'F♯maj7', families: ['maj7'], aliases: ['G♭maj7'],
    notes: 'F♯ C♯ F A♯ C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'4'],[4,3,'2'],[3,3,'3']] },
  { name: 'A♭maj7', families: ['maj7'], aliases: ['G♯maj7'],
    notes: 'A♭ E♭ G C E♭ A♭', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'4'],[4,5,'2'],[3,5,'3']] },
  { name: 'B♭maj7', families: ['maj7'], aliases: ['A♯maj7'],
    notes: 'B♭ F A D F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'3'],[3,2,'2'],[2,3,'4']] },
  { name: 'Bmaj7', families: ['maj7'], aliases: [],
    notes: 'B F♯ A♯ D♯ F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'3'],[3,3,'2'],[2,4,'4']] },
  { name: 'D♭maj7', families: ['maj7'], aliases: ['C♯maj7'],
    notes: 'D♭ A♭ C F A♭', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'3'],[3,5,'2'],[2,6,'4']] },
  { name: 'E♭maj7', families: ['maj7'], aliases: ['D♯maj7'],
    notes: 'E♭ B♭ D G B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'3'],[3,7,'2'],[2,8,'4']] },
  { name: 'Amaj7', families: ['maj7'], aliases: ['AM7','AΔ7'],
    notes: 'A E G♯ C♯ E',
    fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,1,'1'],[2,2,'3'],[1,'o']] },
  { name: 'Dmaj7', families: ['maj7'], aliases: ['DM7','DΔ7'],
    notes: 'D A C♯ F♯',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'1'],[2,2,'2'],[1,2,'3']] },
  { name: 'Emaj7', families: ['maj7'], aliases: ['EM7','EΔ7'],
    notes: 'E B D♯ G♯ B E',
    fingers: [[6,'o'],[5,2,'2'],[4,1,'1'],[3,1,'1'],[2,'o'],[1,'o']] },

  // ----- MENORES CON 7ª MAYOR (mMaj7 / m(maj7)) -----
  { name: 'AmMaj7', families: ['mmaj7'], aliases: ['AmM7','AmΔ7','Am(maj7)'],
    notes: 'A E G♯ C E',
    fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,1,'1'],[2,1,'1'],[1,'o']] },
  { name: 'DmMaj7', families: ['mmaj7'], aliases: ['DmM7','DmΔ7','Dm(maj7)'],
    notes: 'D A C♯ F',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'2'],[2,2,'3'],[1,1,'1']] },
  { name: 'EmMaj7', families: ['mmaj7'], aliases: ['EmM7','EmΔ7','Em(maj7)'],
    notes: 'E B D♯ G B E',
    fingers: [[6,'o'],[5,2,'2'],[4,1,'1'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'FmMaj7', families: ['mmaj7'], aliases: ['FmM7','FmΔ7','Fm(maj7)'],
    notes: 'F C E G♯ C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,3,'2'],[4,2,'3']] },
  { name: 'F♯mMaj7', families: ['mmaj7'], aliases: ['F♯mM7','F♯mΔ7','G♭mMaj7'],
    notes: 'F♯ C♯ F A C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'2'],[4,3,'3']] },
  { name: 'GmMaj7', families: ['mmaj7'], aliases: ['GmM7','GmΔ7','Gm(maj7)'],
    notes: 'G D F♯ A♯ D G', position: 1, barres: [{fromString:6,toString:1,fret:3}],
    fingers: [[5,5,'2'],[4,4,'3']] },
  { name: 'G♯mMaj7', families: ['mmaj7'], aliases: ['G♯mM7','G♯mΔ7','A♭mMaj7'],
    notes: 'G♯ D♯ G B D♯ G♯', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'2'],[4,5,'3']] },
  { name: 'B♭mMaj7', families: ['mmaj7'], aliases: ['B♭mM7','B♭mΔ7','A♯mMaj7'],
    notes: 'B♭ F A D♭ F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'3'],[3,2,'1'],[2,2,'2']] },
  { name: 'BmMaj7', families: ['mmaj7'], aliases: ['BmM7','BmΔ7','Bm(maj7)'],
    notes: 'B F♯ A♯ D F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'3'],[3,3,'1'],[2,3,'2']] },
  { name: 'C♯mMaj7', families: ['mmaj7'], aliases: ['C♯mM7','C♯mΔ7','D♭mMaj7'],
    notes: 'C♯ G♯ C E G♯', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'3'],[3,5,'1'],[2,5,'2']] },
  { name: 'E♭mMaj7', families: ['mmaj7'], aliases: ['E♭mM7','E♭mΔ7','D♯mMaj7'],
    notes: 'E♭ B♭ D G♭ B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'3'],[3,7,'1'],[2,7,'2']] },
  { name: 'CmMaj7', families: ['mmaj7'], aliases: ['CmM7','CmΔ7','Cm(maj7)'],
    notes: 'C G B D♯ G', position: 1, barres: [{fromString:5,toString:1,fret:3}],
    fingers: [[6,'x'],[4,5,'3'],[3,4,'1'],[2,4,'2']] },

  // ----- SUS (sus2 / sus4) -----
  { name: 'Dsus2', families: ['sus'], aliases: [],
    notes: 'D A D E',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'1'],[2,3,'3'],[1,'o']] },
  { name: 'Dsus4', families: ['sus'], aliases: [],
    notes: 'D A D G',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'1'],[2,3,'2'],[1,3,'3']] },
  { name: 'Asus2', families: ['sus'], aliases: [],
    notes: 'A E A B E',
    fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,'o'],[1,'o']] },
  { name: 'Asus4', families: ['sus'], aliases: [],
    notes: 'A E A D E',
    fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,3,'3'],[1,'o']] },
  { name: 'Fsus4', families: ['sus'], aliases: [],
    notes: 'F C F A♯ C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,3,'2'],[4,3,'3'],[3,3,'4']] },
  { name: 'Fsus2', families: ['sus'], aliases: [],
    notes: 'F C F G C', position: 8, barres: [{fromString:5,toString:1,fret:8}],
    fingers: [[6,'x'],[4,10,'2'],[3,10,'3']] },
  { name: 'F♯sus4', families: ['sus'], aliases: ['G♭sus4'],
    notes: 'F♯ C♯ F♯ B C♯ F♯', position: 1, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[5,4,'2'],[4,4,'3'],[3,4,'4']] },
  { name: 'F♯sus2', families: ['sus'], aliases: ['G♭sus2'],
    notes: 'F♯ C♯ F♯ G♯ C♯', position: 9, barres: [{fromString:5,toString:1,fret:9}],
    fingers: [[6,'x'],[4,11,'2'],[3,11,'3']] },
  { name: 'Gsus4', families: ['sus'], aliases: [],
    notes: 'G D G C D G', position: 1, barres: [{fromString:6,toString:1,fret:3}],
    fingers: [[5,5,'2'],[4,5,'3'],[3,5,'4']] },
  { name: 'Gsus2', families: ['sus'], aliases: [],
    notes: 'G D G A D', position: 10, barres: [{fromString:5,toString:1,fret:10}],
    fingers: [[6,'x'],[4,12,'2'],[3,12,'3']] },
  { name: 'A♭sus4', families: ['sus'], aliases: ['G♯sus4'],
    notes: 'A♭ E♭ A♭ D♭ E♭ A♭', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[5,6,'2'],[4,6,'3'],[3,6,'4']] },
  { name: 'A♭sus2', families: ['sus'], aliases: ['G♯sus2'],
    notes: 'A♭ E♭ A♭ B♭ E♭', position: 11, barres: [{fromString:5,toString:1,fret:11}],
    fingers: [[6,'x'],[4,13,'2'],[3,13,'3']] },
  { name: 'B♭sus4', families: ['sus'], aliases: ['A♯sus4'],
    notes: 'B♭ F B♭ E♭ F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'2'],[3,3,'3'],[2,4,'4']] },
  { name: 'B♭sus2', families: ['sus'], aliases: ['A♯sus2'],
    notes: 'B♭ F B♭ C F', position: 1, barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,3,'2'],[3,3,'3']] },
  { name: 'Bsus4', families: ['sus'], aliases: [],
    notes: 'B F♯ B E F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'2'],[3,4,'3'],[2,5,'4']] },
  { name: 'Bsus2', families: ['sus'], aliases: [],
    notes: 'B F♯ B C♯ F♯', position: 1, barres: [{fromString:5,toString:1,fret:2}],
    fingers: [[6,'x'],[4,4,'2'],[3,4,'3']] },
  { name: 'D♭sus4', families: ['sus'], aliases: ['C♯sus4'],
    notes: 'D♭ A♭ D♭ G♭ A♭', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'2'],[3,6,'3'],[2,7,'4']] },
  { name: 'D♭sus2', families: ['sus'], aliases: ['C♯sus2'],
    notes: 'D♭ A♭ D♭ E♭ A♭', position: 4, barres: [{fromString:5,toString:1,fret:4}],
    fingers: [[6,'x'],[4,6,'2'],[3,6,'3']] },
  { name: 'E♭sus4', families: ['sus'], aliases: ['D♯sus4'],
    notes: 'E♭ B♭ E♭ A♭ B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'2'],[3,8,'3'],[2,9,'4']] },
  { name: 'E♭sus2', families: ['sus'], aliases: ['D♯sus2'],
    notes: 'E♭ B♭ E♭ F B♭', position: 6, barres: [{fromString:5,toString:1,fret:6}],
    fingers: [[6,'x'],[4,8,'2'],[3,8,'3']] },
  { name: 'Csus4', families: ['sus'], aliases: [],
    notes: 'C G C F G', position: 3, barres: [{fromString:5,toString:1,fret:3}],
    fingers: [[6,'x'],[4,5,'2'],[3,5,'3'],[2,6,'4']] },
  { name: 'Csus2', families: ['sus'], aliases: [],
    notes: 'C G C D G', position: 1, barres: [{fromString:5,toString:1,fret:3}],
    fingers: [[6,'x'],[4,5,'2'],[3,5,'3']] },
  { name: 'Esus4', families: ['sus'], aliases: [],
    notes: 'E B E A B E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,2,'4'],[2,'o'],[1,'o']] },
  { name: 'Esus2', families: ['sus'], aliases: [],
    notes: 'E B F♯ B E',
    fingers: [[6,'o'],[5,2,'1'],[4,4,'3'],[3,4,'4'],[2,'o'],[1,'o']] },

  // ----- SEXTAS (6) -----
  { name: 'C6', families: ['6ta'], aliases: [],
    notes: 'C E A C E',
    fingers: [[6,'x'],[5,3,'4'],[4,2,'3'],[3,2,'2'],[2,1,'1'],[1,'o']],
    alternatePositions: [{
      fingers: [[6,'x'],[5,3,'1']],
      barres: [{fromString:4,toString:1,fret:5}], position: 3, hasBarre: true, kind: 'barre5',
    }, {
      fingers: [[6,8,'2'],[5,'x'],[4,7,'1'],[3,9,'4'],[2,8,'3'],[1,'x']],
      barres: [], position: 7, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,12,'3'],[1,12,'4']],
      barres: [{fromString:4,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'dim4',
    }] },
  { name: 'D6', families: ['6ta'], aliases: [],
    notes: 'D A B F♯',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'1'],[2,'o'],[1,2,'2']],
    alternatePositions: [{
      fingers: [[6,'x'],[5,5,'1']],
      barres: [{fromString:4,toString:1,fret:7}], position: 5, hasBarre: true, kind: 'barre5',
    }, {
      fingers: [[6,10,'2'],[5,'x'],[4,9,'1'],[3,11,'4'],[2,10,'3'],[1,'x']],
      barres: [], position: 9, hasBarre: false, kind: 'dim6',
    }] },
  { name: 'E6', families: ['6ta'], aliases: [],
    notes: 'E B E G♯ C♯ E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,2,'4'],[1,'o']],
    alternatePositions: [{
      fingers: [[6,'x'],[5,'x'],[3,4,'3'],[1,4,'4']],
      barres: [{fromString:4,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'dim4',
    }, {
      fingers: [[6,'x'],[5,7,'1']],
      barres: [{fromString:4,toString:1,fret:9}], position: 7, hasBarre: true, kind: 'barre5',
    }, {
      fingers: [[6,12,'2'],[5,'x'],[4,11,'1'],[3,13,'4'],[2,12,'3'],[1,'x']],
      barres: [], position: 11, hasBarre: false, kind: 'dim6',
    }] },
  { name: 'G6', families: ['6ta'], aliases: [],
    notes: 'G B D G B E',
    fingers: [[6,3,'2'],[5,2,'1'],[4,'o'],[3,'o'],[2,'o'],[1,'o']],
    alternatePositions: [{
      fingers: [[6,3,'2'],[5,'x'],[4,2,'1'],[3,4,'4'],[2,3,'3'],[1,'x']],
      barres: [], position: 2, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,7,'3'],[1,7,'4']],
      barres: [{fromString:4,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'dim4',
    }, {
      fingers: [[6,'x'],[5,10,'1']],
      barres: [{fromString:4,toString:1,fret:12}], position: 10, hasBarre: true, kind: 'barre5',
    }] },
  { name: 'A6', families: ['6ta'], aliases: [],
    notes: 'A E A C♯ F♯', barres: [{fromString:4,toString:1,fret:2}],
    fingers: [[6,'x'],[5,'o']],
    alternatePositions: [{
      fingers: [[6,5,'2'],[5,'x'],[4,4,'1'],[3,6,'4'],[2,5,'3'],[1,'x']],
      barres: [], position: 4, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,9,'3'],[1,9,'4']],
      barres: [{fromString:4,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'dim4',
    }] },
  { name: 'F6', families: ['6ta'], aliases: [],
    notes: 'F A D F',
    fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,2,'2'],[2,3,'4'],[1,1,'1']],
    alternatePositions: [{
      fingers: [[6,1,'1'],[5,'x'],[4,'o'],[3,2,'3'],[2,1,'2'],[1,'x']],
      barres: [], position: 1, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,5,'3'],[1,5,'4']],
      barres: [{fromString:4,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'dim4',
    }, {
      fingers: [[6,'x'],[5,8,'1']],
      barres: [{fromString:4,toString:1,fret:10}], position: 8, hasBarre: true, kind: 'barre5',
    }] },
  { name: 'F♯6', families: ['6ta'], aliases: ['G♭6'],
    notes: 'F♯ A♯ D♯ F♯', position: 2,
    fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,3,'2'],[2,4,'4'],[1,2,'1']],
    alternatePositions: [{
      fingers: [[6,2,'2'],[5,'x'],[4,1,'1'],[3,3,'4'],[2,2,'3'],[1,'x']],
      barres: [], position: 1, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,6,'3'],[1,6,'4']],
      barres: [{fromString:4,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'dim4',
    }, {
      fingers: [[6,'x'],[5,9,'1']],
      barres: [{fromString:4,toString:1,fret:11}], position: 9, hasBarre: true, kind: 'barre5',
    }] },
  { name: 'A♭6', families: ['6ta'], aliases: ['G♯6'],
    notes: 'A♭ C F A♭', position: 4,
    fingers: [[6,'x'],[5,'x'],[4,6,'3'],[3,5,'2'],[2,6,'4'],[1,4,'1']],
    alternatePositions: [{
      fingers: [[6,4,'2'],[5,'x'],[4,3,'1'],[3,5,'4'],[2,4,'3'],[1,'x']],
      barres: [], position: 3, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,8,'3'],[1,8,'4']],
      barres: [{fromString:4,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'dim4',
    }, {
      fingers: [[6,'x'],[5,11,'1']],
      barres: [{fromString:4,toString:1,fret:13}], position: 11, hasBarre: true, kind: 'barre5',
    }] },
  { name: 'B♭6', families: ['6ta'], aliases: ['A♯6'],
    notes: 'B♭ F B♭ D G', position: 1, barres: [{fromString:4,toString:1,fret:3}],
    fingers: [[6,'x'],[5,1,'1']],
    // `kind` solo elige el rótulo de la posición (cuerda de la raíz).
    alternatePositions: [{
      fingers: [[6,6,'2'],[5,'x'],[4,5,'1'],[3,7,'4'],[2,6,'3'],[1,'x']],
      barres: [], position: 5, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,10,'3'],[1,10,'4']],
      barres: [{fromString:4,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'dim4',
    }] },
  { name: 'B6', families: ['6ta'], aliases: [],
    notes: 'B F♯ B D♯ G♯', position: 2, barres: [{fromString:4,toString:1,fret:4}],
    fingers: [[6,'x'],[5,2,'1']],
    alternatePositions: [{
      fingers: [[6,7,'2'],[5,'x'],[4,6,'1'],[3,8,'4'],[2,7,'3'],[1,'x']],
      barres: [], position: 6, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,11,'3'],[1,11,'4']],
      barres: [{fromString:4,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'dim4',
    }] },
  { name: 'D♭6', families: ['6ta'], aliases: ['C♯6'],
    notes: 'D♭ A♭ D♭ F B♭', position: 4, barres: [{fromString:4,toString:1,fret:6}],
    fingers: [[6,'x'],[5,4,'1']],
    alternatePositions: [{
      fingers: [[6,9,'2'],[5,'x'],[4,8,'1'],[3,10,'4'],[2,9,'3'],[1,'x']],
      barres: [], position: 8, hasBarre: false, kind: 'dim6',
    }, {
      fingers: [[6,'x'],[5,'x'],[3,13,'3'],[1,13,'4']],
      barres: [{fromString:4,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'dim4',
    }] },
  { name: 'E♭6', families: ['6ta'], aliases: ['D♯6'],
    notes: 'E♭ B♭ E♭ G C', position: 6, barres: [{fromString:4,toString:1,fret:8}],
    fingers: [[6,'x'],[5,6,'1']],
    alternatePositions: [{
      fingers: [[6,'x'],[5,'x'],[3,3,'3'],[1,3,'4']],
      barres: [{fromString:4,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'dim4',
    }, {
      fingers: [[6,11,'2'],[5,'x'],[4,10,'1'],[3,12,'4'],[2,11,'3'],[1,'x']],
      barres: [], position: 10, hasBarre: false, kind: 'dim6',
    }] },

  // ----- SEXTAS MENORES (m6) -----
  { name: 'Cm6', families: ['m6ta'], aliases: [],
    notes: 'C G D♯ A', position: 3,
    fingers: [[6,'x'],[5,3,'1'],[4,5,'2'],[3,'x'],[2,4,'3'],[1,5,'4']] },
  { name: 'Dm6', families: ['m6ta'], aliases: [],
    notes: 'D A B F',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,2,'2'],[2,'o'],[1,1,'1']],
    alternatePositions: [{
      // La en el bajo: Dm6/A o Bm7♭5/A; forma 10200x de agudos a graves.
      fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'2'],[2,'o'],[1,1,'1']],
      barres: [], position: 1, hasBarre: false, kind: 'open',
    }] },
  { name: 'Em6', families: ['m6ta'], aliases: [],
    notes: 'E B E G C♯ E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,'o'],[2,2,'1'],[1,'o']] },
  { name: 'Gm6', families: ['m6ta'], aliases: [],
    notes: 'G D A♯ E', position: 3,
    fingers: [[6,3,'1'],[5,5,'2'],[4,'x'],[3,3,'3'],[2,5,'4'],[1,'x']] },
  { name: 'Am6', families: ['m6ta'], aliases: [],
    notes: 'A E A C F♯',
    fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,2,'4']] },
  { name: 'Fm6', families: ['m6ta'], aliases: [],
    notes: 'F C G♯ D', position: 1,
    fingers: [[6,1,'1'],[5,3,'2'],[4,'x'],[3,1,'3'],[2,3,'4'],[1,'x']] },
  { name: 'F♯m6', families: ['m6ta'], aliases: ['G♭m6'],
    notes: 'F♯ C♯ A D♯', position: 2,
    fingers: [[6,2,'1'],[5,4,'2'],[4,'x'],[3,2,'3'],[2,4,'4'],[1,'x']] },
  { name: 'G♯m6', families: ['m6ta'], aliases: ['A♭m6'],
    notes: 'G♯ D♯ B F', position: 4,
    fingers: [[6,4,'1'],[5,6,'2'],[4,'x'],[3,4,'3'],[2,6,'4'],[1,'x']] },
  { name: 'B♭m6', families: ['m6ta'], aliases: ['A♯m6'],
    notes: 'B♭ F D♭ G', position: 1,
    fingers: [[6,'x'],[5,1,'1'],[4,3,'2'],[3,'x'],[2,2,'3'],[1,3,'4']] },
  { name: 'Bm6', families: ['m6ta'], aliases: [],
    notes: 'B F♯ D G♯', position: 2,
    fingers: [[6,'x'],[5,2,'1'],[4,4,'2'],[3,'x'],[2,3,'3'],[1,4,'4']] },
  { name: 'C♯m6', families: ['m6ta'], aliases: ['D♭m6'],
    notes: 'C♯ G♯ E A♯', position: 4,
    fingers: [[6,'x'],[5,4,'1'],[4,6,'2'],[3,'x'],[2,5,'3'],[1,6,'4']] },
  { name: 'E♭m6', families: ['m6ta'], aliases: ['D♯m6'],
    notes: 'E♭ B♭ G♭ C', position: 6,
    fingers: [[6,'x'],[5,6,'1'],[4,8,'2'],[3,'x'],[2,7,'3'],[1,8,'4']] },

  // ----- NOVENAS MAYORES (maj9) -----
  { name: 'Cmaj9', families: ['maj9'], aliases: ['CM9','CΔ9'],
    notes: 'C E B D',
    fingers: [[6,'x'],[5,3,'2'],[4,2,'1'],[3,4,'4'],[2,3,'3'],[1,'x']] },
  { name: 'Dmaj9', families: ['maj9'], aliases: ['DM9','DΔ9'], position: 4,
    notes: 'D F♯ C♯ E',
    fingers: [[6,'x'],[5,5,'2'],[4,4,'1'],[3,6,'4'],[2,5,'3'],[1,'x']] },
  { name: 'Emaj9', families: ['maj9'], aliases: ['EM9','EΔ9'], position: 6,
    notes: 'E G♯ D♯ F♯',
    fingers: [[6,'x'],[5,7,'2'],[4,6,'1'],[3,8,'4'],[2,7,'3'],[1,'x']] },
  { name: 'Gmaj9', families: ['maj9'], aliases: ['GM9','GΔ9'], position: 9,
    notes: 'G B F♯ A',
    fingers: [[6,'x'],[5,10,'2'],[4,9,'1'],[3,11,'4'],[2,10,'3'],[1,'x']] },
  { name: 'Amaj9', families: ['maj9'], aliases: ['AM9','AΔ9'], position: 4,
    notes: 'A C♯ G♯ B',
    fingers: [[6,5,'3'],[5,4,'1'],[4,6,'4'],[3,4,'2'],[2,'x'],[1,'x']] },
  { name: 'Fmaj9', families: ['maj9'], aliases: ['FM9','FΔ9'], position: 7,
    notes: 'F A E G',
    fingers: [[6,'x'],[5,8,'2'],[4,7,'1'],[3,9,'4'],[2,8,'3'],[1,'x']] },
  { name: 'F♯maj9', families: ['maj9'], aliases: ['G♭maj9'], position: 8,
    notes: 'F♯ A♯ F G♯',
    fingers: [[6,'x'],[5,9,'2'],[4,8,'1'],[3,10,'4'],[2,9,'3'],[1,'x']] },
  { name: 'A♭maj9', families: ['maj9'], aliases: ['G♯maj9'], position: 10,
    notes: 'A♭ C G B♭',
    fingers: [[6,'x'],[5,11,'2'],[4,10,'1'],[3,12,'4'],[2,11,'3'],[1,'x']] },
  { name: 'B♭maj9', families: ['maj9'], aliases: ['A♯maj9'],
    notes: 'B♭ D A C',
    fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,2,'3'],[2,1,'2'],[1,'x']] },
  { name: 'Bmaj9', families: ['maj9'], aliases: [],
    notes: 'B D♯ A♯ C♯',
    fingers: [[6,'x'],[5,2,'2'],[4,1,'1'],[3,3,'4'],[2,2,'3'],[1,'x']] },
  { name: 'D♭maj9', families: ['maj9'], aliases: ['C♯maj9'], position: 3,
    notes: 'D♭ F C E♭',
    fingers: [[6,'x'],[5,4,'2'],[4,3,'1'],[3,5,'4'],[2,4,'3'],[1,'x']] },
  { name: 'E♭maj9', families: ['maj9'], aliases: ['D♯maj9'], position: 5,
    notes: 'E♭ G D F',
    fingers: [[6,'x'],[5,6,'2'],[4,5,'1'],[3,7,'4'],[2,6,'3'],[1,'x']] },

  // ----- NOVENAS DE DOMINANTE (9) -----
  { name: 'C9', families: ['dom9'], aliases: ['C7(9)'],
    notes: 'C E B♭ D E',
    alternatePositions: [{
      fingers: [[6,'x'],[5,3,'2'],[4,2,'1'],[3,3,'4'],[2,3,'3'],[1,'x']],
      barres: [], position: 1, hasBarre: false, kind: 'open',
    }],
    fingers: [[6,'x'],[5,3,'2'],[4,2,'1'],[3,3,'3'],[2,3,'4'],[1,'o']] },
  { name: 'D9', families: ['dom9'], aliases: ['D7(9)'], position: 4,
    notes: 'D F♯ C E',
    fingers: [[6,'x'],[5,5,'2'],[4,4,'1'],[3,5,'4'],[2,5,'3'],[1,'x']] },
  { name: 'E9', families: ['dom9'], aliases: ['E7(9)'], position: 6,
    notes: 'E G♯ D F♯',
    fingers: [[6,'x'],[5,7,'2'],[4,6,'1'],[3,7,'4'],[2,7,'3'],[1,'x']] },
  { name: 'G9', families: ['dom9'], aliases: ['G7(9)'], position: 9,
    notes: 'G B F A',
    fingers: [[6,'x'],[5,10,'2'],[4,9,'1'],[3,10,'4'],[2,10,'3'],[1,'x']] },
  { name: 'A9', families: ['dom9'], aliases: ['A7(9)'], position: 4,
    notes: 'A C♯ G B',
    fingers: [[6,5,'3'],[5,4,'1'],[4,5,'4'],[3,4,'2'],[2,'x'],[1,'x']] },
  { name: 'F9', families: ['dom9'], aliases: ['F7(9)'], position: 7,
    notes: 'F A E♭ G',
    fingers: [[6,'x'],[5,8,'2'],[4,7,'1'],[3,8,'4'],[2,8,'3'],[1,'x']] },
  { name: 'F♯9', families: ['dom9'], aliases: ['G♭9','F♯7(9)'], position: 8,
    notes: 'F♯ A♯ E G♯',
    fingers: [[6,'x'],[5,9,'2'],[4,8,'1'],[3,9,'4'],[2,9,'3'],[1,'x']] },
  { name: 'A♭9', families: ['dom9'], aliases: ['G♯9','A♭7(9)'], position: 10,
    notes: 'A♭ C G♭ B♭',
    fingers: [[6,'x'],[5,11,'2'],[4,10,'1'],[3,11,'4'],[2,11,'3'],[1,'x']] },
  { name: 'B♭9', families: ['dom9'], aliases: ['A♯9','B♭7(9)'],
    notes: 'B♭ D A♭ C',
    fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,1,'3'],[2,1,'2'],[1,'x']] },
  { name: 'B9', families: ['dom9'], aliases: ['B7(9)'],
    notes: 'B D♯ A C♯',
    fingers: [[6,'x'],[5,2,'2'],[4,1,'1'],[3,2,'4'],[2,2,'3'],[1,'x']] },
  { name: 'D♭9', families: ['dom9'], aliases: ['C♯9','D♭7(9)'], position: 3,
    notes: 'D♭ F B E♭',
    fingers: [[6,'x'],[5,4,'2'],[4,3,'1'],[3,4,'4'],[2,4,'3'],[1,'x']] },
  { name: 'E♭9', families: ['dom9'], aliases: ['D♯9','E♭7(9)'], position: 5,
    notes: 'E♭ G D♭ F',
    fingers: [[6,'x'],[5,6,'2'],[4,5,'1'],[3,6,'4'],[2,6,'3'],[1,'x']] },

  // ----- NOVENAS MENORES (m9) -----
  { name: 'Cm9', families: ['m9'], aliases: ['C-9'],
    notes: 'C E♭ B♭ D',
    fingers: [[6,'x'],[5,3,'2'],[4,1,'1'],[3,3,'4'],[2,3,'3'],[1,'x']] },
  { name: 'Dm9', families: ['m9'], aliases: ['D-9'], position: 3,
    notes: 'D F C E',
    fingers: [[6,'x'],[5,5,'2'],[4,3,'1'],[3,5,'4'],[2,5,'3'],[1,'x']] },
  { name: 'Em9', families: ['m9'], aliases: ['E-9'], position: 5,
    notes: 'E G D F♯',
    fingers: [[6,'x'],[5,7,'2'],[4,5,'1'],[3,7,'4'],[2,7,'3'],[1,'x']] },
  { name: 'Gm9', families: ['m9'], aliases: ['G-9'], position: 8,
    notes: 'G B♭ F A',
    alternatePositions: [{
      fingers: [[5,5,'3'],[1,5,'4']],
      barres: [{fromString:6,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre6',
    }],
    fingers: [[6,'x'],[5,10,'2'],[4,8,'1'],[3,10,'4'],[2,10,'3'],[1,'x']] },
  { name: 'Am9', families: ['m9'], aliases: ['A-9'], position: 3,
    notes: 'A C G B',
    fingers: [[6,5,'3'],[5,3,'1'],[4,5,'4'],[3,4,'2'],[2,'x'],[1,'x']] },
  { name: 'Fm9', families: ['m9'], aliases: ['F-9'], position: 6,
    notes: 'F A♭ E♭ G',
    fingers: [[6,'x'],[5,8,'2'],[4,6,'1'],[3,8,'4'],[2,8,'3'],[1,'x']] },
  { name: 'F♯m9', families: ['m9'], aliases: ['G♭m9','F♯-9'], position: 7,
    notes: 'F♯ A E G♯',
    fingers: [[6,'x'],[5,9,'2'],[4,7,'1'],[3,9,'4'],[2,9,'3'],[1,'x']] },
  { name: 'A♭m9', families: ['m9'], aliases: ['G♯m9','A♭-9'], position: 9,
    notes: 'A♭ B G♭ B♭',
    fingers: [[6,'x'],[5,11,'2'],[4,9,'1'],[3,11,'4'],[2,11,'3'],[1,'x']] },
  { name: 'B♭m9', families: ['m9'], aliases: ['A♯m9','B♭-9'], position: 4,
    notes: 'B♭ D♭ A♭ C',
    fingers: [[6,6,'3'],[5,4,'1'],[4,6,'4'],[3,5,'2'],[2,'x'],[1,'x']] },
  { name: 'Bm9', families: ['m9'], aliases: ['B-9'],
    notes: 'B D A C♯',
    fingers: [[6,'x'],[5,2,'2'],[4,'o'],[3,2,'4'],[2,2,'3'],[1,'x']] },
  { name: 'D♭m9', families: ['m9'], aliases: ['C♯m9','D♭-9'],
    notes: 'D♭ E B E♭',
    fingers: [[6,'x'],[5,4,'2'],[4,2,'1'],[3,4,'4'],[2,4,'3'],[1,'x']] },
  { name: 'E♭m9', families: ['m9'], aliases: ['D♯m9','E♭-9'], position: 4,
    notes: 'E♭ G♭ D♭ F',
    fingers: [[6,'x'],[5,6,'2'],[4,4,'1'],[3,6,'4'],[2,6,'3'],[1,'x']] },

  // ----- NOVENAS BEMOL (7♭9) -----
  { name: 'C7♭9', families: ['b9'], aliases: ['C7(b9)'],
    notes: 'C E B♭ D♭',
    fingers: [[6,'x'],[5,3,'2'],[4,2,'1'],[3,3,'4'],[2,2,'3'],[1,'x']] },
  { name: 'D7♭9', families: ['b9'], aliases: ['D7(b9)'], position: 4,
    notes: 'D F♯ C E♭',
    fingers: [[6,'x'],[5,5,'2'],[4,4,'1'],[3,5,'4'],[2,4,'3'],[1,'x']] },
  { name: 'E7♭9', families: ['b9'], aliases: ['E7(b9)'], position: 6,
    notes: 'E G♯ D F',
    fingers: [[6,'x'],[5,7,'2'],[4,6,'1'],[3,7,'4'],[2,6,'3'],[1,'x']] },
  { name: 'G7♭9', families: ['b9'], aliases: ['G7(b9)'], position: 9,
    notes: 'G B F A♭',
    fingers: [[6,'x'],[5,10,'2'],[4,9,'1'],[3,10,'4'],[2,9,'3'],[1,'x']] },
  { name: 'A7♭9', families: ['b9'], aliases: ['A7(b9)'], position: 4,
    notes: 'A C♯ G B♭',
    fingers: [[6,5,'3'],[5,4,'2'],[4,5,'4'],[3,3,'1'],[2,'x'],[1,'x']] },
  { name: 'F7♭9', families: ['b9'], aliases: ['F7(b9)'], position: 7,
    notes: 'F A E♭ G♭',
    fingers: [[6,'x'],[5,8,'2'],[4,7,'1'],[3,8,'4'],[2,7,'3'],[1,'x']] },
  { name: 'F♯7♭9', families: ['b9'], aliases: ['G♭7♭9','F♯7(b9)'], position: 8,
    notes: 'F♯ A♯ E G',
    fingers: [[6,'x'],[5,9,'2'],[4,8,'1'],[3,9,'4'],[2,8,'3'],[1,'x']] },
  { name: 'A♭7♭9', families: ['b9'], aliases: ['G♯7♭9','A♭7(b9)'], position: 10,
    notes: 'A♭ C G♭ A',
    fingers: [[6,'x'],[5,11,'2'],[4,10,'1'],[3,11,'4'],[2,10,'3'],[1,'x']] },
  { name: 'B♭7♭9', families: ['b9'], aliases: ['A♯7♭9','B♭7(b9)'],
    notes: 'B♭ D A♭ B',
    fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,1,'2'],[2,'o'],[1,'x']] },
  { name: 'B7♭9', families: ['b9'], aliases: ['B7(b9)'],
    notes: 'B D♯ A C',
    fingers: [[6,'x'],[5,2,'2'],[4,1,'1'],[3,2,'4'],[2,1,'3'],[1,'x']] },
  { name: 'D♭7♭9', families: ['b9'], aliases: ['C♯7♭9','D♭7(b9)'], position: 3,
    notes: 'D♭ F B D',
    fingers: [[6,'x'],[5,4,'2'],[4,3,'1'],[3,4,'4'],[2,3,'3'],[1,'x']] },
  { name: 'E♭7♭9', families: ['b9'], aliases: ['D♯7♭9','E♭7(b9)'], position: 5,
    notes: 'E♭ G D♭ E',
    fingers: [[6,'x'],[5,6,'2'],[4,5,'1'],[3,6,'4'],[2,5,'3'],[1,'x']] },

  // ----- SLASH (bajo invertido) -----
  { name: 'D/F#', families: ['slash'], aliases: ['D/F♯'],
    notes: 'F♯ D F♯ A D',
    fingers: [[6,2,'1'],[5,'x'],[4,'o'],[3,2,'2'],[2,3,'4'],[1,2,'3']] },
  { name: 'C/G', families: ['slash'], aliases: [],
    notes: 'G C E G C E',
    fingers: [[6,3,'3'],[5,3,'4'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,'o']] },
  { name: 'G/B', families: ['slash'], aliases: [],
    notes: 'B D G B G',
    fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,'o'],[2,3,'3'],[1,3,'4']] },
  { name: 'F/E', families: ['slash'], aliases: [],
    notes: 'E F A C F',
    fingers: [[6,'o'],[5,'x'],[4,3,'3'],[3,2,'2'],[2,1,'1'],[1,1,'1']] },
  { name: 'C/E', families: ['slash'], aliases: [],
    notes: 'E C E G C E',
    fingers: [[6,'o'],[5,3,'3'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,'o']] },
  { name: 'D/A', families: ['slash'], aliases: [],
    notes: 'A D A D F♯',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'1'],[2,3,'3'],[1,2,'2']] },
  { name: 'A/E', families: ['slash'], aliases: [],
    notes: 'E A E A C♯ E',
    fingers: [[6,'o'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,2,'3'],[1,'o']] },
  { name: 'A/C#', families: ['slash'], aliases: ['A/C♯'],
    notes: 'C♯ E A C♯ E',
    fingers: [[6,'x'],[5,4,'3'],[4,2,'1'],[3,2,'1'],[2,2,'1'],[1,'o']] },
  { name: 'E/G#', families: ['slash'], aliases: ['E/G♯'],
    notes: 'G♯ B E G♯ B E',
    fingers: [[6,4,'4'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'F/A', families: ['slash'], aliases: [],
    notes: 'A F A C F',
    fingers: [[6,'x'],[5,'o'],[4,3,'3'],[3,2,'2'],[2,1,'1'],[1,1,'1']] },
  { name: 'G/D', families: ['slash'], aliases: [],
    notes: 'D G B G',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,'o'],[2,'o'],[1,3,'3']] },
  { name: 'G/A', families: ['slash'], aliases: ['A11'],
    notes: 'A D G B G',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,'o'],[2,'o'],[1,3,'3']] },
  { name: 'G7/B', families: ['slash'], aliases: [],
    notes: 'B D G B F',
    fingers: [[6,'x'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,1,'1']] },
  { name: 'Am/G', families: ['slash'], aliases: [],
    notes: 'G A E A C E',
    fingers: [[6,3,'4'],[5,'o'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,'o']] },
  { name: 'Am/F#', families: ['slash'], aliases: ['Am/F♯'],
    notes: 'F♯ A E A C E',
    fingers: [[6,2,'2'],[5,'o'],[4,2,'3'],[3,2,'4'],[2,1,'1'],[1,'o']] },
  { name: 'D/C', families: ['slash'], aliases: [],
    notes: 'C D A D F♯',
    fingers: [[6,'x'],[5,3,'3'],[4,'o'],[3,2,'1'],[2,3,'4'],[1,2,'2']] },
  // >>> GENERADO por scripts/import-slash-chords.js (openchords v2026.11.2, CC0)
  { name: 'C7/E', families: ['slash'], aliases: [],
    notes: 'E B♭ E G C E',
    fingers: [[6,'o'],[5,1,'1'],[4,2,'3'],[3,'o'],[2,1,'2'],[1,'o']] },
  { name: 'C7/G', families: ['slash'], aliases: [],
    notes: 'G C E B♭',
    fingers: [[6,3,'2'],[5,3,'3'],[4,2,'1'],[3,3,'4'],[2,'x'],[1,'x']] },
  { name: 'C7/B♭', families: ['slash'], aliases: [],
    notes: 'B♭ G C E',
    fingers: [[6,'x'],[5,1,'1'],[4,'x'],[3,'o'],[2,1,'2'],[1,'o']] },
  { name: 'D♭7/F', families: ['slash'], aliases: ['C♯7/E♯'],
    notes: 'F C♭ F A♭ D♭', barres: [{fromString:6,toString:3,fret:1}],
    fingers: [[5,2,'2'],[4,3,'4'],[2,2,'3'],[1,'x']] },
  { name: 'D♭7/A♭', families: ['slash'], aliases: ['C♯7/G♯'],
    notes: 'A♭ D♭ F C♭',
    fingers: [[6,4,'2'],[5,4,'3'],[4,3,'1'],[3,4,'4'],[2,'x'],[1,'x']] },
  { name: 'D♭7/C♭', families: ['slash'], aliases: ['C♯7/B'],
    notes: 'C♭ F A♭ D♭',
    fingers: [[6,'x'],[5,2,'2'],[4,3,'4'],[3,1,'1'],[2,2,'3'],[1,'x']] },
  { name: 'D7/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ A D A C',
    fingers: [[6,2,'2'],[5,'o'],[4,'o'],[3,2,'3'],[2,1,'1'],[1,'x']] },
  { name: 'D7/A', families: ['slash'], aliases: [],
    notes: 'A D A C F♯',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'2'],[2,1,'1'],[1,2,'3']] },
  { name: 'D7/C', families: ['slash'], aliases: [],
    notes: 'C F♯ A D',
    fingers: [[6,'x'],[5,3,'2'],[4,4,'4'],[3,2,'1'],[2,3,'3'],[1,'x']] },
  { name: 'E♭7/G', families: ['slash'], aliases: ['D♯7/G'],
    notes: 'G B♭ E♭ G D♭',
    fingers: [[6,3,'4'],[5,1,'1'],[4,1,'2'],[3,'o'],[2,2,'3'],[1,'x']] },
  { name: 'E♭7/B♭', families: ['slash'], aliases: ['D♯7/A♯'],
    notes: 'B♭ E♭ G D♭',
    fingers: [[6,'x'],[5,1,'1'],[4,1,'2'],[3,'o'],[2,2,'3'],[1,'x']] },
  { name: 'E♭7/D♭', families: ['slash'], aliases: ['D♯7/C♯'],
    notes: 'D♭ G B♭ E♭', position: 3,
    fingers: [[6,'x'],[5,4,'2'],[4,5,'4'],[3,3,'1'],[2,4,'3'],[1,'x']] },
  { name: 'E7/G♯', families: ['slash'], aliases: [],
    notes: 'G♯ D G♯ B E',
    fingers: [[6,4,'4'],[5,'x'],[4,'o'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'E7/B', families: ['slash'], aliases: [],
    notes: 'B D G♯ B E',
    fingers: [[6,'x'],[5,2,'2'],[4,'o'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'E7/D', families: ['slash'], aliases: [],
    notes: 'D G♯ B E',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'F7/A', families: ['slash'], aliases: [],
    notes: 'A E♭ A C F',
    fingers: [[6,'x'],[5,'o'],[4,1,'1'],[3,2,'4'],[2,1,'2'],[1,1,'3']] },
  { name: 'F7/C', families: ['slash'], aliases: [],
    notes: 'C F A E♭',
    fingers: [[6,'x'],[5,3,'2'],[4,3,'3'],[3,2,'1'],[2,4,'4'],[1,'x']] },
  { name: 'F7/E♭', families: ['slash'], aliases: [],
    notes: 'E♭ A C F', position: 5,
    fingers: [[6,'x'],[5,6,'2'],[4,7,'4'],[3,5,'1'],[2,6,'3'],[1,'x']] },
  { name: 'F♯7/A♯', families: ['slash'], aliases: ['G♭7/B♭'],
    notes: 'A♯ F♯ A♯ C♯ E',
    fingers: [[6,'x'],[5,1,'1'],[4,4,'4'],[3,3,'3'],[2,2,'2'],[1,'o']] },
  { name: 'F♯7/C♯', families: ['slash'], aliases: ['G♭7/D♭'],
    notes: 'C♯ F♯ A♯ E', position: 3,
    fingers: [[6,'x'],[5,4,'2'],[4,4,'3'],[3,3,'1'],[2,5,'4'],[1,'x']] },
  { name: 'F♯7/E', families: ['slash'], aliases: ['G♭7/F♭'],
    notes: 'E C♯ F♯ A♯',
    fingers: [[6,'o'],[5,4,'2'],[4,4,'3'],[3,3,'1'],[2,'x'],[1,'x']] },
  { name: 'G7/D', families: ['slash'], aliases: [],
    notes: 'D F G B', position: 3,
    fingers: [[6,'x'],[5,5,'3'],[4,3,'1'],[3,'o'],[2,'o'],[1,'x']] },
  { name: 'G7/F', families: ['slash'], aliases: [],
    notes: 'F D G B',
    fingers: [[6,1,'1'],[5,'x'],[4,'o'],[3,'o'],[2,'o'],[1,'x']] },
  { name: 'A♭7/C', families: ['slash'], aliases: ['G♯7/B♯'],
    notes: 'C A♭ E♭ G♭',
    fingers: [[6,'x'],[5,3,'3'],[4,'x'],[3,1,'1'],[2,4,'4'],[1,2,'2']] },
  { name: 'A♭7/E♭', families: ['slash'], aliases: ['G♯7/D♯'],
    notes: 'E♭ A♭ C G♭', position: 5,
    fingers: [[6,'x'],[5,6,'2'],[4,6,'3'],[3,5,'1'],[2,7,'4'],[1,'x']] },
  { name: 'A♭7/G♭', families: ['slash'], aliases: ['G♯7/F♯'],
    notes: 'G♭ C E♭ A♭',
    fingers: [[6,2,'3'],[5,3,'4'],[4,1,'1'],[3,1,'2'],[2,'x'],[1,'x']] },
  { name: 'A7/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ G E A', position: 4,
    fingers: [[6,'x'],[5,4,'1'],[4,'x'],[3,'o'],[2,5,'2'],[1,5,'3']] },
  { name: 'A7/E', families: ['slash'], aliases: [],
    notes: 'E A E G C♯',
    fingers: [[6,'o'],[5,'o'],[4,2,'1'],[3,'o'],[2,2,'2'],[1,'x']] },
  { name: 'A7/G', families: ['slash'], aliases: [],
    notes: 'G C♯ E A',
    fingers: [[6,3,'3'],[5,4,'4'],[4,2,'1'],[3,2,'2'],[2,'x'],[1,'x']] },
  { name: 'B♭7/D', families: ['slash'], aliases: ['A♯7/D'],
    notes: 'D B♭ F A♭', position: 3,
    fingers: [[6,'x'],[5,5,'3'],[4,'x'],[3,3,'1'],[2,6,'4'],[1,4,'2']] },
  { name: 'B♭7/F', families: ['slash'], aliases: ['A♯7/E♯'],
    notes: 'F B♭ D A♭',
    fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,1,'3'],[2,'x'],[1,'x']] },
  { name: 'B♭7/A♭', families: ['slash'], aliases: ['A♯7/G♯'],
    notes: 'A♭ D F B♭', position: 3,
    fingers: [[6,4,'3'],[5,5,'4'],[4,3,'1'],[3,3,'2'],[2,'x'],[1,'x']] },
  { name: 'B7/D♯', families: ['slash'], aliases: [],
    notes: 'D♯ A B F♯',
    fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,2,'2'],[2,'o'],[1,2,'3']] },
  { name: 'B7/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B D♯ A B',
    fingers: [[6,2,'2'],[5,2,'3'],[4,1,'1'],[3,2,'4'],[2,'o'],[1,'x']] },
  { name: 'B7/A', families: ['slash'], aliases: [],
    notes: 'A D♯ A B F♯',
    fingers: [[6,'x'],[5,'o'],[4,1,'1'],[3,2,'2'],[2,'o'],[1,2,'3']] },
  { name: 'C/B♭', families: ['slash'], aliases: [],
    notes: 'B♭ E G C E',
    fingers: [[6,'x'],[5,1,'1'],[4,2,'3'],[3,'o'],[2,1,'2'],[1,'o']] },
  { name: 'C/B', families: ['slash'], aliases: [],
    notes: 'B E G C E',
    fingers: [[6,'x'],[5,2,'2'],[4,2,'3'],[3,'o'],[2,1,'1'],[1,'o']] },
  { name: 'C/D', families: ['slash'], aliases: [],
    notes: 'D G C E',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,'o'],[2,1,'1'],[1,'o']] },
  { name: 'D♭/F', families: ['slash'], aliases: ['C♯/E♯'],
    notes: 'F D♭ F A♭ D♭ F', barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[5,4,'4'],[4,3,'3'],[2,2,'2']] },
  { name: 'D♭/A♭', families: ['slash'], aliases: ['C♯/G♯'],
    notes: 'A♭ D♭ A♭ D♭ F A♭', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[4,6,'2'],[3,6,'3'],[2,6,'4']] },
  { name: 'D♭/C♭', families: ['slash'], aliases: ['C♯/B'],
    notes: 'C♭ F A♭ D♭',
    fingers: [[6,'x'],[5,2,'2'],[4,3,'4'],[3,1,'1'],[2,2,'3'],[1,'x']] },
  { name: 'D♭/C', families: ['slash'], aliases: ['C♯/B♯'],
    notes: 'C F A♭ D♭',
    fingers: [[6,'x'],[5,3,'3'],[4,3,'4'],[3,1,'1'],[2,2,'2'],[1,'x']] },
  { name: 'D♭/E♭', families: ['slash'], aliases: ['C♯/D♯'],
    notes: 'E♭ A♭ D♭ F', position: 6, barres: [{fromString:5,toString:2,fret:6}],
    fingers: [[6,'x'],[1,'x']] },
  { name: 'D/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ D A D F♯', barres: [{fromString:3,toString:1,fret:2}],
    fingers: [[6,'x'],[5,4,'3'],[4,'o'],[2,3,'2']] },
  { name: 'D/E', families: ['slash'], aliases: [],
    notes: 'E A D A D F♯',
    fingers: [[6,'o'],[5,'o'],[4,'o'],[3,2,'1'],[2,3,'3'],[1,2,'2']] },
  { name: 'E♭/G', families: ['slash'], aliases: ['D♯/G'],
    notes: 'G E♭ B♭',
    fingers: [[6,3,'3'],[5,'x'],[4,1,'1'],[3,3,'4'],[2,'x'],[1,'x']] },
  { name: 'E♭/B♭', families: ['slash'], aliases: ['D♯/A♯'],
    notes: 'B♭ E♭ B♭ E♭ G B♭', position: 6, barres: [{fromString:6,toString:1,fret:6}],
    fingers: [[4,8,'2'],[3,8,'3'],[2,8,'4']] },
  { name: 'E♭/D♭', families: ['slash'], aliases: ['D♯/C♯'],
    notes: 'D♭ G B♭ E♭', position: 3,
    fingers: [[6,'x'],[5,4,'2'],[4,5,'4'],[3,3,'1'],[2,4,'3'],[1,'x']] },
  { name: 'E♭/D', families: ['slash'], aliases: ['D♯/D'],
    notes: 'D G B♭ E♭', position: 3,
    fingers: [[6,'x'],[5,5,'3'],[4,5,'4'],[3,3,'1'],[2,4,'2'],[1,'x']] },
  { name: 'E♭/F', families: ['slash'], aliases: ['D♯/E♯'],
    notes: 'F B♭ E♭ G',
    fingers: [[6,1,'1'],[5,1,'2'],[4,1,'3'],[3,'o'],[2,'x'],[1,'x']] },
  { name: 'E/B', families: ['slash'], aliases: [],
    notes: 'B E G♯ B E',
    fingers: [[6,'x'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'E/D', families: ['slash'], aliases: [],
    notes: 'D G♯ B E',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'E/D♯', families: ['slash'], aliases: [],
    notes: 'D♯ G♯ B E G♯', position: 4, barres: [{fromString:3,toString:1,fret:4}],
    fingers: [[6,'x'],[5,6,'3'],[4,6,'4'],[2,5,'2']] },
  { name: 'E/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B E G♯ B E',
    fingers: [[6,2,'2'],[5,2,'3'],[4,2,'4'],[3,1,'1'],[2,'o'],[1,'o']] },
  { name: 'F/C', families: ['slash'], aliases: [],
    notes: 'C F A C F', barres: [{fromString:2,toString:1,fret:1}],
    fingers: [[6,'x'],[5,3,'3'],[4,3,'4'],[3,2,'2']] },
  { name: 'F/E♭', families: ['slash'], aliases: [],
    notes: 'E♭ A C F', barres: [{fromString:4,toString:1,fret:1}],
    fingers: [[6,'x'],[5,'x'],[3,2,'2']] },
  { name: 'F/G', families: ['slash'], aliases: [],
    notes: 'G A F A C F', barres: [{fromString:2,toString:1,fret:1}],
    fingers: [[6,3,'3'],[5,'o'],[4,3,'4'],[3,2,'2']] },
  { name: 'F♯/A♯', families: ['slash'], aliases: ['G♭/B♭'],
    notes: 'A♯ F♯ A♯ C♯',
    fingers: [[6,'x'],[5,1,'1'],[4,4,'4'],[3,3,'3'],[2,2,'2'],[1,'x']] },
  { name: 'F♯/C♯', families: ['slash'], aliases: ['G♭/D♭'],
    notes: 'C♯ F♯ C♯ F♯ A♯', position: 4, barres: [{fromString:5,toString:4,fret:4}],
    fingers: [[6,'x'],[3,6,'2'],[2,7,'4'],[1,6,'3']] },
  { name: 'F♯/E', families: ['slash'], aliases: ['G♭/F♭'],
    notes: 'E C♯ F♯ A♯',
    fingers: [[6,'o'],[5,4,'2'],[4,4,'3'],[3,3,'1'],[2,'x'],[1,'x']] },
  { name: 'F♯/E♯', families: ['slash'], aliases: ['G♭/F'],
    notes: 'E♯ A♯ C♯ F♯ A♯', position: 6, barres: [{fromString:3,toString:1,fret:6}],
    fingers: [[6,'x'],[5,8,'3'],[4,8,'4'],[2,7,'2']] },
  { name: 'F♯/G♯', families: ['slash'], aliases: ['G♭/A♭'],
    notes: 'G♯ C♯ F♯ A♯',
    fingers: [[6,4,'2'],[5,4,'3'],[4,4,'4'],[3,3,'1'],[2,'x'],[1,'x']] },
  { name: 'G/F', families: ['slash'], aliases: [],
    notes: 'F B D G D G',
    fingers: [[6,1,'1'],[5,2,'2'],[4,'o'],[3,'o'],[2,3,'3'],[1,3,'4']] },
  { name: 'G/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B D G', barres: [{fromString:2,toString:1,fret:3}],
    fingers: [[6,'x'],[5,'x'],[4,4,'2'],[3,4,'3']] },
  { name: 'A♭/C', families: ['slash'], aliases: ['G♯/B♯'],
    notes: 'C A♭ C E♭', position: 3,
    fingers: [[6,'x'],[5,3,'1'],[4,6,'4'],[3,5,'3'],[2,4,'2'],[1,'x']] },
  { name: 'A♭/E♭', families: ['slash'], aliases: ['G♯/D♯'],
    notes: 'E♭ A♭ C', position: 5,
    fingers: [[6,'x'],[5,6,'2'],[4,6,'3'],[3,5,'1'],[2,'x'],[1,'x']] },
  { name: 'A♭/G♭', families: ['slash'], aliases: ['G♯/F♯'],
    notes: 'G♭ C E♭ A♭',
    fingers: [[6,2,'3'],[5,3,'4'],[4,1,'1'],[3,1,'2'],[2,'x'],[1,'x']] },
  { name: 'A♭/G', families: ['slash'], aliases: ['G♯/G'],
    notes: 'G C E♭ A♭', position: 8,
    fingers: [[6,'x'],[5,10,'3'],[4,10,'4'],[3,8,'1'],[2,9,'2'],[1,'x']] },
  { name: 'A♭/B♭', families: ['slash'], aliases: ['G♯/A♯'],
    notes: 'B♭ E♭ A♭ C',
    fingers: [[6,'x'],[5,1,'1'],[4,1,'2'],[3,1,'3'],[2,1,'4'],[1,'x']] },
  { name: 'A/G', families: ['slash'], aliases: [],
    notes: 'G A E A C♯ E',
    fingers: [[6,3,'4'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,2,'3'],[1,'o']] },
  { name: 'A/B', families: ['slash'], aliases: [],
    notes: 'B E A C♯ E',
    fingers: [[6,'x'],[5,2,'1'],[4,2,'2'],[3,2,'3'],[2,2,'4'],[1,'o']] },
  { name: 'B♭/D', families: ['slash'], aliases: ['A♯/D'],
    notes: 'D B♭ D F', position: 5,
    fingers: [[6,'x'],[5,5,'1'],[4,8,'4'],[3,7,'3'],[2,6,'2'],[1,'x']] },
  { name: 'B♭/F', families: ['slash'], aliases: ['A♯/E♯'],
    notes: 'F B♭ D',
    fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,'x'],[2,'x'],[1,'x']] },
  { name: 'B♭/A♭', families: ['slash'], aliases: ['A♯/G♯'],
    notes: 'A♭ D F B♭', position: 3,
    fingers: [[6,4,'3'],[5,5,'4'],[4,3,'1'],[3,3,'2'],[2,'x'],[1,'x']] },
  { name: 'B♭/A', families: ['slash'], aliases: ['A♯/A'],
    notes: 'A D F B♭', position: 6,
    fingers: [[6,'x'],[5,'x'],[4,7,'3'],[3,7,'4'],[2,6,'1'],[1,6,'2']] },
  { name: 'B♭/C', families: ['slash'], aliases: ['A♯/B♯'],
    notes: 'C F B♭ D',
    fingers: [[6,'x'],[5,3,'1'],[4,3,'2'],[3,3,'3'],[2,3,'4'],[1,'x']] },
  { name: 'B/D♯', families: ['slash'], aliases: [],
    notes: 'D♯ B D♯ F♯', position: 6,
    fingers: [[6,'x'],[5,6,'1'],[4,9,'4'],[3,8,'3'],[2,7,'2'],[1,'x']] },
  { name: 'B/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B D♯',
    fingers: [[6,2,'2'],[5,2,'3'],[4,1,'1'],[3,'x'],[2,'x'],[1,'x']] },
  { name: 'B/A', families: ['slash'], aliases: [],
    notes: 'A D♯ B B F♯',
    fingers: [[6,'x'],[5,'o'],[4,1,'1'],[3,4,'4'],[2,'o'],[1,2,'2']] },
  { name: 'B/A♯', families: ['slash'], aliases: [],
    notes: 'A♯ D♯ F♯ B', position: 7,
    fingers: [[6,'x'],[5,'x'],[4,8,'3'],[3,8,'4'],[2,7,'1'],[1,7,'2']] },
  { name: 'B/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ F♯ B D♯',
    fingers: [[6,'x'],[5,4,'1'],[4,4,'2'],[3,4,'3'],[2,4,'4'],[1,'x']] },
  { name: 'Cm/E♭', families: ['slash'], aliases: [],
    notes: 'E♭ G C G',
    fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,'o'],[2,1,'2'],[1,3,'4']] },
  { name: 'Cm/G', families: ['slash'], aliases: [],
    notes: 'G C E♭ G',
    fingers: [[6,3,'3'],[5,3,'4'],[4,1,'1'],[3,'o'],[2,'x'],[1,'x']] },
  { name: 'Cm/B♭', families: ['slash'], aliases: [],
    notes: 'B♭ E♭ G C',
    fingers: [[6,'x'],[5,1,'1'],[4,1,'2'],[3,'o'],[2,1,'3'],[1,'x']] },
  { name: 'Cm/B', families: ['slash'], aliases: [],
    notes: 'B E♭ G C G',
    fingers: [[6,'x'],[5,2,'3'],[4,1,'1'],[3,'o'],[2,1,'2'],[1,3,'4']] },
  { name: 'Cm/A', families: ['slash'], aliases: [],
    notes: 'A E♭ G C',
    fingers: [[6,'x'],[5,'o'],[4,1,'1'],[3,'o'],[2,1,'2'],[1,'x']] },
  { name: 'C♯m/E', families: ['slash'], aliases: ['D♭m/F♭'],
    notes: 'E E G♯ C♯ E',
    fingers: [[6,'o'],[5,'x'],[4,2,'2'],[3,1,'1'],[2,2,'3'],[1,'o']] },
  { name: 'C♯m/G♯', families: ['slash'], aliases: ['D♭m/A♭'],
    notes: 'G♯ C♯ G♯ C♯ E G♯', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[4,6,'3'],[3,6,'4'],[2,5,'2']] },
  { name: 'C♯m/B', families: ['slash'], aliases: ['D♭m/C♭'],
    notes: 'B E G♯ C♯ E',
    fingers: [[6,'x'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,2,'4'],[1,'o']] },
  { name: 'C♯m/B♯', families: ['slash'], aliases: ['D♭m/C'],
    notes: 'B♯ E G♯ C♯ E',
    fingers: [[6,'x'],[5,3,'4'],[4,2,'2'],[3,1,'1'],[2,2,'3'],[1,'o']] },
  { name: 'C♯m/A♯', families: ['slash'], aliases: ['D♭m/B♭'],
    notes: 'A♯ E G♯ C♯ E',
    fingers: [[6,'x'],[5,1,'1'],[4,2,'3'],[3,1,'2'],[2,2,'4'],[1,'o']] },
  { name: 'Dm/F', families: ['slash'], aliases: [],
    notes: 'F A D A D', position: 7, barres: [{fromString:4,toString:3,fret:7}],
    fingers: [[6,'x'],[5,8,'2'],[2,10,'4'],[1,10,'4']] },
  { name: 'Dm/A', families: ['slash'], aliases: [],
    notes: 'A D A D F',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'2'],[2,3,'3'],[1,1,'1']] },
  { name: 'Dm/C', families: ['slash'], aliases: [],
    notes: 'C D A D F',
    fingers: [[6,'x'],[5,3,'3'],[4,'o'],[3,2,'2'],[2,3,'4'],[1,1,'1']] },
  { name: 'Dm/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ D A D F',
    fingers: [[6,'x'],[5,4,'4'],[4,'o'],[3,2,'2'],[2,3,'3'],[1,1,'1']] },
  { name: 'Dm/B', families: ['slash'], aliases: [],
    notes: 'B D A D F',
    fingers: [[6,'x'],[5,2,'2'],[4,'o'],[3,2,'3'],[2,3,'4'],[1,1,'1']] },
  { name: 'E♭m/G♭', families: ['slash'], aliases: ['D♯m/F♯'],
    notes: 'G♭ B♭ E♭ B♭ E♭', position: 8, barres: [{fromString:4,toString:3,fret:8}],
    fingers: [[6,'x'],[5,9,'2'],[2,11,'4'],[1,11,'4']] },
  { name: 'E♭m/B♭', families: ['slash'], aliases: ['D♯m/A♯'],
    notes: 'B♭ E♭ B♭ E♭ G♭ B♭', position: 6, barres: [{fromString:6,toString:1,fret:6}],
    fingers: [[4,8,'3'],[3,8,'4'],[2,7,'2']] },
  { name: 'E♭m/D♭', families: ['slash'], aliases: ['D♯m/C♯'],
    notes: 'D♭ G♭ B♭ E♭',
    fingers: [[6,'x'],[5,4,'2'],[4,4,'3'],[3,3,'1'],[2,4,'4'],[1,'x']] },
  { name: 'E♭m/D', families: ['slash'], aliases: ['D♯m/D'],
    notes: 'D G♭ B♭ E♭', position: 3,
    fingers: [[6,'x'],[5,5,'4'],[4,4,'2'],[3,3,'1'],[2,4,'3'],[1,'x']] },
  { name: 'E♭m/C', families: ['slash'], aliases: ['D♯m/B♯'],
    notes: 'C G♭ B♭ E♭',
    fingers: [[6,'x'],[5,3,'1'],[4,4,'3'],[3,3,'2'],[2,4,'4'],[1,'x']] },
  { name: 'Em/G', families: ['slash'], aliases: [],
    notes: 'G B E G B E',
    fingers: [[6,3,'3'],[5,2,'1'],[4,2,'2'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Em/B', families: ['slash'], aliases: [],
    notes: 'B E G B E',
    fingers: [[6,'x'],[5,2,'1'],[4,2,'2'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Em/D', families: ['slash'], aliases: [],
    notes: 'D G B E',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Em/D♯', families: ['slash'], aliases: [],
    notes: 'D♯ G B E', position: 4,
    fingers: [[6,'x'],[5,6,'4'],[4,5,'2'],[3,4,'1'],[2,5,'3'],[1,'x']] },
  { name: 'Em/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ E G B E',
    fingers: [[6,'x'],[5,4,'3'],[4,2,'1'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Fm/A♭', families: ['slash'], aliases: [],
    notes: 'A♭ C F A♭', position: 4,
    fingers: [[6,'x'],[5,'x'],[4,6,'3'],[3,5,'2'],[2,6,'4'],[1,4,'1']] },
  { name: 'Fm/C', families: ['slash'], aliases: [],
    notes: 'C F A♭ C F', barres: [{fromString:3,toString:1,fret:1}],
    fingers: [[6,'x'],[5,3,'3'],[4,3,'4']] },
  { name: 'Fm/E♭', families: ['slash'], aliases: [],
    notes: 'E♭ A♭ C F', position: 5,
    fingers: [[6,'x'],[5,6,'2'],[4,6,'3'],[3,5,'1'],[2,6,'4'],[1,'x']] },
  { name: 'Fm/E', families: ['slash'], aliases: [],
    notes: 'E A♭ C F', position: 5,
    fingers: [[6,'x'],[5,7,'4'],[4,6,'2'],[3,5,'1'],[2,6,'3'],[1,'x']] },
  { name: 'Fm/D', families: ['slash'], aliases: [],
    notes: 'D C F A♭', position: 4,
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,5,'2'],[2,6,'3'],[1,4,'1']] },
  { name: 'F♯m/A', families: ['slash'], aliases: ['G♭m/A'],
    notes: 'A A C♯ F♯',
    fingers: [[6,'x'],[5,'o'],[4,'x'],[3,2,'1'],[2,2,'2'],[1,2,'3']] },
  { name: 'F♯m/C♯', families: ['slash'], aliases: ['G♭m/D♭'],
    notes: 'C♯ F♯ C♯ F♯ A', position: 4, barres: [{fromString:5,toString:4,fret:4}],
    fingers: [[6,'x'],[3,6,'3'],[2,7,'4'],[1,5,'2']] },
  { name: 'F♯m/E', families: ['slash'], aliases: ['G♭m/F♭'],
    notes: 'E C♯ F♯ A',
    fingers: [[6,'o'],[5,4,'3'],[4,4,'4'],[3,2,'1'],[2,'x'],[1,'x']] },
  { name: 'F♯m/E♯', families: ['slash'], aliases: ['G♭m/F'],
    notes: 'E♯ A C♯ F♯', position: 6,
    fingers: [[6,'x'],[5,8,'4'],[4,7,'2'],[3,6,'1'],[2,7,'3'],[1,'x']] },
  { name: 'F♯m/D♯', families: ['slash'], aliases: ['G♭m/E♭'],
    notes: 'D♯ A C♯ F♯', position: 6, barres: [{fromString:5,toString:3,fret:6}],
    fingers: [[6,'x'],[4,7,'2'],[2,7,'3'],[1,'x']] },
  { name: 'Gm/B♭', families: ['slash'], aliases: [],
    notes: 'B♭ D G D',
    fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,'o'],[2,3,'3'],[1,'x']] },
  { name: 'Gm/D', families: ['slash'], aliases: [],
    notes: 'D G D G B♭', position: 5, barres: [{fromString:5,toString:4,fret:5}],
    fingers: [[6,'x'],[3,7,'3'],[2,8,'4'],[1,6,'2']] },
  { name: 'Gm/F', families: ['slash'], aliases: [],
    notes: 'F B♭ D G',
    fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,'o'],[2,'x'],[1,'x']] },
  { name: 'Gm/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B♭ D G',
    fingers: [[6,2,'2'],[5,1,'1'],[4,'o'],[3,'o'],[2,'x'],[1,'x']] },
  { name: 'Gm/E', families: ['slash'], aliases: [],
    notes: 'E B♭ D G',
    fingers: [[6,'o'],[5,1,'1'],[4,'o'],[3,'o'],[2,'x'],[1,'x']] },
  { name: 'G♯m/B', families: ['slash'], aliases: ['A♭m/C♭'],
    notes: 'B D♯ G♯ B',
    fingers: [[6,'x'],[5,2,'3'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'x']] },
  { name: 'G♯m/D♯', families: ['slash'], aliases: ['A♭m/E♭'],
    notes: 'D♯ G♯ B', position: 4,
    fingers: [[6,'x'],[5,6,'3'],[4,6,'4'],[3,4,'1'],[2,'x'],[1,'x']] },
  { name: 'G♯m/F♯', families: ['slash'], aliases: ['A♭m/G♭'],
    notes: 'F♯ B D♯ G♯ B',
    fingers: [[6,2,'3'],[5,2,'4'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'x']] },
  { name: 'G♯m/G', families: ['slash'], aliases: ['A♭m/G'],
    notes: 'G B D♯ G♯', position: 8,
    fingers: [[6,'x'],[5,10,'4'],[4,9,'2'],[3,8,'1'],[2,9,'3'],[1,'x']] },
  { name: 'G♯m/E♯', families: ['slash'], aliases: ['A♭m/F'],
    notes: 'E♯ B D♯ G♯ B',
    fingers: [[6,1,'1'],[5,2,'4'],[4,1,'2'],[3,1,'3'],[2,'o'],[1,'x']] },
  { name: 'Am/C', families: ['slash'], aliases: [],
    notes: 'C E A C E',
    fingers: [[6,'x'],[5,3,'4'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,'o']] },
  { name: 'Am/E', families: ['slash'], aliases: [],
    notes: 'E A E A C E',
    fingers: [[6,'o'],[5,'o'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,'o']] },
  { name: 'Am/G♯', families: ['slash'], aliases: [],
    notes: 'G♯ C E C E A', position: 2, barres: [{fromString:3,toString:1,fret:5}],
    fingers: [[6,4,'3'],[5,3,'2'],[4,2,'1']] },
  { name: 'B♭m/D♭', families: ['slash'], aliases: ['A♯m/C♯'],
    notes: 'D♭ F B♭',
    fingers: [[6,'x'],[5,4,'3'],[4,3,'1'],[3,3,'2'],[2,'x'],[1,'x']] },
  { name: 'B♭m/F', families: ['slash'], aliases: ['A♯m/E♯'],
    notes: 'F B♭ F B♭ D♭', barres: [{fromString:6,toString:5,fret:1}],
    fingers: [[4,3,'3'],[3,3,'4'],[2,2,'2'],[1,'x']] },
  { name: 'B♭m/A♭', families: ['slash'], aliases: ['A♯m/G♯'],
    notes: 'A♭ D♭ F B♭',
    fingers: [[6,4,'3'],[5,4,'4'],[4,3,'1'],[3,3,'2'],[2,'x'],[1,'x']] },
  { name: 'B♭m/A', families: ['slash'], aliases: ['A♯m/A'],
    notes: 'A D♭ F B♭', position: 6,
    fingers: [[6,'x'],[5,'x'],[4,7,'4'],[3,6,'1'],[2,6,'2'],[1,6,'3']] },
  { name: 'B♭m/G', families: ['slash'], aliases: ['A♯m/G'],
    notes: 'G D♭ F B♭',
    fingers: [[6,3,'1'],[5,4,'4'],[4,3,'2'],[3,3,'3'],[2,'x'],[1,'x']] },
  { name: 'Bm/D', families: ['slash'], aliases: [],
    notes: 'D F♯ B', position: 4,
    fingers: [[6,'x'],[5,5,'3'],[4,4,'1'],[3,4,'2'],[2,'x'],[1,'x']] },
  { name: 'Bm/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B D',
    fingers: [[6,2,'1'],[5,2,'2'],[4,'o'],[3,'x'],[2,'x'],[1,'x']] },
  { name: 'Bm/A', families: ['slash'], aliases: [],
    notes: 'A D B B F♯',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,4,'3'],[2,'o'],[1,2,'1']] },
  { name: 'Bm/A♯', families: ['slash'], aliases: [],
    notes: 'A♯ D F♯ B', position: 7,
    fingers: [[6,'x'],[5,'x'],[4,8,'4'],[3,7,'1'],[2,7,'2'],[1,7,'3']] },
  { name: 'Bm/G♯', families: ['slash'], aliases: [],
    notes: 'G♯ D B B F♯',
    fingers: [[6,4,'3'],[5,'x'],[4,'o'],[3,4,'4'],[2,'o'],[1,2,'1']] },
  { name: 'Cm7/E♭', families: ['slash'], aliases: [],
    notes: 'E♭ B♭ C', position: 5,
    fingers: [[6,'x'],[5,6,'2'],[4,8,'4'],[3,5,'1'],[2,'x'],[1,'x']] },
  { name: 'Cm7/G', families: ['slash'], aliases: [],
    notes: 'G C G B♭ E♭', position: 3, barres: [{fromString:6,toString:3,fret:3}],
    fingers: [[4,5,'3'],[2,4,'2'],[1,'x']] },
  { name: 'Cm7/B♭', families: ['slash'], aliases: [],
    notes: 'B♭ E♭ G C',
    fingers: [[6,'x'],[5,1,'1'],[4,1,'2'],[3,'o'],[2,1,'3'],[1,'x']] },
  { name: 'C♯m7/E', families: ['slash'], aliases: ['D♭m7/F♭'],
    notes: 'E B E G♯ C♯ E',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,2,'4'],[1,'o']] },
  { name: 'C♯m7/G♯', families: ['slash'], aliases: ['D♭m7/A♭'],
    notes: 'G♯ C♯ G♯ B E', position: 4, barres: [{fromString:6,toString:3,fret:4}],
    fingers: [[4,6,'3'],[2,5,'2'],[1,'x']] },
  { name: 'C♯m7/B', families: ['slash'], aliases: ['D♭m7/C♭'],
    notes: 'B E G♯ C♯ E',
    fingers: [[6,'x'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,2,'4'],[1,'o']] },
  { name: 'Dm7/F', families: ['slash'], aliases: [],
    notes: 'F C D A', position: 7,
    fingers: [[6,'x'],[5,8,'2'],[4,10,'3'],[3,7,'1'],[2,10,'4'],[1,'x']] },
  { name: 'Dm7/A', families: ['slash'], aliases: [],
    notes: 'A D A C F',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'3'],[2,1,'1'],[1,1,'2']] },
  { name: 'Dm7/C', families: ['slash'], aliases: [],
    notes: 'C F A D',
    fingers: [[6,'x'],[5,3,'2'],[4,3,'3'],[3,2,'1'],[2,3,'4'],[1,'x']] },
  { name: 'E♭m7/G♭', families: ['slash'], aliases: ['D♯m7/F♯'],
    notes: 'G♭ D♭ E♭ B♭',
    fingers: [[6,2,'2'],[5,4,'4'],[4,1,'1'],[3,3,'3'],[2,'x'],[1,'x']] },
  { name: 'E♭m7/B♭', families: ['slash'], aliases: ['D♯m7/A♯'],
    notes: 'B♭ E♭ B♭ D♭ G♭', barres: [{fromString:5,toString:4,fret:1}],
    fingers: [[6,'x'],[3,3,'4'],[2,2,'2'],[1,2,'3']] },
  { name: 'E♭m7/D♭', families: ['slash'], aliases: ['D♯m7/C♯'],
    notes: 'D♭ G♭ B♭ E♭',
    fingers: [[6,'x'],[5,4,'2'],[4,4,'3'],[3,3,'1'],[2,4,'4'],[1,'x']] },
  { name: 'Em7/G', families: ['slash'], aliases: [],
    notes: 'G D G B E',
    fingers: [[6,3,'1'],[5,'x'],[4,'o'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Em7/B', families: ['slash'], aliases: [],
    notes: 'B D G B E',
    fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Em7/D', families: ['slash'], aliases: [],
    notes: 'D G B E',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Fm7/A♭', families: ['slash'], aliases: [],
    notes: 'A♭ E♭ F C', position: 3,
    fingers: [[6,4,'2'],[5,6,'4'],[4,3,'1'],[3,5,'3'],[2,'x'],[1,'x']] },
  { name: 'Fm7/C', families: ['slash'], aliases: [],
    notes: 'C F A♭ E♭', position: 6,
    fingers: [[6,8,'2'],[5,8,'3'],[4,6,'1'],[3,8,'4'],[2,'x'],[1,'x']] },
  { name: 'Fm7/E♭', families: ['slash'], aliases: [],
    notes: 'E♭ A♭ C F', position: 5,
    fingers: [[6,'x'],[5,6,'2'],[4,6,'3'],[3,5,'1'],[2,6,'4'],[1,'x']] },
  { name: 'F♯m7/A', families: ['slash'], aliases: ['G♭m7/A'],
    notes: 'A E A C♯ F♯',
    fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,2,'3'],[1,2,'4']] },
  { name: 'F♯m7/C♯', families: ['slash'], aliases: ['G♭m7/D♭'],
    notes: 'C♯ F♯ A E', position: 7,
    fingers: [[6,9,'2'],[5,9,'3'],[4,7,'1'],[3,9,'4'],[2,'x'],[1,'x']] },
  { name: 'F♯m7/E', families: ['slash'], aliases: ['G♭m7/F♭'],
    notes: 'E A E A C♯ F♯',
    fingers: [[6,'o'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,2,'3'],[1,2,'4']] },
  { name: 'Gm7/B♭', families: ['slash'], aliases: [],
    notes: 'B♭ F G D',
    fingers: [[6,'x'],[5,1,'1'],[4,3,'3'],[3,'o'],[2,3,'4'],[1,'x']] },
  { name: 'Gm7/D', families: ['slash'], aliases: [],
    notes: 'D G B♭ F', position: 8,
    fingers: [[6,10,'2'],[5,10,'3'],[4,8,'1'],[3,10,'4'],[2,'x'],[1,'x']] },
  { name: 'Gm7/F', families: ['slash'], aliases: [],
    notes: 'F B♭ D G',
    fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,'o'],[2,'x'],[1,'x']] },
  { name: 'G♯m7/B', families: ['slash'], aliases: ['A♭m7/C♭'],
    notes: 'B F♯ G♯ B',
    fingers: [[6,'x'],[5,2,'2'],[4,4,'4'],[3,1,'1'],[2,'o'],[1,'x']] },
  { name: 'G♯m7/D♯', families: ['slash'], aliases: ['A♭m7/E♭'],
    notes: 'D♯ G♯ B F♯',
    fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,2,'3']] },
  { name: 'G♯m7/F♯', families: ['slash'], aliases: ['A♭m7/G♭'],
    notes: 'F♯ B D♯ G♯ B',
    fingers: [[6,2,'3'],[5,2,'4'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'x']] },
  { name: 'Am7/C', families: ['slash'], aliases: [],
    notes: 'C G E A', position: 3,
    fingers: [[6,'x'],[5,3,'1'],[4,'x'],[3,'o'],[2,5,'3'],[1,5,'4']] },
  { name: 'Am7/E', families: ['slash'], aliases: [],
    notes: 'E A E G C',
    fingers: [[6,'o'],[5,'o'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,'x']] },
  { name: 'Am7/G', families: ['slash'], aliases: [],
    notes: 'G C E A',
    fingers: [[6,3,'3'],[5,3,'4'],[4,2,'1'],[3,2,'2'],[2,'x'],[1,'x']] },
  { name: 'B♭m7/D♭', families: ['slash'], aliases: ['A♯m7/C♯'],
    notes: 'D♭ A♭ B♭', position: 3,
    fingers: [[6,'x'],[5,4,'2'],[4,6,'4'],[3,3,'1'],[2,'x'],[1,'x']] },
  { name: 'B♭m7/F', families: ['slash'], aliases: ['A♯m7/E♯'],
    notes: 'F B♭ F A♭ D♭', barres: [{fromString:6,toString:3,fret:1}],
    fingers: [[4,3,'3'],[2,2,'2'],[1,'x']] },
  { name: 'B♭m7/A♭', families: ['slash'], aliases: ['A♯m7/G♯'],
    notes: 'A♭ D♭ F B♭',
    fingers: [[6,4,'3'],[5,4,'4'],[4,3,'1'],[3,3,'2'],[2,'x'],[1,'x']] },
  { name: 'Bm7/D', families: ['slash'], aliases: [],
    notes: 'D F♯ A B', position: 2,
    fingers: [[6,'x'],[5,5,'4'],[4,4,'3'],[3,2,'1'],[2,'o'],[1,'x']] },
  { name: 'Bm7/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ D A B',
    fingers: [[6,2,'1'],[5,'x'],[4,'o'],[3,2,'2'],[2,'o'],[1,'x']] },
  { name: 'Bm7/A', families: ['slash'], aliases: [],
    notes: 'A D A B F♯',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'1'],[2,'o'],[1,2,'2']] },
  { name: 'Cmaj7/E', families: ['slash'], aliases: [],
    notes: 'E C E G B E',
    fingers: [[6,'o'],[5,3,'2'],[4,2,'1'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Cmaj7/G', families: ['slash'], aliases: [],
    notes: 'G C E G B E',
    fingers: [[6,3,'2'],[5,3,'3'],[4,2,'1'],[3,'o'],[2,'o'],[1,'o']] },
  { name: 'Cmaj7/B', families: ['slash'], aliases: [],
    notes: 'B E G C', position: 8,
    fingers: [[6,'x'],[5,'x'],[4,9,'3'],[3,9,'4'],[2,8,'1'],[1,8,'2']] },
  { name: 'D♭maj7/F', families: ['slash'], aliases: ['C♯maj7/E♯'],
    notes: 'F D♭ F A♭ C', barres: [{fromString:6,toString:2,fret:1}],
    fingers: [[5,4,'4'],[4,3,'3'],[1,'x']] },
  { name: 'D♭maj7/A♭', families: ['slash'], aliases: ['C♯maj7/G♯'],
    notes: 'A♭ D♭ F C', position: 3,
    fingers: [[6,4,'2'],[5,4,'3'],[4,3,'1'],[3,5,'4'],[2,'x'],[1,'x']] },
  { name: 'D♭maj7/C', families: ['slash'], aliases: ['C♯maj7/B♯'],
    notes: 'C F A♭ D♭',
    fingers: [[6,'x'],[5,3,'3'],[4,3,'4'],[3,1,'1'],[2,2,'2'],[1,'x']] },
  { name: 'Dmaj7/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ A D A C♯',
    fingers: [[6,2,'1'],[5,'o'],[4,'o'],[3,2,'2'],[2,2,'3'],[1,'x']] },
  { name: 'Dmaj7/A', families: ['slash'], aliases: [],
    notes: 'A D A C♯ F♯',
    fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'1'],[2,2,'2'],[1,2,'3']] },
  { name: 'Dmaj7/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ F♯ A D',
    fingers: [[6,'x'],[5,4,'3'],[4,4,'4'],[3,2,'1'],[2,3,'2'],[1,'x']] },
  { name: 'E♭maj7/G', families: ['slash'], aliases: ['D♯maj7/G'],
    notes: 'G E♭ G B♭ D', position: 3, barres: [{fromString:6,toString:2,fret:3}],
    fingers: [[5,6,'4'],[4,5,'3'],[1,'x']] },
  { name: 'E♭maj7/B♭', families: ['slash'], aliases: ['D♯maj7/A♯'],
    notes: 'B♭ E♭ G D', position: 5,
    fingers: [[6,6,'2'],[5,6,'3'],[4,5,'1'],[3,7,'4'],[2,'x'],[1,'x']] },
  { name: 'E♭maj7/D', families: ['slash'], aliases: ['D♯maj7/D'],
    notes: 'D G B♭ E♭', position: 3,
    fingers: [[6,'x'],[5,5,'3'],[4,5,'4'],[3,3,'1'],[2,4,'2'],[1,'x']] },
  { name: 'Emaj7/G♯', families: ['slash'], aliases: [],
    notes: 'G♯ E G♯ B D♯', position: 4, barres: [{fromString:6,toString:2,fret:4}],
    fingers: [[5,7,'4'],[4,6,'3'],[1,'x']] },
  { name: 'Emaj7/B', families: ['slash'], aliases: [],
    notes: 'B G♯ D♯ E',
    fingers: [[6,'x'],[5,2,'2'],[4,'x'],[3,1,'1'],[2,4,'4'],[1,'o']] },
  { name: 'Emaj7/D♯', families: ['slash'], aliases: [],
    notes: 'D♯ G♯ B E', position: 4,
    fingers: [[6,'x'],[5,6,'3'],[4,6,'4'],[3,4,'1'],[2,5,'2'],[1,'x']] },
  { name: 'Fmaj7/A', families: ['slash'], aliases: [],
    notes: 'A F A C E',
    fingers: [[6,'x'],[5,'o'],[4,3,'3'],[3,2,'2'],[2,1,'1'],[1,'o']] },
  { name: 'Fmaj7/C', families: ['slash'], aliases: [],
    notes: 'C F A C E',
    fingers: [[6,'x'],[5,3,'3'],[4,3,'4'],[3,2,'2'],[2,1,'1'],[1,'o']] },
  { name: 'Fmaj7/E', families: ['slash'], aliases: [],
    notes: 'E A E A C F',
    fingers: [[6,'o'],[5,'o'],[4,2,'3'],[3,2,'4'],[2,1,'1'],[1,1,'2']] },
  { name: 'F♯maj7/A♯', families: ['slash'], aliases: ['G♭maj7/B♭'],
    notes: 'A♯ F♯ A♯ C♯ E♯', barres: [{fromString:5,toString:1,fret:1}],
    fingers: [[6,'x'],[4,4,'4'],[3,3,'3'],[2,2,'2']] },
  { name: 'F♯maj7/C♯', families: ['slash'], aliases: ['G♭maj7/D♭'],
    notes: 'C♯ F♯ A♯ E♯', position: 8,
    fingers: [[6,9,'2'],[5,9,'3'],[4,8,'1'],[3,10,'4'],[2,'x'],[1,'x']] },
  { name: 'F♯maj7/E♯', families: ['slash'], aliases: ['G♭maj7/F'],
    notes: 'E♯ A♯ C♯ F♯', position: 6,
    fingers: [[6,'x'],[5,8,'3'],[4,8,'4'],[3,6,'1'],[2,7,'2'],[1,'x']] },
  { name: 'Gmaj7/B', families: ['slash'], aliases: [],
    notes: 'B F♯ G D',
    fingers: [[6,'x'],[5,2,'1'],[4,4,'3'],[3,'o'],[2,3,'2'],[1,'x']] },
  { name: 'Gmaj7/D', families: ['slash'], aliases: [],
    notes: 'D G B F♯', position: 2,
    fingers: [[6,'x'],[5,5,'4'],[4,'x'],[3,'o'],[2,'o'],[1,2,'1']] },
  { name: 'Gmaj7/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ D B B G',
    fingers: [[6,2,'1'],[5,'x'],[4,'o'],[3,4,'3'],[2,'o'],[1,3,'2']] },
  { name: 'A♭maj7/C', families: ['slash'], aliases: ['G♯maj7/B♯'],
    notes: 'C A♭ G E♭', position: 3,
    fingers: [[6,'x'],[5,3,'1'],[4,6,'4'],[3,'o'],[2,4,'2'],[1,'x']] },
  { name: 'A♭maj7/E♭', families: ['slash'], aliases: ['G♯maj7/D♯'],
    notes: 'E♭ A♭ E♭ G C', position: 6, barres: [{fromString:5,toString:4,fret:6}],
    fingers: [[6,'x'],[3,8,'2'],[2,8,'3'],[1,8,'4']] },
  { name: 'A♭maj7/G', families: ['slash'], aliases: ['G♯maj7/G'],
    notes: 'G C E♭ A♭', position: 8,
    fingers: [[6,'x'],[5,10,'3'],[4,10,'4'],[3,8,'1'],[2,9,'2'],[1,'x']] },
  { name: 'Amaj7/C♯', families: ['slash'], aliases: [],
    notes: 'C♯ A E G♯', position: 7,
    fingers: [[6,9,'2'],[5,'x'],[4,7,'1'],[3,9,'3'],[2,9,'4'],[1,'x']] },
  { name: 'Amaj7/E', families: ['slash'], aliases: [],
    notes: 'E A E G♯ C♯',
    fingers: [[6,'o'],[5,'o'],[4,2,'2'],[3,1,'1'],[2,2,'3'],[1,'x']] },
  { name: 'Amaj7/G♯', families: ['slash'], aliases: [],
    notes: 'G♯ C♯ E A', position: 9,
    fingers: [[6,'x'],[5,11,'3'],[4,11,'4'],[3,9,'1'],[2,10,'2'],[1,'x']] },
  { name: 'B♭maj7/D', families: ['slash'], aliases: ['A♯maj7/D'],
    notes: 'D B♭ D F A', position: 5, barres: [{fromString:5,toString:1,fret:5}],
    fingers: [[6,'x'],[4,8,'4'],[3,7,'3'],[2,6,'2']] },
  { name: 'B♭maj7/F', families: ['slash'], aliases: ['A♯maj7/E♯'],
    notes: 'F B♭ D A',
    fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,2,'3'],[2,'x'],[1,'x']] },
  { name: 'B♭maj7/A', families: ['slash'], aliases: ['A♯maj7/A'],
    notes: 'A D F B♭', position: 6,
    fingers: [[6,'x'],[5,'x'],[4,7,'3'],[3,7,'4'],[2,6,'1'],[1,6,'2']] },
  { name: 'Bmaj7/D♯', families: ['slash'], aliases: [],
    notes: 'D♯ F♯ A♯ B', position: 3,
    fingers: [[6,'x'],[5,6,'4'],[4,4,'2'],[3,3,'1'],[2,'o'],[1,'x']] },
  { name: 'Bmaj7/F♯', families: ['slash'], aliases: [],
    notes: 'F♯ B D♯ A♯ B',
    fingers: [[6,2,'2'],[5,2,'3'],[4,1,'1'],[3,3,'4'],[2,'o'],[1,'x']] },
  { name: 'Bmaj7/A♯', families: ['slash'], aliases: [],
    notes: 'A♯ D♯ F♯ B', position: 7,
    fingers: [[6,'x'],[5,'x'],[4,8,'3'],[3,8,'4'],[2,7,'1'],[1,7,'2']] },
  // <<< GENERADO

  // ----- ONCENAS DOMINANTES (11): sin quinta -----
  { name: 'C11', families: ['otros'], aliases: [],
    notes: 'C E B♭ D F', position: 1, barres: [{fromString:3,toString:2,fret:3}],
    fingers: [[6,'x'],[5,3,'3'],[4,2,'2'],[3,3,'4'],[2,3,'4'],[1,1,'1']] },
  { name: 'D♭11', families: ['otros'], aliases: ['C♯11'],
    notes: 'D♭ F C♭ E♭ G♭', position: 2, barres: [{fromString:3,toString:2,fret:4}],
    fingers: [[6,'x'],[5,4,'3'],[4,3,'2'],[3,4,'4'],[2,4,'4'],[1,2,'1']] },
  { name: 'D11', families: ['otros'], aliases: [],
    notes: 'D F♯ C E G', position: 3, barres: [{fromString:3,toString:2,fret:5}],
    fingers: [[6,'x'],[5,5,'3'],[4,4,'2'],[3,5,'4'],[2,5,'4'],[1,3,'1']] },
  { name: 'E♭11', families: ['otros'], aliases: ['D♯11'],
    notes: 'E♭ G D♭ F A♭', position: 4, barres: [{fromString:3,toString:2,fret:6}],
    fingers: [[6,'x'],[5,6,'3'],[4,5,'2'],[3,6,'4'],[2,6,'4'],[1,4,'1']] },
  { name: 'E11', families: ['otros'], aliases: [],
    notes: 'E G♯ D F♯ A', position: 5, barres: [{fromString:3,toString:2,fret:7}],
    fingers: [[6,'x'],[5,7,'3'],[4,6,'2'],[3,7,'4'],[2,7,'4'],[1,5,'1']] },
  { name: 'F11', families: ['otros'], aliases: [],
    notes: 'F A E♭ G B♭', position: 6, barres: [{fromString:3,toString:2,fret:8}],
    fingers: [[6,'x'],[5,8,'3'],[4,7,'2'],[3,8,'4'],[2,8,'4'],[1,6,'1']] },
  { name: 'F♯11', families: ['otros'], aliases: ['G♭11'],
    notes: 'F♯ A♯ E G♯ B', position: 7, barres: [{fromString:3,toString:2,fret:9}],
    fingers: [[6,'x'],[5,9,'3'],[4,8,'2'],[3,9,'4'],[2,9,'4'],[1,7,'1']] },
  { name: 'G11', families: ['otros'], aliases: [],
    notes: 'G B F A C', position: 8, barres: [{fromString:3,toString:2,fret:10}],
    fingers: [[6,'x'],[5,10,'3'],[4,9,'2'],[3,10,'4'],[2,10,'4'],[1,8,'1']] },
  { name: 'A♭11', families: ['otros'], aliases: ['G♯11'],
    notes: 'A♭ C G♭ B♭ D♭', position: 9, barres: [{fromString:3,toString:2,fret:11}],
    fingers: [[6,'x'],[5,11,'3'],[4,10,'2'],[3,11,'4'],[2,11,'4'],[1,9,'1']] },
  { name: 'A11', families: ['otros'], aliases: [],
    notes: 'A C♯ G B D', position: 10, barres: [{fromString:3,toString:2,fret:12}],
    fingers: [[6,'x'],[5,12,'3'],[4,11,'2'],[3,12,'4'],[2,12,'4'],[1,10,'1']] },
  { name: 'B♭11', families: ['otros'], aliases: ['A♯11'],
    notes: 'B♭ D A♭ C E♭', position: 11, barres: [{fromString:3,toString:2,fret:13}],
    fingers: [[6,'x'],[5,13,'3'],[4,12,'2'],[3,13,'4'],[2,13,'4'],[1,11,'1']] },
  { name: 'B11', families: ['otros'], aliases: [],
    notes: 'B D♯ A C♯ E', position: 12, barres: [{fromString:3,toString:2,fret:14}],
    fingers: [[6,'x'],[5,14,'3'],[4,13,'2'],[3,14,'4'],[2,14,'4'],[1,12,'1']] },

  // ----- ONCENAS MENORES (m11): sin quinta; la alternativa omite además la novena -----
  { name: 'Cm11', families: ['otros'], aliases: [],
    notes: 'C E♭ B♭ D F', position: 1, barres: [{fromString:4,toString:1,fret:1},{fromString:3,toString:2,fret:3}],
    alternatePositions: [{
      fingers: [[6,8,'2'],[5,'x'],[4,8,'3'],[3,8,'4'],[2,6,'1'],[1,'x']],
      barres: [], position: 6, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,3,'2'],[3,3,'3'],[2,3,'3']] },
  { name: 'D♭m11', families: ['otros'], aliases: ['C♯m11'],
    notes: 'D♭ F♭ C♭ E♭ G♭', position: 2, barres: [{fromString:4,toString:1,fret:2},{fromString:3,toString:2,fret:4}],
    alternatePositions: [{
      fingers: [[6,9,'2'],[5,'x'],[4,9,'3'],[3,9,'4'],[2,7,'1'],[1,'x']],
      barres: [], position: 7, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,4,'2'],[3,4,'3'],[2,4,'3']] },
  { name: 'Dm11', families: ['otros'], aliases: [],
    notes: 'D F C E G', position: 3, barres: [{fromString:4,toString:1,fret:3},{fromString:3,toString:2,fret:5}],
    alternatePositions: [{
      fingers: [[6,10,'2'],[5,'x'],[4,10,'3'],[3,10,'4'],[2,8,'1'],[1,'x']],
      barres: [], position: 8, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,5,'2'],[3,5,'3'],[2,5,'3']] },
  { name: 'E♭m11', families: ['otros'], aliases: ['D♯m11'],
    notes: 'E♭ G♭ D♭ F A♭', position: 4, barres: [{fromString:4,toString:1,fret:4},{fromString:3,toString:2,fret:6}],
    alternatePositions: [{
      fingers: [[6,11,'2'],[5,'x'],[4,11,'3'],[3,11,'4'],[2,9,'1'],[1,'x']],
      barres: [], position: 9, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,6,'2'],[3,6,'3'],[2,6,'3']] },
  { name: 'Em11', families: ['otros'], aliases: [],
    notes: 'E G D F♯ A', position: 5, barres: [{fromString:4,toString:1,fret:5},{fromString:3,toString:2,fret:7}],
    alternatePositions: [{
      fingers: [[6,12,'2'],[5,'x'],[4,12,'3'],[3,12,'4'],[2,10,'1'],[1,'x']],
      barres: [], position: 10, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,7,'2'],[3,7,'3'],[2,7,'3']] },
  { name: 'Fm11', families: ['otros'], aliases: [],
    notes: 'F A♭ E♭ G B♭', position: 6, barres: [{fromString:4,toString:1,fret:6},{fromString:3,toString:2,fret:8}],
    alternatePositions: [{
      fingers: [[6,13,'2'],[5,'x'],[4,13,'3'],[3,13,'4'],[2,11,'1'],[1,'x']],
      barres: [], position: 11, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,8,'2'],[3,8,'3'],[2,8,'3']] },
  { name: 'F♯m11', families: ['otros'], aliases: ['G♭m11'],
    notes: 'F♯ A E G♯ B', position: 7, barres: [{fromString:4,toString:1,fret:7},{fromString:3,toString:2,fret:9}],
    alternatePositions: [{
      fingers: [[6,2,'1'],[5,'x'],[4,2,'2'],[3,2,'3'],[2,'o'],[1,'x']],
      barres: [], position: 1, hasBarre: false, kind: 'open',
    }],
    fingers: [[6,'x'],[5,9,'2'],[3,9,'3'],[2,9,'3']] },
  { name: 'Gm11', families: ['otros'], aliases: [],
    notes: 'G B♭ F A C', position: 8, barres: [{fromString:4,toString:1,fret:8},{fromString:3,toString:2,fret:10}],
    alternatePositions: [{
      fingers: [[6,3,'2'],[5,'x'],[4,3,'3'],[3,3,'4'],[2,1,'1'],[1,'x']],
      barres: [], position: 1, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,10,'2'],[3,10,'3'],[2,10,'3']] },
  { name: 'A♭m11', families: ['otros'], aliases: ['G♯m11'],
    notes: 'A♭ C♭ G♭ B♭ D♭', position: 9, barres: [{fromString:4,toString:1,fret:9},{fromString:3,toString:2,fret:11}],
    alternatePositions: [{
      fingers: [[6,4,'2'],[5,'x'],[4,4,'3'],[3,4,'4'],[2,2,'1'],[1,'x']],
      barres: [], position: 2, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,11,'2'],[3,11,'3'],[2,11,'3']] },
  { name: 'Am11', families: ['otros'], aliases: [],
    notes: 'A C G B D', position: 10, barres: [{fromString:4,toString:1,fret:10},{fromString:3,toString:2,fret:12}],
    alternatePositions: [{
      fingers: [[6,5,'2'],[5,'x'],[4,5,'3'],[3,5,'4'],[2,3,'1'],[1,'x']],
      barres: [], position: 3, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,12,'2'],[3,12,'3'],[2,12,'3']] },
  { name: 'B♭m11', families: ['otros'], aliases: ['A♯m11'],
    notes: 'B♭ D♭ A♭ C E♭', position: 11, barres: [{fromString:4,toString:1,fret:11},{fromString:3,toString:2,fret:13}],
    alternatePositions: [{
      fingers: [[6,6,'2'],[5,'x'],[4,6,'3'],[3,6,'4'],[2,4,'1'],[1,'x']],
      barres: [], position: 4, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,13,'2'],[3,13,'3'],[2,13,'3']] },
  { name: 'Bm11', families: ['otros'], aliases: [],
    notes: 'B D A C♯ E', position: 12, barres: [{fromString:4,toString:1,fret:12},{fromString:3,toString:2,fret:14}],
    alternatePositions: [{
      fingers: [[6,7,'2'],[5,'x'],[4,7,'3'],[3,7,'4'],[2,5,'1'],[1,'x']],
      barres: [], position: 5, hasBarre: false, kind: 'movable',
    }],
    fingers: [[6,'x'],[5,14,'2'],[3,14,'3'],[2,14,'3']] },

  // ----- ONCENAS MAYORES (maj11): sin novena -----
  { name: 'Cmaj11', families: ['otros'], aliases: ['CM11','CΔ11'],
    notes: 'C E G B F', position: 1,
    fingers: [[6,'x'],[5,3,'4'],[4,2,'3'],[1,1,'2'],[3,'o'],[2,'o']] },
  { name: 'D♭maj11', families: ['otros'], aliases: ['D♭M11','D♭Δ11','C♯maj11'],
    notes: 'D♭ F A♭ C G♭', position: 1, barres: [{fromString:3,toString:2,fret:1}],
    fingers: [[6,'x'],[5,4,'4'],[4,3,'3'],[1,2,'2']] },
  { name: 'Dmaj11', families: ['otros'], aliases: ['DM11','DΔ11'],
    notes: 'D F♯ A C♯ G', position: 2, barres: [{fromString:3,toString:2,fret:2}],
    fingers: [[6,'x'],[5,5,'4'],[4,4,'3'],[1,3,'2']] },
  { name: 'E♭maj11', families: ['otros'], aliases: ['E♭M11','E♭Δ11','D♯maj11'],
    notes: 'E♭ G B♭ D A♭', position: 3, barres: [{fromString:3,toString:2,fret:3}],
    fingers: [[6,'x'],[5,6,'4'],[4,5,'3'],[1,4,'2']] },
  { name: 'Emaj11', families: ['otros'], aliases: ['EM11','EΔ11'],
    notes: 'E G♯ B D♯ A', position: 4, barres: [{fromString:3,toString:2,fret:4}],
    fingers: [[6,'x'],[5,7,'4'],[4,6,'3'],[1,5,'2']] },
  { name: 'Fmaj11', families: ['otros'], aliases: ['FM11','FΔ11'],
    notes: 'F A C E B♭', position: 5, barres: [{fromString:3,toString:2,fret:5}],
    fingers: [[6,'x'],[5,8,'4'],[4,7,'3'],[1,6,'2']] },
  { name: 'F♯maj11', families: ['otros'], aliases: ['F♯M11','F♯Δ11','G♭maj11'],
    notes: 'F♯ A♯ C♯ E♯ B', position: 6, barres: [{fromString:3,toString:2,fret:6}],
    fingers: [[6,'x'],[5,9,'4'],[4,8,'3'],[1,7,'2']] },
  { name: 'Gmaj11', families: ['otros'], aliases: ['GM11','GΔ11'],
    notes: 'G B D F♯ C', position: 7, barres: [{fromString:3,toString:2,fret:7}],
    fingers: [[6,'x'],[5,10,'4'],[4,9,'3'],[1,8,'2']] },
  { name: 'A♭maj11', families: ['otros'], aliases: ['A♭M11','A♭Δ11','G♯maj11'],
    notes: 'A♭ C E♭ G D♭', position: 8, barres: [{fromString:3,toString:2,fret:8}],
    fingers: [[6,'x'],[5,11,'4'],[4,10,'3'],[1,9,'2']] },
  { name: 'Amaj11', families: ['otros'], aliases: ['AM11','AΔ11'],
    notes: 'A C♯ E G♯ D', position: 9, barres: [{fromString:3,toString:2,fret:9}],
    fingers: [[6,'x'],[5,12,'4'],[4,11,'3'],[1,10,'2']] },
  { name: 'B♭maj11', families: ['otros'], aliases: ['B♭M11','B♭Δ11','A♯maj11'],
    notes: 'B♭ D F A E♭', position: 10, barres: [{fromString:3,toString:2,fret:10}],
    fingers: [[6,'x'],[5,13,'4'],[4,12,'3'],[1,11,'2']] },
  { name: 'Bmaj11', families: ['otros'], aliases: ['BM11','BΔ11'],
    notes: 'B D♯ F♯ A♯ E', position: 11, barres: [{fromString:3,toString:2,fret:11}],
    fingers: [[6,'x'],[5,14,'4'],[4,13,'3'],[1,12,'2']] },

  // ----- ONCENAS AÑADIDAS (add11): tríada mayor + 11, sin séptima -----
  { name: 'C(add11)', families: ['otros'], aliases: ['Cadd11','C(add4)','Cadd4'],
    notes: 'C F C E G C', position: 8, barres: [{fromString:6,toString:1,fret:8}],
    fingers: [[4,10,'3'],[3,9,'2']] },
  { name: 'D♭(add11)', families: ['otros'], aliases: ['D♭add11','D♭(add4)','D♭add4','C♯(add11)','C♯add11','C♯add4'],
    notes: 'D♭ G♭ D♭ F A♭ D♭', position: 9, barres: [{fromString:6,toString:1,fret:9}],
    fingers: [[4,11,'3'],[3,10,'2']] },
  { name: 'D(add11)', families: ['otros'], aliases: ['Dadd11','D(add4)','Dadd4'],
    notes: 'D G D F♯ A D', position: 10, barres: [{fromString:6,toString:1,fret:10}],
    fingers: [[4,12,'3'],[3,11,'2']] },
  { name: 'E♭(add11)', families: ['otros'], aliases: ['E♭add11','E♭(add4)','E♭add4','D♯(add11)','D♯add11','D♯add4'],
    notes: 'E♭ A♭ E♭ G B♭ E♭', position: 11, barres: [{fromString:6,toString:1,fret:11}],
    fingers: [[4,13,'3'],[3,12,'2']] },
  { name: 'E(add11)', families: ['otros'], aliases: ['Eadd11','E(add4)','Eadd4'],
    notes: 'E A E G♯ B E', position: 1,
    fingers: [[6,'o'],[5,'o'],[4,2,'3'],[3,1,'2'],[2,'o'],[1,'o']] },
  { name: 'F(add11)', families: ['otros'], aliases: ['Fadd11','F(add4)','Fadd4'],
    notes: 'F B♭ F A C F', position: 1, barres: [{fromString:6,toString:1,fret:1}],
    fingers: [[4,3,'3'],[3,2,'2']] },
  { name: 'F♯(add11)', families: ['otros'], aliases: ['F♯add11','F♯(add4)','F♯add4','G♭(add11)','G♭add11','G♭add4'],
    notes: 'F♯ B F♯ A♯ C♯ F♯', position: 2, barres: [{fromString:6,toString:1,fret:2}],
    fingers: [[4,4,'3'],[3,3,'2']] },
  { name: 'G(add11)', families: ['otros'], aliases: ['Gadd11','G(add4)','Gadd4'],
    notes: 'G C G B D G', position: 3, barres: [{fromString:6,toString:1,fret:3}],
    fingers: [[4,5,'3'],[3,4,'2']] },
  { name: 'A♭(add11)', families: ['otros'], aliases: ['A♭add11','A♭(add4)','A♭add4','G♯(add11)','G♯add11','G♯add4'],
    notes: 'A♭ D♭ A♭ C E♭ A♭', position: 4, barres: [{fromString:6,toString:1,fret:4}],
    fingers: [[4,6,'3'],[3,5,'2']] },
  { name: 'A(add11)', families: ['otros'], aliases: ['Aadd11','A(add4)','Aadd4'],
    notes: 'A D A C♯ E A', position: 5, barres: [{fromString:6,toString:1,fret:5}],
    fingers: [[4,7,'3'],[3,6,'2']] },
  { name: 'B♭(add11)', families: ['otros'], aliases: ['B♭add11','B♭(add4)','B♭add4','A♯(add11)','A♯add11','A♯add4'],
    notes: 'B♭ E♭ B♭ D F B♭', position: 6, barres: [{fromString:6,toString:1,fret:6}],
    fingers: [[4,8,'3'],[3,7,'2']] },
  { name: 'B(add11)', families: ['otros'], aliases: ['Badd11','B(add4)','Badd4'],
    notes: 'B E B D♯ F♯ B', position: 7, barres: [{fromString:6,toString:1,fret:7}],
    fingers: [[4,9,'3'],[3,8,'2']] },

  // ----- TRECEAVAS MENORES (m13): sin quinta, novena ni oncena -----
  { name: 'Cm13', families: ['otros'], aliases: ['Cmin13','C-13'],
    notes: 'C B♭ E♭ A', position: 8, barres: [{fromString:6,toString:3,fret:8}],
    fingers: [[5,'x'],[2,10,'3'],[1,'x']] },
  { name: 'D♭m13', families: ['otros'], aliases: ['D♭min13','D♭-13','C♯m13','C♯min13','C♯-13'],
    notes: 'D♭ C♭ F♭ B♭', position: 9, barres: [{fromString:6,toString:3,fret:9}],
    fingers: [[5,'x'],[2,11,'3'],[1,'x']] },
  { name: 'Dm13', families: ['otros'], aliases: ['Dmin13','D-13'],
    notes: 'D C F B', position: 10, barres: [{fromString:6,toString:3,fret:10}],
    fingers: [[5,'x'],[2,12,'3'],[1,'x']] },
  { name: 'E♭m13', families: ['otros'], aliases: ['E♭min13','E♭-13','D♯m13','D♯min13','D♯-13'],
    notes: 'E♭ D♭ G♭ C', position: 11, barres: [{fromString:6,toString:3,fret:11}],
    fingers: [[5,'x'],[2,13,'3'],[1,'x']] },
  { name: 'Em13', families: ['otros'], aliases: ['Emin13','E-13'],
    notes: 'E D G C♯', position: 12, barres: [{fromString:6,toString:3,fret:12}],
    fingers: [[5,'x'],[2,14,'3'],[1,'x']] },
  { name: 'Fm13', families: ['otros'], aliases: ['Fmin13','F-13'],
    notes: 'F E♭ A♭ D', position: 1, barres: [{fromString:6,toString:3,fret:1}],
    fingers: [[5,'x'],[2,3,'3'],[1,'x']] },
  { name: 'F♯m13', families: ['otros'], aliases: ['F♯min13','F♯-13','G♭m13','G♭min13','G♭-13'],
    notes: 'F♯ E A D♯', position: 2, barres: [{fromString:6,toString:3,fret:2}],
    fingers: [[5,'x'],[2,4,'3'],[1,'x']] },
  { name: 'Gm13', families: ['otros'], aliases: ['Gmin13','G-13'],
    notes: 'G F B♭ E', position: 3, barres: [{fromString:6,toString:3,fret:3}],
    fingers: [[5,'x'],[2,5,'3'],[1,'x']] },
  { name: 'A♭m13', families: ['otros'], aliases: ['A♭min13','A♭-13','G♯m13','G♯min13','G♯-13'],
    notes: 'A♭ G♭ C♭ F', position: 4, barres: [{fromString:6,toString:3,fret:4}],
    fingers: [[5,'x'],[2,6,'3'],[1,'x']] },
  { name: 'Am13', families: ['otros'], aliases: ['Amin13','A-13'],
    notes: 'A G C F♯', position: 5, barres: [{fromString:6,toString:3,fret:5}],
    fingers: [[5,'x'],[2,7,'3'],[1,'x']] },
  { name: 'B♭m13', families: ['otros'], aliases: ['B♭min13','B♭-13','A♯m13','A♯min13','A♯-13'],
    notes: 'B♭ A♭ D♭ G', position: 6, barres: [{fromString:6,toString:3,fret:6}],
    fingers: [[5,'x'],[2,8,'3'],[1,'x']] },
  { name: 'Bm13', families: ['otros'], aliases: ['Bmin13','B-13'],
    notes: 'B A D G♯', position: 7, barres: [{fromString:6,toString:3,fret:7}],
    fingers: [[5,'x'],[2,9,'3'],[1,'x']] },

  // ----- TRECEAVAS MAYORES (maj13): sin quinta, novena ni oncena -----
  { name: 'Cmaj13', families: ['otros'], aliases: ['CM13','CΔ13'],
    notes: 'C B E A', position: 8, barres: [{fromString:4,toString:3,fret:9}],
    fingers: [[6,8,'1'],[5,'x'],[4,9,'2'],[3,9,'2'],[2,10,'3'],[1,'x']] },
  { name: 'D♭maj13', families: ['otros'], aliases: ['D♭M13','D♭Δ13','C♯maj13','C♯M13','C♯Δ13'],
    notes: 'D♭ C F B♭', position: 9, barres: [{fromString:4,toString:3,fret:10}],
    fingers: [[6,9,'1'],[5,'x'],[4,10,'2'],[3,10,'2'],[2,11,'3'],[1,'x']] },
  { name: 'Dmaj13', families: ['otros'], aliases: ['DM13','DΔ13'],
    notes: 'D C♯ F♯ B', position: 10, barres: [{fromString:4,toString:3,fret:11}],
    fingers: [[6,10,'1'],[5,'x'],[4,11,'2'],[3,11,'2'],[2,12,'3'],[1,'x']] },
  { name: 'E♭maj13', families: ['otros'], aliases: ['E♭M13','E♭Δ13','D♯maj13','D♯M13','D♯Δ13'],
    notes: 'E♭ D G C', position: 11, barres: [{fromString:4,toString:3,fret:12}],
    fingers: [[6,11,'1'],[5,'x'],[4,12,'2'],[3,12,'2'],[2,13,'3'],[1,'x']] },
  { name: 'Emaj13', families: ['otros'], aliases: ['EM13','EΔ13'],
    notes: 'E D♯ G♯ C♯', position: 12, barres: [{fromString:4,toString:3,fret:13}],
    fingers: [[6,12,'1'],[5,'x'],[4,13,'2'],[3,13,'2'],[2,14,'3'],[1,'x']] },
  { name: 'Fmaj13', families: ['otros'], aliases: ['FM13','FΔ13'],
    notes: 'F E A D', position: 1, barres: [{fromString:4,toString:3,fret:2}],
    fingers: [[6,1,'1'],[5,'x'],[4,2,'2'],[3,2,'2'],[2,3,'3'],[1,'x']] },
  { name: 'F♯maj13', families: ['otros'], aliases: ['F♯M13','F♯Δ13','G♭maj13','G♭M13','G♭Δ13'],
    notes: 'F♯ E♯ A♯ D♯', position: 2, barres: [{fromString:4,toString:3,fret:3}],
    fingers: [[6,2,'1'],[5,'x'],[4,3,'2'],[3,3,'2'],[2,4,'3'],[1,'x']] },
  { name: 'Gmaj13', families: ['otros'], aliases: ['GM13','GΔ13'],
    notes: 'G F♯ B E', position: 3, barres: [{fromString:4,toString:3,fret:4}],
    fingers: [[6,3,'1'],[5,'x'],[4,4,'2'],[3,4,'2'],[2,5,'3'],[1,'x']] },
  { name: 'A♭maj13', families: ['otros'], aliases: ['A♭M13','A♭Δ13','G♯maj13','G♯M13','G♯Δ13'],
    notes: 'A♭ G C F', position: 4, barres: [{fromString:4,toString:3,fret:5}],
    fingers: [[6,4,'1'],[5,'x'],[4,5,'2'],[3,5,'2'],[2,6,'3'],[1,'x']] },
  { name: 'Amaj13', families: ['otros'], aliases: ['AM13','AΔ13'],
    notes: 'A G♯ C♯ F♯', position: 5, barres: [{fromString:4,toString:3,fret:6}],
    fingers: [[6,5,'1'],[5,'x'],[4,6,'2'],[3,6,'2'],[2,7,'3'],[1,'x']] },
  { name: 'B♭maj13', families: ['otros'], aliases: ['B♭M13','B♭Δ13','A♯maj13','A♯M13','A♯Δ13'],
    notes: 'B♭ A D G', position: 6, barres: [{fromString:4,toString:3,fret:7}],
    fingers: [[6,6,'1'],[5,'x'],[4,7,'2'],[3,7,'2'],[2,8,'3'],[1,'x']] },
  { name: 'Bmaj13', families: ['otros'], aliases: ['BM13','BΔ13'],
    notes: 'B A♯ D♯ G♯', position: 7, barres: [{fromString:4,toString:3,fret:8}],
    fingers: [[6,7,'1'],[5,'x'],[4,8,'2'],[3,8,'2'],[2,9,'3'],[1,'x']] },

  // ----- TRECEAVAS DOMINANTES (13): sin quinta ni novena -----
  { name: 'C13', families: ['otros'], aliases: ['C7(13)'],
    notes: 'C B♭ E A', position: 8, barres: [{fromString:6,toString:4,fret:8}],
    fingers: [[6,8,'1'],[5,'x'],[4,8,'1'],[3,9,'2'],[2,10,'3'],[1,'x']] },
  { name: 'D♭13', families: ['otros'], aliases: ['D♭7(13)','C♯13','C♯7(13)'],
    notes: 'D♭ C♭ F B♭', position: 9, barres: [{fromString:6,toString:4,fret:9}],
    fingers: [[6,9,'1'],[5,'x'],[4,9,'1'],[3,10,'2'],[2,11,'3'],[1,'x']] },
  { name: 'D13', families: ['otros'], aliases: ['D7(13)'],
    notes: 'D C F♯ B', position: 10, barres: [{fromString:6,toString:4,fret:10}],
    fingers: [[6,10,'1'],[5,'x'],[4,10,'1'],[3,11,'2'],[2,12,'3'],[1,'x']] },
  { name: 'E♭13', families: ['otros'], aliases: ['E♭7(13)','D♯13','D♯7(13)'],
    notes: 'E♭ D♭ G C', position: 11, barres: [{fromString:6,toString:4,fret:11}],
    fingers: [[6,11,'1'],[5,'x'],[4,11,'1'],[3,12,'2'],[2,13,'3'],[1,'x']] },
  { name: 'E13', families: ['otros'], aliases: ['E7(13)'],
    notes: 'E D G♯ C♯',
    fingers: [[6,'o'],[5,'x'],[4,'o'],[3,1,'1'],[2,2,'2'],[1,'x']] },
  { name: 'F13', families: ['otros'], aliases: ['F7(13)'],
    notes: 'F E♭ A D', position: 1,
    fingers: [[6,1,'1'],[5,'x'],[4,1,'1'],[3,2,'2'],[2,3,'3'],[1,'x']] },
  { name: 'F♯13', families: ['otros'], aliases: ['F♯7(13)','G♭13','G♭7(13)'],
    notes: 'F♯ E A♯ D♯', position: 2, barres: [{fromString:6,toString:4,fret:2}],
    fingers: [[6,2,'1'],[5,'x'],[4,2,'1'],[3,3,'2'],[2,4,'3'],[1,'x']] },
  { name: 'G13', families: ['otros'], aliases: ['G7(13)'],
    notes: 'G F B E', position: 3, barres: [{fromString:6,toString:4,fret:3}],
    fingers: [[6,3,'1'],[5,'x'],[4,3,'1'],[3,4,'2'],[2,5,'3'],[1,'x']] },
  { name: 'A♭13', families: ['otros'], aliases: ['A♭7(13)','G♯13','G♯7(13)'],
    notes: 'A♭ G♭ C F', position: 4, barres: [{fromString:6,toString:4,fret:4}],
    fingers: [[6,4,'1'],[5,'x'],[4,4,'1'],[3,5,'2'],[2,6,'3'],[1,'x']] },
  { name: 'A13', families: ['otros'], aliases: ['A7(13)'],
    notes: 'A G C♯ F♯',
    fingers: [[6,'x'],[5,'o'],[4,'x'],[3,'o'],[2,2,'1'],[1,2,'2']] },
  { name: 'B♭13', families: ['otros'], aliases: ['A♯13','B♭7(13)','A♯7(13)'],
    notes: 'B♭ D A♭ D G',
    fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,1,'2'],[2,3,'3'],[1,3,'4']] },
  { name: 'B13', families: ['otros'], aliases: ['B7(13)'],
    notes: 'B A D♯ G♯', position: 7, barres: [{fromString:6,toString:4,fret:7}],
    fingers: [[6,7,'1'],[5,'x'],[4,7,'1'],[3,8,'2'],[2,9,'3'],[1,'x']] },

  // ----- OTROS (dim7, aug, semidisminuido, tensiones) -----
  { name: 'Bm7♭5', families: ['m7b5','otros'], aliases: ['Bm7b5','Bø7','Bø','Bm7(♭5)','B-7b5'],
    notes: 'B F A D',
    fingers: [[6,'x'],[5,2,'1'],[4,3,'3'],[3,2,'2'],[2,3,'4'],[1,'x']],
    alternatePositions: [{
      // La en el bajo: Dm6/A o Bm7♭5/A; forma 10200x de agudos a graves.
      fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'2'],[2,'o'],[1,1,'1']],
      barres: [], position: 1, hasBarre: false, kind: 'open',
    }] },
  { name: 'Caug', families: ['otros'], aliases: ['C+','C(#5)','aumentado'],
    notes: 'C E G♯ C E',
    fingers: [[6,'x'],[5,3,'4'],[4,2,'3'],[3,1,'1'],[2,1,'2'],[1,'o']] },
  { name: 'Cadd9', families: ['otros'], aliases: ['C(add9)','C2'],
    notes: 'C E G D G',
    fingers: [[6,'x'],[5,3,'2'],[4,2,'1'],[3,'o'],[2,3,'3'],[1,3,'4']] },
  { name: 'Gadd9', families: ['otros'], aliases: ['G(add9)'],
    notes: 'G B D A B G',
    fingers: [[6,3,'3'],[5,2,'1'],[4,'o'],[3,2,'2'],[2,'o'],[1,3,'4']] },
  { name: 'Em(add9)', families: ['otros'], aliases: ['Em9 (sin 7)'],
    notes: 'E B E G B F♯',
    fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,'o'],[2,'o'],[1,2,'4']] },
  // Semidisminuidos (m7♭5): formas movibles para las doce fundamentales.
  { name: 'Cm7♭5', families: ['m7b5','otros'], aliases: ['Cm7b5','Cø7','Cø','Cm7(♭5)','C-7b5'],
    notes: 'C G♭ B♭ E♭', position: 3,
    fingers: [[6,'x'],[5,3,'1'],[4,4,'3'],[3,3,'2'],[2,4,'4'],[1,'x']] },
  { name: 'D♭m7♭5', families: ['m7b5','otros'], aliases: ['D♭m7b5','D♭ø7','D♭ø','D♭m7(♭5)','D♭-7b5','C♯m7b5','C♯m7♭5','C♯ø7','C♯ø'],
    notes: 'D♭ G C♭ F♭', position: 4,
    fingers: [[6,'x'],[5,4,'1'],[4,5,'3'],[3,4,'2'],[2,5,'4'],[1,'x']] },
  { name: 'Dm7♭5', families: ['m7b5','otros'], aliases: ['Dm7b5','Dø7','Dø','Dm7(♭5)','D-7b5'],
    notes: 'D A♭ C F', position: 5,
    fingers: [[6,'x'],[5,5,'1'],[4,6,'3'],[3,5,'2'],[2,6,'4'],[1,'x']] },
  { name: 'E♭m7♭5', families: ['m7b5','otros'], aliases: ['E♭m7b5','E♭ø7','E♭ø','E♭m7(♭5)','E♭-7b5','D♯m7b5','D♯m7♭5','D♯ø7','D♯ø'],
    notes: 'E♭ A D♭ G♭', position: 6,
    fingers: [[6,'x'],[5,6,'1'],[4,7,'3'],[3,6,'2'],[2,7,'4'],[1,'x']] },
  { name: 'Em7♭5', families: ['m7b5','otros'], aliases: ['Em7b5','Eø7','Eø','Em7(♭5)','E-7b5'],
    notes: 'E B♭ D G', position: 7,
    fingers: [[6,'x'],[5,7,'1'],[4,8,'3'],[3,7,'2'],[2,8,'4'],[1,'x']] },
  { name: 'Fm7♭5', families: ['m7b5','otros'], aliases: ['Fm7b5','Fø7','Fø','Fm7(♭5)','F-7b5'],
    notes: 'F C♭ E♭ A♭', position: 8,
    fingers: [[6,'x'],[5,8,'1'],[4,9,'3'],[3,8,'2'],[2,9,'4'],[1,'x']] },
  { name: 'F♯m7♭5', families: ['m7b5','otros'], aliases: ['F♯m7b5','F♯ø7','F♯ø','F♯m7(♭5)','F♯-7b5','G♭m7b5','G♭m7♭5','G♭ø7','G♭ø'],
    notes: 'F♯ C E A', position: 9,
    fingers: [[6,'x'],[5,9,'1'],[4,10,'3'],[3,9,'2'],[2,10,'4'],[1,'x']] },
  { name: 'Gm7♭5', families: ['m7b5','otros'], aliases: ['Gm7b5','Gø7','Gø','Gm7(♭5)','G-7b5'],
    notes: 'G D♭ F B♭', position: 10,
    fingers: [[6,'x'],[5,10,'1'],[4,11,'3'],[3,10,'2'],[2,11,'4'],[1,'x']] },
  { name: 'A♭m7♭5', families: ['m7b5','otros'], aliases: ['A♭m7b5','A♭ø7','A♭ø','A♭m7(♭5)','A♭-7b5','G♯m7b5','G♯m7♭5','G♯ø7','G♯ø'],
    notes: 'A♭ D G♭ C♭', position: 11,
    fingers: [[6,'x'],[5,11,'1'],[4,12,'3'],[3,11,'2'],[2,12,'4'],[1,'x']] },
  { name: 'Am7♭5', families: ['m7b5','otros'], aliases: ['Am7b5','Aø7','Aø','Am7(♭5)','A-7b5'],
    notes: 'A E♭ G C', position: 12,
    fingers: [[6,'x'],[5,12,'1'],[4,13,'3'],[3,12,'2'],[2,13,'4'],[1,'x']] },
  { name: 'B♭m7♭5', families: ['m7b5','otros'], aliases: ['B♭m7b5','B♭ø7','B♭ø','B♭m7(♭5)','B♭-7b5','A♯m7b5','A♯m7♭5','A♯ø7','A♯ø'],
    notes: 'B♭ F♭ A♭ D♭', position: 1,
    fingers: [[6,'x'],[5,1,'1'],[4,2,'3'],[3,1,'2'],[2,2,'4'],[1,'x']] },
  // add9: completar las doce fundamentales con formas movibles.
  { name: 'D♭add9', families: ['otros'], aliases: ['D♭(add9)','C♯add9'],
    notes: 'D♭ A♭ E♭ F', position: 4,
    fingers: [[6,'x'],[5,4,'1'],[4,6,'2'],[3,8,'4'],[2,6,'3'],[1,'x']] },
  { name: 'Dadd9', families: ['otros'], aliases: ['D(add9)'],
    notes: 'D A E F♯', position: 5,
    fingers: [[6,'x'],[5,5,'1'],[4,7,'2'],[3,9,'4'],[2,7,'3'],[1,'x']] },
  { name: 'E♭add9', families: ['otros'], aliases: ['E♭(add9)','D♯add9'],
    notes: 'E♭ B♭ F G', position: 6,
    fingers: [[6,'x'],[5,6,'1'],[4,8,'2'],[3,10,'4'],[2,8,'3'],[1,'x']] },
  { name: 'Eadd9', families: ['otros'], aliases: ['E(add9)'],
    notes: 'E B F♯ G♯', position: 7,
    fingers: [[6,'x'],[5,7,'1'],[4,9,'2'],[3,11,'4'],[2,9,'3'],[1,'x']] },
  { name: 'Fadd9', families: ['otros'], aliases: ['F(add9)'],
    notes: 'F C G A', position: 8,
    fingers: [[6,'x'],[5,8,'1'],[4,10,'2'],[3,12,'4'],[2,10,'3'],[1,'x']] },
  { name: 'F♯add9', families: ['otros'], aliases: ['F♯(add9)','G♭add9'],
    notes: 'F♯ C♯ G♯ A♯', position: 9,
    fingers: [[6,'x'],[5,9,'1'],[4,11,'2'],[3,13,'4'],[2,11,'3'],[1,'x']] },
  { name: 'A♭add9', families: ['otros'], aliases: ['A♭(add9)','G♯add9'],
    notes: 'A♭ E♭ B♭ C', position: 11,
    fingers: [[6,'x'],[5,11,'1'],[4,13,'2'],[3,15,'4'],[2,13,'3'],[1,'x']] },
  { name: 'Aadd9', families: ['otros'], aliases: ['A(add9)'],
    notes: 'A E B C♯', position: 12,
    fingers: [[6,'x'],[5,12,'1'],[4,14,'2'],[3,16,'4'],[2,14,'3'],[1,'x']] },
  { name: 'B♭add9', families: ['otros'], aliases: ['B♭(add9)','A♯add9'],
    notes: 'B♭ F C D', position: 1,
    fingers: [[6,'x'],[5,1,'1'],[4,3,'2'],[3,5,'4'],[2,3,'3'],[1,'x']] },
  { name: 'Badd9', families: ['otros'], aliases: ['B(add9)'],
    notes: 'B F♯ C♯ D♯', position: 2,
    fingers: [[6,'x'],[5,2,'1'],[4,4,'2'],[3,6,'4'],[2,4,'3'],[1,'x']] },
  // m(add9): completar las doce fundamentales con formas movibles.
  { name: 'Cm(add9)', families: ['otros'], aliases: ['Cmadd9'],
    notes: 'C G D E♭', position: 3,
    fingers: [[6,'x'],[5,3,'1'],[4,5,'3'],[3,7,'4'],[2,4,'2'],[1,'x']] },
  { name: 'D♭m(add9)', families: ['otros'], aliases: ['D♭madd9','C♯m(add9)'],
    notes: 'D♭ A♭ E♭ F♭', position: 4,
    fingers: [[6,'x'],[5,4,'1'],[4,6,'3'],[3,8,'4'],[2,5,'2'],[1,'x']] },
  { name: 'Dm(add9)', families: ['otros'], aliases: ['Dmadd9'],
    notes: 'D A E F', position: 5,
    fingers: [[6,'x'],[5,5,'1'],[4,7,'3'],[3,9,'4'],[2,6,'2'],[1,'x']] },
  { name: 'E♭m(add9)', families: ['otros'], aliases: ['E♭madd9','D♯m(add9)'],
    notes: 'E♭ B♭ F G♭', position: 6,
    fingers: [[6,'x'],[5,6,'1'],[4,8,'3'],[3,10,'4'],[2,7,'2'],[1,'x']] },
  { name: 'Fm(add9)', families: ['otros'], aliases: ['Fmadd9'],
    notes: 'F C G A♭', position: 8,
    fingers: [[6,'x'],[5,8,'1'],[4,10,'3'],[3,12,'4'],[2,9,'2'],[1,'x']] },
  { name: 'F♯m(add9)', families: ['otros'], aliases: ['F♯madd9','G♭m(add9)'],
    notes: 'F♯ C♯ G♯ A', position: 9,
    fingers: [[6,'x'],[5,9,'1'],[4,11,'3'],[3,13,'4'],[2,10,'2'],[1,'x']] },
  { name: 'Gm(add9)', families: ['otros'], aliases: ['Gmadd9'],
    notes: 'G D A B♭', position: 10,
    fingers: [[6,'x'],[5,10,'1'],[4,12,'3'],[3,14,'4'],[2,11,'2'],[1,'x']] },
  { name: 'A♭m(add9)', families: ['otros'], aliases: ['A♭madd9','G♯m(add9)'],
    notes: 'A♭ E♭ B♭ C♭', position: 11,
    fingers: [[6,'x'],[5,11,'1'],[4,13,'3'],[3,15,'4'],[2,12,'2'],[1,'x']] },
  { name: 'Am(add9)', families: ['otros'], aliases: ['Amadd9'],
    notes: 'A E B C', position: 12,
    fingers: [[6,'x'],[5,12,'1'],[4,14,'3'],[3,16,'4'],[2,13,'2'],[1,'x']] },
  { name: 'B♭m(add9)', families: ['otros'], aliases: ['B♭madd9','A♯m(add9)'],
    notes: 'B♭ F C D♭', position: 1,
    fingers: [[6,'x'],[5,1,'1'],[4,3,'3'],[3,5,'4'],[2,2,'2'],[1,'x']] },
  { name: 'Bm(add9)', families: ['otros'], aliases: ['Bmadd9'],
    notes: 'B F♯ C♯ D', position: 2,
    fingers: [[6,'x'],[5,2,'1'],[4,4,'3'],[3,6,'4'],[2,3,'2'],[1,'x']] },
  { name: 'Cdim7', families: ['otros'], aliases: ['C°7','Cdim','C°','disminuido'],
    notes: 'C F♯ A D♯', position: 10, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,10,'1'],[3,11,'2'],[2,10,'1'],[1,11,'3']] },
  { name: 'D♭dim7', families: ['otros'], aliases: ['D♭°7','D♭dim','D♭°','C♯dim7','C♯°7','disminuido'],
    notes: 'D♭ G B♭ E', position: 11, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,11,'1'],[3,12,'2'],[2,11,'1'],[1,12,'3']] },
  { name: 'Ddim7', families: ['otros'], aliases: ['D°7','Ddim','D°','disminuido'],
    notes: 'D G♯ B F',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,1,'2'],[2,'o'],[1,1,'3']] },
  { name: 'E♭dim7', families: ['otros'], aliases: ['E♭°7','E♭dim','E♭°','D♯dim7','D♯°7','disminuido'],
    notes: 'E♭ A C G♭',
    fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,2,'2'],[2,1,'1'],[1,2,'3']] },
  { name: 'Edim7', families: ['otros'], aliases: ['E°7','Edim','E°','disminuido'],
    notes: 'E A♯ C♯ G',
    fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,3,'2'],[2,2,'1'],[1,3,'3']] },
  { name: 'Fdim7', families: ['otros'], aliases: ['F°7','Fdim','F°','disminuido'],
    notes: 'F B D G♯',
    fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,4,'2'],[2,3,'1'],[1,4,'3']] },
  { name: 'F♯dim7', families: ['otros'], aliases: ['F♯°7','F♯dim','F♯°','G♭dim7','G♭°7','disminuido'],
    notes: 'F♯ C D♯ A',
    fingers: [[6,'x'],[5,'x'],[4,4,'1'],[3,5,'2'],[2,4,'1'],[1,5,'3']] },
  { name: 'Gdim7', families: ['otros'], aliases: ['G°7','Gdim','G°','disminuido'],
    notes: 'G C♯ E A♯', position: 5, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,5,'1'],[3,6,'2'],[2,5,'1'],[1,6,'3']] },
  { name: 'A♭dim7', families: ['otros'], aliases: ['A♭°7','A♭dim','A♭°','G♯dim7','G♯°7','disminuido'],
    notes: 'A♭ D F B', position: 6, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,6,'1'],[3,7,'2'],[2,6,'1'],[1,7,'3']] },
  { name: 'Adim7', families: ['otros'], aliases: ['A°7','Adim','A°','disminuido'],
    notes: 'A D♯ F♯ C', position: 7, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,7,'1'],[3,8,'2'],[2,7,'1'],[1,8,'3']] },
  { name: 'B♭dim7', families: ['otros'], aliases: ['B♭°7','B♭dim','B♭°','A♯dim7','A♯°7','disminuido'],
    notes: 'B♭ E G D♭', position: 8, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,8,'1'],[3,9,'2'],[2,8,'1'],[1,9,'3']] },
  { name: 'Bdim7', families: ['otros'], aliases: ['B°7','Bdim','B°','disminuido'],
    notes: 'B F G♯ D', position: 9, barres: [],
    fingers: [[6,'x'],[5,'x'],[4,9,'1'],[3,10,'2'],[2,9,'1'],[1,10,'3']] },
  { name: 'Eaug', families: ['otros'], aliases: ['E+','E(♯5)','aumentado'],
    notes: 'E C E G♯ C E',
    fingers: [[6,'o'],[5,3,'3'],[4,2,'2'],[3,1,'1'],[2,1,'1'],[1,'o']] },
  { name: 'Aaug', families: ['otros'], aliases: ['A+','A(♯5)','aumentado'],
    notes: 'A F A C♯ F',
    fingers: [[6,'x'],[5,'o'],[4,3,'3'],[3,2,'2'],[2,2,'2'],[1,1,'1']] },
  { name: 'Daug', families: ['otros'], aliases: ['D+','D(♯5)','aumentado'],
    notes: 'D A♯ D F♯',
    fingers: [[6,'x'],[5,'x'],[4,'o'],[3,3,'3'],[2,3,'4'],[1,2,'1']] },
  { name: 'Gaug', families: ['otros'], aliases: ['G+','G(♯5)','aumentado'],
    notes: 'G B D♯ G B G',
    fingers: [[6,3,'3'],[5,2,'2'],[4,1,'1'],[3,'o'],[2,'o'],[1,3,'4']] },
  { name: 'Faug', families: ['otros'], aliases: ['F+','F(♯5)','aumentado'],
    notes: 'F A C♯ F',
    fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,2,'2'],[2,2,'2'],[1,1,'1']] },
  { name: 'D♭aug', families: ['otros'], aliases: ['D♭+','D♭(♯5)','C♯aug','C♯+','aumentado'],
    notes: 'C♯ F A C♯ F',
    fingers: [[6,'x'],[5,4,'4'],[4,3,'3'],[3,2,'2'],[2,2,'2'],[1,1,'1']] },
  { name: 'E♭aug', families: ['otros'], aliases: ['E♭+','E♭(♯5)','D♯aug','D♯+','aumentado'],
    notes: 'D♯ B D♯ G',
    fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,4,'3'],[2,4,'3'],[1,3,'2']] },
  { name: 'F♯aug', families: ['otros'], aliases: ['F♯+','F♯(♯5)','G♭aug','G♭+','aumentado'],
    notes: 'F♯ A♯ D F♯',
    fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,3,'2'],[2,3,'2'],[1,2,'1']] },
  { name: 'A♭aug', families: ['otros'], aliases: ['A♭+','A♭(♯5)','G♯aug','G♯+','aumentado'],
    notes: 'G♯ C E G♯ C G♯',
    fingers: [[6,4,'4'],[5,3,'3'],[4,2,'2'],[3,1,'1'],[2,1,'1'],[1,4,'4']] },
  { name: 'B♭aug', families: ['otros'], aliases: ['B♭+','B♭(♯5)','A♯aug','A♯+','aumentado'],
    notes: 'A♯ F♯ A♯ D F♯',
    fingers: [[6,'x'],[5,1,'1'],[4,4,'4'],[3,3,'3'],[2,3,'3'],[1,2,'2']] },
  { name: 'Baug', families: ['otros'], aliases: ['B+','B(♯5)','aumentado'],
    notes: 'B G B D♯ G',
    fingers: [[6,'x'],[5,2,'1'],[4,5,'4'],[3,4,'3'],[2,4,'3'],[1,3,'2']] },

];

// >>> GENERADO por scripts/import-upper-positions.js (tombatossals/chords-db, MIT)
(function (chords) {
  var extra = {
    "C": [
      { fingers: [[6,'x'],[5,'x'],[1,8,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,10,'3'],[4,10,'4'],[3,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "D": [
      { fingers: [[6,'x'],[5,5,'4'],[4,4,'3'],[2,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,12,'3'],[4,12,'4'],[3,11,'2']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "E": [
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,4,'2'],[2,5,'4'],[1,4,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,7,'4'],[4,6,'3'],[2,5,'2']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "G": [
      { fingers: [[6,3,'2'],[5,2,'1'],[4,'o'],[3,'o'],[2,'o'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'1'],[3,7,'2'],[2,8,'4'],[1,7,'3']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[5,10,'4'],[4,9,'3'],[2,8,'2']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "A": [
      { fingers: [[6,'x'],[5,'o'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'1'],[3,9,'2'],[2,10,'4'],[1,9,'3']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "F": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,2,'2']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,5,'2'],[2,6,'4'],[1,5,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,8,'4'],[4,7,'3'],[2,6,'2']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "F♯": [
      { fingers: [[6,'x'],[3,6,'2'],[2,7,'4'],[1,6,'3']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,9,'4'],[4,8,'3'],[2,7,'2']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,11,'2'],[3,11,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "A♭": [
      { fingers: [[6,4,'3'],[5,3,'2'],[1,'x']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,8,'2'],[2,9,'4'],[1,8,'3']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,11,'4'],[4,10,'3'],[2,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "B♭": [
      { fingers: [[6,6,'4'],[5,5,'3'],[1,'x']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,10,'2'],[2,11,'4'],[1,10,'3']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "B": [
      { fingers: [[4,4,'2'],[3,4,'3'],[2,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,11,'2'],[2,12,'4'],[1,11,'3']], barres: [{fromString:5,toString:4,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "D♭": [
      { fingers: [[6,'x'],[5,4,'4'],[4,3,'3'],[2,2,'2']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,6,'2'],[3,6,'3'],[2,6,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,9,'3'],[5,8,'2'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "E♭": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,3,'2'],[2,4,'4'],[1,3,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'4'],[4,5,'3'],[2,4,'2']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[1,11,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Am": [
      { fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,5,'4'],[2,5,'4'],[1,5,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'1'],[3,9,'3'],[2,10,'4'],[1,8,'2']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Dm": [
      { fingers: [[4,7,'3'],[3,7,'4'],[2,6,'2']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,8,'4'],[4,7,'2'],[3,7,'3'],[2,6,'1'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[5,12,'3'],[4,12,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "Em": [
      { fingers: [[6,'o'],[3,4,'3'],[2,5,'4'],[1,3,'2']], barres: [{fromString:5,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,12,'4'],[5,10,'3'],[4,9,'1'],[3,9,'2'],[2,'x'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "Fm": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,5,'3'],[2,6,'4'],[1,4,'2']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,13,'4'],[5,11,'2'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F♯m": [
      { fingers: [[6,'x'],[3,6,'3'],[2,7,'4'],[1,5,'2']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'3'],[3,6,'2'],[2,7,'4'],[1,5,'1']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[4,11,'3'],[3,11,'4'],[2,10,'2']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "Gm": [
      { fingers: [[6,3,'2'],[5,1,'1'],[4,'o'],[3,'o'],[2,3,'3'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'1'],[3,7,'3'],[2,8,'4'],[1,6,'2']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[4,12,'3'],[3,12,'4'],[2,11,'2']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "G♯m": [
      { fingers: [[6,'x'],[5,'x'],[4,6,'1'],[3,8,'3'],[2,9,'4'],[1,7,'2']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'3'],[3,8,'2'],[2,9,'4'],[1,7,'1']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[4,13,'3'],[3,13,'4'],[2,12,'2']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "B♭m": [
      { fingers: [[6,'x'],[5,'x'],[4,8,'3']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'1'],[3,10,'3'],[2,11,'4'],[1,9,'2']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Bm": [
      { fingers: [[4,4,'3'],[3,4,'4'],[2,3,'2']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'1'],[3,11,'3'],[2,12,'4'],[1,10,'2']], barres: [], position: 9, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,12,'3'],[3,11,'2'],[2,12,'4'],[1,10,'1']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "C♯m": [
      { fingers: [[6,'x'],[5,4,'4'],[4,2,'2'],[3,1,'1'],[2,2,'3'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,6,'3'],[3,6,'4'],[2,5,'2']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,9,'3'],[5,7,'2'],[2,'x'],[1,9,'4']], barres: [{fromString:4,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "E♭m": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,3,'3'],[2,4,'4'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,3,'2'],[2,4,'4'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[4,8,'3'],[3,8,'4'],[2,7,'2']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' }
    ],
    "Cm": [
      { fingers: [[6,'x'],[5,3,'3'],[4,1,'2'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'3'],[3,5,'4'],[2,4,'2']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,8,'4'],[5,6,'2'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "A7": [
      { fingers: [[6,'x'],[5,'o'],[1,3,'2']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'1'],[3,9,'3'],[2,8,'2'],[1,9,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "B7": [
      { fingers: [[4,4,'3'],[2,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,5,'2']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,9,'3'],[3,8,'2']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "C7": [
      { fingers: [[6,'x'],[5,'x'],[1,6,'2']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,10,'3'],[3,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "D7": [
      { fingers: [[6,'x'],[5,5,'3'],[4,4,'2'],[3,5,'4'],[2,3,'1'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[4,7,'3'],[2,7,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,12,'3'],[3,11,'2']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "E7": [
      { fingers: [[6,'x'],[5,7,'3'],[4,6,'2'],[3,7,'4'],[2,5,'1'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[4,9,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,10,'2']], barres: [{fromString:4,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "G7": [
      { fingers: [[6,'x'],[3,7,'3'],[2,6,'2'],[1,7,'4']], barres: [{fromString:5,toString:4,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,12,'3'],[2,12,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "F7": [
      { fingers: [[6,'x'],[3,5,'3'],[2,4,'2'],[1,5,'4']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,10,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,11,'2']], barres: [{fromString:4,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F♯7": [
      { fingers: [[6,'x'],[3,6,'3'],[2,5,'2'],[1,6,'4']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'3'],[4,8,'2'],[3,9,'4'],[2,7,'1'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[4,11,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "A♭7": [
      { fingers: [[6,'x'],[5,'x'],[1,2,'2']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,8,'3'],[2,7,'2'],[1,8,'4']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,13,'3'],[2,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "B♭7": [
      { fingers: [[6,'x'],[3,10,'3'],[2,9,'2'],[1,10,'4']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,13,'3'],[4,12,'2'],[3,13,'4'],[2,11,'1'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "D♭7": [
      { fingers: [[6,'x'],[5,4,'3'],[4,3,'2'],[3,4,'4'],[2,2,'1'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'4'],[5,8,'3'],[1,7,'2']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "E♭7": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,3,'3'],[2,2,'2'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[1,9,'2']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Am7": [
      { fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,5,'2'],[5,'x'],[4,5,'3'],[3,5,'3'],[2,5,'3'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o']], barres: [{fromString:4,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,9,'4'],[2,8,'2'],[1,8,'3']], barres: [{fromString:5,toString:4,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Dm7": [
      { fingers: [[6,'x'],[5,'x'],[4,7,'2'],[3,7,'3'],[2,6,'1'],[1,8,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[5,12,'3']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,10,'2'],[5,'x'],[4,10,'3'],[3,10,'3'],[2,10,'3'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Em7": [
      { fingers: [[6,'o'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[3,4,'4'],[2,3,'2'],[1,3,'3']], barres: [{fromString:5,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,9,'3'],[2,8,'2']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'2'],[3,9,'3'],[2,8,'1'],[1,10,'4']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[6,12,'2'],[5,'x'],[4,12,'3'],[3,12,'3'],[2,12,'3'],[1,'x']], barres: [], position: 12, hasBarre: false, kind: 'upper' }
    ],
    "Fm7": [
      { fingers: [[6,1,'2'],[5,'x'],[4,1,'3'],[3,1,'3'],[2,1,'3'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,5,'4'],[2,4,'2'],[1,4,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[4,10,'3'],[2,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'2'],[3,10,'3'],[2,9,'1'],[1,11,'4']], barres: [], position: 9, hasBarre: false, kind: 'upper' },
      { fingers: [[6,13,'2'],[5,'x'],[4,13,'3'],[3,13,'3'],[2,13,'3'],[1,'x']], barres: [], position: 13, hasBarre: false, kind: 'upper' }
    ],
    "F♯m7": [
      { fingers: [[6,2,'2'],[5,'x'],[4,2,'3'],[3,2,'3'],[2,2,'3'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'1'],[3,6,'4'],[2,5,'2'],[1,5,'3']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[4,11,'3'],[2,10,'2']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'2'],[3,11,'3'],[2,10,'1'],[1,12,'4']], barres: [], position: 10, hasBarre: false, kind: 'upper' },
      { fingers: [[6,14,'2'],[5,'x'],[4,14,'3'],[3,14,'3'],[2,14,'3'],[1,'x']], barres: [], position: 14, hasBarre: false, kind: 'upper' }
    ],
    "Gm7": [
      { fingers: [[6,3,'2'],[5,'x'],[4,3,'3'],[3,3,'3'],[2,3,'3'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[3,7,'4'],[2,6,'2'],[1,6,'3']], barres: [{fromString:5,toString:4,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'2'],[3,10,'3'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,12,'3'],[2,11,'2']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "G♯m7": [
      { fingers: [[6,4,'2'],[5,'x'],[4,4,'3'],[3,4,'3'],[2,4,'3'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[3,8,'4'],[2,7,'2'],[1,7,'3']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,13,'3'],[2,12,'2']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "B♭m7": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'2'],[3,3,'3'],[2,2,'1'],[1,4,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[3,10,'4'],[2,9,'2'],[1,9,'3']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Bm7": [
      { fingers: [[4,4,'3'],[2,3,'2']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[3,4,'3'],[2,3,'1'],[1,5,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'2'],[5,'x'],[4,7,'3'],[3,7,'3'],[2,7,'3'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[3,11,'4'],[2,10,'2'],[1,10,'3']], barres: [{fromString:5,toString:4,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "C♯m7": [
      { fingers: [[6,'x'],[5,'x'],[4,6,'2'],[3,6,'3'],[2,5,'1'],[1,7,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'2'],[5,'x'],[4,9,'3'],[3,9,'3'],[2,9,'3'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'1'],[3,13,'4'],[2,12,'2'],[1,12,'3']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "E♭m7": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,3,'4'],[2,2,'2'],[1,2,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,8,'3'],[2,7,'2']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'2'],[3,8,'3'],[2,7,'1'],[1,9,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,11,'2'],[5,'x'],[4,11,'3'],[3,11,'3'],[2,11,'3'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "Cm7": [
      { fingers: [[4,5,'3'],[2,4,'2']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'2'],[3,5,'3'],[2,4,'1'],[1,6,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,8,'2'],[5,'x'],[4,8,'3'],[3,8,'3'],[2,8,'3'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Cmaj7": [
      { fingers: [[6,3,'2'],[5,3,'3'],[4,2,'1'],[3,'o'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'3'],[3,4,'2'],[2,5,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'1'],[3,12,'3'],[2,12,'3'],[1,12,'3']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Fmaj7": [
      { fingers: [[5,3,'4'],[4,2,'2'],[3,2,'3']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,5,'3'],[2,5,'3'],[1,5,'3']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,10,'3'],[3,9,'2'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "Gmaj7": [
      { fingers: [[5,5,'4'],[4,4,'2'],[3,4,'3']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,7,'3'],[2,7,'3'],[1,7,'3']], barres: [{fromString:5,toString:4,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[4,12,'3'],[3,11,'2'],[2,12,'4']], barres: [{fromString:5,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F♯maj7": [
      { fingers: [[6,'x'],[3,6,'3'],[2,6,'3'],[1,6,'3']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'4'],[4,8,'3']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,11,'3'],[3,10,'2'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "A♭maj7": [
      { fingers: [[6,'x'],[3,8,'3'],[2,8,'3'],[1,8,'3']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,13,'3'],[3,12,'2'],[2,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "B♭maj7": [
      { fingers: [[6,'x'],[5,'x'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,8,'4'],[4,7,'2'],[3,7,'3']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,10,'3'],[2,10,'3'],[1,10,'3']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Bmaj7": [
      { fingers: [[4,4,'3'],[3,3,'2'],[2,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,9,'4'],[4,8,'2'],[3,8,'3']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,11,'3'],[2,11,'3'],[1,11,'3']], barres: [{fromString:5,toString:4,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "D♭maj7": [
      { fingers: [[6,'x'],[5,4,'4'],[4,3,'3']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,6,'3'],[3,5,'2'],[2,6,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,9,'1'],[5,'x'],[4,10,'3'],[3,10,'4'],[2,9,'2'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "E♭maj7": [
      { fingers: [[6,'x'],[3,3,'3'],[2,3,'3'],[1,3,'3']], barres: [{fromString:5,toString:4,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'4'],[4,5,'3']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,8,'3'],[3,7,'2'],[2,8,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Amaj7": [
      { fingers: [[6,'x'],[5,'o'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,7,'4'],[4,6,'2'],[3,6,'3']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'1'],[3,9,'3'],[2,9,'3'],[1,9,'3']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Dmaj7": [
      { fingers: [[6,'x'],[5,5,'4'],[4,4,'3']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,7,'3'],[3,6,'2'],[2,7,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Emaj7": [
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,4,'3'],[2,4,'3'],[1,4,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,7,'4'],[4,6,'3']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,9,'3'],[3,8,'2'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "AmMaj7": [
      { fingers: [[5,7,'3'],[4,6,'2']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,9,'3'],[2,9,'4'],[1,8,'2']], barres: [{fromString:5,toString:4,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,12,'4'],[4,10,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "DmMaj7": [
      { fingers: [[4,7,'4'],[3,6,'2'],[2,6,'3']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,12,'3'],[4,11,'2']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "EmMaj7": [
      { fingers: [[6,'o'],[3,4,'3'],[2,4,'4'],[1,3,'2']], barres: [{fromString:5,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,7,'4'],[4,5,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,9,'4'],[3,8,'2'],[2,8,'3']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "FmMaj7": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,5,'3'],[2,5,'4'],[1,4,'2']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[4,10,'4'],[3,9,'2'],[2,9,'3']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,15,'4'],[3,13,'2'],[2,13,'3'],[1,12,'1']], barres: [], position: 12, hasBarre: false, kind: 'upper' }
    ],
    "F♯mMaj7": [
      { fingers: [[6,'x'],[3,6,'3'],[2,6,'4'],[1,5,'2']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'4'],[4,7,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,11,'4'],[3,10,'2'],[2,10,'3']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "GmMaj7": [
      { fingers: [[6,3,'3'],[5,1,'1'],[4,'o'],[3,'o'],[2,3,'4'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[3,7,'3'],[2,7,'4'],[1,6,'2']], barres: [{fromString:5,toString:4,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[4,12,'4'],[3,11,'2'],[2,11,'3']], barres: [{fromString:5,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "G♯mMaj7": [
      { fingers: [[6,'x'],[5,2,'2'],[2,4,'4'],[1,3,'3']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,8,'3'],[2,8,'4'],[1,7,'2']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[4,13,'4'],[3,12,'2'],[2,12,'3']], barres: [{fromString:5,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "B♭mMaj7": [
      { fingers: [[5,8,'3'],[4,7,'2']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,10,'3'],[2,10,'4'],[1,9,'2']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,13,'4'],[4,11,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "BmMaj7": [
      { fingers: [[4,4,'4'],[3,3,'2'],[2,3,'3']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,3,'3'],[2,'o'],[1,2,'2']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[5,9,'3'],[4,8,'2']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,11,'3'],[2,11,'4'],[1,10,'2']], barres: [{fromString:5,toString:4,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "C♯mMaj7": [
      { fingers: [[6,'x'],[5,4,'4'],[4,2,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,6,'4'],[3,5,'2'],[2,5,'3']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,11,'3'],[4,10,'2']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,13,'3'],[2,13,'4'],[1,12,'2']], barres: [{fromString:5,toString:4,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "E♭mMaj7": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,3,'3'],[2,3,'4'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'4'],[4,4,'3'],[3,3,'1'],[2,3,'2'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,13,'3'],[4,12,'2']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "CmMaj7": [
      { fingers: [[6,'x'],[5,3,'3'],[4,1,'1'],[3,'o'],[2,'o'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'4'],[3,4,'2'],[2,4,'3']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,10,'3'],[4,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'1'],[3,12,'3'],[2,12,'4'],[1,11,'2']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Dsus2": [
      { fingers: [[6,'x'],[5,'x'],[2,3,'2'],[1,5,'4']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,7,'3'],[3,7,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[2,10,'4'],[1,10,'4']], barres: [{fromString:5,toString:3,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Dsus4": [
      { fingers: [[6,'x'],[5,5,'3'],[4,'o'],[3,'o'],[2,3,'1'],[1,5,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[4,7,'2'],[3,7,'3'],[2,8,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,7,'3'],[2,8,'4']], barres: [{fromString:5,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[4,7,'2'],[3,7,'3'],[2,8,'4']], barres: [{fromString:5,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,7,'3'],[2,8,'4'],[1,5,'1']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[5,12,'2'],[4,12,'3'],[3,12,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "Asus2": [
      { fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,4,'4'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[3,9,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'o'],[4,9,'1'],[3,9,'2'],[2,'o'],[1,'o']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "Asus4": [
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,2,'1'],[2,3,'2'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[2,3,'2'],[1,5,'4']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,'x'],[2,3,'1'],[1,'o']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,7,'3'],[4,7,'3'],[3,7,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'3'],[3,7,'4']], barres: [{fromString:2,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,9,'2'],[2,10,'3'],[1,10,'4']], barres: [{fromString:5,toString:4,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Fsus4": [
      { fingers: [[4,3,'3'],[3,3,'4']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,3,'4']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,5,'3'],[2,6,'4'],[1,6,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[4,10,'2'],[3,10,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,11,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Fsus2": [
      { fingers: [[3,5,'3'],[2,6,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,10,'3'],[3,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,13,'3'],[3,12,'2'],[2,13,'4'],[1,'x']], barres: [{fromString:5,toString:4,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F♯sus4": [
      { fingers: [[4,4,'3'],[3,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,4,'4']], barres: [{fromString:2,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,6,'2'],[2,7,'3'],[1,7,'4']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'1'],[3,6,'3'],[2,7,'4'],[1,7,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[4,11,'2'],[3,11,'3'],[2,12,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,12,'2'],[1,14,'4']], barres: [{fromString:4,toString:3,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "F♯sus2": [
      { fingers: [[6,2,'2'],[5,'x'],[4,'x'],[3,1,'1'],[2,2,'3'],[1,2,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[3,6,'3'],[2,7,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,11,'3'],[3,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,14,'3'],[3,13,'2'],[2,14,'4'],[1,'x']], barres: [{fromString:5,toString:4,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "Gsus4": [
      { fingers: [[6,3,'2'],[5,3,'3'],[4,'o'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'3'],[3,5,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'3'],[3,5,'4']], barres: [{fromString:2,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,7,'3'],[2,8,'4'],[1,8,'4']], barres: [{fromString:5,toString:4,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,12,'2'],[3,12,'3'],[2,13,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "Gsus2": [
      { fingers: [[6,3,'1'],[5,'o'],[4,'o'],[3,'o'],[2,3,'2'],[1,3,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[3,7,'3'],[2,8,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,10,'3'],[2,8,'2'],[1,10,'4']], barres: [{fromString:4,toString:3,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,12,'3'],[3,12,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "A♭sus4": [
      { fingers: [[6,'x'],[5,'x'],[2,2,'2'],[1,4,'4']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,6,'3'],[3,6,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'3'],[3,6,'4']], barres: [{fromString:2,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,8,'2'],[2,9,'3'],[1,9,'4']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'1'],[3,8,'3'],[2,9,'4'],[1,9,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[4,13,'2'],[3,13,'3'],[2,14,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "A♭sus2": [
      { fingers: [[6,4,'2'],[5,'x'],[4,'x'],[3,3,'1'],[2,4,'3'],[1,4,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[3,8,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,13,'3'],[3,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "B♭sus4": [
      { fingers: [[6,'x'],[3,3,'3'],[2,4,'4']], barres: [{fromString:5,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,4,'2'],[1,6,'4']], barres: [{fromString:4,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,8,'3'],[3,8,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,8,'2'],[4,8,'3'],[3,8,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,10,'2'],[2,11,'3'],[1,11,'4']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "B♭sus2": [
      { fingers: [[4,3,'3'],[3,3,'4']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,6,'3'],[3,5,'2'],[2,6,'4'],[1,'x']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,10,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,13,'3'],[2,11,'2'],[1,13,'4']], barres: [{fromString:4,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Bsus4": [
      { fingers: [[4,4,'2'],[3,4,'3'],[2,5,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,4,'3'],[2,5,'4']], barres: [{fromString:5,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,2,'1'],[4,4,'3'],[3,4,'4'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[2,5,'2'],[1,7,'4']], barres: [{fromString:4,toString:3,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,9,'3'],[3,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,9,'2'],[4,9,'3'],[3,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,11,'3'],[2,12,'4'],[1,12,'4']], barres: [{fromString:5,toString:4,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Bsus2": [
      { fingers: [[4,4,'3'],[3,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,7,'2'],[5,'x'],[4,'x'],[3,6,'1'],[2,7,'3'],[1,7,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[3,11,'3'],[2,12,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,14,'3'],[2,12,'2'],[1,14,'4']], barres: [{fromString:4,toString:3,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "D♭sus4": [
      { fingers: [[6,'x'],[5,4,'3'],[4,4,'4'],[3,1,'1'],[2,2,'2'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,6,'2'],[3,6,'3'],[2,7,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,6,'3'],[2,7,'4']], barres: [{fromString:5,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,11,'2'],[4,11,'3'],[3,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,11,'3'],[3,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "D♭sus2": [
      { fingers: [[4,6,'3'],[3,6,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[3,13,'3'],[2,14,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "E♭sus4": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,3,'3'],[2,4,'4'],[1,4,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,8,'2'],[3,8,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,8,'3'],[2,9,'4']], barres: [{fromString:5,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,9,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,13,'3'],[3,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,13,'2'],[4,13,'3'],[3,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "E♭sus2": [
      { fingers: [[3,3,'3'],[2,4,'4']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,8,'3'],[3,8,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,11,'3'],[3,10,'2'],[2,11,'4'],[1,'x']], barres: [{fromString:5,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Csus4": [
      { fingers: [[6,'x'],[5,3,'3'],[4,3,'4'],[3,'o']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,3,'2'],[4,3,'3'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'2'],[3,5,'3'],[2,6,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,5,'3'],[2,6,'4']], barres: [{fromString:5,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'2'],[5,8,'3'],[4,'x'],[3,'o'],[2,6,'1'],[1,8,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[5,10,'2'],[4,10,'3'],[3,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "Csus2": [
      { fingers: [[6,'x'],[5,3,'3'],[4,'o'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'3'],[3,5,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,3,'1'],[4,'o'],[3,'o'],[2,3,'2'],[1,3,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,8,'2'],[5,'x'],[4,'o'],[3,7,'1'],[2,8,'3'],[1,8,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Esus4": [
      { fingers: [[6,'o'],[5,'o'],[4,2,'1'],[3,2,'2'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[5,'o'],[4,2,'1'],[3,4,'3'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[3,4,'2'],[2,5,'3'],[1,5,'4']], barres: [{fromString:5,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,2,'2'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[4,9,'2'],[3,9,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,10,'2'],[1,'o']], barres: [{fromString:4,toString:3,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Esus2": [
      { fingers: [[3,4,'3'],[2,5,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'o'],[4,9,'3'],[3,9,'4']], barres: [{fromString:5,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,9,'1'],[4,9,'2'],[3,9,'3'],[2,'o'],[1,'o']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "D6": [
      { fingers: [[6,'x'],[5,5,'4'],[4,4,'2'],[3,4,'3'],[2,3,'1'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,9,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "E6": [
      { fingers: [[6,'o'],[3,4,'3'],[1,4,'4']], barres: [{fromString:5,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,7,'4'],[4,6,'2'],[3,6,'3'],[2,5,'1'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "G6": [
      { fingers: [[6,'x'],[3,7,'3'],[1,7,'4']], barres: [{fromString:5,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "A6": [
      { fingers: [[6,'x'],[5,12,'4'],[4,11,'2'],[3,11,'3'],[2,10,'1'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "F6": [
      { fingers: [[6,'x'],[3,5,'3'],[1,5,'4']], barres: [{fromString:5,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'4'],[4,7,'2'],[3,7,'3'],[2,6,'1'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "F♯6": [
      { fingers: [[6,'x'],[3,6,'3'],[1,6,'4']], barres: [{fromString:5,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "A♭6": [
      { fingers: [[6,'x'],[5,3,'3']], barres: [{fromString:4,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,8,'3'],[1,8,'4']], barres: [{fromString:5,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'4'],[4,10,'2'],[3,10,'3'],[2,9,'1'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "B♭6": [
      { fingers: [[6,6,'2'],[5,5,'1'],[4,'o'],[3,'o'],[2,6,'3'],[1,6,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "B6": [
      { fingers: [[6,'x'],[5,2,'3'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'1'],[5,'x'],[4,9,'3'],[3,8,'2'],[2,9,'4'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "D♭6": [
      { fingers: [[6,'x'],[5,4,'4'],[4,3,'2'],[3,3,'3'],[2,2,'1'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'4'],[5,8,'2'],[4,8,'3']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "E♭6": [
      { fingers: [[6,'x'],[5,6,'4'],[4,5,'2'],[3,5,'3'],[2,4,'1'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' }
    ],
    "Cm6": [
      { fingers: [[6,'x'],[5,3,'3'],[3,2,'2'],[1,3,'4']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,10,'2'],[4,10,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "Dm6": [
      { fingers: [[6,'x'],[5,5,'3'],[3,4,'2'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,5,'1'],[4,7,'3'],[3,'x'],[2,6,'2'],[1,7,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "Em6": [
      { fingers: [[6,'o'],[3,4,'3'],[1,3,'2']], barres: [{fromString:5,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,7,'3'],[3,6,'2'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'2'],[3,9,'3'],[2,8,'1'],[1,9,'4']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Gm6": [
      { fingers: [[5,5,'2'],[4,5,'3'],[2,5,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,7,'3'],[1,6,'2']], barres: [{fromString:5,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'3'],[3,9,'2'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Am6": [
      { fingers: [[5,7,'2'],[4,7,'3'],[2,7,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,9,'3'],[1,8,'2']], barres: [{fromString:5,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Fm6": [
      { fingers: [[6,1,'1'],[5,'x'],[4,'o'],[3,1,'2'],[2,1,'3'],[1,1,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[3,5,'3'],[1,4,'2']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'3'],[3,7,'2'],[1,8,'4']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'2'],[3,10,'3'],[2,9,'1'],[1,10,'4']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "F♯m6": [
      { fingers: [[6,'x'],[3,6,'3'],[1,5,'2']], barres: [{fromString:5,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'3'],[3,8,'2'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'2'],[4,11,'4'],[3,8,'1'],[2,10,'3'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "G♯m6": [
      { fingers: [[6,4,'2'],[5,'x'],[4,3,'1'],[3,4,'3'],[2,4,'4'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,6,'2'],[4,6,'3'],[2,6,'4']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[3,8,'3'],[1,7,'2']], barres: [{fromString:5,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'3'],[3,10,'2'],[1,11,'4']], barres: [{fromString:4,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "B♭m6": [
      { fingers: [[6,'x'],[5,4,'2'],[4,5,'3'],[3,3,'1'],[2,6,'4'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,8,'2'],[4,8,'3'],[2,8,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' }
    ],
    "Bm6": [
      { fingers: [[6,2,'2'],[5,2,'3'],[4,'o'],[3,1,'1'],[2,'o'],[1,2,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[3,4,'3'],[2,3,'1'],[1,4,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'2'],[5,'x'],[4,6,'1'],[3,7,'3'],[2,7,'4'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[5,9,'2'],[4,9,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "C♯m6": [
      { fingers: [[6,'x'],[5,4,'3'],[3,3,'2'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'2'],[3,6,'3'],[2,5,'1'],[1,6,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'2'],[5,'x'],[4,8,'1'],[3,9,'3'],[2,9,'4'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[5,11,'2'],[4,11,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "E♭m6": [
      { fingers: [[6,'x'],[3,3,'3'],[1,2,'2']], barres: [{fromString:5,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'3'],[3,5,'2'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'2'],[3,8,'3'],[2,7,'1'],[1,8,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[5,13,'2'],[4,13,'3'],[2,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "Dmaj9": [
      { fingers: [[6,'x'],[5,9,'2'],[4,'o'],[3,9,'3'],[2,7,'1'],[1,9,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "F♯maj9": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[3,3,'1'],[2,6,'4'],[1,4,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "Bmaj9": [
      { fingers: [[6,'x'],[5,'x'],[4,9,'2'],[3,8,'1'],[2,11,'4'],[1,9,'3']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "D♭maj9": [
      { fingers: [[6,'x'],[5,'x'],[4,11,'2'],[3,10,'1'],[2,13,'4'],[1,11,'3']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "C9": [
      { fingers: [[6,'x'],[5,'x'],[4,10,'2'],[3,9,'1'],[2,11,'4'],[1,10,'3']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "D9": [
      { fingers: [[6,'x'],[5,7,'1'],[4,'o'],[3,7,'2'],[2,7,'3'],[1,8,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "F9": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'2'],[3,2,'1'],[2,4,'4'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' }
    ],
    "F♯9": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[3,3,'1'],[2,5,'4'],[1,4,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "A♭9": [
      { fingers: [[6,'x'],[5,'x'],[4,6,'2'],[3,5,'1'],[2,7,'4'],[1,6,'3']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "B9": [
      { fingers: [[6,'x'],[5,'x'],[4,9,'2'],[3,8,'1'],[2,10,'4'],[1,9,'3']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "D♭9": [
      { fingers: [[6,9,'3'],[5,8,'1'],[4,9,'4'],[3,8,'2'],[2,'x'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'2'],[3,10,'1'],[2,12,'4'],[1,11,'3']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "E♭9": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,'o'],[2,2,'3'],[1,1,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,11,'3'],[5,10,'1'],[4,11,'4'],[3,10,'2'],[2,'x'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Cm9": [
      { fingers: [[6,'x'],[5,3,'1'],[4,'o'],[3,3,'2'],[2,4,'4'],[1,3,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,10,'3'],[1,10,'4']], barres: [{fromString:6,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "Dm9": [
      { fingers: [[6,1,'1'],[5,'o'],[4,'o'],[3,2,'3'],[2,1,'2'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'1'],[4,7,'4'],[3,5,'2'],[2,6,'3'],[1,'o']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[5,12,'3'],[1,12,'4']], barres: [{fromString:6,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "Em9": [
      { fingers: [[6,'o'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,2,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[5,2,'1'],[4,2,'2'],[3,'o'],[2,3,'4'],[1,2,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[4,12,'3'],[3,11,'2'],[2,12,'4']], barres: [{fromString:5,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Gm9": [
      { fingers: [[6,3,'2'],[5,'o'],[4,'o'],[3,3,'3'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'2'],[3,'o']], barres: [{fromString:2,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "Am9": [
      { fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,4,'4'],[2,1,'1'],[1,3,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[5,7,'3'],[1,7,'4']], barres: [{fromString:6,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,8,'1'],[5,'o'],[4,9,'3'],[3,'o'],[2,8,'2'],[1,'o']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Fm9": [
      { fingers: [[5,3,'3'],[1,3,'4']], barres: [{fromString:6,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,3,'1'],[4,3,'2'],[3,'o'],[2,4,'3'],[1,4,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "F♯m9": [
      { fingers: [[6,2,'2'],[5,'o'],[4,2,'3'],[3,1,'1'],[2,2,'4'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[5,4,'2'],[1,4,'3']], barres: [{fromString:6,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre6' }
    ],
    "A♭m9": [
      { fingers: [[6,4,'4'],[3,1,'2'],[2,'o'],[1,2,'3']], barres: [{fromString:5,toString:4,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,6,'3'],[1,6,'4']], barres: [{fromString:6,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre6' }
    ],
    "B♭m9": [
      { fingers: [[5,8,'3'],[1,8,'4']], barres: [{fromString:6,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,13,'2'],[4,11,'1'],[3,13,'3'],[2,13,'4'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "Bm9": [
      { fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,2,'2'],[2,2,'3'],[1,2,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[5,9,'3'],[1,9,'4']], barres: [{fromString:6,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "D♭m9": [
      { fingers: [[5,11,'3'],[1,11,'4']], barres: [{fromString:6,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "E♭m9": [
      { fingers: [[5,13,'3'],[1,13,'4']], barres: [{fromString:6,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "C7♭9": [
      { fingers: [[6,'x'],[5,3,'2'],[3,3,'3'],[1,3,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'3'],[5,7,'2'],[4,8,'4'],[3,6,'1'],[2,'x'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'3'],[3,9,'1'],[2,11,'4'],[1,9,'2']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "D7♭9": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,5,'4'],[2,4,'3'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'2'],[3,5,'3'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'2'],[4,'o'],[2,7,'4']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,10,'3'],[5,9,'2'],[4,10,'4'],[3,8,'1'],[2,'x'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "E7♭9": [
      { fingers: [[6,'o'],[5,2,'3'],[4,'o'],[3,1,'1'],[2,'o'],[1,1,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[5,5,'3'],[4,'o'],[2,6,'4']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,7,'2'],[3,7,'3'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,12,'3'],[5,11,'2'],[4,12,'4'],[3,10,'1'],[2,'x'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "G7♭9": [
      { fingers: [[6,3,'3'],[5,2,'2'],[4,'o'],[2,3,'4']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'2'],[2,6,'3']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'2'],[3,10,'3'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "A7♭9": [
      { fingers: [[6,'x'],[5,'o'],[3,3,'2'],[1,3,'3']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,7,'4'],[3,6,'2'],[1,6,'3']], barres: [{fromString:6,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'2'],[2,8,'3']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,12,'2'],[3,12,'3'],[1,12,'4']], barres: [{fromString:4,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "F7♭9": [
      { fingers: [[5,3,'4'],[3,2,'2'],[1,2,'3']], barres: [{fromString:6,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'2'],[2,4,'3']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'2'],[3,8,'3'],[1,8,'4']], barres: [{fromString:4,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,13,'3'],[5,12,'2'],[4,13,'4'],[3,11,'1'],[2,'x'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "F♯7♭9": [
      { fingers: [[6,2,'2'],[5,1,'1'],[4,2,'3'],[3,'o'],[2,2,'4'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[2,5,'3']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'2'],[3,9,'3'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,14,'3'],[5,13,'2'],[4,14,'4'],[3,12,'1'],[2,'x'],[1,'x']], barres: [], position: 12, hasBarre: false, kind: 'upper' }
    ],
    "A♭7♭9": [
      { fingers: [[6,'x'],[5,'o'],[1,2,'2']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'2'],[2,7,'3']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'2'],[3,11,'3'],[1,11,'4']], barres: [{fromString:4,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "B♭7♭9": [
      { fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,1,'2'],[2,'o'],[1,1,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,6,'3'],[5,5,'2'],[4,6,'4'],[3,4,'1'],[2,'x'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,13,'2'],[3,13,'3'],[1,13,'4']], barres: [{fromString:4,toString:2,fret:12}], position: 12, hasBarre: true, kind: 'barre5' }
    ],
    "B7♭9": [
      { fingers: [[6,'x'],[5,2,'2'],[3,2,'3'],[1,2,'4']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,7,'3'],[5,6,'2'],[4,7,'4'],[3,5,'1'],[2,'x'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'2'],[2,10,'3']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "D♭7♭9": [
      { fingers: [[6,'x'],[5,4,'2'],[3,4,'3'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,4,'1'],[4,'o'],[3,4,'2'],[2,6,'3'],[1,7,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'3'],[5,8,'2'],[4,9,'4'],[3,7,'1'],[2,'o'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "E♭7♭9": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'2'],[3,'o'],[2,2,'4'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'2'],[3,6,'3'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[4,8,'3'],[2,8,'4'],[1,'o']], barres: [{fromString:5,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'3'],[5,10,'2'],[4,11,'4'],[3,9,'1'],[2,'x'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "D/F#": [
      { fingers: [[5,5,'4'],[4,4,'3'],[2,3,'2']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[2,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,2,'1'],[2,3,'2'],[1,5,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' }
    ],
    "C/G": [
      { fingers: [[4,5,'2'],[3,5,'3'],[2,5,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'2'],[3,5,'3'],[2,5,'4'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[1,8,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "G/B": [
      { fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,'o'],[2,'o'],[1,3,'2']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,4,'3'],[2,'o'],[1,3,'2']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,4,'4'],[2,3,'2'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' }
    ],
    "F/E": [
      { fingers: [[6,'o'],[5,'o'],[4,3,'3'],[3,2,'2']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,3,'3'],[4,3,'4'],[3,2,'2']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'2'],[3,2,'3']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[3,5,'2'],[2,6,'4'],[1,5,'3']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "C/E": [
      { fingers: [[6,'o'],[5,3,'3'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'2'],[3,'o'],[2,1,'1'],[1,3,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "D/A": [
      { fingers: [[6,'x'],[5,'o'],[4,4,'3'],[2,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,4,'3'],[3,2,'1'],[2,3,'2'],[1,5,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'2'],[3,7,'3'],[2,7,'4'],[1,5,'1']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "A/E": [
      { fingers: [[6,'o'],[5,4,'3'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,4,'3'],[2,5,'4'],[1,5,'4']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,2,'2'],[2,2,'3'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' }
    ],
    "A/C#": [
      { fingers: [[6,'x'],[5,4,'3'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,4,'3'],[2,5,'4'],[1,5,'4']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,12,'4'],[4,11,'3'],[2,10,'2']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "E/G#": [
      { fingers: [[5,7,'4'],[4,6,'3'],[2,5,'2']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'3'],[2,5,'2']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'3'],[3,4,'1'],[2,5,'2'],[1,7,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' }
    ],
    "F/A": [
      { fingers: [[6,'x'],[5,'o'],[4,3,'1'],[3,5,'2'],[2,6,'4'],[1,5,'3']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'3'],[2,6,'2']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'3'],[3,5,'1'],[2,6,'2'],[1,8,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "G/D": [
      { fingers: [[6,'x'],[5,5,'3'],[4,5,'4'],[3,4,'2']], barres: [{fromString:2,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'2'],[2,'o'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'2']], barres: [{fromString:2,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "G/A": [
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,4,'2'],[2,'o'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,4,'2']], barres: [{fromString:2,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,5,'3'],[3,4,'2']], barres: [{fromString:2,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "Am/G": [
      { fingers: [[6,3,'4'],[5,'o'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'2'],[4,10,'3'],[3,9,'1'],[2,10,'4'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "Am/F#": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'4'],[3,2,'2'],[2,1,'1'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[5,3,'2'],[2,5,'4'],[1,5,'4']], barres: [{fromString:6,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre6' }
    ],
    "D/C": [
      { fingers: [[6,'x'],[5,3,'2'],[4,4,'4'],[2,3,'3']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'2'],[5,9,'3'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "C/B♭": [
      { fingers: [[6,'x'],[5,1,'1'],[4,2,'3'],[3,'o'],[2,1,'2'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,6,'2'],[5,7,'3'],[1,8,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "C/B": [
      { fingers: [[6,'x'],[5,2,'2'],[4,2,'3'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'2'],[5,7,'3'],[1,8,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "C/D": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,5,'3'],[2,5,'4'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[1,8,'4']], barres: [{fromString:5,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,9,'2']], barres: [{fromString:2,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "D♭/F": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[2,2,'2']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,1,'1'],[2,2,'2'],[1,4,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "D♭/A♭": [
      { fingers: [[6,'x'],[5,'x'],[4,6,'2'],[3,6,'3'],[2,6,'4'],[1,4,'1']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'3'],[4,11,'4'],[3,10,'2']], barres: [{fromString:2,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "D♭/C♭": [
      { fingers: [[6,'x'],[5,2,'2'],[4,3,'4'],[2,2,'3']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,7,'2'],[5,8,'3'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[3,10,'2']], barres: [{fromString:4,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "D♭/C": [
      { fingers: [[6,'x'],[5,3,'3'],[4,3,'4'],[2,2,'2']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'2'],[5,8,'3'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'2'],[3,10,'3']], barres: [{fromString:2,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "D♭/E♭": [
      { fingers: [[6,'x'],[5,'x'],[2,2,'2']], barres: [{fromString:4,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[1,9,'4']], barres: [{fromString:5,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,13,'2'],[2,14,'4'],[1,13,'3']], barres: [{fromString:6,toString:4,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "D/C♯": [
      { fingers: [[6,'x'],[5,4,'3'],[4,4,'4'],[2,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,9,'2'],[5,9,'3'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "D/E": [
      { fingers: [[6,'o'],[5,'o'],[4,4,'3'],[2,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,5,'4'],[4,4,'3'],[2,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,3,'2']], barres: [{fromString:4,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "E♭/G": [
      { fingers: [[5,6,'4'],[4,5,'3'],[2,4,'2']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'3'],[2,4,'2']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'3'],[3,3,'1'],[2,4,'2'],[1,6,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "E♭/B♭": [
      { fingers: [[6,'x'],[3,3,'2'],[2,4,'4'],[1,3,'3']], barres: [{fromString:5,toString:4,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'2'],[3,8,'3'],[2,8,'4'],[1,6,'1']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[1,11,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "E♭/D♭": [
      { fingers: [[6,'x'],[5,4,'2'],[4,5,'4'],[2,4,'3']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,9,'2'],[5,10,'3'],[1,11,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[3,12,'2']], barres: [{fromString:4,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "E♭/D": [
      { fingers: [[6,'x'],[5,5,'3'],[4,5,'4'],[2,4,'2']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[2,4,'2']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,8,'3'],[2,8,'4'],[1,6,'1']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,10,'2'],[5,10,'3'],[1,11,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "E♭/F": [
      { fingers: [[3,3,'2'],[2,4,'4'],[1,3,'3']], barres: [{fromString:6,toString:4,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,4,'2']], barres: [{fromString:4,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[1,11,'4']], barres: [{fromString:5,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[1,'x']], barres: [{fromString:5,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "E/B": [
      { fingers: [[6,'x'],[3,4,'2'],[2,5,'4'],[1,4,'3']], barres: [{fromString:5,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,9,'2'],[3,9,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'2'],[3,9,'3'],[2,9,'4'],[1,7,'1']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "E/D": [
      { fingers: [[6,'x'],[5,5,'2'],[4,6,'4'],[2,5,'3']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[2,5,'2']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,9,'3'],[2,9,'4'],[1,7,'1']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "E/D♯": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,11,'2'],[5,11,'3'],[1,12,'4']], barres: [{fromString:4,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "E/F♯": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'4'],[3,1,'1'],[2,'o'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[3,4,'2'],[2,5,'4'],[1,4,'3']], barres: [{fromString:6,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,5,'2']], barres: [{fromString:4,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "F/C": [
      { fingers: [[6,'x'],[3,5,'2'],[2,6,'4'],[1,5,'3']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,10,'2'],[3,10,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'2'],[3,10,'3'],[2,10,'4'],[1,8,'1']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "F/E♭": [
      { fingers: [[6,'x'],[5,6,'2'],[4,7,'4'],[2,6,'3']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'2'],[5,12,'3'],[1,13,'4']], barres: [{fromString:4,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F/G": [
      { fingers: [[3,5,'2'],[2,6,'4'],[1,5,'3']], barres: [{fromString:6,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,6,'2']], barres: [{fromString:4,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[1,13,'4']], barres: [{fromString:5,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F♯/A♯": [
      { fingers: [[5,9,'4'],[4,8,'3'],[2,7,'2']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'3'],[2,7,'2']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'3'],[3,6,'1'],[2,7,'2'],[1,9,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "F♯/C♯": [
      { fingers: [[6,'x'],[5,4,'3'],[4,4,'4'],[3,3,'2']], barres: [{fromString:2,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,11,'2'],[3,11,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'2'],[3,11,'3'],[2,11,'4'],[1,9,'1']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "F♯/E": [
      { fingers: [[6,'o'],[5,4,'3'],[4,4,'4'],[3,3,'2']], barres: [{fromString:2,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[3,3,'2']], barres: [{fromString:4,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[3,6,'2'],[2,7,'4'],[1,6,'3']], barres: [{fromString:5,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,9,'4'],[4,8,'3'],[2,7,'2']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "F♯/E♯": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'2'],[3,3,'3']], barres: [{fromString:2,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,13,'2'],[5,13,'3'],[1,14,'4']], barres: [{fromString:4,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "F♯/G♯": [
      { fingers: [[3,6,'2'],[2,7,'4'],[1,6,'3']], barres: [{fromString:6,toString:4,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,7,'2']], barres: [{fromString:4,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[1,14,'4']], barres: [{fromString:5,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[1,'x']], barres: [{fromString:5,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "G/F": [
      { fingers: [[6,1,'1'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,3,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,1,'1'],[5,2,'2'],[4,'o'],[3,4,'4'],[2,'o'],[1,3,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[3,4,'2']], barres: [{fromString:4,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'2'],[4,9,'4'],[2,8,'3']], barres: [{fromString:3,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "G/F♯": [
      { fingers: [[6,2,'1'],[5,2,'2'],[4,'o'],[3,'o'],[2,'o'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,2,'1'],[5,2,'2'],[4,'o'],[3,'o'],[2,3,'3'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,2,'1'],[5,2,'2'],[4,'o'],[3,4,'4'],[2,'o'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' }
    ],
    "A♭/C": [
      { fingers: [[6,'x'],[5,3,'3'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,3,'3'],[2,4,'4'],[1,4,'4']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,11,'4'],[4,10,'3'],[2,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "A♭/E♭": [
      { fingers: [[6,'x'],[5,'x'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'3'],[4,6,'4'],[3,5,'2']], barres: [{fromString:2,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,8,'2'],[2,9,'4'],[1,8,'3']], barres: [{fromString:5,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,13,'2'],[3,13,'3'],[2,13,'4']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "A♭/G♭": [
      { fingers: [[6,2,'2'],[5,3,'3'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[3,5,'2']], barres: [{fromString:4,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'2'],[4,10,'4'],[2,9,'3']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "A♭/G": [
      { fingers: [[6,3,'2'],[5,3,'3'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'2'],[3,5,'3']], barres: [{fromString:2,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'3'],[4,10,'4'],[2,9,'2']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "A♭/B♭": [
      { fingers: [[6,'x'],[1,4,'4']], barres: [{fromString:5,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,8,'2'],[2,9,'4'],[1,8,'3']], barres: [{fromString:6,toString:4,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,9,'2']], barres: [{fromString:4,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "A/G": [
      { fingers: [[6,3,'2'],[5,4,'3'],[1,5,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[3,6,'2']], barres: [{fromString:4,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "A/B": [
      { fingers: [[6,'x'],[1,5,'4']], barres: [{fromString:5,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,9,'2'],[2,10,'4'],[1,9,'3']], barres: [{fromString:6,toString:4,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,10,'2']], barres: [{fromString:4,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "B♭/D": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,3,'3'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'3'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,5,'3'],[2,6,'4'],[1,6,'4']], barres: [{fromString:4,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,3,'1'],[2,6,'4'],[1,6,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "B♭/F": [
      { fingers: [[4,3,'2'],[3,3,'3'],[2,3,'4']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'2'],[3,3,'3'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'3'],[4,8,'4'],[3,7,'2']], barres: [{fromString:2,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "B♭/A♭": [
      { fingers: [[6,4,'2'],[5,5,'3'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[3,7,'2']], barres: [{fromString:4,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'2'],[4,12,'4'],[2,11,'3']], barres: [{fromString:3,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "B♭/A": [
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,3,'3'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,3,'2'],[3,3,'3'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,5,'2'],[5,5,'3'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "B♭/C": [
      { fingers: [[6,'x'],[5,3,'2'],[4,'o'],[3,3,'3'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[1,6,'4']], barres: [{fromString:5,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,10,'2'],[2,11,'4'],[1,10,'3']], barres: [{fromString:6,toString:4,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,11,'2']], barres: [{fromString:4,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "B/D♯": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,4,'4'],[2,'o'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'3'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'3'],[2,7,'4'],[1,7,'4']], barres: [{fromString:4,toString:3,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,14,'4'],[4,13,'3'],[2,12,'2']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "B/F♯": [
      { fingers: [[4,4,'2'],[3,4,'3'],[2,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[3,4,'3'],[2,4,'4'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'3'],[4,9,'4'],[3,8,'2']], barres: [{fromString:2,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "B/A": [
      { fingers: [[6,'x'],[5,'o'],[4,4,'2'],[3,4,'3'],[2,4,'4'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,5,'2'],[5,6,'3'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "B/A♯": [
      { fingers: [[6,6,'2'],[5,6,'3'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,13,'3'],[4,13,'4'],[2,12,'2']], barres: [{fromString:3,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "B/C♯": [
      { fingers: [[6,'x'],[1,7,'4']], barres: [{fromString:5,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,11,'2'],[2,12,'4'],[1,11,'3']], barres: [{fromString:6,toString:4,fret:9}], position: 9, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[2,12,'2']], barres: [{fromString:4,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "Cm/E♭": [
      { fingers: [[6,'x'],[5,6,'2'],[2,8,'4'],[1,8,'4']], barres: [{fromString:4,toString:3,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'4'],[5,10,'2'],[4,10,'3']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Cm/G": [
      { fingers: [[4,5,'3'],[3,5,'4'],[2,4,'2']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'3'],[3,5,'4'],[2,4,'2'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'1'],[3,8,'4'],[2,8,'4'],[1,8,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,10,'3'],[4,10,'4']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Cm/B♭": [
      { fingers: [[6,6,'2'],[5,6,'3'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Cm/B": [
      { fingers: [[6,'x'],[5,'x'],[4,9,'2']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Cm/A": [
      { fingers: [[6,'x'],[5,'o'],[4,1,'1'],[3,'o'],[2,1,'2'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,5,'3'],[3,5,'4'],[2,4,'2'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,6,'2'],[2,8,'4'],[1,8,'4']], barres: [{fromString:6,toString:3,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'o'],[4,5,'1'],[3,8,'4'],[2,8,'4'],[1,8,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "C♯m/E": [
      { fingers: [[6,'x'],[5,'x'],[4,2,'2'],[3,1,'1'],[2,2,'3'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[4,6,'3'],[3,6,'4'],[2,5,'2']], barres: [{fromString:5,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,7,'2'],[2,9,'4'],[1,9,'4']], barres: [{fromString:4,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "C♯m/G♯": [
      { fingers: [[6,'x'],[5,'x'],[4,6,'3'],[3,6,'4'],[2,5,'2'],[1,4,'1']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'1'],[3,9,'4'],[2,9,'4'],[1,9,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,11,'3'],[4,11,'4']], barres: [{fromString:3,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "C♯m/B": [
      { fingers: [[6,'x'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,2,'4'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'2'],[5,7,'3'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "C♯m/B♯": [
      { fingers: [[6,'x'],[5,'x'],[4,10,'2']], barres: [{fromString:3,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "C♯m/A♯": [
      { fingers: [[5,7,'2'],[2,9,'4'],[1,9,'4']], barres: [{fromString:6,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'1'],[3,9,'2'],[2,9,'2'],[1,9,'2']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Dm/F": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,2,'2'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,13,'4'],[5,12,'2'],[4,12,'3']], barres: [{fromString:3,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Dm/A": [
      { fingers: [[6,'x'],[5,'o'],[4,3,'3'],[3,2,'2'],[2,3,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,7,'3'],[3,7,'4'],[2,6,'2']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'3'],[3,7,'4'],[2,6,'2'],[1,5,'1']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "Dm/C": [
      { fingers: [[6,'x'],[5,3,'2'],[4,3,'3'],[3,2,'1'],[2,3,'4'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,8,'2'],[5,8,'3'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Dm/C♯": [
      { fingers: [[6,'x'],[5,'x'],[4,11,'2']], barres: [{fromString:3,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Dm/B": [
      { fingers: [[5,8,'2'],[2,10,'4'],[1,10,'4']], barres: [{fromString:6,toString:3,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'1'],[3,10,'2'],[2,10,'2'],[1,10,'2']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "E♭m/G♭": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,3,'2'],[2,4,'4'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,14,'4'],[5,13,'2'],[4,13,'3']], barres: [{fromString:3,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "E♭m/B♭": [
      { fingers: [[6,'x'],[3,3,'3'],[2,4,'4'],[1,2,'2']], barres: [{fromString:5,toString:4,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'3'],[3,8,'4'],[2,7,'2'],[1,6,'1']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'1'],[3,11,'4'],[2,11,'4'],[1,11,'4']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "E♭m/D♭": [
      { fingers: [[6,'x'],[5,4,'3'],[4,'x'],[3,3,'2'],[2,4,'4'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'2'],[5,9,'3'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "E♭m/D": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,3,'2'],[2,4,'3'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,8,'3'],[2,7,'2'],[1,6,'1']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "E♭m/C": [
      { fingers: [[5,9,'2'],[2,11,'4'],[1,11,'4']], barres: [{fromString:6,toString:3,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'1'],[3,11,'2'],[2,11,'2'],[1,11,'2']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Em/G": [
      { fingers: [[6,3,'3'],[5,2,'1'],[4,2,'2'],[3,'o'],[2,'o'],[1,3,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,3,'3'],[5,2,'1'],[4,2,'2'],[3,4,'4'],[2,'o'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'3'],[3,4,'2'],[2,5,'4'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "Em/B": [
      { fingers: [[6,'x'],[5,2,'1'],[4,2,'2'],[3,'o'],[2,'o'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,2,'1'],[4,2,'2'],[3,4,'4'],[2,'o'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[3,4,'3'],[2,5,'4'],[1,3,'2']], barres: [{fromString:5,toString:4,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "Em/D": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'2'],[2,5,'3'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'2'],[4,5,'3'],[3,4,'1'],[2,5,'4'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,9,'3'],[2,8,'2'],[1,7,'1']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Em/D♯": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,'o'],[2,'o'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "Em/C♯": [
      { fingers: [[6,'x'],[5,4,'3'],[4,2,'1'],[3,'o'],[2,'o'],[1,3,'2']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,4,'3'],[4,2,'1'],[3,4,'4'],[2,'o'],[1,3,'2']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[5,10,'2'],[2,12,'4'],[1,12,'4']], barres: [{fromString:6,toString:3,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "Fm/A♭": [
      { fingers: [[6,4,'4'],[5,3,'2'],[4,3,'3']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'2'],[2,13,'4'],[1,13,'4']], barres: [{fromString:4,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Fm/C": [
      { fingers: [[6,'x'],[5,3,'2'],[4,3,'3'],[1,4,'4']], barres: [{fromString:3,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[3,5,'3'],[2,6,'4'],[1,4,'2']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,10,'3'],[3,10,'4'],[2,9,'2']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "Fm/E♭": [
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'3'],[4,'x'],[3,5,'2'],[2,6,'4'],[1,4,'1']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,11,'2'],[5,11,'3'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Fm/E": [
      { fingers: [[6,'o'],[5,3,'3'],[4,3,'4']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,3,'2'],[4,3,'3'],[1,4,'4']], barres: [{fromString:3,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'2']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[3,5,'3'],[2,6,'4'],[1,4,'2']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "Fm/D": [
      { fingers: [[6,'x'],[5,'x'],[4,'o']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,10,'3'],[2,9,'2'],[1,8,'1']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[5,11,'2'],[2,13,'4'],[1,13,'4']], barres: [{fromString:6,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "F♯m/A": [
      { fingers: [[6,5,'4'],[5,4,'2'],[4,4,'3']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,4,'3']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,4,'3'],[1,5,'4']], barres: [{fromString:3,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'o'],[4,4,'1'],[3,6,'3'],[2,7,'4'],[1,5,'2']], barres: [], position: 4, hasBarre: false, kind: 'upper' }
    ],
    "F♯m/C♯": [
      { fingers: [[6,'x'],[5,4,'3'],[4,4,'4']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,4,'2'],[4,4,'3'],[1,5,'4']], barres: [{fromString:3,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,11,'3'],[3,11,'4'],[2,10,'2']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "F♯m/E": [
      { fingers: [[6,'o'],[5,'o'],[4,4,'3']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,4,'3'],[4,4,'4']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,4,'2'],[4,4,'3'],[1,5,'4']], barres: [{fromString:3,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "F♯m/E♯": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'2']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "F♯m/D♯": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,2,'2'],[2,2,'2'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[5,12,'2'],[2,14,'4'],[1,14,'4']], barres: [{fromString:6,toString:3,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "Gm/B♭": [
      { fingers: [[6,6,'4'],[5,5,'2'],[4,5,'3']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,6,'4'],[5,5,'2'],[4,5,'3'],[1,'x']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'3'],[3,7,'2'],[2,8,'4'],[1,6,'1']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "Gm/D": [
      { fingers: [[6,'x'],[5,5,'3'],[4,5,'4']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,5,'2'],[4,5,'3'],[1,6,'4']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "Gm/F": [
      { fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,'o'],[2,3,'4'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,1,'1'],[5,1,'2'],[4,'o'],[3,'o'],[2,3,'4'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "Gm/F♯": [
      { fingers: [[6,2,'2'],[5,1,'1'],[4,'o'],[3,'o'],[2,3,'3'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'2']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'4'],[4,8,'2'],[3,7,'1'],[2,8,'3'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Gm/E": [
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,3,'2'],[2,3,'2'],[1,3,'2']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[5,5,'3'],[4,5,'4']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[5,5,'2'],[4,5,'3'],[1,6,'4']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[3,7,'3'],[2,8,'4'],[1,6,'2']], barres: [{fromString:5,toString:4,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "G♯m/B": [
      { fingers: [[6,'x'],[5,2,'2'],[2,4,'4'],[1,4,'4']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,7,'4'],[5,6,'2'],[4,6,'3']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'3'],[3,8,'2'],[2,9,'4'],[1,7,'1']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "G♯m/D♯": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,4,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,4,'4'],[2,4,'4'],[1,4,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'3'],[4,6,'4']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'2'],[4,6,'3'],[1,7,'4']], barres: [{fromString:3,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "G♯m/F♯": [
      { fingers: [[6,2,'2'],[5,2,'3'],[2,'x'],[1,'x']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'2'],[4,9,'3'],[3,8,'1'],[2,9,'4'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "G♯m/G": [
      { fingers: [[6,3,'4'],[5,2,'3'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'2']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "G♯m/E♯": [
      { fingers: [[5,2,'2'],[2,4,'4'],[1,4,'4']], barres: [{fromString:6,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,4,'2'],[2,4,'2'],[1,4,'2']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "Am/C": [
      { fingers: [[6,'x'],[5,3,'2'],[2,5,'4'],[1,5,'4']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'4'],[5,7,'2'],[4,7,'3']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "Am/E": [
      { fingers: [[6,'o'],[5,3,'4'],[4,2,'2'],[3,2,'3'],[2,1,'1'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[5,3,'2'],[2,5,'4'],[1,5,'4']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "Am/G♯": [
      { fingers: [[6,4,'3'],[5,3,'2'],[2,5,'4'],[1,'x']], barres: [{fromString:4,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'2']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "B♭m/D♭": [
      { fingers: [[6,'x'],[5,4,'2'],[2,6,'4'],[1,6,'4']], barres: [{fromString:4,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,9,'4'],[5,8,'2'],[4,8,'3']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'3'],[3,10,'2'],[2,11,'4'],[1,9,'1']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "B♭m/F": [
      { fingers: [[4,3,'3'],[3,3,'4'],[2,2,'2']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,3,'4'],[2,2,'2'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,6,'4'],[2,6,'4'],[1,6,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,8,'3'],[4,8,'4']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "B♭m/A♭": [
      { fingers: [[6,'x'],[5,'x']], barres: [{fromString:4,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'2'],[4,11,'3'],[3,10,'1'],[2,11,'4'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "B♭m/A": [
      { fingers: [[6,'x'],[5,'o'],[4,3,'3'],[3,3,'4'],[2,2,'2'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,3,'1'],[3,6,'4'],[2,6,'4'],[1,6,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "B♭m/G": [
      { fingers: [[5,4,'2'],[2,6,'4'],[1,6,'4']], barres: [{fromString:6,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,4,'2'],[2,6,'4'],[1,'x']], barres: [{fromString:6,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'1'],[3,6,'2'],[2,6,'2'],[1,6,'2']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "Bm/D": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'3'],[2,'o'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'3'],[2,3,'2'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'2'],[2,7,'4'],[1,7,'4']], barres: [{fromString:4,toString:3,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'1'],[2,7,'4'],[1,7,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' }
    ],
    "Bm/F♯": [
      { fingers: [[4,4,'3'],[3,4,'4'],[2,3,'2']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,4,'4'],[2,3,'2'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'1'],[3,7,'4'],[2,7,'4'],[1,7,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,9,'3'],[4,9,'4']], barres: [{fromString:3,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Bm/A": [
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,4,'3'],[2,3,'2'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,4,'3'],[3,4,'4'],[2,3,'2'],[1,2,'1']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,4,'1'],[3,7,'4'],[2,7,'4'],[1,7,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' }
    ],
    "Bm/A♯": [
      { fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,4,'4'],[2,'o'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "Bm/G♯": [
      { fingers: [[6,4,'2'],[5,'x'],[4,4,'3'],[3,4,'4'],[2,3,'1'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,5,'2'],[2,7,'4'],[1,7,'4']], barres: [{fromString:6,toString:3,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'1'],[3,7,'2'],[2,7,'2'],[1,7,'2']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "F♯11": [
      { fingers: [[6,2,'3'],[5,1,'1'],[4,2,'4'],[3,1,'2'],[2,'o'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "A11": [
      { fingers: [[6,5,'3'],[5,4,'2'],[4,'o'],[3,'o'],[2,'o'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' }
    ],
    "B♭11": [
      { fingers: [[6,6,'4'],[5,5,'2'],[4,'o'],[3,5,'3']], barres: [{fromString:2,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "Cm11": [
      { fingers: [[6,8,'3'],[4,8,'4'],[3,7,'2']], barres: [{fromString:5,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "D♭m11": [
      { fingers: [[6,'x'],[5,4,'2'],[3,4,'3']], barres: [{fromString:4,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,9,'3'],[4,9,'4'],[3,8,'2']], barres: [{fromString:5,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,12,'2'],[1,12,'3']], barres: [{fromString:4,toString:3,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "Dm11": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,'o']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,10,'3'],[4,10,'4'],[3,9,'2']], barres: [{fromString:5,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "E♭m11": [
      { fingers: [[6,'x'],[5,'x'],[2,2,'3'],[1,2,'4']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'3'],[4,11,'4'],[3,10,'2']], barres: [{fromString:5,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Em11": [
      { fingers: [[6,12,'3'],[4,12,'4'],[3,11,'2']], barres: [{fromString:5,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Fm11": [
      { fingers: [[6,'x'],[5,'x'],[2,4,'2'],[1,4,'3']], barres: [{fromString:4,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,13,'3'],[4,13,'4'],[3,12,'2']], barres: [{fromString:5,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "F♯m11": [
      { fingers: [[6,2,'2'],[5,'o'],[4,2,'3'],[3,1,'1'],[2,'o'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[2,5,'2'],[1,5,'3']], barres: [{fromString:4,toString:3,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "A♭m11": [
      { fingers: [[6,4,'3'],[4,4,'4'],[3,3,'2']], barres: [{fromString:5,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,7,'2'],[1,7,'3']], barres: [{fromString:4,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "Am11": [
      { fingers: [[6,5,'3'],[4,5,'4'],[3,4,'2']], barres: [{fromString:5,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "B♭m11": [
      { fingers: [[6,6,'3'],[4,6,'4'],[3,5,'2']], barres: [{fromString:5,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,9,'2'],[1,9,'3']], barres: [{fromString:4,toString:3,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Bm11": [
      { fingers: [[6,'x'],[5,2,'1'],[4,'o'],[3,2,'2'],[2,2,'3'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'3'],[4,7,'4'],[3,6,'2']], barres: [{fromString:5,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[2,10,'2'],[1,10,'3']], barres: [{fromString:4,toString:3,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Cmaj11": [
      { fingers: [[6,'x'],[3,'o'],[2,'o'],[1,'o']], barres: [{fromString:5,toString:4,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'3'],[5,7,'2'],[4,9,'4'],[3,'o'],[2,6,'1'],[1,'o']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[4,9,'2'],[3,9,'3']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "D♭maj11": [
      { fingers: [[3,5,'2'],[2,6,'3']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,10,'2'],[3,10,'3']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "Dmaj11": [
      { fingers: [[3,6,'2'],[2,7,'3']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,11,'2'],[3,11,'3']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "E♭maj11": [
      { fingers: [[3,7,'2'],[2,8,'3']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' },
      { fingers: [[4,12,'2'],[3,12,'3']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "Emaj11": [
      { fingers: [[6,'o'],[5,'o'],[4,1,'1'],[3,1,'2'],[2,'o'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'o'],[5,'o'],[4,6,'3'],[1,5,'2']], barres: [{fromString:3,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[3,8,'2'],[2,9,'3']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'o'],[5,11,'3'],[2,10,'2'],[1,11,'4']], barres: [{fromString:4,toString:3,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Fmaj11": [
      { fingers: [[4,2,'2'],[3,2,'3']], barres: [{fromString:6,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre6' },
      { fingers: [[3,9,'2'],[2,10,'3']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "F♯maj11": [
      { fingers: [[4,3,'2'],[3,3,'3']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,9,'2'],[4,8,'1'],[3,10,'4'],[2,'o'],[1,9,'3']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[3,10,'2'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre6' }
    ],
    "Gmaj11": [
      { fingers: [[6,3,'4'],[5,2,'2'],[4,'o'],[3,'o'],[2,1,'1'],[1,2,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,4,'2'],[3,4,'3']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' },
      { fingers: [[3,11,'2'],[2,12,'3']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "A♭maj11": [
      { fingers: [[6,4,'4'],[5,3,'3'],[4,1,'1'],[3,'o'],[2,2,'2'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[4,5,'2'],[3,5,'3']], barres: [{fromString:6,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[3,12,'2'],[2,13,'3']], barres: [{fromString:6,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre6' }
    ],
    "Amaj11": [
      { fingers: [[6,'x'],[5,'o'],[4,'o'],[3,1,'1'],[2,2,'2'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "B♭maj11": [
      { fingers: [[6,'x'],[3,2,'2'],[2,3,'3']], barres: [{fromString:5,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[4,7,'2'],[3,7,'3']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' }
    ],
    "Bmaj11": [
      { fingers: [[3,3,'2'],[2,4,'3']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' }
    ],
    "C(add11)": [
      { fingers: [[6,'x'],[5,3,'3'],[4,2,'2'],[3,'o']], barres: [{fromString:2,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,8,'4'],[5,7,'3'],[2,6,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "D♭(add11)": [
      { fingers: [[6,9,'4'],[5,8,'3'],[2,7,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "D(add11)": [
      { fingers: [[6,10,'4'],[5,9,'3'],[2,8,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "E♭(add11)": [
      { fingers: [[6,11,'4'],[5,10,'3'],[2,9,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "E(add11)": [
      { fingers: [[6,'o'],[2,5,'4'],[1,4,'3']], barres: [{fromString:5,toString:3,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'o'],[3,9,'3'],[2,9,'4']], barres: [{fromString:5,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "F(add11)": [
      { fingers: [[6,13,'4'],[5,12,'3'],[2,11,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "F♯(add11)": [
      { fingers: [[6,2,'1'],[5,4,'3'],[4,4,'4'],[3,3,'2'],[2,'o'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,14,'4'],[5,13,'3'],[2,12,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "G(add11)": [
      { fingers: [[6,3,'3'],[5,2,'2'],[4,'o'],[3,'o'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,3,'3'],[5,2,'2'],[4,'o'],[3,'o'],[2,1,'1'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,3,'3'],[5,2,'2'],[4,'o'],[3,4,'4'],[2,1,'1'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' }
    ],
    "A♭(add11)": [
      { fingers: [[6,4,'4'],[5,3,'3'],[2,2,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:1}], position: 1, hasBarre: true, kind: 'barre5' }
    ],
    "A(add11)": [
      { fingers: [[6,'x'],[5,'o'],[4,11,'3'],[3,9,'1'],[2,10,'2'],[1,10,'2']], barres: [], position: 9, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'o'],[4,12,'4'],[2,10,'2']], barres: [{fromString:3,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "B♭(add11)": [
      { fingers: [[6,6,'4'],[5,5,'3'],[2,4,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "B(add11)": [
      { fingers: [[6,7,'4'],[5,6,'3'],[2,5,'2'],[1,'x']], barres: [{fromString:4,toString:3,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "Dmaj13": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'3']], barres: [{fromString:2,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "E♭maj13": [
      { fingers: [[6,'x'],[5,3,'3'],[4,1,'1'],[3,'o'],[2,3,'4'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'4'],[4,5,'2'],[3,5,'3']], barres: [{fromString:2,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "Emaj13": [
      { fingers: [[6,'x'],[5,7,'4'],[4,6,'2'],[3,6,'3']], barres: [{fromString:2,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' }
    ],
    "Fmaj13": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'2'],[3,2,'1'],[2,3,'3'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,8,'4'],[4,7,'2'],[3,7,'3']], barres: [{fromString:2,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' }
    ],
    "F♯maj13": [
      { fingers: [[6,'x'],[5,9,'4'],[4,8,'2'],[3,8,'3']], barres: [{fromString:2,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "Gmaj13": [
      { fingers: [[6,'x'],[5,10,'4'],[4,9,'2'],[3,9,'3']], barres: [{fromString:2,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "A♭maj13": [
      { fingers: [[6,'x'],[5,11,'4'],[4,10,'2'],[3,10,'3']], barres: [{fromString:2,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Amaj13": [
      { fingers: [[6,'x'],[5,12,'4'],[4,11,'2'],[3,11,'3']], barres: [{fromString:2,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "B♭maj13": [
      { fingers: [[6,'x'],[5,13,'4'],[4,12,'2'],[3,12,'3']], barres: [{fromString:2,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Bmaj13": [
      { fingers: [[6,'x'],[5,14,'4'],[4,13,'2'],[3,13,'3']], barres: [{fromString:2,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "D13": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,4,'4'],[2,1,'1'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,10,'1'],[5,'x'],[4,10,'2'],[3,11,'3'],[2,12,'4'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "E13": [
      { fingers: [[6,'o'],[5,5,'1'],[4,6,'3'],[3,6,'4'],[2,5,'2'],[1,'o']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "F♯13": [
      { fingers: [[6,'x'],[5,9,'4'],[4,8,'2'],[3,8,'3'],[2,7,'1'],[1,'o']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Bm7♭5": [
      { fingers: [[6,7,'2'],[5,'x'],[4,7,'3'],[3,7,'4'],[2,6,'1'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[5,8,'2'],[4,9,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'1'],[3,10,'2'],[2,10,'2'],[1,10,'2']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "Caug": [
      { fingers: [[6,'x'],[5,3,'3'],[4,2,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,3,'1'],[4,6,'4'],[3,5,'2'],[2,5,'3'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,8,'4'],[5,7,'3'],[4,6,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'4'],[3,9,'2'],[2,9,'3'],[1,8,'1']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Cadd9": [
      { fingers: [[6,'x'],[5,3,'2'],[4,2,'1'],[3,'o'],[2,3,'3'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,3,'1'],[4,'o'],[3,'o'],[2,3,'3'],[1,'o']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,8,'2'],[5,7,'1'],[4,'o'],[3,'o'],[2,8,'3'],[1,'o']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'3'],[3,9,'2'],[2,8,'1'],[1,10,'4']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Gadd9": [
      { fingers: [[6,3,'2'],[5,'o'],[4,'o'],[3,2,'1'],[2,'o'],[1,3,'3']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,10,'3'],[4,9,'2'],[2,10,'4']], barres: [{fromString:3,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'2'],[4,9,'1'],[3,'o'],[2,10,'3'],[1,10,'4']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "Cm7♭5": [
      { fingers: [[6,'x'],[5,'x'],[3,5,'2'],[1,6,'4']], barres: [{fromString:4,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,9,'2'],[4,10,'3'],[2,11,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'1'],[3,11,'3'],[2,11,'3'],[1,11,'3']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "D♭m7♭5": [
      { fingers: [[6,'x'],[5,'x'],[3,6,'2'],[1,7,'4']], barres: [{fromString:4,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,9,'2'],[5,'x'],[4,9,'3'],[3,9,'4'],[2,8,'1'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'1'],[3,12,'2'],[2,12,'2'],[1,12,'2']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "Dm7♭5": [
      { fingers: [[6,'x'],[5,'x'],[4,'o']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,5,'3'],[3,5,'4'],[1,4,'2']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'1'],[4,'o'],[3,10,'4'],[2,9,'3'],[1,8,'2']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "E♭m7♭5": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,2,'2'],[2,2,'2'],[1,2,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[3,8,'2'],[1,9,'4']], barres: [{fromString:4,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'2'],[5,'x'],[4,11,'3'],[3,11,'4'],[2,10,'1'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Em7♭5": [
      { fingers: [[6,'x'],[5,'x'],[3,9,'2'],[1,10,'4']], barres: [{fromString:4,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,12,'2'],[5,'x'],[4,12,'3'],[3,12,'4'],[2,11,'1'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "Fm7♭5": [
      { fingers: [[6,1,'1'],[5,'x'],[4,1,'2'],[3,1,'3'],[2,'o'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,4,'2'],[2,4,'2'],[1,4,'2']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,13,'2'],[5,11,'1'],[4,13,'3'],[3,13,'4'],[2,'o'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "F♯m7♭5": [
      { fingers: [[6,2,'2'],[5,'o'],[4,2,'3'],[3,2,'4'],[2,1,'1'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'1'],[3,5,'2'],[2,5,'2'],[1,5,'2']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[3,11,'2'],[1,12,'4']], barres: [{fromString:4,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Gm7♭5": [
      { fingers: [[6,3,'3'],[5,'x'],[4,'x'],[3,3,'4'],[2,2,'2'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,3,'2'],[5,'x'],[4,3,'3'],[3,3,'4'],[2,2,'1'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'1'],[3,6,'2'],[2,6,'2'],[1,6,'2']], barres: [], position: 5, hasBarre: false, kind: 'upper' }
    ],
    "A♭m7♭5": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,1,'1'],[2,'o'],[1,2,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,4,'2'],[5,'x'],[4,4,'3'],[3,4,'4'],[2,3,'1'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'1'],[3,7,'2'],[2,7,'2'],[1,7,'2']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "Am7♭5": [
      { fingers: [[6,'x'],[5,'o'],[4,1,'2'],[3,'o'],[2,1,'3'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,5,'2'],[5,'x'],[4,5,'3'],[3,5,'4'],[2,4,'1'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[5,6,'2'],[4,7,'3'],[2,8,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'1'],[3,8,'2'],[2,8,'2'],[1,8,'2']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "B♭m7♭5": [
      { fingers: [[6,'x'],[5,'x'],[3,3,'2'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,6,'2'],[5,'x'],[4,6,'3'],[3,6,'4'],[2,5,'1'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'1'],[3,9,'2'],[2,9,'2'],[1,9,'2']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "D♭add9": [
      { fingers: [[6,'x'],[5,4,'3'],[4,3,'2'],[2,4,'4']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,4,'2'],[4,3,'1'],[3,'x'],[2,4,'3'],[1,4,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'3'],[5,8,'1'],[4,'x'],[3,8,'2'],[2,9,'4'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'3'],[3,10,'2'],[2,9,'1'],[1,11,'4']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "Dadd9": [
      { fingers: [[6,'x'],[5,5,'3'],[4,4,'2'],[2,5,'4']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,5,'1'],[4,7,'2'],[3,7,'3'],[2,7,'4'],[1,'o']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,12,'3'],[3,11,'2'],[2,10,'1'],[1,12,'4']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "E♭add9": [
      { fingers: [[6,'x'],[5,6,'3'],[4,5,'2'],[2,6,'4']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,6,'2'],[4,5,'1'],[3,'o'],[2,6,'3'],[1,6,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,11,'3'],[5,10,'1'],[4,'x'],[3,10,'2'],[2,11,'4'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,13,'3'],[3,12,'2'],[2,11,'1'],[1,13,'4']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "Eadd9": [
      { fingers: [[6,'o'],[5,2,'2'],[4,2,'3'],[3,1,'1'],[2,'o'],[1,2,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,7,'3'],[4,6,'2'],[2,7,'4']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,7,'2'],[4,6,'1'],[3,'x'],[2,7,'3'],[1,7,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,14,'3'],[3,13,'2'],[2,12,'1'],[1,14,'4']], barres: [], position: 12, hasBarre: false, kind: 'upper' }
    ],
    "Fadd9": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[3,2,'2'],[2,1,'1'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,8,'3'],[4,7,'2'],[2,8,'4']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'2'],[4,7,'1'],[3,'o'],[2,8,'3'],[1,8,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "F♯add9": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,3,'2'],[2,2,'1'],[1,4,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,9,'3'],[4,8,'2'],[2,9,'4']], barres: [{fromString:3,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'2'],[4,8,'1'],[3,'x'],[2,9,'3'],[1,9,'4']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "A♭add9": [
      { fingers: [[6,4,'3'],[5,3,'1'],[4,'x'],[3,3,'2'],[2,4,'4'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'3'],[3,5,'2'],[2,4,'1'],[1,6,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,11,'3'],[4,10,'2'],[2,11,'4']], barres: [{fromString:3,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'2'],[4,10,'1'],[3,'x'],[2,11,'3'],[1,11,'4']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Aadd9": [
      { fingers: [[6,'x'],[5,'o'],[4,2,'1'],[3,4,'3'],[2,2,'2'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'3'],[3,6,'2'],[2,5,'1'],[1,7,'4']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,12,'3'],[4,11,'2'],[2,12,'4']], barres: [{fromString:3,toString:1,fret:9}], position: 9, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,12,'2'],[4,11,'1'],[3,'x'],[2,12,'3'],[1,12,'4']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "B♭add9": [
      { fingers: [[6,'x'],[5,1,'1'],[4,'o'],[3,3,'4'],[2,1,'2'],[1,1,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'3'],[3,7,'2'],[2,6,'1'],[1,8,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,13,'3'],[4,12,'2'],[2,13,'4']], barres: [{fromString:3,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Badd9": [
      { fingers: [[6,'x'],[5,2,'2'],[4,1,'1'],[3,'x'],[2,2,'3'],[1,2,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'3'],[3,8,'2'],[2,7,'1'],[1,9,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,14,'3'],[4,13,'2'],[2,14,'4']], barres: [{fromString:3,toString:1,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "Cm(add9)": [
      { fingers: [[6,'x'],[5,3,'2'],[4,1,'1'],[3,'o'],[2,3,'3'],[1,3,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,3,'1'],[4,'o'],[3,5,'4'],[2,4,'3'],[1,3,'2']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,10,'3'],[1,10,'4']], barres: [{fromString:3,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "D♭m(add9)": [
      { fingers: [[6,'x'],[5,4,'3'],[4,2,'2'],[3,1,'1'],[2,4,'4'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,4,'1'],[4,6,'3'],[3,6,'4'],[2,4,'2'],[1,'o']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,9,'3'],[5,7,'1'],[4,'x'],[3,8,'2'],[2,9,'4'],[1,'o']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,11,'3'],[1,11,'4']], barres: [{fromString:3,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Dm(add9)": [
      { fingers: [[6,'x'],[5,5,'4'],[4,3,'2'],[3,2,'1'],[2,3,'3'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'3'],[4,3,'2'],[3,2,'1'],[2,5,'4'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,5,'1'],[4,7,'3'],[3,7,'4'],[2,6,'2'],[1,'o']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,12,'3'],[1,12,'4']], barres: [{fromString:3,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "E♭m(add9)": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[3,3,'2'],[2,4,'4'],[1,1,'1']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'3'],[4,4,'2'],[3,3,'1'],[2,6,'4'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'2'],[4,4,'1'],[3,'x'],[2,6,'3'],[1,6,'4']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,13,'3'],[1,13,'4']], barres: [{fromString:3,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "Fm(add9)": [
      { fingers: [[6,'x'],[5,'x'],[4,3,'3'],[1,3,'4']], barres: [{fromString:3,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'3'],[4,6,'2'],[3,5,'1'],[2,8,'4'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,8,'3'],[4,6,'1'],[3,'o'],[2,6,'2'],[1,8,'4']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,8,'1'],[4,10,'4'],[3,'o'],[2,9,'3'],[1,8,'2']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "F♯m(add9)": [
      { fingers: [[5,4,'2'],[4,4,'3'],[1,4,'4']], barres: [{fromString:6,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,4,'3'],[1,4,'4']], barres: [{fromString:3,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'3'],[4,7,'2'],[3,6,'1'],[2,9,'4'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,9,'2'],[4,7,'1'],[3,'x'],[2,9,'3'],[1,9,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Gm(add9)": [
      { fingers: [[6,'x'],[5,'x'],[4,5,'3'],[1,5,'4']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'3'],[4,8,'2'],[3,7,'1'],[2,10,'4'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "A♭m(add9)": [
      { fingers: [[6,4,'3'],[5,2,'1'],[4,'x'],[3,3,'2'],[2,4,'4'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[5,6,'2'],[4,6,'3'],[1,6,'4']], barres: [{fromString:6,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'3'],[1,6,'4']], barres: [{fromString:3,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'3'],[4,9,'2'],[3,8,'1'],[2,11,'4'],[1,'x']], barres: [], position: 8, hasBarre: false, kind: 'upper' }
    ],
    "Am(add9)": [
      { fingers: [[6,'x'],[5,'o'],[4,2,'2'],[3,4,'4'],[2,1,'1'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'3'],[1,7,'4']], barres: [{fromString:3,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'1'],[3,9,'3'],[2,'o'],[1,8,'2']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,12,'3'],[4,10,'2'],[3,9,'1'],[2,12,'4'],[1,'x']], barres: [], position: 9, hasBarre: false, kind: 'upper' }
    ],
    "B♭m(add9)": [
      { fingers: [[6,'x'],[5,4,'4'],[4,3,'2'],[3,3,'3'],[2,1,'1'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,6,'3'],[5,4,'1'],[4,'x'],[3,5,'2'],[2,6,'4'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'3'],[1,8,'4']], barres: [{fromString:3,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,13,'3'],[4,11,'2'],[3,10,'1'],[2,13,'4'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Bm(add9)": [
      { fingers: [[6,'x'],[5,5,'4'],[4,4,'2'],[3,4,'3'],[2,2,'1'],[1,'x']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'3'],[5,5,'1'],[4,'o'],[3,6,'2'],[2,7,'4'],[1,'x']], barres: [], position: 5, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,9,'3'],[1,9,'4']], barres: [{fromString:3,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,14,'3'],[4,12,'2'],[3,11,'1'],[2,14,'4'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "Cdim7": [
      { fingers: [[6,'x'],[5,'x'],[4,1,'1'],[3,2,'3'],[2,1,'2'],[1,2,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,3,'2'],[4,4,'3'],[2,4,'4']], barres: [{fromString:3,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre5' }
    ],
    "D♭dim7": [
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,3,'3'],[2,2,'2'],[1,3,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,4,'2'],[4,5,'3'],[2,5,'4']], barres: [{fromString:3,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre5' }
    ],
    "Ddim7": [
      { fingers: [[6,'x'],[5,5,'2'],[4,6,'3'],[2,6,'4']], barres: [{fromString:3,toString:1,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'2'],[4,'o'],[3,10,'4'],[2,9,'3'],[1,7,'1']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[5,11,'2'],[4,12,'3'],[2,12,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "E♭dim7": [
      { fingers: [[6,'x'],[5,6,'2'],[4,7,'3'],[2,7,'4']], barres: [{fromString:3,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,7,'1'],[3,8,'3'],[2,7,'2'],[1,8,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "Edim7": [
      { fingers: [[6,'o'],[5,1,'1'],[4,2,'2'],[3,'o'],[2,2,'3'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,7,'2'],[4,8,'3'],[3,6,'1'],[2,8,'4'],[1,'x']], barres: [], position: 6, hasBarre: false, kind: 'upper' }
    ],
    "Fdim7": [
      { fingers: [[6,1,'1'],[5,'x'],[4,'o'],[3,1,'2'],[2,'o'],[1,1,'3']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[5,8,'2'],[4,9,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "F♯dim7": [
      { fingers: [[5,3,'2'],[4,4,'3'],[2,4,'4']], barres: [{fromString:6,toString:1,fret:2}], position: 2, hasBarre: true, kind: 'barre6' },
      { fingers: [[5,9,'2'],[4,10,'3'],[2,10,'4']], barres: [{fromString:6,toString:1,fret:8}], position: 8, hasBarre: true, kind: 'barre6' }
    ],
    "Gdim7": [
      { fingers: [[6,3,'3'],[5,1,'1'],[4,'x'],[3,3,'4'],[2,2,'2'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,3,'3'],[5,'x'],[4,2,'1'],[3,3,'4'],[2,2,'2'],[1,'o']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[5,4,'2'],[4,5,'3'],[2,5,'4']], barres: [{fromString:6,toString:1,fret:3}], position: 3, hasBarre: true, kind: 'barre6' }
    ],
    "A♭dim7": [
      { fingers: [[6,'x'],[5,'x'],[4,'o'],[3,1,'1'],[2,'o'],[1,1,'2']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,4,'2'],[5,'x'],[3,4,'3'],[1,4,'4']], barres: [{fromString:4,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[5,11,'2'],[4,12,'3'],[2,12,'4']], barres: [{fromString:6,toString:1,fret:10}], position: 10, hasBarre: true, kind: 'barre6' }
    ],
    "Adim7": [
      { fingers: [[6,'x'],[5,'o'],[4,1,'1'],[3,2,'3'],[2,1,'2'],[1,2,'4']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[5,6,'2'],[4,7,'3'],[2,7,'4']], barres: [{fromString:6,toString:1,fret:5}], position: 5, hasBarre: true, kind: 'barre6' },
      { fingers: [[6,'x'],[5,'o'],[4,7,'1'],[3,8,'3'],[2,7,'2'],[1,8,'4']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
    "B♭dim7": [
      { fingers: [[6,'x'],[5,1,'1'],[4,2,'2'],[3,'o'],[2,2,'3'],[1,'o']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,2,'1'],[3,3,'3'],[2,2,'2'],[1,3,'4']], barres: [], position: 2, hasBarre: false, kind: 'upper' },
      { fingers: [[5,7,'2'],[4,8,'3'],[2,8,'4']], barres: [{fromString:6,toString:1,fret:6}], position: 6, hasBarre: true, kind: 'barre6' }
    ],
    "Bdim7": [
      { fingers: [[6,'x'],[5,2,'2'],[4,3,'3'],[2,3,'4']], barres: [{fromString:3,toString:1,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,3,'1'],[3,4,'3'],[2,3,'2'],[1,4,'4']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[5,8,'2'],[4,9,'3'],[2,9,'4']], barres: [{fromString:6,toString:1,fret:7}], position: 7, hasBarre: true, kind: 'barre6' }
    ],
    "Eaug": [
      { fingers: [[6,'x'],[5,7,'3'],[4,6,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,7,'3'],[4,10,'2'],[3,9,'1'],[2,9,'1'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' },
      { fingers: [[6,12,'4'],[5,11,'3'],[4,10,'2'],[1,'o']], barres: [{fromString:3,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "Aaug": [
      { fingers: [[6,5,'4'],[5,4,'3'],[4,3,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:2}], position: 2, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,12,'3'],[4,11,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "Daug": [
      { fingers: [[6,'x'],[5,5,'3'],[4,4,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,10,'4'],[5,9,'3'],[4,8,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,10,'1'],[5,'x'],[4,12,'4'],[3,11,'2'],[2,11,'3'],[1,'x']], barres: [], position: 10, hasBarre: false, kind: 'upper' }
    ],
    "Gaug": [
      { fingers: [[6,3,'3'],[5,2,'2'],[4,1,'1'],[3,'o'],[2,'o'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,3,'1'],[5,'x'],[4,5,'4'],[3,4,'2'],[2,4,'3'],[1,'x']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,10,'3'],[4,9,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' }
    ],
    "Faug": [
      { fingers: [[6,'x'],[5,8,'3'],[4,7,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,8,'1'],[4,'x'],[3,10,'3'],[2,10,'4'],[1,9,'2']], barres: [], position: 8, hasBarre: false, kind: 'upper' },
      { fingers: [[6,13,'4'],[5,12,'3'],[4,11,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:10}], position: 10, hasBarre: true, kind: 'barre5' }
    ],
    "D♭aug": [
      { fingers: [[6,9,'4'],[5,8,'3'],[4,7,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:6}], position: 6, hasBarre: true, kind: 'barre5' }
    ],
    "E♭aug": [
      { fingers: [[6,'x'],[5,'x'],[4,5,'4'],[3,4,'2'],[2,4,'3'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,6,'3'],[4,5,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:4}], position: 4, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'4'],[5,10,'3'],[4,9,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:8}], position: 8, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,11,'1'],[5,'x'],[4,13,'4'],[3,12,'2'],[2,12,'3'],[1,'x']], barres: [], position: 11, hasBarre: false, kind: 'upper' }
    ],
    "F♯aug": [
      { fingers: [[6,'x'],[5,'x'],[4,4,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,9,'3'],[4,8,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,14,'4'],[5,13,'3'],[4,12,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:11}], position: 11, hasBarre: true, kind: 'barre5' }
    ],
    "A♭aug": [
      { fingers: [[6,4,'4'],[5,3,'3'],[4,2,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:1}], position: 1, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,4,'1'],[5,'x'],[4,6,'4'],[3,5,'2'],[2,5,'3'],[1,'x']], barres: [], position: 4, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,6,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:5}], position: 5, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,11,'3'],[4,10,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:9}], position: 9, hasBarre: true, kind: 'barre5' }
    ],
    "B♭aug": [
      { fingers: [[6,'x'],[5,1,'1'],[4,4,'4'],[3,3,'2'],[2,3,'3'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,6,'4'],[5,5,'3'],[4,4,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:3}], position: 3, hasBarre: true, kind: 'barre5' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'4'],[3,7,'2'],[2,7,'3'],[1,6,'1']], barres: [], position: 6, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,8,'2'],[1,'x']], barres: [{fromString:3,toString:2,fret:7}], position: 7, hasBarre: true, kind: 'barre5' }
    ],
    "Baug": [
      { fingers: [[6,'x'],[5,2,'2'],[4,1,'1'],[3,'o'],[2,'o'],[1,'x']], barres: [], position: 1, hasBarre: false, kind: 'upper' },
      { fingers: [[6,'x'],[5,'x'],[4,5,'4'],[3,4,'2'],[2,4,'3'],[1,3,'1']], barres: [], position: 3, hasBarre: false, kind: 'upper' },
      { fingers: [[6,7,'1'],[5,'x'],[4,9,'4'],[3,8,'2'],[2,8,'3'],[1,'x']], barres: [], position: 7, hasBarre: false, kind: 'upper' }
    ],
  };
  chords.forEach(function (chord) {
    if (extra[chord.name]) chord.alternatePositions = (chord.alternatePositions || []).concat(extra[chord.name]);
  });
})((typeof window !== 'undefined' ? window : module.exports).CHORDS);
// <<< GENERADO posiciones

/* Los bundlers del navegador también ven `window`: exportar igualmente. */
if (typeof module !== 'undefined' && module.exports && typeof window !== 'undefined') module.exports.CHORDS = window.CHORDS;
