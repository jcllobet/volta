"""A real place for a film shot, out of the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0, with the colours of its photographs).
uv run --no-project --with 'laspy[lazrs]',numpy,scipy,pillow python tools/film/arrivals/scan.py <site.json> <out folder> <folder with .laz> [more folders]
Writes ground.npz (heights, fine near the cameras and coarse far off), ground-near.png and ground-far.png (its colours), high.npz (tops of buildings) and points.npz (trees, shrubs, cars: as coloured points; plants are told from steel by the infrared channel, only as dense as the cameras can tell apart).
site.json: origin [E, N], near [half size in m, step], far [E0, N0, E1, N1, step], eyes [[E, N, azimuth, half angle, reach], ...], bare [metres around each eye without points], whole [[E, N, metres], ...]: buildings that stay as points, for towers no outline can tell."""
import json
import sys
from pathlib import Path

import laspy
import numpy as np
from PIL import Image
from scipy import ndimage

GROUND, PLANTS, HOUSE, NOISE = (2, 8), (3, 4, 5), 6, 7
SHARP, LOOSE = .00052, .0032


def tiles(box, folders):
    for e in range(int(box[0] // 1000), int(box[2] // 1000) + 1):
        for n in range(int(box[1] // 1000), int(box[3] // 1000) + 1):
            name = f'{e}{n % 1000}.laz' if n >= 1000 else f'{e}{n}.laz'
            for f in folders:
                if (Path(f) / name).exists():
                    yield Path(f) / name
                    break


def read(path):
    with laspy.open(path, laz_backend=laspy.LazBackend.LazrsParallel) as f:
        for c in f.chunk_iterator(6_000_000):
            red, warm = np.asarray(c.red, np.float32), np.asarray(c.nir, np.float32)
            yield np.stack([np.asarray(c.x), np.asarray(c.y), np.asarray(c.z)], 1), (np.stack([c.red, c.green, c.blue], 1) >> 8).astype(np.uint8), np.asarray(c.classification), (warm - red) / (warm + red + 1)


class Raster:
    """Rows from north to south."""

    def __init__(self, box, step, fill):
        self.box, self.step = box, step
        self.w, self.h = int(round((box[2] - box[0]) / step)), int(round((box[3] - box[1]) / step))
        self.a = np.full(self.w * self.h, fill, np.float32)

    def cells(self, P):
        i, j = ((P[:, 0] - self.box[0]) / self.step).astype(int), ((self.box[3] - P[:, 1]) / self.step).astype(int)
        ok = (i >= 0) & (j >= 0) & (i < self.w) & (j < self.h)
        return ok, (j * self.w + i)[ok]

    def low(self, P):
        ok, k = self.cells(P)
        np.minimum.at(self.a, k, P[ok, 2].astype(np.float32))

    def high(self, P):
        ok, k = self.cells(P)
        np.maximum.at(self.a, k, P[ok, 2].astype(np.float32))

    def grid(self):
        return self.a.reshape(self.h, self.w)


class Colours:
    def __init__(self, box, step):
        self.r = Raster(box, step, 0)
        self.sum, self.n = np.zeros((len(self.r.a), 3), np.float32), np.zeros(len(self.r.a), np.float32)

    def add(self, P, C):
        ok, k = self.r.cells(P)
        for q in range(3):
            self.sum[:, q] += np.bincount(k, C[ok, q], len(self.n))
        self.n += np.bincount(k, None, len(self.n))

    def save(self, path):
        a = (self.sum / np.maximum(self.n, 1)[:, None]).reshape(self.r.h, self.r.w, 3)
        hole = (self.n == 0).reshape(self.r.h, self.r.w)
        i = ndimage.distance_transform_edt(hole, return_distances=False, return_indices=True)
        a = a[tuple(i)]
        soft = ndimage.gaussian_filter(a, (1.2, 1.2, 0))
        a[hole] = soft[hole]
        Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(path)


def filled(a):
    hole = ~np.isfinite(a)
    i = ndimage.distance_transform_edt(hole, return_distances=False, return_indices=True)
    b = a[tuple(i)]
    soft = ndimage.gaussian_filter(b, 3)
    b[hole] = soft[hole]
    return b


def rooted(P, up, cell=2.5, gap=4.5):
    """False for what hangs in the air: wires over the trees, with nothing for some metres below them."""
    if not len(P):
        return np.ones(0, bool)
    q = np.floor((P[:, :2] - P[:, :2].min(0)) / cell).astype(np.int64)
    key = (q[:, 0] << 32) | q[:, 1]
    o = np.lexsort((up, key))
    k, u = key[o], up[o]
    first = np.r_[True, k[1:] != k[:-1]]
    jump = np.where(first, u > 7, np.r_[0, np.diff(u)] > gap)
    run = np.cumsum(jump)
    start = np.maximum.accumulate(np.where(first, np.arange(len(k)), 0))
    loose = run - run[start] + jump[start] > 0
    ok = np.empty(len(P), bool)
    ok[o] = ~loose
    return ok


def fineness(P, eyes):
    """Size of the cubes that keep one point each, by what each camera can tell apart at that distance."""
    best = np.full(len(P), np.inf)
    for e, n, az, half, reach in eyes:
        dx, dy = P[:, 0] - e, P[:, 1] - n
        d = np.hypot(dx, dy)
        off = np.abs((np.degrees(np.arctan2(dx, dy)) - az + 180) % 360 - 180)
        seen = (off < half) & (d < reach)
        best = np.minimum(best, np.where(seen, np.maximum(d * SHARP, .11), np.where(d < 700, np.maximum(d * LOOSE, .5), np.inf)))
    return best


def thin(P, C, size):
    level = np.ceil(np.log2(np.maximum(size, .11) / .11)).astype(np.int64)
    cube = .11 * 2. ** level
    q = np.floor((P - P.min(0)) / cube[:, None]).astype(np.int64)
    key = (level << 58) | (q[:, 0] << 38) | (q[:, 1] << 18) | q[:, 2]
    _, i = np.unique(key, return_index=True)
    return P[i], C[i], cube[i]


def main(site, out, folders):
    s = json.loads(Path(site).read_text())
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    O = np.array([*s['origin'], 0.])
    r, step = s['near']
    near = [O[0] - r, O[1] - r, O[0] + r, O[1] + r]
    *far, coarse = s['far']
    low, wide, tops = Raster(near, step, np.inf), Raster(far, coarse, np.inf), Raster(far, 1., -np.inf)
    shade, tone = Colours(near, s.get('tone', .25)), Colours(far, 2.)
    names = list(tiles([min(near[0], far[0]), min(near[1], far[1]), max(near[2], far[2]) - 1, max(near[3], far[3]) - 1], folders))
    print(len(names), 'tiles', flush=True)
    for path in names:
        for P, C, K, _ in read(path):
            g = np.isin(K, GROUND)
            low.low(P[g]); wide.low(P[g]); tops.high(P[K == HOUSE])
            tone.add(P, C)
    G, W = filled(np.where(np.isfinite(low.grid()), low.grid(), np.nan)), filled(np.where(np.isfinite(wide.grid()), wide.grid(), np.nan))
    at = lambda P, r, a: a[((r.box[3] - P[:, 1]) / r.step).astype(int).clip(0, r.h - 1), ((P[:, 0] - r.box[0]) / r.step).astype(int).clip(0, r.w - 1)]
    keepP, keepC, keepR = [], [], []
    for path in names:
        p, c = [], []
        for P, C, K, leaf in read(path):
            inner = (np.abs(P[:, 0] - O[0]) < r) & (np.abs(P[:, 1] - O[1]) < r)
            base = np.where(inner, at(P, low, G), at(P, wide, W))
            up = P[:, 2] - base
            if inner.any():
                flat = inner & (up < .45)
                shade.add(P[flat], C[flat])
            away = np.min([np.hypot(P[:, 0] - e, P[:, 1] - n) for e, n, *_ in s['eyes']], 0)
            living = np.isin(K, PLANTS) | ((K == 12) & (leaf > .10) & (up < 16))
            high = (up > .35) & ~np.isin(K, (*GROUND, HOUSE, NOISE)) & (up < 36) & (living | (up < 3.2) | ((away > 1500) & (up < 25)))
            high[high] = rooted(P[high], up[high])
            for e, n, rr in s.get('whole', []):
                high |= (np.hypot(P[:, 0] - e, P[:, 1] - n) < rr) & (up > .5) & (up < 260) & (K != NOISE)
            P, C = P[high], C[high]
            size = fineness(P, s['eyes'])
            ok = np.isfinite(size)
            for e, n, rr in s.get('bare', []):
                ok &= np.hypot(P[:, 0] - e, P[:, 1] - n) > rr
            P, C, size = P[ok], C[ok], size[ok]
            if len(P):
                P, C, size = thin(P, C, size)
                p.append(P); c.append((C, size))
        if p:
            P, C, size = np.vstack(p), np.vstack([q[0] for q in c]), np.concatenate([q[1] for q in c])
            P, C, size = thin(P, C, size)
            keepP.append((P - O).astype(np.float32)); keepC.append(C); keepR.append(size.astype(np.float32))
            print(path.stem, len(P), flush=True)
    shade.save(out / 'ground-near.png'); tone.save(out / 'ground-far.png')
    np.savez(out / 'ground.npz', near=G, near_hole=~np.isfinite(low.grid()), near_box=np.array(near), near_step=step, far=W, far_box=np.array(far), far_step=coarse, origin=O)
    np.savez_compressed(out / 'high.npz', a=tops.grid(), box=np.array(far), step=1.)
    np.savez(out / 'points.npz', P=np.vstack(keepP), C=np.vstack(keepC), size=np.concatenate(keepR))
    print('points', sum(map(len, keepP)))


def roofs(site, out, folders):
    """roofs-near.png: the colours of the roofs near the cameras, as fine as those of the ground."""
    s = json.loads(Path(site).read_text())
    (e, n), (r, _) = s['origin'], s['near']
    box = [e - r, n - r, e + r, n + r]
    shade = Colours(box, s.get('tone', .25))
    for path in tiles([box[0], box[1], box[2] - 1, box[3] - 1], folders):
        for P, C, K, _ in read(path):
            shade.add(P[K == HOUSE], C[K == HOUSE])
    shade.save(Path(out) / 'roofs-near.png')


if __name__ == '__main__':
    if sys.argv[1] == 'roofs':
        roofs(sys.argv[2], sys.argv[3], sys.argv[4:])
        sys.exit()
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
