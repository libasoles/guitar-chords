"""Lee la geometria del PDF de Guitar Pro 6 de Marieh (Sagreras, libro 2) sin OCR.

Guitar Pro dibuja los glifos musicales como trazos rellenos (cada uno dos veces) y escribe la TAB como texto
(fuente GuitarPro6Jazz). De la TAB salen cuerda y traste de cada nota, y por tanto la altura; de la notacion, el
ritmo (cabeza, plica, barras, corchetes, puntillos, silencios) y la voz (direccion de la plica). Cada cabeza se
empareja con su cifra de la TAB por posicion horizontal y altura.

    python scripts/sagreras-segundas/gp_notes.py PAGINA   # vuelca lo leido de una pagina (desde 1)
"""
import os
import sys
from collections import defaultdict

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE_REL = os.path.join('resources', 'sagreras', 'segundas-lecciones', 'fuentes', 'segundas-lecciones-marieh.pdf')

OPEN = [64, 59, 55, 50, 45, 40]  # cuerdas 1-6, alturas sonantes
OPEN_DROP_D = [64, 59, 55, 50, 45, 38]
TAB_FONT = 'GuitarPro6Jazz'
HARMONIC_SHIFT = {12: 12, 7: 19, 19: 19, 5: 24, 24: 24, 4: 28, 9: 28, 16: 28, 3: 31}  # semitonos sobre la cuerda al aire


def source_path():
    """El PDF original: en resources/ del checkout, o del checkout principal si esto es un worktree."""
    here = os.path.join(ROOT, SOURCE_REL)
    if os.path.exists(here):
        return here
    marker = os.sep + '.claude' + os.sep + 'worktrees' + os.sep
    if marker in ROOT:
        main = os.path.join(ROOT.split(marker)[0], SOURCE_REL)
        if os.path.exists(main):
            return main
    raise SystemExit('falta el original: ' + SOURCE_REL)


class Glyph:
    __slots__ = ('kind', 'x0', 'y0', 'x1', 'y1', 'n', 'items', 'points')

    def __init__(self, kind, rect, n, items, points=()):
        self.kind, self.n, self.items, self.points = kind, n, items, points
        self.x0, self.y0, self.x1, self.y1 = rect.x0, rect.y0, rect.x1, rect.y1

    @property
    def w(self):
        return self.x1 - self.x0

    @property
    def h(self):
        return self.y1 - self.y0

    @property
    def cx(self):
        return (self.x0 + self.x1) / 2

    @property
    def cy(self):
        return (self.y0 + self.y1) / 2

    def __repr__(self):
        return f'{self.kind}({self.x0:.1f},{self.y0:.1f},{self.w:.1f}x{self.h:.1f}/{self.n})'


def near(a, b, tol):
    return abs(a - b) <= tol


def classify(g):
    """Clase de un trazo relleno por su firma (numero de tramos y tamano). None: digitacion, texto u otro."""
    n, w, h = g.n, g.w, g.h
    if g.items == 're':
        if w < 0.6 and h > 6:
            return 'stem'
        if h < 0.6 and w > 6:
            return 'ledger_or_bar'
        return None
    if g.items == 'llll' and w > 4:
        return 'beam'
    if n == 9 and near(w, 7.2, 0.5) and near(h, 5.3, 0.5):
        return 'head_black'
    if n == 9 and near(w, 4.7, 0.5) and near(h, 3.5, 0.5):
        return 'head_grace'
    if n == 13 and near(w, 7.3, 0.5) and near(h, 5.5, 0.4):
        return 'head_half'
    if n == 13 and near(w, 7.3, 0.5) and near(h, 5.2, 0.15):
        return 'head_half'
    if n == 12 and near(w, 7.7, 0.5) and near(h, 5.9, 0.5):
        return 'head_harm_black'
    if n == 16 and near(w, 7.8, 0.5) and near(h, 6.1, 0.5):
        return 'head_harm_half'
    if n == 4 and g.items == 'lccc' and near(w, 4.4, 0.5) and near(h, 11.7, 1.0):
        return 'flag8'
    if n == 40 and near(w, 4.1, 0.4) and near(h, 11.9, 0.6):
        return 'rest4'
    if n == 30 and near(w, 4.6, 0.4) and near(h, 7.8, 0.6):
        return 'rest8'
    if n == 45 and near(w, 5.6, 0.4) and near(h, 12.4, 0.6):
        return 'rest16'
    if n == 8 and near(w, 2.5, 0.3) and near(h, 1.7, 0.3):
        return 'dot'
    if n == 61 and near(w, 5.8, 0.5) and near(h, 12.2, 0.8):
        return 'sharp'
    if n == 28 and near(w, 3.4, 0.5) and near(h, 12.9, 0.8):
        return 'natural'
    if n == 28 and near(w, 5.1, 0.5) and near(h, 9.5, 0.8):
        return 'flat'
    return None


