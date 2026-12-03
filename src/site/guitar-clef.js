// Shared by the editor adapter ("I" handoff) and the Space player of the score pages.
// Guitar sounds an octave below the treble staff. MusicXML, Verovio and Partitura's guitar clef all write sounding
// pitches under the octave-down G clef. The published scores come two ways: with that clef and sounding pitches
// (Sor, Carcassi's progressive pieces), or with a plain G clef and the notation staff written an octave up, as
// guitar music is printed (Sagreras, Giuliani, Barrios...). Hand the latter over with the octave-down clef and
// that staff one octave lower so it reads as in the PDF; the TAB staff already sounds where it should.
export function guitarClef(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) return xml;
  const text = (node, tag) => node.getElementsByTagName(tag)[0]?.textContent.trim();
  const clefs = [...doc.getElementsByTagName('clef')].filter((clef) => (clef.getAttribute('number') || '1') === '1');
  const plainTreble = (clef) => text(clef, 'sign') === 'G' && text(clef, 'line') === '2' && !clef.getElementsByTagName('clef-octave-change').length;
  if (!clefs.length || !plainTreble(clefs[0])) return xml;
  clefs.filter(plainTreble).forEach((clef) => {
    const change = doc.createElement('clef-octave-change');
    change.textContent = '-1';
    clef.appendChild(change);
  });
  [...doc.getElementsByTagName('note')].forEach((note) => {
    const staff = text(note, 'staff');
    if (staff && staff !== '1') return;
    const octave = note.getElementsByTagName('pitch')[0]?.getElementsByTagName('octave')[0]
      || note.getElementsByTagName('rest')[0]?.getElementsByTagName('display-octave')[0];
    if (octave) octave.textContent = String(parseInt(octave.textContent, 10) - 1);
  });
  return new XMLSerializer().serializeToString(doc);
}
