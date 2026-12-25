"""Which quarter every place of the municipality belongs to -> public/data/districts.json, read by src/district.js.
usage: districts.py 0301100100_UNITATS_ADM_POLIGONS.json cadastre_bu_08900.zip public/data/districts.json [preview.png]
The first file holds the official neighbourhoods (barris): Ajuntament de Barcelona, Open Data BCN, "Unitats administratives", CC BY 4.0, EPSG:25831. The Cadastre (Direccion General
del Catastro, INSPIRE buildings) only says where houses stand, so that the woods of Collserola can be told from the streets below them.
Out: {cell, x0, z0, w, h, names, runs}. A grid of `cell` metres in game metres, row after row from the north-west, as runs: one letter for the quarter (A to Z, then a to z, in the order of names), then
its length in base ten, left out when it is 1. Places outside the municipality and at sea take the nearest quarter.
"""
import sys, re, json, zipfile
from pathlib import Path
import numpy as np, shapely
from shapely.geometry import shape, Polygon, LineString, Point
from pyproj import Transformer
sys.path.insert(0, str(Path(__file__).resolve().parent))   # python -I leaves it out
from city import LAT0, LON0, KX, KZ

CELL, X0, Z0, X1, Z1 = 16, -9920, -9120, 4960, 7920   # the municipality and a little more
TO_MAP = Transformer.from_crs(25831, 4326, always_xy=True)
# our name for each of the 73 neighbourhoods, by the city's number
BARRI = {1: 'raval', 2: 'gotic', 3: 'barceloneta', 4: 'born', 5: 'fortpienc', 6: 'sagrada', 7: 'eixample_dreta', 8: 'eixample_esquerra', 9: 'eixample_esquerra', 10: 'santantoni', 11: 'poblesec',
         12: 'zonafranca', 13: 'zonafranca', 14: 'hostafrancs', 15: 'hostafrancs', 16: 'sants', 17: 'sants', 18: 'sants', 19: 'lescorts', 20: 'lescorts', 21: 'pedralbes', 22: 'vallvidrera', 23: 'sarria',
         24: 'santgervasi', 25: 'santgervasi', 26: 'santgervasi', 27: 'santgervasi', 28: 'santgervasi', 29: 'carmel', 30: 'gracia', 31: 'gracia', 32: 'gracia', 33: 'guinardo', 34: 'carmel', 35: 'guinardo', 36: 'horta',
         37: 'carmel', 38: 'carmel', 39: 'horta', 40: 'horta', 41: 'horta', 42: 'horta', 43: 'horta', **{b: 'noubarris' for b in range(44, 58)}, 58: 'santandreu', 59: 'santandreu', 60: 'santandreu',
         61: 'sagrera', 62: 'sagrera', 63: 'sagrera', 64: 'clot', 65: 'clot', 66: 'glories', 67: 'vilaolimpica', 68: 'poblenou', 69: 'diagonalmar', 70: 'besos', 71: 'poblenou', 72: 'besos', 73: 'besos'}
NAMES = ['eixample_dreta', 'eixample_esquerra', 'passeig', 'santantoni', 'sagrada', 'fortpienc', 'gracia', 'gotic', 'raval', 'born', 'barceloneta', 'portvell', 'vilaolimpica', 'ciutadella', 'poblenou', 'glories',
         'poblesec', 'montjuic', 'hostafrancs', 'sants', 'sarria', 'santgervasi', 'pedralbes', 'lescorts', 'horta', 'guinardo', 'carmel', 'noubarris', 'santandreu', 'sagrera', 'clot', 'besos', 'diagonalmar', 'zonafranca',
         'collserola', 'vallvidrera']
UPHILL = (21, 22, 23, 25, 28, 39, 40, 41, 43, 49, 50, 53, 54, 55)   # neighbourhoods that reach into the woods

at = lambda lat, lon: ((lon - LON0) * KX, -(lat - LAT0) * KZ)
ring = lambda *p: Polygon([at(*q) for q in p])
# places that are no neighbourhood of their own, drawn by hand along their streets
PASSEIG = shapely.union_all([LineString([at(*q) for q in L]).buffer(r, cap_style='flat') for L, r in (
    (((41.38798, 2.17011), (41.39794, 2.15774)), 56), (((41.38740, 2.16855), (41.39574, 2.15690)), 40), (((41.39535, 2.15560), (41.39720, 2.16290)), 48))])