def page_glyphs(page):
    """Trazos rellenos (sin duplicados) y lineas de trazo de la pagina."""
    seen, fills, strokes = set(), [], []
    for d in page.get_drawings():
        r = d['rect']
        items = ''.join(i[0] for i in d['items'])
        key = (d['type'], round(r.x0, 2), round(r.y0, 2), round(r.x1, 2), round(r.y1, 2), items)
        if key in seen:
            continue
        seen.add(key)
        if d['type'] == 'f':
            points = [(i[1].x, i[1].y) for i in d['items'] if i[0] == 'l'] if items == 'llll' else ()
            fills.append(Glyph(None, r, len(d['items']), items, points))
        elif 's' in d['type']:
            strokes.append((r, items, d.get('width') or 0, d))
    for g in fills:
        g.kind = classify(g)
    return fills, strokes


def cluster(values, tol):
    out = []
    for v in sorted(values):
        if out and v - out[-1][-1] <= tol:
            out[-1].append(v)
        else:
            out.append([v])
    return [sum(c) / len(c) for c in out]


def staves(strokes):
    """Sistemas: [(lineas del pentagrama (5 y), lineas de la TAB (6 y), x0, x1)] de arriba abajo."""
    ys = defaultdict(list)
    for r, items, width, _ in strokes:
        if items == 'l' and r.height < 0.01 and r.width > 20:
            ys[round(r.y0, 1)].append((r.x0, r.x1))
    lines = sorted(ys)
    groups, cur = [], []
    for y in lines:
        if cur and y - cur[-1] > 8:
            groups.append(cur)
            cur = []
        cur.append(y)
    if cur:
        groups.append(cur)
    systems = []
    staff = None
    for grp in groups:
        if len(grp) == 5:
            staff = grp
        elif len(grp) == 6 and staff is not None:
            xs = [x for y in staff for seg in ys[y] for x in seg]
            systems.append({'staff': staff, 'tab': grp, 'x0': min(xs), 'x1': max(xs)})
            staff = None
    return systems


def barlines(strokes, fills, system):
    """x de las barras de compas del sistema (trazos que cruzan el pentagrama o rellenos gruesos)."""
    top, bottom = system['staff'][0], system['staff'][-1]
    xs = []
    for r, items, width, _ in strokes:
        if items == 'l' and r.width < 0.01 and r.y0 <= top + 0.5 and r.y1 >= bottom - 0.5 and r.y1 - r.y0 < 30:
            xs.append(r.x0)
    for g in fills:
        if g.items == 're' and g.w > 1 and g.w < 4 and g.y0 <= top + 0.5 and g.y1 >= bottom - 0.5:
            xs.append(g.cx)
    return cluster(xs, 3)


