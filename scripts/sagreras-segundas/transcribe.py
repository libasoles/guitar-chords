"""Segundas lecciones de Sagreras: del PDF de Guitar Pro de Marieh a sources/NN.musicxml.

    python scripts/sagreras-segundas/transcribe.py N [N ...]   # lee, comprueba y escribe las fuentes
    python scripts/sagreras-segundas/transcribe.py check       # solo lee y comprueba todas

La fuente lleva alturas escritas (clave de sol), duraciones, voces, plicas, barras, tresillos, ligaduras, notas de
adorno, armonicos y la cuerda y el traste de la TAB de la edicion en <technical> de cada nota: build.py publica esa
TAB tal cual, sin recalcularla. Solo escribe una leccion si todos sus compases suman su cifra (salvo anacrusa y
cierre). Correcciones a mano en pieces.json, incluidas las cejillas (`barres`: tramos de backend/engine/barres.py).
"""
import json
import os
import sys
from fractions import Fraction as F
from xml.sax.saxutils import escape

import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gp_notes as G  # noqa: E402
import gp_read as R  # noqa: E402

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(HERE)), 'backend', 'engine'))
import barres as barre_marks  # noqa: E402

DIVISIONS = 48
SOURCES = os.path.join(HERE, 'sources')
SKIP = {}
# Lecciones con armonicos artificiales (A.H.), que la TAB no escribe: se omite el rombo y queda la nota pisada.
ARTIFICIAL_HARMONICS = {44}
# Lecciones en Drop D (6.a en re), segun el encabezado de la edicion.
DROP_D = {44}
TYPES = {F(4): 'whole', F(2): 'half', F(1): 'quarter', F(1, 2): 'eighth', F(1, 4): '16th', F(1, 8): '32nd',
         F(1, 16): '64th'}
AUTHOR = 'Julio Salvador Sagreras'


def load_fixes():
    path = os.path.join(HERE, 'pieces.json')
    if not os.path.exists(path):
        return {}
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def note_type(nominal):
    if nominal not in TYPES:
        raise R.ReadError(f'figura desconocida: {nominal}')
    return TYPES[nominal]


def dots_of(e):
    ratio = e['dur'] / e['base'] if e['base'] else F(1)
    return {F(1): 0, F(3, 2): 1, F(7, 4): 2}[ratio]


def mark_ties(measures):
    """Ligadura de prolongacion: cada nota ligada (sin cifra o entre parentesis) cierra la anterior de la misma altura."""
    history = []
    for m in measures:
        evs = sorted([(t, e) for v in m['voices'].values() for t, e in v if not e['rest']], key=lambda p: (p[0], p[1]['cx']))
        for _, e in evs:
            for n in e['notes']:
                if n.get('tied') and not n.get('shared'):
                    prev = next((p for p in reversed(history) if p['midi'] == n['midi']), None)
                    if prev is not None:
                        prev['tie_start'] = True
                        n['tie_stop'] = True
            history.extend(n for n in e['notes'] if not n.get('shared'))


def pitch_xml(n):
    alter = f"<alter>{n['alter']}</alter>" if n['alter'] else ''
    return f"<pitch><step>{n['step']}</step>{alter}<octave>{n['octave']}</octave></pitch>"


def technical(n):
    harm = '<harmonic><natural/></harmonic>' if n.get('harmonic') else ''
    return f"<technical>{harm}<string>{n['string']}</string><fret>{n['fret']}</fret></technical>"


def note_xml(e, n, voice, chord, beam, tuplet):
    out = ['<note>']
    if chord:
        out.append('<chord/>')
    out.append(pitch_xml(n))
    out.append(f"<duration>{int(e['dur'] * DIVISIONS)}</duration>")
    if n.get('tie_stop'):
        out.append('<tie type="stop"/>')
    if n.get('tie_start'):
        out.append('<tie type="start"/>')
    out.append(f'<voice>{voice}</voice><type>{note_type(e["nominal"])}</type>')
    out.extend(['<dot/>'] * dots_of(e))
    if e.get('tuplet'):
        out.append('<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>')
    if e['up'] is not None:
        out.append(f"<stem>{'up' if e['up'] else 'down'}</stem>")
    if n.get('harmonic'):
        out.append('<notehead>diamond</notehead>')
    if beam and not chord:
        out.append(f'<beam number="1">{beam}</beam>')
    notations = []
    if n.get('tie_stop'):
        notations.append('<tied type="stop"/>')
    if n.get('tie_start'):
        notations.append('<tied type="start"/>')
    if tuplet and not chord:
        notations.append(f'<tuplet type="{tuplet}"/>')
    notations.append(technical(n))
    out.append('<notations>' + ''.join(notations) + '</notations>')
    out.append('</note>')
    return ''.join(out)


