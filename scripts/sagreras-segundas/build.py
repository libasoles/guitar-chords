"""Segundas lecciones de guitarra de Sagreras: del MusicXML a PDF y vistas del sitio.

    python scripts/sagreras-segundas/build.py N [N ...]   # sources/NN.musicxml (ver transcribe.py) -> downloads/ + vistas

Las rutinas de grabado son las de las primeras lecciones (scripts/sagreras/build.py). La TAB no la calcula el motor:
cada columna lleva la cuerda y el traste que la fuente trae en <technical> (la TAB de la edicion de Marieh).
"""
import importlib.util
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'carcassi-preludios'))
sys.path.insert(0, os.path.join(ROOT, 'backend', 'engine'))

import extract  # noqa: E402  (rutinas de grabado compartidas con los preludios)

_spec = importlib.util.spec_from_file_location('sagreras_build', os.path.join(ROOT, 'scripts', 'sagreras', 'build.py'))
book1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(book1)

AUTHOR = book1.AUTHOR
EDITION_URL = 'https://imslp.org/wiki/Las_lecciones_de_guitarra_(Sagreras,_Julio_Salvador)'
FOOTER_LINES = [[('Con modificaciones a partir de', None)],
                [('Marieh', EDITION_URL), (' · ', None),
                 ('CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0/')]]
SOURCES = os.path.join(HERE, 'sources')
OUT_DIR = os.path.join(ROOT, 'downloads', 'sagreras-segundas-lecciones')
PREVIEW_DIR = os.path.join(ROOT, 'src', 'site', 'articles', 'sagreras-segundas-lecciones')
PREFIX = 'second-lesson-'  # distinto del libro 1: el fingerprinting renombra los assets por nombre de archivo
PER_ROW = {}
PDF_OVERRIDES = {}
SCALES = book1.SCALES
DROP_D = {44}  # 6.a en re (ver transcribe.py)
FOOTER_MARGIN = 200  # decimas de mm, como las opciones de Verovio


def select():
    extract.EDITION = 'sagreras-segundas'
    extract.OUT_DIR = OUT_DIR
    extract.PREVIEW_DIR = PREVIEW_DIR
    extract.PAGES_DIR = os.path.join(PREVIEW_DIR, 'full')
    extract.SCORE_PREFIX = PREFIX
    extract.PDF_OVERRIDES = PDF_OVERRIDES


def title_of(number):
    return f'Lesson {number}'


def file_base(number):
    return f'Lesson {number:02d} - {AUTHOR}'


STEPS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def source_cells(source):
    """{(compas, inicio, altura escrita): [(cuerda 0-5, traste, armonico)]} de la fuente (sin notas de adorno)."""
    from fractions import Fraction
    import xml.etree.ElementTree as ET

    root = ET.parse(source).getroot()
    divisions = 1
    out = {}
    for b, measure in enumerate(root.iter('measure')):
        t, last_start = Fraction(0), Fraction(0)
        for el in measure:
            if el.tag == 'attributes' and el.find('divisions') is not None:
                divisions = int(el.find('divisions').text)
            elif el.tag == 'backup':
                t -= Fraction(int(el.find('duration').text), divisions)
            elif el.tag == 'forward':
                t += Fraction(int(el.find('duration').text), divisions)
            elif el.tag == 'note':
                if el.find('grace') is not None:
                    continue
                dur = Fraction(int(el.find('duration').text), divisions)
                start = last_start if el.find('chord') is not None else t
                if el.find('chord') is None:
                    last_start = t
                    t += dur
                pitch = el.find('pitch')
                if pitch is None:
                    continue
                midi = 12 * (int(pitch.find('octave').text) + 1) + STEPS[pitch.find('step').text] + int(
                    pitch.findtext('alter', '0'))
                tech = el.find('notations/technical')
                cell = (int(tech.find('string').text) - 1, int(tech.find('fret').text), tech.find('harmonic') is not None)
                out.setdefault((b, start, midi), []).append(cell)
    return out


