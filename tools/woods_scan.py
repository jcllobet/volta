"""Crowns from the laser scan: python tools/woods_scan.py <folder with .laz> <folder for the results> [tile ...]
Source: "LiDAR Territorial" of the Institut Cartografic i Geologic de Catalunya (2021 to 2023, about 20 points a square metre), CC BY 4.0. One file is one square kilometre, named by its south-western corner: 426585 = easting 426, northing 4585.
For each tile it writes <tile>.npz: x0, z0 (game metres of the first dot) and, metre by metre, `tree` (height of the highest point of class 5 over the ground, in decimetres), `low` (the same for the classes 3 and 4) and `ground` (metres above the sea).
Needs laspy[lazrs], numpy, scipy, pyproj. About 20 s a tile; a tile that is done is not done again."""
import sys, os, math
import numpy as np, laspy
from concurrent.futures import ProcessPoolExecutor
from pyproj import Transformer
from scipy.ndimage import distance_transform_edt, gaussian_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city import LAT0, LON0, KX, KZ


def frame(e, n):
    """The straight line from easting and northing to the game's x and z, good to a centimetre inside one tile."""
    T = Transformer.from_crs(25831, 4326, always_xy=True); E = np.array([0, 1000, 0, 1000, 500.]); N = np.array([0, 0, 1000, 1000, 500.])
    lo, la = T.transform(E + e, N + n); A = np.c_[E, N, np.ones(5)]
    return np.linalg.lstsq(A, (lo - LON0) * KX, rcond=None)[0], np.linalg.lstsq(A, -(la - LAT0) * KZ, rcond=None)[0]


def one(job):
    src, dst, t = job; out = os.path.join(dst, t + '.npz')
    if os.path.exists(out): return t, 'there'
    e, n = int(t[:3]) * 1000, 4000000 + int(t[3:]) * 1000; fx, fz = frame(e, n)
    cx = [fx @ (a, b, 1) for a in (0, 1000) for b in (0, 1000)]; cz = [fz @ (a, b, 1) for a in (0, 1000) for b in (0, 1000)]
    x0, z0, w, h = math.floor(min(cx)), math.floor(min(cz)), 0, 0; w = math.ceil(max(cx)) - x0; h = math.ceil(max(cz)) - z0
    tree = np.full(w * h, -999, np.float32); low = tree.copy(); W2 = w // 2 + 1; gs = np.zeros(W2 * (h // 2 + 1)); gn = gs.copy(); seen = {}
    with laspy.open(os.path.join(src, t + '.laz')) as f:
        for c in f.chunk_iterator(4_000_000):
            k = np.asarray(c.classification); E = np.asarray(c.x) - e; N = np.asarray(c.y) - n; Z = np.asarray(c.z).astype(np.float32)
            X = fx[0] * E + fx[1] * N + fx[2] - x0; Y = fz[0] * E + fz[1] * N + fz[2] - z0; ok = (X >= 0) & (Y >= 0) & (X < w) & (Y < h)
            for q, m in zip(*np.unique(k, return_counts=True)): seen[int(q)] = seen.get(int(q), 0) + int(m)
            m = ok & (k == 2); i = (Y[m] // 2).astype(int) * W2 + (X[m] // 2).astype(int); gs += np.bincount(i, Z[m], len(gs)); gn += np.bincount(i, minlength=len(gn))
            for a, cl in ((tree, (5,)), (low, (3, 4))):
                m = ok & np.isin(k, cl); i = Y[m].astype(int) * w + X[m].astype(int); z = Z[m]; o = np.argsort(z); i = i[o]; z = z[o]; b = np.full(len(a), -999, np.float32); b[i] = z; np.maximum(a, b, out=a)
    g = (gs / np.maximum(gn, 1)).reshape(-1, W2); near = distance_transform_edt(gn.reshape(g.shape) == 0, return_distances=False, return_indices=True); g = gaussian_filter(g[tuple(near)], 1); g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:h, :w]
    dm = lambda a: np.clip((a.reshape(h, w) - g) * 10, 0, 255 * 2).astype(np.uint16)
    np.savez_compressed(out + '.part.npz', x0=x0, z0=z0, tree=dm(tree), low=dm(low), ground=g.astype(np.float32)); os.replace(out + '.part.npz', out)
    return t, seen


if __name__ == '__main__':
    src, dst, *want = sys.argv[1:]; os.makedirs(dst, exist_ok=True); want = want or sorted(f[:-4] for f in os.listdir(src) if f.endswith('.laz'))
    with ProcessPoolExecutor(int(os.environ.get('JOBS', 5))) as ex:
        for r in ex.map(one, [(src, dst, t) for t in want if os.path.exists(os.path.join(src, t + '.laz'))]): print(*r, flush=True)