CIUTADELLA = ring((41.3889, 2.1816), (41.3855, 2.1858), (41.3858, 2.1875), (41.3881, 2.1935), (41.3916, 2.1870))
PORTVELL = ring((41.3745, 2.1757), (41.3757, 2.1779), (41.3812, 2.1823), (41.3822, 2.1845), (41.3815, 2.1862), (41.3795, 2.1878), (41.3757, 2.1890), (41.3745, 2.1903), (41.3722, 2.1925), (41.3650, 2.1980), (41.3540, 2.1900), (41.3600, 2.1740), (41.3690, 2.1745))
MONTJUIC = ring((41.3748, 2.1493), (41.3737, 2.1535), (41.3712, 2.1553), (41.3703, 2.1585), (41.3707, 2.1625), (41.3702, 2.1660), (41.3710, 2.1700), (41.3722, 2.1722), (41.3735, 2.1745), (41.3690, 2.1745), (41.3600, 2.1740), (41.3540, 2.1660), (41.3500, 2.1560), (41.3520, 2.1490), (41.3585, 2.1475), (41.3625, 2.1452), (41.3668, 2.1470), (41.3705, 2.1478))
# the woods lie north-west of the Ronda de Dalt
ABOVE = ring((41.3890, 2.0980), (41.3915, 2.1075), (41.3985, 2.1110), (41.4055, 2.1165), (41.4125, 2.1290), (41.4185, 2.1370), (41.4275, 2.1470), (41.4340, 2.1570), (41.4390, 2.1660), (41.4470, 2.1700), (41.4560, 2.1850), (41.4700, 2.1850), (41.4700, 2.0500), (41.3890, 2.0500))
GLORIES = Point(at(41.4034, 2.1870)).buffer(330)


def barris(path):
    out = {}
    for f in json.load(open(path, encoding='utf-8'))['features']:
        if f['properties'].get('TIPUS_UA') == 'BARRI':
            out[int(f['properties']['BARRI'])] = shapely.transform(shape(f['geometry']), lambda p: np.column_stack(at(*TO_MAP.transform(p[:, 0], p[:, 1])[::-1])))
    if len(out) != 73: raise SystemExit(f'{len(out)} neighbourhoods, not 73')
    return out


def houses(path):
    """The middle and the footprint in square metres of every building."""
    pos, out, rest, end = re.compile(rb'<gml:posList[^>]*>([^<]+)<'), [], b'', b'</bu-ext2d:Building>'
    with zipfile.ZipFile(path) as z, z.open('A.ES.SDGC.BU.08900.building.gml') as f:
        while block := f.read(1 << 23):
            *parts, rest = (rest + block).split(end)
            for p in parts:
                if m := pos.search(p):
                    q = np.array(m[1].split(), float).reshape(-1, 2); x, y = q[:, 0], q[:, 1]
                    out.append((x.mean(), y.mean(), abs(np.dot(x[:-1], y[1:]) - np.dot(x[1:], y[:-1])) / 2))
    x, y, a = np.array(out).T; lon, lat = TO_MAP.transform(x, y)
    return *at(lat, lon), a


def smooth(a, r):
    """The mean over a square of 2 r + 1 cells."""
    for _ in range(2):
        c = np.cumsum(np.pad(a, ((r + 1, r), (0, 0)), mode='edge'), axis=0); a = ((c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)).T
    return a


def joined(mask, seed):
    """The part of mask that hangs together with the cells of seed."""
    out = mask & seed
    while True:
        g = out.copy(); g[1:] |= out[:-1]; g[:-1] |= out[1:]; g[:, 1:] |= out[:, :-1]; g[:, :-1] |= out[:, 1:]; g &= mask
        if (g == out).all(): return out
        out = g


def nearest(a):
    """Fills cells of -1 from their neighbours, outwards."""
    while (a < 0).any():
        b = a.copy()
        for s, t in (((slice(1, None), slice(None)), (slice(None, -1), slice(None))), ((slice(None, -1), slice(None)), (slice(1, None), slice(None))), ((slice(None), slice(1, None)), (slice(None), slice(None, -1))), ((slice(None), slice(None, -1)), (slice(None), slice(1, None)))):
            v = b[s]; v[(v < 0) & (a[t] >= 0)] = a[t][(v < 0) & (a[t] >= 0)]
        a = b
    return a