def source_tabs(tabify, prepared, suggestion, source):
    """La TAB de la fuente, columna por columna, en el formato de `export` (6 celdas por columna, cuerda 1 primero),
    con las mismas columnas que la sugerencia del motor. Devuelve tambien los armonicos {(compas, inicio, cuerda, traste)}."""
    from fractions import Fraction

    cells_of = source_cells(source)
    part = tabify._read_normalized(os.path.join(prepared, tabify.NORMALIZED_NAME))
    measures, _ = tabify.build_columns(part, suggestion['octave_shifts'], suggestion.get('merge_unisons', False),
                                       suggestion.get('harmonics', False))
    tabs, missing, harmonics = [], [], set()
    for b, m in enumerate(measures):
        bar = []
        for c, col in enumerate(m['columns']):
            cells = [None] * 6
            offset = Fraction(col['offset']).limit_denominator(96)
            for note, _ in col['notes']:
                found = cells_of.get((b, offset, note.pitch.midi))
                if not found:
                    missing.append(f'compas {b + 1}: {note.nameWithOctave}')
                    continue
                for string, fret, harmonic in found:
                    if cells[string] is not None and cells[string] != fret:
                        missing.append(f'compas {b + 1}: cuerda {string + 1} con trastes {cells[string]} y {fret} a la vez')
                    cells[string] = fret
                    if harmonic:
                        harmonics.add((b, offset, string, fret))
            bar.append(cells)
        tabs.append(bar)
    if missing:
        raise RuntimeError('TAB de la fuente incompleta o imposible: ' + ', '.join(missing[:10]))
    return tabs, harmonics


def mark_harmonics(tabify, harmonics):
    """El motor solo escribe <12> en la TAB; los armonicos de la edicion en otros trastes (<7>) tambien van entre
    angulos: se marcan sus notas de la TAB con el id que `tabify.mark_harmonic_frets` reconoce."""
    from fractions import Fraction
    import music21 as m21

    original = tabify.build_tab_staff

    def build_tab_staff(part, measures, tuning):
        tab = original(part, measures, tuning)
        counter = 0
        for b, measure in enumerate(tab.getElementsByClass(m21.stream.Measure)):
            for general in measure.recurse().notes:
                offset = Fraction(general.getOffsetInHierarchy(measure)).limit_denominator(96)
                members = general.notes if isinstance(general, m21.chord.Chord) else [general]
                for n in members:
                    for a in n.articulations:
                        if isinstance(a, m21.articulations.Fingering) and '/' in str(a.fingerNumber):
                            string, fret = (int(v) for v in str(a.fingerNumber).split('/'))
                            if (b, offset, string - 1, fret) in harmonics and not str(n.id).startswith(tabify.HARMONIC_ID):
                                counter += 1
                                n.id = f'{tabify.HARMONIC_ID}9{counter:04d}'
        return tab

    tabify.build_tab_staff = build_tab_staff
    return original


def chord_ties_per_note():
    """music21 da a un acorde la ligadura de cualquiera de sus notas, y el motor (`build_columns`: `note.tie or
    general.tie`) toma entonces por continuacion una nota nueva que suena junto a otra ligada, y la quita de la TAB.
    Durante este build el acorde solo tiene ligadura si la tienen todas sus notas. Devuelve la propiedad original."""
    import music21 as m21

    original = m21.chord.Chord.tie

    def getter(self):
        ties = [n.tie for n in self.notes]
        return ties[0] if ties and all(t is not None and t.type == ties[0].type for t in ties) else None

    m21.chord.Chord.tie = property(getter, original.fset)
    return original


