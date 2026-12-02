"""De la geometria (gp_notes.py) a compases con voces, duraciones y cuerda/traste de cada nota.

    python scripts/sagreras-segundas/gp_read.py N [N ...]   # lee las lecciones y comprueba las sumas de cada compas
"""
import os
import sys
from fractions import Fraction as F

import pymupdf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gp_notes as G  # noqa: E402

LETTERS = 'CDEFGAB'
NATURAL = [0, 2, 4, 5, 7, 9, 11]
DIGITS = {(23, 3.5): 1, (43, 5.6): 6, (43, 6.4): 4, (45, 4.6): 2, (49, 5.6): 8, (51, 4.6): 3}
STAFF_STEP = 2.25  # media interlinea
HEADS = ('head_black', 'head_half', 'head_harm_black', 'head_harm_half')
COLUMN_TOL = 3.95  # eventos de la misma columna


class ReadError(Exception):
    pass


def lesson_pages(doc):
    """{leccion: [paginas (desde 0)]} segun el titulo «Leçon NN Vol.2»; las paginas sin titulo continuan la anterior."""
    import re
    out, current = {}, None
    for i, page in enumerate(doc):
        m = re.search(r'Le.on\s*(\d+)', page.get_text())
        if m:
            current = int(m.group(1))
        if current is not None:
            out.setdefault(current, []).append(i)
    return out


def head_pitch(head, staff):
    """(letra, octava, midi natural) escritos de una cabeza segun su altura en el pentagrama."""
    step = round((staff[-1] - head.cy) / STAFF_STEP)  # 0 = mi4, linea inferior
    d = 2 + step  # 0 = do4
    letter, octave = d % 7, 4 + d // 7
    return LETTERS[letter], octave, 12 * (octave + 1) + NATURAL[letter]


def beam_y(beam, x):
    """Altura media de la barra (paralelogramo) en x, o None si no la cruza."""
    pts = sorted(beam.points)
    if len(pts) < 4 or not (pts[0][0] - 0.6 <= x <= pts[-1][0] + 0.6):
        return None
    left = [p for p in pts if abs(p[0] - pts[0][0]) < 0.3]
    right = [p for p in pts if abs(p[0] - pts[-1][0]) < 0.3]
    if not left or not right:
        return None
    yl = sum(p[1] for p in left) / len(left)
    yr = sum(p[1] for p in right) / len(right)
    x0, x1 = pts[0][0], pts[-1][0]
    if x1 - x0 < 0.01:
        return yl
    return yl + (yr - yl) * (x - x0) / (x1 - x0)


def time_signature(fills, system, x_from, x_to):
    staff = system['staff']
    digits = [g for g in fills if g.kind is None and 7.8 < g.h < 9 and x_from <= g.x0 <= x_to and
              staff[0] - 1 < g.y0 and g.y1 < staff[-1] + 1 and (g.n, round(g.w, 1)) in DIGITS]
    top = [g for g in digits if g.cy < staff[2]]
    bottom = [g for g in digits if g.cy > staff[2]]
    if not top or not bottom:
        return None
    num = int(''.join(str(DIGITS[(g.n, round(g.w, 1))]) for g in sorted(top, key=lambda g: g.x0)))
    den = int(''.join(str(DIGITS[(g.n, round(g.w, 1))]) for g in sorted(bottom, key=lambda g: g.x0)))
    return num, den, min(g.x0 for g in digits)


def key_signature(fills, system, x_start):
    """Armadura que empieza en x_start (fin de la clave o barra de compas): alteraciones contiguas sin cabeza de nota
    pegada a su derecha (esas son de la nota). Devuelve (quintas, x final) o (None, x_start) si no hay armadura;
    solo becuadros: (0, x final)."""
    staff = system['staff']
    accs = sorted([g for g in fills if g.kind in ('sharp', 'flat', 'natural') and staff[0] - 10 < g.cy < staff[-1] + 10],
                  key=lambda g: g.x0)
    heads = [g for g in fills if g.kind in HEADS]
    chain, edge = [], x_start
    for a in accs:
        if a.x0 < x_start - 1:
            continue
        if a.x0 - edge > (12 if not chain else 4):
            break
        if any(0 <= h.x0 - a.x1 < 5 and abs(h.cy - a.cy) < 2.5 for h in heads):
            break
        chain.append(a)
        edge = a.x1
    if not chain:
        return None, x_start
    sharps = sum(a.kind == 'sharp' for a in chain)
    flats = sum(a.kind == 'flat' for a in chain)
    return sharps - flats, edge