def grace_xml(g, voice):
    n = g['notes'][0]
    return (f"<note><grace slash=\"yes\"/>{pitch_xml(n)}<voice>{voice}</voice><type>eighth</type><stem>up</stem>"
            f"<notations>{technical(n)}</notations></note>")


def rest_xml(dur, voice, nominal=None, dots=0, hidden=False, whole_measure=False, tuplet=None, tuplet_mod=False):
    attr = ' print-object="no"' if hidden else ''
    if whole_measure:
        return (f'<note{attr}><rest measure="yes"/><duration>{int(dur * DIVISIONS)}</duration><voice>{voice}</voice>'
                '<type>whole</type></note>')
    out = [f'<note{attr}><rest/><duration>{int(dur * DIVISIONS)}</duration><voice>{voice}</voice>']
    if nominal in TYPES:
        out.append(f'<type>{TYPES[nominal]}</type>')
    out.extend(['<dot/>'] * dots)
    if tuplet_mod:
        out.append('<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>')
    if tuplet:
        out.append(f'<notations><tuplet type="{tuplet}"/></notations>')
    out.append('</note>')
    return ''.join(out)


def split_gap(gap):
    """Un hueco en figuras simples (para los silencios invisibles)."""
    out = []
    for value in sorted(TYPES, reverse=True):
        while gap >= value:
            out.append(value)
            gap -= value
    if gap:
        out.append(gap)  # tresillos sueltos: duracion sin figura
    return out


def voice_xml(events, voice, total):
    out, t = [], F(0)
    beams = [e.get('beam') if not e['rest'] else None for _, e in events]
    group_sum, group_min = F(0), None
    for i, (start, e) in enumerate(events):
        if start > t:
            for value in split_gap(start - t):
                out.append(rest_xml(value, voice, nominal=value, hidden=True))
        t = start
        beam = None
        if beams[i] is not None:
            prev = i > 0 and beams[i - 1] == beams[i]
            nxt = i + 1 < len(events) and beams[i + 1] == beams[i]
            beam = 'continue' if prev and nxt else 'begin' if nxt else 'end' if prev else None
        tuplet = None
        if e.get('tuplet'):
            if group_sum == 0:
                tuplet = 'start'
            group_sum += e['dur']
            group_min = e['nominal'] if group_min is None else min(group_min, e['nominal'])
            if group_sum >= 2 * group_min:
                tuplet = 'stop' if tuplet is None else None
                group_sum, group_min = F(0), None
        else:
            group_sum, group_min = F(0), None
        if e['rest']:
            out.append(rest_xml(e['dur'], voice, nominal=e['nominal'], dots=dots_of(e), whole_measure=e.get('whole_rest'),
                                tuplet=tuplet, tuplet_mod=e.get('tuplet')))
        else:
            for g in e.get('graces', []):
                out.append(grace_xml(g, voice))
            for k, n in enumerate(e['notes']):
                out.append(note_xml(e, n, voice, k > 0, beam, tuplet))
        t += e['dur']
    if t < total:
        for value in split_gap(total - t):
            out.append(rest_xml(value, voice, nominal=value, hidden=True))
    return ''.join(out)