def build(number):
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import NameObject
    import tabify

    import music21 as m21

    select()
    extract.PREVIEW_EXTRA = {}
    chord_tie = chord_ties_per_note()
    source = os.path.join(SOURCES, f'{number:02d}.musicxml')
    if not os.path.exists(source):
        raise SystemExit(f'falta la fuente: {source}')
    base_options = dict(tabify.PDF_OPTIONS)
    tabify.KEEP_TEXT = True
    book1.FOOTER_LINES[:] = FOOTER_LINES
    with tempfile.TemporaryDirectory() as tmp:
        extract.patch_engine(tabify)
        prepared = os.path.join(tmp, 'prepared')
        tuning = 'dropd' if number in DROP_D else 'standard'
        result = tabify.prepare(source, 'musicxml', tuning, prepared, per_row=PER_ROW.get(number, 4), arpeggio=False,
                                repair_voices=False)
        if result['dropped']:
            # La sugerencia del motor no se usa (la TAB es la de la fuente); solo se avisa.
            print(f"aviso: el motor no ubico {result['dropped']} en su sugerencia; se usa la TAB de la edicion")
        with open(os.path.join(prepared, tabify.SUGGESTION_NAME), encoding='utf-8') as f:
            suggestion = json.load(f)
        tabs, harmonics = source_tabs(tabify, prepared, suggestion, source)
        restore = mark_harmonics(tabify, harmonics)
        if [len(b) for b in tabs] != [len(b) for b in suggestion['tabs']]:
            raise RuntimeError('las columnas de la fuente no coinciden con las del motor')
        # La vista previa tambien lleva la TAB de la edicion.
        suggestion['tabs'] = tabs
        with open(os.path.join(prepared, tabify.SUGGESTION_NAME), 'w', encoding='utf-8') as f:
            json.dump(suggestion, f)
        best = None
        for level in ([PDF_OVERRIDES[number]] if number in PDF_OVERRIDES else [book1.zoom_options(sc) for sc in SCALES]):
            # Margen inferior de 20 mm (en la pagina virtual de la escala): el pie de atribucion no toca la TAB.
            level = {**level, 'pageMarginBottom': round(FOOTER_MARGIN * 45 / level['scale'])}
            tabify.PDF_OPTIONS = {**base_options, **level}
            exported = os.path.join(tmp, f"export-{level['scale']}")
            tabify.export(os.path.join(prepared, tabify.NORMALIZED_NAME), os.path.join(prepared, tabify.SUGGESTION_NAME),
                          tabs, tuning, exported, title=title_of(number), subtitle=AUTHOR)
            pages = len(PdfReader(os.path.join(exported, 'score.pdf')).pages)
            if best is None or pages < best[0]:
                best = (pages, level, exported)
            if pages == 1:
                break
        _, level, exported = best
        PDF_OVERRIDES[number] = level
        extract.write_preview(number, prepared, exported)
        with open(os.path.join(exported, 'score.musicxml'), encoding='utf-8') as f:
            xml = f.read()
        extract.write_pages(number, xml, tabify.TUNINGS[tuning])
        os.makedirs(OUT_DIR, exist_ok=True)
        base = os.path.join(OUT_DIR, file_base(number))
        xml = re.sub(r'\s*<encoding>.*?</encoding>', '', xml, flags=re.S)
        with open(base + '.musicxml', 'w', encoding='utf-8') as f:
            f.write(xml)
        writer = PdfWriter(clone_from=PdfReader(os.path.join(exported, 'score.pdf')))
        book1.stamp_footer(writer)
        writer.add_metadata({'/Title': title_of(number), '/Author': AUTHOR})
        for key in ('/Producer', '/Creator', '/CreationDate', '/ModDate'):
            writer._info.get_object().pop(NameObject(key), None)
        with open(base + '.pdf', 'wb') as f:
            writer.write(f)
    tabify.build_tab_staff = restore
    m21.chord.Chord.tie = chord_tie
    print('salida:', base + '.pdf')


if __name__ == '__main__':
    for n in sys.argv[1:]:
        build(int(n))
