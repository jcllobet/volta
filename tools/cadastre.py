"""The Cadastre's buildings round the ride area (src/city.js) -> pickle for build_map.py.
usage: cadastre.py cadastre_bu_08900.zip [another town's zip ...] work/cadastre.pkl
The zip is the INSPIRE download of the Dirección General del Catastro (EPSG:25831). `building` gives year, use and outline of a cadastral
building, `buildingpart` cuts it into pieces with a number of floors each; light wells and courtyards are simply not covered by any piece.
Out: {ref: dict(year, use, units, parts=[(floors, [ring, hole, ...])])}, rings as (n, 2) arrays in world metres (x east, z south).
"""
import sys, math, pickle, time, zipfile
from collections import defaultdict
from multiprocessing import Pool
from pathlib import Path
import xml.etree.ElementTree as ET
import numpy as np, shapely
from shapely.geometry import Polygon
from shapely.strtree import STRtree
from pyproj import Transformer
sys.path.insert(0, str(Path(__file__).resolve().parent))   # python -I leaves it out
import city

MARGIN = 420   # metres beyond the ride area: the houses there still stand behind its last streets
GML, EXT, CORE = ('{http://www.opengis.net/gml/3.2}', '{http://inspire.jrc.ec.europa.eu/schemas/bu-ext2d/2.0}', '{http://inspire.jrc.ec.europa.eu/schemas/bu-core2d/2.0}')
TO_MAP = Transformer.from_crs(25831, 4326, always_xy=True)
FROM_MAP = Transformer.from_crs(4326, 25831, always_xy=True)
_c = [FROM_MAP.transform(lon, lat) for lon in (city.WEST, city.EAST) for lat in (city.SOUTH, city.NORTH)]
E0, E1 = min(x for x, _ in _c) - MARGIN, max(x for x, _ in _c) + MARGIN
N0, N1 = min(y for _, y in _c) - MARGIN, max(y for _, y in _c) + MARGIN


def world(e, n):
    """UTM 31N metres -> world metres."""
    lon, lat = TO_MAP.transform(e, n)
    return city.project(np.asarray(lat), np.asarray(lon))


def rings(el):
    """The polygons of one feature, each a list of rings, or nothing when it lies outside the box."""
    out = []
    for patch in el.iter(GML + 'PolygonPatch'):
        rs = []
        for tag in ('exterior', 'interior'):
            for side in patch.iter(GML + tag):
                for pos in side.iter(GML + 'posList'):
                    p = np.array(pos.text.split(), float).reshape(-1, 2)
                    if not rs and (p[:, 0].max() < E0 or p[:, 0].min() > E1 or p[:, 1].max() < N0 or p[:, 1].min() > N1): return []
                    rs.append(np.column_stack(world(p[:, 0], p[:, 1])))
        if rs: out.append(rs)
    return out


def features(z, member, tag):
    with z.open(member) as f:
        it = ET.iterparse(f, events=('start', 'end')); _, root = next(it)
        for ev, el in it:
            if ev == 'end' and el.tag == tag:
                yield el
                root.clear()


def number(el, tag):
    v = el.findtext(EXT + tag)
    return int(v) if v and v.strip().lstrip('-').isdigit() else None


# ---------------------------------------------------------------- whole blocks without gaps or overlaps
MARK = 1000   # "floors" of a shape from OpenStreetMap that takes the place of the Cadastre's


def polygon(rs):
    p = Polygon(rs[0], rs[1:])
    return p if p.is_valid else p.buffer(0)