def clef_end(fills, system):
    clefs = [g for g in fills if g.kind is None and g.h > 25 and 7 < g.w < 11 and system['x0'] < g.x0 < system['x0'] + 30 and
             system['staff'][0] - 10 < g.cy < system['staff'][-1] + 10]
    return clefs[0].x1 if clefs else system['x0'] + 25


def merge_stems(stems):
    """Guitar Pro dibuja a veces la plica de un acorde en tramos, uno por cabeza: se unen los colineales."""
    out = []
    for st in sorted(stems, key=lambda g: (round(g.cx, 1), g.y0)):
        last = out[-1] if out else None
        if last is not None and abs(last.cx - st.cx) < 0.3 and st.y0 <= last.y1 + 0.5:
            merged = G.Glyph('stem', pymupdf.Rect(min(last.x0, st.x0), last.y0, max(last.x1, st.x1), max(last.y1, st.y1)), 1, 're')
            out[-1] = merged
        else:
            out.append(st)
    return out


def stem_groups(fills, staff, region):
    """Plicas con sus cabezas: [{stem, up, heads, x0col}] y cabezas sin plica."""
    heads = dedupe_heads([g for g in fills if g.kind in HEADS and region(g)])
    stems = [g for g in fills if g.kind == 'stem' and region(g) and g.h > 11]  # las cortas son de notas de adorno
    groups, used = [], set()
    info = []
    for st in stems:
        sx = st.cx
        near_heads = [h for h in heads if (abs(h.x1 - sx) < 1.6 or abs(h.x0 - sx) < 1.6) and st.y0 - 1.5 <= h.cy <= st.y1 + 1.5]
        if not near_heads:
            continue
        bottom = [h for h in near_heads if abs(st.y1 - h.cy) < 1.6]
        top = [h for h in near_heads if abs(st.y0 - h.cy) < 1.6]
        if bottom and top:
            up = any(abs(h.x1 - sx) < 1.0 for h in bottom)
        elif bottom or top:
            up = bool(bottom)
        else:
            lo = max(near_heads, key=lambda h: h.cy)
            hi = min(near_heads, key=lambda h: h.cy)
            up = abs(st.y1 - lo.cy) < abs(st.y0 - hi.cy)
        anchor = (max if up else min)(near_heads, key=lambda h: h.cy) if not (bottom or top) else (bottom if up else top)[0]
        info.append((st, up, near_heads, anchor))
    anchors = {}
    for st, up, near_heads, anchor in info:
        anchors.setdefault((id(anchor), up), []).append(st)

    def edge(h, st, up):
        normal = abs(h.x1 - st.cx) if up else abs(h.x0 - st.cx)
        displaced = abs(h.x0 - st.cx) if up else abs(h.x1 - st.cx)
        return min(normal, displaced + 0.5)

    best = {}
    for st, up, near_heads, anchor in info:
        for h in near_heads:
            key = (id(h), up)
            d = 0 if h is anchor else edge(h, st, up)
            if key not in best or d < best[key][0]:
                best[key] = (d, st)
    for st, up, near_heads, anchor in info:
        sx = st.cx
        # Cada cabeza es de la plica mas cercana de su direccion; un bajo que es ancla de otra plica no es de esta.
        attached = [h for h in near_heads if h is anchor or (
            best[(id(h), up)][1] is st and not any(o is not st for o in anchors.get((id(h), up), [])))]
        col_x0 = sx - 7.0 if up else sx - 0.2
        groups.append({'stem': st, 'up': up, 'heads': attached, 'x0': col_x0,
                       'end': st.y0 if up else st.y1, 'kind': 'black' if 'black' in anchor.kind else 'half'})
        used.update(id(h) for h in attached)
    # Acordes de armonicos: Guitar Pro dibuja la plica en tramos, uno por cabeza; se unen en un solo acorde.
    merged = []
    for g in sorted(groups, key=lambda g: (round(g['stem'].cx, 1), g['stem'].y0)):
        last = merged[-1] if merged else None
        if (last is not None and last['up'] == g['up'] and abs(last['stem'].cx - g['stem'].cx) < 0.3 and
                g['stem'].y0 < last['stem'].y1 and (any('harm' in h.kind for h in last['heads'] + g['heads']) or
                                                     min(abs(a.cy - b.cy) for a in last['heads'] for b in g['heads']) <= 5)):
            last.setdefault('segments', [dict(last)]).append(g)
            st = last['stem']
            rect = pymupdf.Rect(st.x0, min(st.y0, g['stem'].y0), st.x1, max(st.y1, g['stem'].y1))
            last['stem'] = G.Glyph('stem', rect, 1, 're')
            last['heads'] = last['heads'] + [h for h in g['heads'] if h not in last['heads']]
            last['end'] = rect.y0 if g['up'] else rect.y1
            if g['kind'] == 'black':
                last['kind'] = 'black'
        else:
            merged.append(g)
    groups = merged
    loose = [h for h in heads if id(h) not in used]
    return groups, loose