def tab_digits(page, system, opens=OPEN):
    """Cifras de la TAB: [{x, string (1-6), fret, tied}] (entre parentesis = ligadura de prolongacion)."""
    tab = system['tab']
    gap = (tab[-1] - tab[0]) / 5
    chars = []
    for block in page.get_text('rawdict')['blocks']:
        for line in block.get('lines', []):
            for span in line['spans']:
                if TAB_FONT not in span['font'] or not (7 < span['size'] < 12):
                    continue
                for c in span['chars']:
                    x, y = c['origin']
                    if tab[0] - gap < y < tab[-1] + gap:
                        chars.append((c['c'], x, y, c['bbox'], span['size'] < 9))
    rows = defaultdict(list)
    seen = set()
    for ch, x, y, bbox, small in chars:
        key = (ch, round(x, 1), round(y, 1))
        if key in seen:  # Guitar Pro escribe cada cifra dos veces
            continue
        seen.add(key)
        cy = (bbox[1] + bbox[3]) / 2
        s = min(range(6), key=lambda i: abs(tab[i] - cy))
        if abs(tab[s] - cy) < gap * 0.5:
            rows[s].append((x, ch, bbox, small))
    out = []
    for s, items in rows.items():
        items.sort()
        tok, paren, angle = None, False, False
        for x, ch, bbox, small in items:
            if ch in '(<':
                paren, angle = paren or ch == '(', angle or ch == '<'
                continue
            if ch in ')>':
                paren = paren and ch != ')'
                angle = angle and ch != '>'
                continue
            if not ch.isdigit():
                continue
            if tok and x - tok['xend'] < 1.5 and tok['tied'] == paren and tok['small'] == small:
                tok['fret'] = tok['fret'] * 10 + int(ch)
                tok['xend'] = bbox[2]
                tok['x'] = (tok['x0'] + bbox[2]) / 2  # centrado
                continue
            tok = {'x0': bbox[0], 'xend': bbox[2], 'x': (bbox[0] + bbox[2]) / 2, 'string': s + 1,
                   'fret': int(ch), 'tied': paren, 'small': small, 'harmonic': angle}
            out.append(tok)
    for t in out:
        # Altura escrita (clave de sol octava baja). Un armonico natural <N> suena el parcial de ese traste.
        shift = HARMONIC_SHIFT.get(t['fret'], t['fret']) if t['harmonic'] else t['fret']
        t['midi'] = opens[t['string'] - 1] + shift + 12
    return out


if __name__ == '__main__':
    doc = pymupdf.open(source_path())
    page = doc[int(sys.argv[1]) - 1]
    fills, strokes = page_glyphs(page)
    for sys_ in staves(strokes):
        print('sistema', [round(y, 1) for y in sys_['staff']], [round(y, 1) for y in sys_['tab']])
        print('  barras', [round(x, 1) for x in barlines(strokes, fills, sys_)])
        for t in sorted(tab_digits(page, sys_), key=lambda t: t['x']):
            print('  tab', round(t['x'], 1), t['string'], t['fret'], 'lig' if t['tied'] else '')
        top, bottom = sys_['staff'][0] - 30, sys_['tab'][0] - 5
        for g in sorted(fills, key=lambda g: g.x0):
            if top < g.cy < bottom:
                print('  ', g.kind, g)


def tuplet_brackets(strokes, system):
    """Corchetes de tresillo: [(x0, x1, y)] (dos tramos de 0,75 pt, a veces inclinados, a cada lado de la cifra)."""
    top, bottom = system['staff'][0] - 45, system['tab'][0] - 4
    segs = []
    for r, items, width, _ in strokes:
        if items == 'l' and abs(width - 0.75) < 0.1 and r.height < 3 and 3 < r.width < 40 and top < r.y0 < bottom:
            segs.append((r.x0, r.x1, (r.y0 + r.y1) / 2))
    segs.sort()
    out, used = [], set()
    for i, a in enumerate(segs):
        if i in used:
            continue
        for j in range(i + 1, len(segs)):
            b = segs[j]
            if j not in used and 3 < b[0] - a[1] < 14 and abs(b[2] - a[2]) < 4:
                out.append((a[0], b[1], (a[2] + b[2]) / 2))
                used.update((i, j))
                break
    return out
