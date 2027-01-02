"""Logos, numbers and lit signs on the skin of a car, from marks.json (written by marks_make.py)."""
import json
from pathlib import Path

import numpy as np

from body_skin import Table, outline

DATA = json.loads((Path(__file__).resolve().parents[2] / 'work/trains/marks.json').read_text())


def figure(shapes, h, margin=.02):
    """One distance for all shapes, negative in the ink. A shape is a list of loops; a loop inside another is a hole."""
    parts = [[outline(np.array(q, float)) for q in loops] for loops in shapes]

    def one(loops, x, y):
        d = np.stack([p(x, y) for p in loops])
        return np.where((d < 0).sum(0) % 2, -1, 1) * np.abs(d).min(0)
    f = lambda x, y: np.min([one(loops, x, y) for loops in parts], 0)
    P = np.vstack([np.array(q, float) for loops in shapes for q in loops])
    return Table(f, P.min(0) - margin, P.max(0) + margin, h)


def letter(car, name, axes, at, width, flip=False, slant=0., tint=None, mirror=False, where=None, lift=.0008):
    """Lays a mark on the skin. axes: 'side' (z, y) or 'front' (x, y); at: its lower left corner there; flip: read from the other side; where: only inside this region."""
    a = {'side': 2, 'front': 0}[axes]
    for mat, shapes in DATA['marks'][name].items():
        size = width / max(p[0] for l in shapes for q in l for p in q) if name not in ('renfe_ave', 'fgc') else width
        placed = [[[((-x if flip else x) * size + slant * y * size, y * size) for x, y in q] for q in loops] for loops in shapes]
        g = figure(placed, max(.0015, width / 420))
        region = lambda P, g=g: g(P[:, a] - at[0], P[:, 1] - at[1])
        if where:
            inner = region
            region = lambda P, inner=inner: np.maximum(inner(P), where(P))
        piece = car.skin.part(region, least=.003, fit=.0004)
        sheet = piece.sheet(lift)
        ink = tint or (mat if mat != 'ink' else 'mark_dark')
        if mirror == 'left':
            V, N, T = sheet
            sheet = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]
        car.heap.add(car.name, ink, sheet)


def sign(heap, part, name, at, right, up, high, mat='led_amber', dot=.72):
    """A lit sign of round dots. at: its middle; right, up: unit directions as read; high: height of the letters."""
    rows = DATA['signs'][name]
    step = high / len(rows)
    at, right, up = (np.asarray(q, float) for q in (at, right, up))
    n = np.cross(right, up)
    a = np.linspace(0, 2 * np.pi, 7)[:-1]
    V, T = [], []
    for j, row in enumerate(rows):
        for i, c in enumerate(row):
            if c == '#':
                o = at + right * (i - len(row) / 2 + .5) * step + up * ((len(rows) - 1) / 2 - j) * step
                k = len(V)
                V += [o + (right * np.cos(t) + up * np.sin(t)) * step * dot / 2 for t in a]
                T += [[k, k + q, k + q + 1] for q in range(1, 5)]
    V = np.array(V)
    heap.add(part, mat, (V, np.tile(n, (len(V), 1)), np.array(T)))