def beam_count(group, beams, flags):
    sx, end, up = group['stem'].cx, group['end'], group['up']
    levels = []
    outer = {}
    for b in beams:
        y = beam_y(b, sx)
        if y is None:
            continue
        if (up and end - 1.5 <= y <= end + 11) or (not up and end - 11 <= y <= end + 1.5):
            levels.append(y)
            outer[y] = b
    # La plica termina en la barra exterior; si no llega (un bajo bajo la barra de otra voz), no es suya.
    if levels and abs((min(levels) if up else max(levels)) - end) > 2.5:
        levels = []
    n = len(cluster_levels(levels))
    group['beam'] = id(outer[min(levels) if up else max(levels)]) if levels else None
    for f in flags:
        if abs(f.x0 - sx) < 1.0 and ((up and -3 < f.y0 - end < 9) or (not up and -3 < end - f.y1 < 9)):
            n += 1
    return n


def cluster_levels(ys, tol=1.6):
    out = []
    for y in sorted(ys):
        if out and y - out[-1] < tol:
            continue
        out.append(y)
    return out


def dedupe_heads(heads):
    """Guitar Pro dibuja dos cabezas casi superpuestas cuando dos voces tocan la misma nota: una sola cabeza."""
    out = []
    for h in sorted(heads, key=lambda h: h.x0):
        if any(abs(o.cy - h.cy) < 0.6 and abs(o.x0 - h.x0) < 1.5 and o.kind == h.kind for o in out):
            continue
        out.append(h)
    return out


def dotted(heads, dots):
    """El puntillo a la derecha de alguna de las cabezas (o del silencio), o None. Con doble puntillo, el segundo
    queda en `second_dot` del primero (ver `dot_factor`)."""
    found = [d for h in heads for d in dots if h.x1 + 0.3 < d.x0 < h.x1 + 11 and abs(d.cy - h.cy) < 2.8]
    return min(found, key=lambda d: d.x0) if found else None


def rest_dot(rest, dots):
    for d in dots:
        if rest.x1 - 0.5 < d.x0 < rest.x1 + 6 and rest.y0 - 2 <= d.cy <= rest.y1 + 1:
            return d
    return None


def dot_factor(dot, dots):
    if dot is None:
        return F(1)
    second = any(o is not dot and dot.x1 + 0.2 < o.x0 < dot.x1 + 6 and abs(o.cy - dot.cy) < 0.8 for o in dots)
    return F(7, 4) if second else F(3, 2)