def measure_xml(index, m, prev, fixes):
    attrs = []
    if index == 0:
        attrs.append(f'<divisions>{DIVISIONS}</divisions>')
    if prev is None or m['fifths'] != prev['fifths']:
        attrs.append(f"<key><fifths>{m['fifths']}</fifths></key>")
    if prev is None or m['time'] != prev['time']:
        attrs.append(f"<time><beats>{m['time'][0]}</beats><beat-type>{m['time'][1]}</beat-type></time>")
    if index == 0:
        attrs.append('<clef><sign>G</sign><line>2</line></clef>')
    implicit = ' implicit="yes"' if index == 0 and m['total'] < m['length'] else ''
    number = index + (0 if m.get('pickup') else 1)
    key = str(number)
    out = [f'<measure number="{number}"{implicit}>']
    if attrs:
        out.append('<attributes>' + ''.join(attrs) + '</attributes>')
    left = []
    if number in fixes.get('repeat_start', []):
        left.append('<bar-style>heavy-light</bar-style><repeat direction="forward"/>')
    if key in fixes.get('endings', {}):
        left.append(f'<ending number="{fixes["endings"][key]}" type="start"/>')
    if left:
        out.append('<barline location="left">' + ''.join(left) + '</barline>')
    if number in fixes.get('segno', []):
        out.append('<direction placement="above"><direction-type><segno/></direction-type></direction>')
    voices = sorted(m['voices'])
    for k, v in enumerate(voices):
        if k:
            out.append(f"<backup><duration>{int(m['total'] * DIVISIONS)}</duration></backup>")
        out.append(voice_xml(m['voices'][v], v, m['total']))
    for text in fixes.get('words_end', {}).get(key, []):
        out.append(f'<direction placement="above"><direction-type><words>{escape(text)}</words></direction-type></direction>')
    right = []
    if number in fixes.get('repeat_end', []):
        right.append('<bar-style>light-heavy</bar-style>')
    elif m.get('final'):
        right.append('<bar-style>light-heavy</bar-style>')
    if key in fixes.get('endings', {}):
        right.append(f'<ending number="{fixes["endings"][key]}" type="{"stop" if number in fixes.get("repeat_end", []) else "discontinue"}"/>')
    if number in fixes.get('repeat_end', []):
        right.append('<repeat direction="backward"/>')
    if right:
        out.append('<barline location="right">' + ''.join(right) + '</barline>')
    out.append('</measure>')
    return ''.join(out)


def to_xml(number, measures, fixes):
    mark_ties(measures)
    measures[-1]['final'] = True
    measures[0]['pickup'] = measures[0]['total'] < measures[0]['length']
    body = []
    prev = None
    for i, m in enumerate(measures):
        body.append(measure_xml(i, m, prev, fixes))
        prev = m
    return ('<?xml version="1.0" encoding="UTF-8"?>'
            '<score-partwise version="3.1">'
            f'<work><work-title>Lesson {number}</work-title></work>'
            f'<identification><creator type="composer">{AUTHOR}</creator></identification>'
            '<part-list><score-part id="P1"><part-name>Guitar</part-name></score-part></part-list>'
            '<part id="P1">' + ''.join(body) + '</part></score-partwise>')


def run(numbers, write):
    doc = pymupdf.open(G.source_path())
    pages = R.lesson_pages(doc)
    fixes_all = load_fixes()
    record = {}
    path = os.path.join(HERE, 'measures.json')
    if os.path.exists(path):
        with open(path, encoding='utf-8') as f:
            record = json.load(f)
    failed = []
    for n in numbers:
        if n in SKIP:
            print(n, 'omitida:', SKIP[n])
            continue
        warnings = []
        try:
            measures = R.read_lesson(doc, pages[n], warnings, drop_harmonic_heads=n in ARTIFICIAL_HARMONICS,
                                     durations=fixes_all.get(str(n), {}).get('durations'), drop_d=n in DROP_D)
            problems = R.check(measures)
            if problems:
                raise R.ReadError('; '.join(problems))
            xml = to_xml(n, measures, fixes_all.get(str(n), {}))
            if fixes_all.get(str(n), {}).get('barres'):
                xml = barre_marks.inject(xml, fixes_all[str(n)]['barres'])
        except R.ReadError as e:
            print(n, 'ERROR', e)
            failed.append(n)
            continue
        print(n, len(measures), 'compases', *warnings)
        if write:
            os.makedirs(SOURCES, exist_ok=True)
            with open(os.path.join(SOURCES, f'{n:02d}.musicxml'), 'w', encoding='utf-8') as f:
                f.write(xml)
            record[str(n)] = len(measures) - (1 if measures[0]['total'] < measures[0]['length'] else 0)
    if write:
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(dict(sorted(record.items(), key=lambda kv: int(kv[0]))), f, indent=1)
            f.write('\n')
    return failed


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['check']:
        sys.exit(1 if run(range(1, 45), False) else 0)
    sys.exit(1 if run([int(a) for a in args] or range(1, 45), True) else 0)
