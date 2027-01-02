"""Houses from the outlines of OpenStreetMap (ODbL), as high as the laser scan says: walls with metres on them for a pattern of windows, roofs for the colours of the scan.
uv run --no-project --with numpy,pyproj,mapbox-earcut python tools/film/arrivals/town.py <site.json> <out folder> <osm_buildings.json>"""
import json
import sys
from pathlib import Path

import mapbox_earcut as earcut
import numpy as np
from pyproj import Transformer


def rings(e):
    if e['type'] == 'way':
        yield [(p['lon'], p['lat']) for p in e.get('geometry', [])], []
        return
    outer = [[(p['lon'], p['lat']) for p in m['geometry']] for m in e.get('members', []) if m.get('role') == 'outer' and 'geometry' in m]
    inner = [[(p['lon'], p['lat']) for p in m['geometry']] for m in e.get('members', []) if m.get('role') == 'inner' and 'geometry' in m]
    for o in outer:
        if len(o) > 3 and o[0] == o[-1]:
            yield o, [q for q in inner if len(q) > 3 and q[0] == q[-1]] if len(outer) == 1 else []


def inside(P, x, y):
    a, b = P, np.roll(P, -1, 0)
    c = np.zeros(x.shape, bool)
    for (x0, y0), (x1, y1) in zip(a, b):
        if y0 != y1:
            c ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return c


def main(site, out, osm):
    s = json.loads(Path(site).read_text())
    out = Path(out)
    O = np.array(s['origin'], float)
    G, H = np.load(out / 'ground.npz'), np.load(out / 'high.npz')
    far, fb, fs, tops, tb = G['far'], G['far_box'], float(G['far_step']), H['a'], H['box']
    to = Transformer.from_crs(4326, 25831, always_xy=True)
    V, F, UV, kind, tone = [], [], [], [], []
    n, left = 0, 0
    for k, e in enumerate(json.loads(Path(osm).read_text())['elements']):
        t = e.get('tags', {})
        for ring, holes in rings(e):
            if len(ring) < 4:
                continue
            loops = [np.stack(to.transform(*np.array(q[:-1]).T), 1) for q in [ring, *holes]]
            P = loops[0]
            c = P.mean(0)
            if not (fb[0] + 30 < c[0] < fb[2] - 30 and fb[1] + 30 < c[1] < fb[3] - 30):
                continue
            near = False
            for ex, ny, az, half, reach in s['eyes']:
                d = c - (ex, ny)
                off = abs((np.degrees(np.arctan2(*d)) - az + 180) % 360 - 180)
                near |= (off < half + 4 and np.hypot(*d) < reach) or np.hypot(*d) < 800
            if not near:
                continue
            x0, y0, x1, y1 = *P.min(0), *P.max(0)
            j0, j1, i0, i1 = int(tb[3] - y1), int(tb[3] - y0) + 1, int(x0 - tb[0]), int(x1 - tb[0]) + 1
            j0, j1, i0, i1 = max(j0, 0), min(j1, tops.shape[0]), max(i0, 0), min(i1, tops.shape[1])
            Y, X = np.mgrid[j0:j1, i0:i1]
            m = inside(P, X + tb[0] + .5, tb[3] - Y - .5)
            z = tops[j0:j1, i0:i1][m] if m.any() else np.array([])
            z = z[np.isfinite(z)]
            gi, gj = ((P[:, 0] - fb[0]) / fs).astype(int), ((fb[3] - P[:, 1]) / fs).astype(int)
            base = float(np.median(far[gj.clip(0, far.shape[0] - 1), gi.clip(0, far.shape[1] - 1)]))
            if len(z) > 3:
                top = float(np.percentile(z, 72))
            else:
                try:
                    top = base + 3.1 * float(t.get('building:levels', 0)) + 1
                except ValueError:
                    top = base
                left += 1
            if top - base < 2.4:
                continue
            hue = np.random.default_rng(k).random()
            for q in loops:
                a = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])
                if (a < 0) == (q is P):
                    q = q[::-1]
                r = np.roll(q, -1, 0)
                L = np.hypot(*(r - q).T)
                u = np.r_[0, np.cumsum(L)]
                for (x, y), (xx, yy), ua, ub in zip(q - O, r - O, u, u[1:]):
                    if ub - ua < .05:
                        continue
                    V += [(x, y, base - 2), (xx, yy, base - 2), (xx, yy, top), (x, y, top)]
                    UV += [(ua, -2), (ub, -2), (ub, top - base), (ua, top - base)]
                    F += [(n, n + 1, n + 2), (n, n + 2, n + 3)]
                    kind += [0, 0]; tone += [hue, hue]
                    n += 4
            A = np.vstack(loops)
            tri = earcut.triangulate_float64(A, np.cumsum([len(q) for q in loops]).astype(np.uint32)).reshape(-1, 3)
            V += [(x, y, top) for x, y in A - O]
            UV += [((x - fb[0]) / (fb[2] - fb[0]), (y - fb[1]) / (fb[3] - fb[1])) for x, y in A]
            p, q = A[tri[:, 1]] - A[tri[:, 0]], A[tri[:, 2]] - A[tri[:, 0]]
            under = p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0] < 0
            tri[under] = tri[under][:, ::-1]
            F += [tuple(n + q for q in f) for f in tri]
            kind += [1] * len(tri); tone += [hue] * len(tri)
            n += len(A)
    np.savez(out / 'town.npz', V=np.array(V, np.float32), F=np.array(F, np.int32), UV=np.array(UV, np.float32), kind=np.array(kind, np.int8), tone=np.array(tone, np.float32))
    print('faces', len(F), 'points', len(V), 'without scan', left)


if __name__ == '__main__':
    main(*sys.argv[1:4])