def apply_tuplets(events, brackets, staff_mid):
    """Tresillos: los eventos bajo cada corchete duran 2/3. Se busca, primero del lado del corchete y luego del otro,
    el grupo que suma tres (o seis) veces la figura menor; un bajo largo que suena debajo no entra."""
    def base(e):
        return e.get('base', e['dur'])

    for x0, x1, y in brackets:
        below = y > staff_mid
        near = [e for e in events if not e.get('grace') and not e.get('tuplet') and x0 - 2 <= e['cx'] <= x1 + 3]
        chosen = None
        options = []
        for side in (below, not below):
            notes = [e for e in near if not e['rest'] and (e['up'] is False) == side]
            if not notes:
                continue
            shortest = min(base(e) for e in notes)
            rests = [e for e in near if e['rest'] and base(e) <= shortest]
            for limit in (1, 2):
                members = [e for e in notes if base(e) <= limit * shortest] + rests
                options.append(members)
                if sum(base(e) for e in members) / shortest in (3, 6):
                    chosen = members
                    break
            if chosen:
                break
        if chosen is None:
            if not options:
                continue
            chosen = options[0]
        for e in chosen:
            e['tuplet'] = True
            e['base'] = base(e) * F(2, 3)
            e['dur'] = e['dur'] * F(2, 3)


def read_measure(fills, system, x_from, x_to):
    staff = system['staff']
    top_limit, bottom_limit = staff[0] - 40, system['tab'][0] - 6

    def region(g):
        return x_from < g.cx < x_to and top_limit < g.cy < bottom_limit

    groups, loose = stem_groups(fills, staff, region)
    stems = [g for g in fills if g.kind == 'stem' and region(g)]

    def touches_stem(g):
        return any((abs(st.cx - g.x0) < 0.8 or abs(st.cx - g.x1) < 0.8) and st.y0 - 2 <= g.cy <= st.y1 + 2 for st in stems)

    for g in fills:  # cabos de barra cortos (semicorchea sola dentro de un grupo)
        if g.kind is None and g.items == 'llll' and 2.5 < g.w <= 4 and region(g) and touches_stem(g):
            g.kind = 'beam'
    short = [g for g in fills if g.kind == 'stem' and region(g) and g.h <= 11]

    def grace_beam(b):  # barra entre plicas cortas: une notas de adorno
        return any(abs(st.cx - b.x0) < 0.8 for st in short) and any(abs(st.cx - b.x1) < 0.8 for st in short)

    beams = [g for g in fills if g.kind == 'beam' and x_from - 1 < g.x0 and g.x1 < x_to + 1 and
             top_limit < g.cy < bottom_limit and not grace_beam(g)]
    flags = [g for g in fills if g.kind == 'flag8' and region(g)]
    dots = [g for g in fills if g.kind == 'dot' and region(g)]
    events = []
    for gr in groups:
        level = max(beam_count(sg, beams, flags) for sg in gr.get('segments', [gr]))
        base = F(1) if gr['kind'] == 'black' or level else F(2)  # cabeza hueca con corchete: armonico de corchea
        dur = base / (2 ** level)
        dot = dotted(gr['heads'], dots)
        events.append({'x': gr['x0'], 'base': dur, 'nominal': dur, 'beam': max((sg.get('beam') for sg in gr.get('segments', [gr])), key=lambda b: b is not None), 'dot': dot, 'factor': dot_factor(dot, dots), 'dur': dur * dot_factor(dot, dots),
                       'heads': gr['heads'], 'up': gr['up'], 'rest': False})
    for h in loose:
        dot = dotted([h], dots)
        events.append({'x': h.x0, 'base': F(4), 'nominal': F(4), 'dot': dot, 'factor': dot_factor(dot, dots),
                       'dur': F(4) * dot_factor(dot, dots), 'heads': [h], 'up': None, 'rest': False, 'beam': None})
    for g in fills:
        if not region(g):
            continue
        if g.kind in ('rest4', 'rest8', 'rest16'):
            dur = {'rest4': F(1), 'rest8': F(1, 2), 'rest16': F(1, 4)}[g.kind]
            dot = rest_dot(g, dots)
            events.append({'x': g.x0, 'cx': g.x0 + 2.6, 'base': dur, 'nominal': dur, 'dot': dot, 'factor': dot_factor(dot, dots), 'dur': dur * dot_factor(dot, dots),
                           'heads': [], 'up': g.cy < staff[2], 'rest': True, 'y': g.cy})
        elif g.kind is None and g.items == 'llll' and 3.3 < g.w < 4.3 and 1.4 < g.h < 2.2 and staff[0] - 6 < g.cy < staff[-1] + 6:
            lines = [y for y in staff]
            hangs = any(abs(g.y0 - y) < 0.6 for y in lines)
            events.append({'x': g.x0, 'cx': g.x0 + 2.6, 'dur': None if hangs else F(2), 'heads': [], 'up': g.cy < staff[2],
                           'rest': True, 'y': g.cy, 'whole': hangs})
    for h in dedupe_heads([g for g in fills if g.kind == 'head_grace' and region(g)]):
        events.append({'x': h.x0, 'cx': h.cx, 'heads': [h], 'grace': True, 'rest': False, 'up': True, 'dur': F(0)})
    return sorted(events, key=lambda e: e['x'])