def main():
    admin, cadastre, out = sys.argv[1:4]; w, h = (X1 - X0) // CELL, (Z1 - Z0) // CELL
    x, z = np.meshgrid(X0 + (np.arange(w) + .5) * CELL, Z0 + (np.arange(h) + .5) * CELL); inside = lambda g: (shapely.prepare(g), shapely.contains_xy(g, x, z))[1]
    number = np.zeros((h, w), int)
    for b, g in barris(admin).items(): number[inside(g)] = b
    n = np.full((h, w), -1); put = lambda mask, name: n.__setitem__(mask, NAMES.index(name))
    for b, name in BARRI.items(): put(number == b, name)
    middle = lambda *bs: np.isin(number, bs)
    put(inside(PASSEIG) & middle(7, 8, 31, 32), 'passeig'); put(inside(CIUTADELLA) & middle(4, 5, 67, 66), 'ciutadella'); put(inside(PORTVELL) & middle(0, 1, 2, 3, 4, 11, 12), 'portvell')
    put(inside(MONTJUIC) & middle(0, 11, 12, 13, 14, 15), 'montjuic'); put((number == 11) & (x < at(0, 2.1535)[0]), 'montjuic')   # the cemetery side belongs to Poble-sec on paper
    put((number == 3) & (x < at(0, 2.1785)[0]), 'portvell'); put(inside(GLORIES) & middle(5, 64, 65), 'glories')
    hx, hz, a = houses(cadastre); built = np.zeros((h, w)); i, j = ((hz - Z0) // CELL).astype(int), ((hx - X0) // CELL).astype(int); ok = (i >= 0) & (j >= 0) & (i < h) & (j < w)
    np.add.at(built, (i[ok], j[ok]), np.minimum(a[ok], 600) / CELL ** 2)   # one big hall in the woods makes no quarter
    thin = smooth(smooth(built, 4), 4) < .045; put(joined(thin & middle(*UPHILL) & inside(ABOVE), inside(Point(at(41.4160, 2.0950)).buffer(1500))) | thin & (number == 22), 'collserola')
    n = nearest(n); flat = n.ravel(); cut = np.flatnonzero(np.r_[True, flat[1:] != flat[:-1]]); size = np.diff(np.r_[cut, flat.size])
    letter = lambda k: chr(65 + k) if k < 26 else chr(97 + k - 26)
    runs = ''.join(letter(k) + (str(s) if s > 1 else '') for k, s in zip(flat[cut], size))
    Path(out).write_text(json.dumps(dict(cell=CELL, x0=X0, z0=Z0, w=w, h=h, names=NAMES, runs=runs, source='Ajuntament de Barcelona, Open Data BCN: Unitats administratives, CC BY 4.0. Changed: drawn on a grid, joined into quarters, some places added by hand'), ensure_ascii=False, separators=(',', ':')))
    for k, name in enumerate(NAMES): print(f'{name:18} {(n[number > 0] == k).sum() * CELL ** 2 / 1e6:6.2f} km2')
    print(Path(out).stat().st_size, 'bytes,', len(cut), 'runs')
    if len(sys.argv) > 4: preview(n, number, built, sys.argv[4])


def preview(n, number, built, path):
    from PIL import Image, ImageDraw
    rng = np.random.default_rng(5); c = rng.integers(90, 240, (len(NAMES), 3)); im = c[n]; im[number == 0] = im[number == 0] * .45 + 20
    im[built > 0] = im[built > 0] * .55; p = Image.fromarray(im.astype(np.uint8)).resize((n.shape[1] * 2, n.shape[0] * 2), 0); d = ImageDraw.Draw(p)
    for k, name in enumerate(NAMES):
        i, j = np.nonzero((n == k) & (number > 0))
        if len(i): m = np.argmin((i - np.median(i)) ** 2 + (j - np.median(j)) ** 2); d.text((j[m] * 2 - 20, i[m] * 2 - 5), name, fill=(0, 0, 0))
    p.save(path)


if __name__ == '__main__': main()