def shells(blds, marks):
    """Every building as pieces of equal height, fitted together so that neighbours share exactly the same wall.
    marks: [(key, polygon)] cut their own shape out of everything. -> [(ref or key, floors, polygon)]"""
    mt = STRtree([p for _, p in marks]); items = []
    for ref, b in blds.items():
        ps = [(f, polygon(r)) for f, r in b['parts'] if f > 0]; ps = [(f, p) for f, p in ps if p.area > .05]
        if not ps: continue
        near = {i for _, p in ps for i in mt.query(p, 'intersects')}
        if near and sum(p.intersection(shapely.union_all([marks[i][1] for i in near])).area for _, p in ps) > .55 * sum(p.area for _, p in ps): continue
        items += [(ref, f, p) for f, p in ps]
    items += [(k, MARK, p) for k, p in marks]
    geo = [p for *_, p in items]; up = list(range(len(geo)))
    def root(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    for a, b in STRtree(geo).query(geo, 'dwithin', .25).T:
        if a < b: up[root(a)] = root(b)
    blocks = defaultdict(list)
    for i, it in enumerate(items): blocks[root(i)].append(it)
    with Pool(12) as pool: return [q for r in pool.imap_unordered(block, sorted(blocks.values(), key=len, reverse=True), chunksize=4) for q in r]


def block(items):
    """One mass of touching pieces: cut along every line, give each face to one piece, join what is alike, straighten all walls together."""
    geo = shapely.set_precision([p for *_, p in items], .01); keep = [i for i, p in enumerate(geo) if not p.is_empty]; items = [items[i] for i in keep]; geo = geo[keep]
    if not len(items): return []
    faces = [f for f in shapely.get_parts(shapely.polygonize([shapely.union_all(shapely.boundary(geo), grid_size=.01)])) if f.area > 1e-4]
    owner = [None] * len(faces)
    for f, i in STRtree(geo).query([p.representative_point() for p in faces], 'within').T:
        if owner[f] is None or items[i][1] > items[owner[f]][1]: owner[f] = i
    share = defaultdict(lambda: defaultdict(float)); seen = {}   # metres of wall between two faces
    for f, p in enumerate(faces):
        for r in (p.exterior, *p.interiors):
            c = np.round(np.asarray(r.coords) * 100).astype(int).tolist()
            for a, b in zip(c, c[1:]):
                k = (*a, *b) if a < b else (*b, *a); g = seen.setdefault(k, f)
                if g != f: l = math.hypot(a[0] - b[0], a[1] - b[1]) / 100; share[f][g] += l; share[g][f] += l
    label = [None if o is None else items[o][:2] for o in owner]
    for f, p in sorted(enumerate(faces), key=lambda q: q[1].area):   # slivers, and wells nobody can look into, go to the longest neighbour
        thin = 2 * p.area / p.length
        if thin < .12 or label[f] is None and (p.area < 6 or thin < .3):
            best = max((g for g in share[f] if label[g] is not None), key=lambda g: share[f][g], default=None)
            if best is not None: label[f] = label[best]
    group = [-1] * len(faces); G = []
    for f in range(len(faces)):
        if label[f] is None or group[f] >= 0: continue
        n = len(G); todo = [f]; group[f] = n; mine = []
        while todo:
            q = todo.pop(); mine.append(q)
            for g in share[q]:
                if group[g] < 0 and label[g] == label[f]: group[g] = n; todo.append(g)
        G.append([*label[f], mine, sum(faces[q].area for q in mine)])
    link = [defaultdict(float) for _ in G]
    for f in range(len(faces)):
        for g, l in share[f].items():
            if group[f] >= 0 and group[g] >= 0 and group[f] != group[g]: link[group[f]][group[g]] += l
    alive = set(range(len(G)))
    def join(n, to):
        """piece n becomes part of `to`, which takes the height of the larger of the two"""
        if G[n][3] > G[to][3]: G[to][1] = G[n][1]
        G[to][2] += G[n][2]; G[to][3] += G[n][3]; alive.discard(n)
        for m, l in link[n].items():
            del link[m][n]
            if m != to: link[m][to] += l; link[to][m] += l
        link[n] = {}
    for limit in (3, 8, 16, 30, 60, 120):   # small pieces join the part of their own house that is nearest in height
        for n in sorted((n for n in alive if G[n][3] < limit), key=lambda n: G[n][3]):
            key, fl, mine, area = G[n]
            if n not in alive or area >= limit or fl == MARK: continue
            own = [m for m in link[n] if G[m][0] == key and G[m][1] != MARK and abs(G[m][1] - fl) <= (99 if limit < 9 else 3 if limit < 17 else 2 if limit < 31 else 1)] or ([m for m in link[n] if G[m][1] != MARK] if area < 3 else [])
            if not own: continue
            join(n, min(own, key=lambda m: (abs(G[m][1] - fl), -link[n][m])))
    # one-storey roofs that fill a courtyard and touch no street are one roof, whoever owns them
    street = {k for p in shapely.get_parts(shapely.union_all([faces[f] for n in alive for f in G[n][2]], grid_size=.01)) for c in [np.round(np.asarray(p.exterior.coords) * 100).astype(int).tolist()] for k in ((*a, *b) if a < b else (*b, *a) for a, b in zip(c, c[1:]))}
    fronts = defaultdict(float); of = {f: n for n in alive for f in G[n][2]}
    for k in street:
        if seen.get(k) in of: fronts[of[seen[k]]] += math.hypot(k[0] - k[2], k[1] - k[3]) / 100
    yard = {n for n in alive if G[n][1] == 1 and fronts[n] < 1}
    for n in sorted(alive, key=lambda n: G[n][3]):
        same = [m for m in link[n] if (G[m][0] == G[n][0] or n in yard and m in yard) and G[m][1] == G[n][1] != MARK]
        if same: join(n, max(same, key=lambda m: G[m][3]))
    alive = [n for n in sorted(alive) if G[n][3] > 1.5]
    shape = [shapely.union_all([faces[f] for f in G[n][2]], grid_size=.01) for n in alive]
    slim = shapely.simplify(shapely.coverage_simplify(shape, .8), .02) if len(shape) else []   # together first, so walls stay shared; then the corners that only next door needs
    return [(G[n][0], G[n][1], q) for n, p in zip(alive, slim) for q in shapely.get_parts(p) if q.area > 1]


def read(src, blds, bare, t):
    """Adds the houses of one town's zip."""
    with zipfile.ZipFile(src) as z:
        name = {k: next(n for n in z.namelist() if n.endswith(f'.{k}.gml')) for k in ('building', 'buildingpart')}
        for el in features(z, name['building'], EXT + 'Building'):
            rs = rings(el)
            if not rs: continue
            ref = el.get(GML + 'id').split('.')[-1]; begin = el.findtext(f'.//{CORE}beginning') or ''
            year = int(begin[:4]) if begin[:4].isdigit() else 0
            blds[ref] = dict(year=year if 1000 < year < 2100 else 0, use=(el.findtext(EXT + 'currentUse') or '').split('_', 1)[-1], units=number(el, 'numberOfBuildingUnits') or 0, parts=[])
            bare[ref] = rs
        print('buildings', len(blds), '%.0fs' % (time.time() - t), flush=True)
        for el in features(z, name['buildingpart'], EXT + 'BuildingPart'):
            ref = el.get(GML + 'id').split('.')[-1].split('_')[0]
            if ref in blds: blds[ref]['parts'] += [(number(el, 'numberOfFloorsAboveGround') or 0, r) for r in rings(el)]


def main(*srcs, out):
    t = time.time(); blds = {}; bare = {}
    for src in srcs: read(src, blds, bare, t)
    lone = 0
    for ref, b in blds.items():   # no parts listed: the outline, one floor high
        if not b['parts']: b['parts'] = [(1, r) for r in bare[ref]]; lone += 1
    for b in blds.values():   # nothing in Barcelona has more than 46 floors: a higher number is a slip (100 at the Palau de Mar), and the rest of the house says better
        real = max((f for f, _ in b['parts'] if f <= 46), default=1); b['parts'] = [(f if f <= 46 else real, r) for f, r in b['parts']]
    pickle.dump(blds, open(out, 'wb'))
    print('parts', sum(len(b['parts']) for b in blds.values()), 'without parts', lone, '%.0fs' % (time.time() - t))


if __name__ == '__main__': main(*sys.argv[1:-1], out=sys.argv[-1])