SHARP_SPELLING = [('C', 0), ('C', 1), ('D', 0), ('D', 1), ('E', 0), ('F', 0), ('F', 1), ('G', 0), ('G', 1), ('A', 0),
                  ('A', 1), ('B', 0)]


def spell(midi, letter_hint=None):
    """(letra, alteracion, octava) de una altura; con la letra de la cabeza si queda a dos semitonos o menos."""
    if letter_hint:
        for octave in range(midi // 12 - 2, midi // 12 + 1):
            natural = 12 * (octave + 1) + NATURAL[LETTERS.index(letter_hint)]
            if abs(midi - natural) <= 2:
                return letter_hint, midi - natural, octave
    letter, alter = SHARP_SPELLING[midi % 12]
    return letter, alter, midi // 12 - 1


def note_from(t, letter, octave, natural, h):
    return {'step': letter, 'octave': octave, 'alter': t['midi'] - natural, 'x': t['x'], 'harmonic': 'harm' in h.kind or t['harmonic'],
            'string': t['string'], 'fret': t['fret'], 'tied': t['tied'], 'midi': t['midi']}


def attach_tab(events, digits, staff, warnings=None, drop_harmonic_heads=False):
    """Pone cuerda y traste en cada cabeza: la cifra de la TAB de su columna cuya altura corresponde a la cabeza.
    1) misma altura (a dos semitonos o menos); 2) si la notacion y la TAB no coinciden, la cifra libre de la columna
    (manda la TAB, y se avisa); 3) sin cifra: continuacion de una ligadura (`resolve_ties`)."""
    free = list(digits)
    for e in [e for e in events if e.get('grace')]:
        h = e['heads'][0]
        letter, octave, natural = head_pitch(h, staff)
        cands = [t for t in free if t['small'] and h.x0 - 4 <= t['x'] <= h.x1 + 8 and abs(t['midi'] - natural) <= 2]
        if not cands:
            raise ReadError(f'nota de adorno sin cifra en x={h.x0:.1f} ({letter}{octave})')
        t = min(cands, key=lambda t: (abs(t['midi'] - natural), abs(t['x'] - h.cx)))
        free.remove(t)
        e['notes'] = [note_from(t, letter, octave, natural, h)]
    plain = [e for e in events if not e['rest'] and not e.get('grace')]
    by_head = {}

    def window(e):
        return min(g.x0 for g in e['heads']) - 2, max(g.x1 for g in e['heads']) + 5  # cabeza corrida por otra voz

    for strict in (True, False):
        for e in plain:
            lo, hi = window(e)
            for h in sorted(e['heads'], key=lambda h: -h.cy):
                if id(h) in by_head:
                    continue
                letter, octave, natural = head_pitch(h, staff)
                cands = [t for t in free if not t['small'] and lo <= t['x'] <= hi and
                         (abs(t['midi'] - natural) <= 2 if strict else True)]
                if not cands:
                    continue
                t = min(cands, key=lambda t: (abs(t['midi'] - natural), abs(t['x'] - h.cx)))
                free.remove(t)
                if strict:
                    by_head[id(h)] = note_from(t, letter, octave, natural, h)
                else:
                    letter2, alter, octave2 = spell(t['midi'])
                    natural2 = t['midi'] - alter
                    by_head[id(h)] = note_from(t, letter2, octave2, natural2, h)
                    if warnings is not None:
                        warnings.append(f"x={t['x']:.0f}: notacion {letter}{octave}, TAB cuerda {t['string']} traste "
                                        f"{t['fret']} ({letter2}{'#' * alter}{octave2}): se usa la TAB")
    for e in plain:
        e['notes'] = []
        seen = set()
        for h in sorted(e['heads'], key=lambda h: -h.cy):
            if id(h) in by_head:
                note = by_head[id(h)]
                shared = any(id(h) in map(id, o['heads']) for o in plain if o is not e and plain.index(o) < plain.index(e))
                e['notes'].append(dict(note, shared=True) if shared else note)
            elif drop_harmonic_heads and 'harm' in h.kind:
                continue  # armonico artificial: la TAB solo trae la nota pisada, que ya tiene su cabeza
            else:
                letter, octave, natural = head_pitch(h, staff)
                # Continuacion de una ligadura: Guitar Pro no repite la cifra (se resuelve en `resolve_ties`).
                note = by_head.setdefault(id(h), {'step': letter, 'octave': octave, 'natural': natural, 'missing': True,
                                                  'hx': h.cx})
                e['notes'].append(note)
    # Unisono en dos cuerdas: una sola cabeza para dos cifras.
    for t in list(free):
        for e in plain:
            same = [n for n in e['notes'] if n.get('midi') == t['midi'] and abs(n['x'] - t['x']) < 2.5]
            if same:
                e['notes'].append(dict(same[0], string=t['string'], fret=t['fret'], tied=t['tied'], unison=True))
                free.remove(t)
                break
    if free:
        raise ReadError('cifras de TAB sin cabeza: ' + ', '.join(f"x={t['x']:.1f} c{t['string']} t{t['fret']}" for t in free))


def event_x(e):
    """Columna del evento: la x de sus cifras de TAB, o el centro de las cabezas o del silencio."""
    xs = [n['x'] for n in e.get('notes', []) if 'x' in n]
    if xs:
        return sum(xs) / len(xs)
    if e['heads']:
        return sum(h.cx for h in e['heads']) / len(e['heads'])
    return e['cx']


def layout(events, length, partial=False):
    """Inicios por columnas. La columna siguiente empieza en algun final pendiente (normalmente el del evento mas
    corto) o, si Guitar Pro oculto un silencio, una figura de esa columna despues. Cada evento debe terminar en una
    columna o al final, y el compas debe durar `length` (menos si `partial`: anacrusa o cierre). Devuelve
    ({id(evento): inicio}, total) o None."""
    cols = []
    for e in sorted(events, key=lambda e: e['cx']):
        if cols and e['cx'] - cols[-1][0] < COLUMN_TOL:
            cols[-1][1].append(e)
        else:
            cols.append([e['cx'], [e]])
    groups = [evs for _, evs in cols]
    n = len(groups)
    best = [None]
    budget = [20000]

    def ok_end(starts, total):
        points = set(starts) | {total}
        last = len(groups) - 1
        return all(starts[i] + e['dur'] in points or (i == last and starts[i] + e['dur'] < total)
                   for i, evs in enumerate(groups) for e in evs)

    def dfs(i, starts):
        budget[0] -= 1
        if budget[0] < 0 or best[0] is not None and best[0][1] == length:
            return
        t = starts[-1]
        pending = {starts[j] + e['dur'] for j in range(i) for e in groups[j]}
        # Un evento que ya termino sin columna en su final no tiene arreglo.
        if any(end < t and end not in starts for end in pending):
            return
        if i == n:
            return
        ends = sorted(x for x in pending | {t + e['dur'] for e in groups[i]} if x > t)
        if i == n - 1:
            totals = ends
            for total in totals:
                if ok_end(starts, total):
                    if total == length:
                        best[0] = (starts, total)
                        return
                    if partial and total < length and best[0] is None:
                        best[0] = (starts, total)
            return
        natural = min([x for x in pending if x > t] + [t + e['dur'] for e in groups[i]])
        nxt = [natural] + sorted(({x for x in pending if x > t} | {t + e['dur'] for e in groups[i + 1]} |
                                  {t + e['dur'] for e in groups[i]}) - {natural})
        for x in nxt:
            if x > length:
                break
            dfs(i + 1, starts + [x])

    dfs(0, [F(0)])
    if best[0] is None:
        return None
    starts, total = best[0]
    onsets = {id(e): starts[i] for i, evs in enumerate(groups) for e in evs}
    return onsets, total


def chain(events, onsets):
    """Voces: cada evento continua la voz libre que mejor le cuadra (la que termina justo en su inicio y con la misma
    plica); una voz puede quedar con huecos, que se llenan con silencios invisibles."""
    voices = []
    for e in sorted(events, key=lambda e: (onsets[id(e)], e['up'] is not True, e['cx'])):
        t = onsets[id(e)]
        fit = [v for v in voices if v['end'] <= t]
        if fit:
            pick = min(fit, key=lambda v: (v['up'] != e['up'] and None not in (v['up'], e['up']), v['end'] != t, t - v['end']))
            if pick['up'] != e['up'] and None not in (pick['up'], e['up']) and pick['end'] != t:
                pick = None
        else:
            pick = None
        if pick is None:
            pick = {'events': [], 'end': t, 'start': t, 'up': e['up']}
            voices.append(pick)
        pick['events'].append((t, e))
        pick['end'] = t + e['dur']
        if pick['up'] is None or not e['rest']:
            pick['up'] = e['up']
    return voices


def split_voices(events, length, staff_mid, partial=False, brackets=()):
    """Reparte los eventos en voces con su inicio. Los puntillos de cabezas compartidas por dos plicas se prueban
    en las dos voces. Las notas de adorno van con el evento siguiente (`graces`)."""
    graces = [e for e in events if e.get('grace')]
    events = [e for e in events if not e.get('grace')]
    for g in graces:
        g['cx'] = event_x(g)
        after = [e for e in events if not e['rest'] and e['cx'] > g['cx'] - 1] if False else None
    for e in events:
        e['cx'] = event_x(e)
    apply_tuplets(events, brackets, staff_mid)
    for g in sorted(graces, key=lambda g: g['cx']):
        after = [e for e in events if not e['rest'] and event_x(e) > g['cx']]
        if not after:
            raise ReadError(f"nota de adorno sin nota siguiente en x={g['cx']:.1f}")
        target = min(after, key=lambda e: (event_x(e) - g['cx'], abs(e['heads'][0].cy - g['heads'][0].cy)))
        target.setdefault('graces', []).append(g)
    for e in events:
        e['cx'] = event_x(e)
        if e['dur'] is None:  # silencio de redonda: compas completo
            e['dur'] = length
            e['whole_rest'] = True
        e.setdefault('base', e['dur'])
        e.setdefault('nominal', e['base'])
    # Un puntillo que reclaman dos eventos (cabeza con dos plicas, silencio junto a una cabeza) puede ser de cualquiera.
    claims = {}
    for e in events:
        if e.get('dot') is not None:
            claims.setdefault(id(e['dot']), []).append(e)
    ambiguous = [e for evs in claims.values() if len(evs) > 1 for e in evs][:12]
    for mask in range(2 ** len(ambiguous)):
        for i, e in enumerate(ambiguous):
            e['dur'] = e['base'] * (e['factor'] if not (mask >> i) & 1 else 1)
        res = layout(events, length, partial)
        if res is None:
            continue
        onsets, total = res
        voices = chain(events, onsets)
        if len(voices) <= 4:
            voices.sort(key=lambda v: (v['up'] is not True, v['start']))
            return {i + 1: v['events'] for i, v in enumerate(voices)}, total
    raise ReadError('voces que no suman: ' + ' '.join(
        f"{e['cx']:.0f}:{e['dur']}{'r' if e['rest'] else ('^' if e['up'] else 'v')}" for e in sorted(events, key=lambda e: e['cx'])))


def apply_durations(events, fixes):
    """Correcciones a mano: [direccion ('up'/'down'), orden de la nota en esa direccion (desde 1), figura 'n/d']."""
    for direction, order, value in fixes:
        notes = sorted([e for e in events if not e['rest'] and e['up'] is (direction == 'up')], key=lambda e: e['x'])
        e = notes[order - 1]
        e['dur'] = e['base'] = e['nominal'] = F(value)
        e['dot'] = None


def read_lesson(doc, pages, warnings=None, drop_harmonic_heads=False, durations=None, drop_d=False):
    measures = []
    warnings = [] if warnings is None else warnings
    time = None
    fifths = None
    for pn in pages:
        page = doc[pn]
        fills, strokes = G.page_glyphs(page)
        for system in G.staves(strokes):
            bars = G.barlines(strokes, fills, system)
            digits = G.tab_digits(page, system, G.OPEN_DROP_D if drop_d else G.OPEN)
            brackets = G.tuplet_brackets(strokes, system)
            bounds = bars
            if not bounds or bounds[0] - system['x0'] > 5:
                bounds = [system['x0']] + bounds
            first_x = bounds[0]
            for i in range(len(bounds) - 1):
                x0, x1 = bounds[i], bounds[i + 1]
                if x1 - x0 < 8:
                    continue
                ts = time_signature(fills, system, x0, x1)
                key_from = clef_end(fills, system) if i == 0 else x0
                k, key_x = key_signature(fills, system, key_from)
                if k is not None:
                    fifths = k
                elif i == 0:
                    fifths = 0  # Guitar Pro repite la armadura en cada sistema: sin alteraciones, do mayor
                start = max(key_x, ts[2] + 6 if ts else key_from)
                new_time = ts[:2] if ts else None
                if new_time:
                    time = new_time
                if time is None:
                    raise ReadError('sin cifra de compas')
                length = F(4 * time[0], time[1])
                events = read_measure(fills, system, start - 2, x1)
                mdigits = [t for t in digits if x0 < t['x'] < x1]
                if not events and not mdigits:
                    continue
                pickup = 1 if measures and measures[0]['total'] < measures[0]['length'] else 0
                fix = (durations or {}).get(str(len(measures) + 1 - pickup))
                if fix:
                    apply_durations(events, fix)
                try:
                    attach_tab(events, mdigits, system['staff'], warnings, drop_harmonic_heads)
                    voices, total = split_voices(events, length, system['staff'][2], partial=True,
                                                 brackets=[b for b in brackets if x0 - 3 < b[0] < x1])
                except ReadError as e:
                    raise ReadError(f"p{pn + 1} x{x0:.0f}-{x1:.0f} y{system['staff'][0] - 40:.0f}-{system['tab'][-1] + 5:.0f}: {e}")
                measures.append({'page': pn + 1, 'x': (x0, x1), 'time': time, 'new_time': new_time, 'fifths': fifths,
                                 'voices': voices, 'total': total, 'length': length})
    resolve_ties(measures)
    return measures


def resolve_ties(measures):
    """Las cabezas sin cifra continuan la ultima nota anterior de la misma letra y octava (cualquier voz)."""
    history = []
    for mi, m in enumerate(measures):
        evs = sorted([e for v in m['voices'].values() for _, e in v if not e['rest']], key=lambda e: e['x'])
        for e in evs:
            for note in e['notes']:
                if note.get('missing'):
                    prev = next((n for n in reversed(history) if n['step'] == note['step'] and n['octave'] == note['octave']
                                 and not n.get('missing')), None)
                    if prev is None:
                        raise ReadError(f"compas {mi + 1}: cabeza sin cifra de TAB en x={note['hx']:.1f} "
                                        f"({note['step']}{note['octave']}) y sin nota anterior que la ligue")
                    note.update({k: prev[k] for k in ('alter', 'string', 'fret', 'midi')})
                    note['tied'] = True
                    note.pop('missing')
                    m.setdefault('ties', 0)
                    m['ties'] += 1
            history.extend(n for n in e['notes'] if not n.get('shared'))


def check(measures):
    problems = []
    for i, m in enumerate(measures):
        if m['total'] != m['length'] and i not in (0, len(measures) - 1):
            problems.append(f"compas {i + 1} (p{m['page']}): suma {m['total']} de {m['length']}")
    return problems


if __name__ == '__main__':
    doc = pymupdf.open(G.source_path())
    pages = lesson_pages(doc)
    for n in [int(a) for a in sys.argv[1:]] or sorted(pages):
        try:
            warnings = []
            ms = read_lesson(doc, pages[n], warnings)
            probs = check(ms)
            ties = sum(m.get('ties', 0) for m in ms)
            print(n, len(ms), 'compases', ms[0]['time'] if ms else '', 'ok' if not probs else probs,
                  f'ligaduras sin cifra: {ties}' if ties else '', *warnings)
        except ReadError as e:
            print(n, 'ERROR', e)
