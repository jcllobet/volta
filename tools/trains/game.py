"""The driver's end of a train for the game: the same formulas as in the film, cut with far fewer triangles. src/transit/stock/cast.js reads it.
uv run --no-project --with numpy,scipy python tools/trains/game.py fgc113 public/data/transit/stock/fgc113.json
ENDS, by series: deep metres back from the front that the piece reaches; leave materials that the game draws itself; the rest is how fine the surface is cut."""
import base64
import gzip
import importlib
import json
import struct
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hull  # noqa: E402
from lathe import Heap, join, tidy  # noqa: E402

ENDS = {'fgc113': dict(deep=2.7, leave=('lamp', 'glass_lamp', 'chrome', 'black', 'rubber', 'led', 'screen', 'sign_red', 'lens_red', 'decal', 'mint', 'mark'), grid=.16, bend=10., off=.005, least=.035, most=1.2, fit=.004)}


def coarse(E):
    """Makes every skin and every cut of hull.py rougher."""
    skin, part = hull.Prow.skin, hull.Skin.part
    hull.Prow.skin = lambda self, h, z0=-.1, z1=None, **fine: skin(self, E['grid'], z0, E['deep'] + .5, bend=E['bend'], off=E['off'], least=E['least'], most=E['most'])
    hull.Skin.part = lambda self, g, w=0., least=.004, near=.03, fit=.0001: part(self, g, w, E['least'], .12, E['fit'])


def clipped(V, N, T, deep):
    """Cuts away what lies farther back than `deep`."""
    out = [], [], []
    n = 0
    inside = V[:, 2] <= deep + 1e-6
    whole = inside[T].all(1)
    for t in T[~whole & inside[T].any(1)]:
        poly = []
        for a, b in zip(t, np.roll(t, -1)):
            if inside[a]:
                poly.append((V[a], N[a]))
            if inside[a] != inside[b]:
                k = (deep - V[a, 2]) / (V[b, 2] - V[a, 2])
                poly.append((V[a] + (V[b] - V[a]) * k, N[a] + (N[b] - N[a]) * k))
        out[0].extend(p for p, _ in poly); out[1].extend(q for _, q in poly)
        out[2].extend((n, n + i, n + i + 1) for i in range(1, len(poly) - 1))
        n += len(poly)
    keep = T[whole]
    used, at = np.unique(keep, return_inverse=True)
    A = V[used], N[used], at.reshape(-1, 3)
    return tidy(*(join(A, (np.array(out[0]), np.array(out[1]), np.array(out[2]))) if out[2] else A))


def steps(a):
    """Numbers as steps from the one before, low bytes and high bytes apart: that packs best."""
    d = np.diff(a.astype(np.int64), axis=0, prepend=0).astype(np.int16).astype(np.int32)
    z = ((d << 1) ^ (d >> 31)).astype(np.uint16).T.ravel()
    return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()


def main(series, out):
    E = ENDS[series]
    coarse(E)
    T = importlib.import_module(series)
    heap = Heap()
    T.nose(heap, lettering=False)
    parts, data, low, high = [], b'', np.full(3, 1e9), np.full(3, -1e9)
    pieces = {}
    for mat, L in sorted(heap.parts['body'].items()):
        if mat.startswith(E['leave']) and mat != 'black_gloss':
            continue
        V, N, F = clipped(*join(*L), E['deep'])
        if len(F):
            pieces[mat] = V, N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9), F
            low, high = np.minimum(low, V.min(0)), np.maximum(high, V.max(0))
    for mat, (V, N, F) in pieces.items():
        assert len(V) < 65536, mat
        q = np.round((V - low) / (high - low) * 65535).astype(np.uint16), np.round(N * 127).astype(np.int16), F.astype(np.uint16)
        at = []
        for a in q:
            at.append(len(data))
            data += steps(a)
        parts.append({'m': mat, 'n': len(V), 't': len(F), 'at': at})
        print(f'{mat:14} {len(V):6} points {len(F):6} triangles')
    head = json.dumps({'min': low.round(4).tolist(), 'max': high.round(4).tolist(), 'parts': parts}).encode()
    raw = gzip.compress(struct.pack('<I', len(head)) + head + data, 9, mtime=0)
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(json.dumps({'z': base64.b64encode(raw).decode()}))
    print(sum(p['t'] for p in parts), 'triangles', Path(out).stat().st_size, 'bytes')


if __name__ == '__main__':
    main(*sys.argv[1:3])
