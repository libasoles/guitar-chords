// Some published sources keep invisible rests (print-object="no") as spacers whose length is not their written
// type (e.g. a "16th" lasting 1/6 of a beat next to triplets). Partitura imports a rest by its type and ignores
// <duration>, so each spacer grew to a full 16th and everything after it played late. Rewrite every spacer so its
// type (plus a 3:2 time-modification when needed) really lasts its <duration>. Used by the Space player only; the
// score pages show the PDFs, not this file.
const SIZES = { half: 48, quarter: 24, eighth: 12, '16th': 6, '32nd': 3 }; // 24 divisions per quarter, as Partitura

function setChild(doc, note, tag, value, before) {
  let node = note.getElementsByTagName(tag)[0];
  if (!node) {
    node = doc.createElement(tag);
    const next = before.map((name) => note.getElementsByTagName(name)[0]).find(Boolean);
    note.insertBefore(node, next || null);
  }
  node.textContent = value;
}

export function withoutSpacers(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) return xml;
  const divisions = parseInt(doc.getElementsByTagName('divisions')[0]?.textContent, 10);
  const spacers = [...doc.getElementsByTagName('note')].filter((note) =>
    note.getAttribute('print-object') === 'no' && note.getElementsByTagName('rest').length);
  if (!divisions || !spacers.length) return xml;
  spacers.forEach((note) => {
    const duration = parseInt(note.getElementsByTagName('duration')[0]?.textContent, 10);
    if (!duration) return;
    const size = duration * 24 / divisions;
    const plain = Object.keys(SIZES).find((type) => SIZES[type] === size);
    const triplet = Object.keys(SIZES).find((type) => SIZES[type] * 2 / 3 === size);
    const type = plain || triplet;
    if (!type) return;
    [...note.getElementsByTagName('dot')].forEach((dot) => dot.remove());
    [...note.getElementsByTagName('time-modification')].forEach((mod) => mod.remove());
    setChild(doc, note, 'type', type, ['time-modification', 'stem', 'notehead', 'staff', 'beam', 'notations']);
    if (!plain) {
      const mod = doc.createElement('time-modification');
      mod.innerHTML = '<actual-notes>3</actual-notes><normal-notes>2</normal-notes>';
      note.insertBefore(mod, ['stem', 'notehead', 'staff', 'beam', 'notations'].map((name) => note.getElementsByTagName(name)[0]).find(Boolean) || null);
    }
  });
  return new XMLSerializer().serializeToString(doc);
}
