"""Which streets real bus lines use, so that no bus turns up where no bus goes. Run it again whenever public/data/streets.json is made anew: the answer names streets by their number.
usage: python3 tools/buslines.py <gtfs.zip> [more.zip ...]     TMB's and AMB's timetables (GTFS); writes public/data/buslines.json: {n: streets in the map, ways: [street * 2 + 1 along it, + 0 against it]}
"""
import base64, collections, csv, io, json, math, struct, sys, zipfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import city
DATA = Path(__file__).resolve().parent.parent / 'public/data'
raw = b''.join(base64.b64decode(s) for s in json.loads((DATA / 'streets.json').read_text()))
hl = struct.unpack_from('<I', raw, 4)[0]; head = json.loads(raw[8:8 + hl])
def get(k):
    t, o, n = head['sections'][k]; return struct.unpack_from('<%d%s' % (n, {'float32': 'f', 'uint32': 'I', 'int32': 'i', 'uint8': 'B'}[t]), raw, 8 + hl + o)
E, at, xy = get('edges'), get('edge.at'), get('edge.xy'); n = len(E) // 8
C = 40; grid = collections.defaultdict(list); length = [0.0] * n
for e in range(n):
    if E[e * 8 + 3] > 6: continue
    for i in range(at[e], at[e + 1] - 1):
        x1, z1, x2, z2 = xy[i * 2:i * 2 + 4]; L = math.hypot(x2 - x1, z2 - z1)
        if L < .01: continue
        length[e] += L; seg = (e, x1, z1, (x2 - x1) / L, (z2 - z1) / L, L)
        for a in range(int((min(x1, x2) - 16) // C), int((max(x1, x2) + 16) // C) + 1):
            for b in range(int((min(z1, z2) - 16) // C), int((max(z1, z2) + 16) // C) + 1): grid[a, b].append(seg)
def rows(z, name): return csv.DictReader(io.TextIOWrapper(z.open(name), 'utf-8-sig'))
ways, lines = set(), 0
for f in sys.argv[1:]:
    with zipfile.ZipFile(f) as z:
        bus = {r['route_id'] for r in rows(z, 'routes.txt') if r['route_type'] in ('3', '700', '702', '704')}; want = {r['shape_id'] for r in rows(z, 'trips.txt') if r['route_id'] in bus}; shapes = collections.defaultdict(list)
        for r in rows(z, 'shapes.txt'):
            if r['shape_id'] in want: shapes[r['shape_id']].append((int(r['shape_pt_sequence']), (float(r['shape_pt_lon']) - city.LON0) * city.KX, -(float(r['shape_pt_lat']) - city.LAT0) * city.KZ))
    lines += len(bus)
    for pts in shapes.values():
        pts.sort(); hits = collections.Counter()
        for (_, x1, z1), (_, x2, z2) in zip(pts, pts[1:]):
            L = math.hypot(x2 - x1, z2 - z1)
            if L < .5: continue
            dx, dz = (x2 - x1) / L, (z2 - z1) / L
            for k in range(max(1, round(L / 5))):
                s = (k + .5) * L / max(1, round(L / 5)); x, z = x1 + dx * s, z1 + dz * s; best, bd = None, 16
                for e, a, b, u, v, l in grid.get((int(x // C), int(z // C)), ()):
                    c = u * dx + v * dz
                    if abs(c) < .8 or (c < 0 and E[e * 8 + 4]): continue
                    t = min(l, max(0, (x - a) * u + (z - b) * v)); d = math.hypot(a + u * t - x, b + v * t - z)
                    if d < bd: bd, best = d, e * 2 + (c > 0)
                if best is not None: hits[best] += L / max(1, round(L / 5))
        ways |= {w for w, m in hits.items() if m > .5 * length[w // 2]}
(DATA / 'buslines.json').write_text(json.dumps({'n': n, 'ways': sorted(ways)}, separators=(',', ':')))
print(f'{lines} lines use {len(ways)} of {n} streets, {sum(length[w // 2] for w in ways) / 1000:.0f} km')
