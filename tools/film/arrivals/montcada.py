"""The AVE from Girona leaves the tunnel of Montcada beside the Besòs and enters Barcelona, at sunrise.
blender -b --factory-startup -P tools/film/arrivals/montcada.py -- <bank|flight> <folder for pictures> <frames> [--size 1280x720] [--spp 64]"""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'trains')]
import place as P  # noqa: E402
import rails as R  # noqa: E402
import shoot as S  # noqa: E402

SITE = P.WORK / 'montcada'
ASSETS = P.WORK / 'assets'
MOUTH = (432207, 4590129)
SUN = (128., 5.0)


def lines(G):
    """Both tracks, southbound, heights from the scan. Their middle, too, which starts 420 m inside the tunnel."""
    d = json.loads((SITE / 'track.json').read_text())
    O = G['origin']
    out = []
    for Q in d['tracks']:
        Q = np.array(Q, float)
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
        q = np.arange(0, s[-1], 2.)
        Q = np.stack([np.interp(q, s, Q[:, i]) for i in (0, 1)], 1)
        s0 = q[np.argmin(np.hypot(*(Q - MOUTH).T))]
        z = np.interp(q - s0, *np.array(d['height']).T) + .20
        out.append(R.Line(np.column_stack([Q - O[:2], z]), 1., 26))
    return out


def beside(line, xy, reach=40):
    """For points (n, 2): metres along the line and metres to its right; only right within `reach`."""
    Q = line.P[:, :2]
    k = np.zeros(len(xy), int)
    best = np.full(len(xy), np.inf)
    for i in range(0, len(Q), 12):
        d = np.hypot(xy[:, 0] - Q[i, 0], xy[:, 1] - Q[i, 1])
        m = d < best
        best[m], k[m] = d[m], i
    close = best < reach + 12
    idx = np.flatnonzero(close)
    if len(idx):
        off = np.arange(-14, 15)
        cand = (k[idx, None] + off).clip(0, len(Q) - 1)
        d = np.hypot(xy[idx, 0, None] - Q[cand, 0], xy[idx, 1, None] - Q[cand, 1])
        k[idx] = cand[np.arange(len(idx)), d.argmin(1)]
    d = line.along(line.s[k])
    side = (xy[:, 0] - Q[k, 0]) * d[:, 1] - (xy[:, 1] - Q[k, 1]) * d[:, 0]
    return line.s[k], np.where(close, side, 1e6)


def build(shot):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    G = np.load(SITE / 'ground.npz')
    O, near, far, Z = G['origin'], G['near_box'], G['far_box'], G['near'].copy()
    west, east = lines(G)
    mid = R.Line((west.at(np.linspace(0, min(west.length, east.length) - 1, 900)) + east.at(np.linspace(0, min(west.length, east.length) - 1, 900))) / 2, 1., 8)
    mouth = mid.near(np.array(MOUTH) - O[:2])
    half = np.hypot(*(west.at(mouth + 200) - mid.at(mouth + 200))[0, :2])
    h, w = Z.shape
    X, Y = np.meshgrid(near[0] - O[0] + (np.arange(w) + .5) * .5, near[3] - O[1] - (np.arange(h) + .5) * .5)
    xy = np.column_stack([X.ravel(), Y.ravel()])
    s, side = beside(mid, xy)
    rail = np.interp(s, mid.s, mid.P[:, 2])
    open_ = (s > mouth - 1) & (s < mouth + 660) & (np.abs(side) < 7.2)
    z = Z.ravel()
    z[open_] = np.minimum(z[open_], rail[open_] - 1.15)
    lid = (s <= mouth - 1) & (s > mouth - 90) & (np.abs(side) < 9)
    z[lid] = np.maximum(z[lid], 23.0)
    Z = z.reshape(h, w)
    Z = np.where(np.load(SITE / 'wet.npy'), Z - .9, Z)
    fine = P.ground_material('ground near', SITE / 'ground-near.png', 1.15)
    coarse = P.ground_material('ground far', SITE / 'ground-far.png', 1.1, False)
    P.sheet('near', Z, near, O, fine, 2)
    lo, hi = near[:2] - O[:2], near[2:] - O[:2]
    P.sheet('far', G['far'], far, O, coarse, 1, lambda c: (c[:, 0] > lo[0] + 6) & (c[:, 0] < hi[0] - 6) & (c[:, 1] > lo[1] + 6) & (c[:, 1] < hi[1] - 6))
    sea = P.water_material('sea', (.012, .018, .022), .10, .35)
    me = bpy.data.meshes.new('sea')
    a = 70000.
    me.from_pydata([(-a, -a, .2), (a, -a, .2), (a, a, .2), (-a, a, .2)], [], [(0, 1, 2, 3)])
    me.materials.append(sea)
    P.link(bpy.data.objects.new('sea', me))
    P.town(SITE / 'town.npz', P.roof_material(SITE / 'ground-far.png', SITE / 'roofs-near.png', far, near, O))
    river(G, Z)
    chimneys(G)
    pylons()
    plants(G, Z, mid, mouth, shot)
    railway(west, east, mid, mouth, half, Z, near, O, shot)
    P.sky(str(P.WORK / 'sky/sky.exr'), SUN[0], SUN[1], 1.0, 7.5, (1, .50, .22), .9, own=149.76)
    az, el = map(math.radians, SUN)
    bpy.context.scene['sun'] = [math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)]
    return west, east, mid, mouth, Z, near, O


def river(G, Z):
    """Water where the laser got no answer, as high as its banks say; farther off a plain band."""
    d = json.loads((SITE / 'track.json').read_text())
    O, near = G['origin'], G['near_box']
    Q = np.array(d['river'], float) - O[:2]
    level = np.array(d['river_height'])
    mat = P.water_material('river', (.022, .026, .018), .075, 1.9)
    away = (np.abs(Q) > 612).any(1)
    for part in np.split(np.arange(len(Q)), np.flatnonzero(np.diff(away.astype(int))) + 1):
        if away[part[0]] and len(part) > 2:
            P.strip('river', np.column_stack([Q[part], level[part] + .12]), 24, mat)
    wet = np.load(SITE / 'wet.npy')
    spread = wet.copy()
    for _ in range(9):
        q = spread.copy()
        q[1:] |= spread[:-1]; q[:-1] |= spread[1:]; q[:, 1:] |= spread[:, :-1]; q[:, :-1] |= spread[:, 1:]
        spread = q
    k = 4
    h, w = (q // k * k for q in spread.shape)
    cell = spread[:h, :w].reshape(h // k, k, w // k, k).any((1, 3))
    j, i = np.nonzero(cell)
    step = .5 * k
    x0, y0 = near[0] - O[0] + i * step, near[3] - O[1] - j * step
    n = len(i)
    V = np.stack([np.column_stack([x0 + a * step, y0 - b * step]) for a, b in ((0, 1), (1, 1), (1, 0), (0, 0))], 1).reshape(-1, 2)
    best = np.zeros(len(V), int)
    for s in range(0, len(V), 20000):
        best[s:s + 20000] = np.hypot(V[s:s + 20000, 0, None] - Q[:, 0], V[s:s + 20000, 1, None] - Q[:, 1]).argmin(1)
    me = bpy.data.meshes.new('water')
    me.from_pydata(np.column_stack([V, level[best] + .04]).tolist(), [], np.arange(4 * n).reshape(n, 4).tolist())
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.01)
    bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    P.link(bpy.data.objects.new('water', me))


def turf(Z, near, O, mid, eyes, n, reach, seed=11):
    """Dry grass and weeds wherever the ground of the scan is not pale like a path, in the colours it has there."""
    im = P.picture(SITE / 'ground-near.png')
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[::-1, :, :3]
    rng = np.random.default_rng(seed)
    got = []
    for eye, look in eyes:
        t = math.atan2(look[1] - eye[1], look[0] - eye[0]) + rng.uniform(-.95, .95, n)
        r = reach[0] + (reach[1] - reach[0]) * rng.random(n) ** .75
        got.append(np.column_stack([eye[0] + np.cos(t) * r, eye[1] + np.sin(t) * r]))
    p = np.vstack(got)
    p = p[(np.abs(p) < 610).all(1)]
    _, side = beside(mid, p)
    p = p[np.abs(side) > 8.2]
    i, j = ((p[:, 0] + O[0] - near[0]) / (near[2] - near[0]) * w).astype(int), ((near[3] - p[:, 1] - O[1]) / (near[3] - near[1]) * h).astype(int)
    c = a[j.clip(0, h - 1), i.clip(0, w - 1)]
    bright, green = c.mean(1), c[:, 1] - .5 * (c[:, 0] + c[:, 2])
    wet = np.load(SITE / 'wet.npy')
    dry = ~wet[((near[3] - p[:, 1] - O[1]) / .5).astype(int).clip(0, wet.shape[0] - 1), ((p[:, 0] + O[0] - near[0]) / .5).astype(int).clip(0, wet.shape[1] - 1)]
    ok = dry & (rng.random(len(p)) < np.clip((.56 - bright) * 6 + green * 14, 0, 1))
    p, c = p[ok], c[ok]
    z = P.sample(Z, near, .5, p[:, 0] + O[0], p[:, 1] + O[1])
    size = rng.uniform(.10, .26, len(p))
    R.scatter('turf', np.column_stack([p, z + size * .8]), P.tufts('blade', P.leaf_material(), 4, 9), size, 12, True, .2, (c * (1.0, .98, .80) * 255).clip(0, 255))
    print('turf', len(p), flush=True)


def chimneys(G):
    """The three chimneys of Sant Adrià, 200 m high, on the line where the rails point."""
    grey = R.plain('chimney', (.40, .36, .32), .9, 0, (.30, .26, .23), 0, .05)
    O = G['origin']
    for k, (e, n) in enumerate(((435796, 4586322), (435842, 4586278), (435888, 4586234))):
        line = [(9.6, 0), (7.6, 70), (6.3, 140), (5.7, 196), (5.9, 200), (5.2, 200)]
        a = np.linspace(0, 2 * np.pi, 25)[:-1]
        V = [(r * math.cos(t), r * math.sin(t), z) for r, z in line for t in a]
        m = len(a)
        F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(len(line) - 1) for j in range(m)]
        x0 = [((-16, -23, 0), (16, 23, 62), 0)]
        W, E, _ = R.boxes(x0)
        F += [tuple(len(V) + q for q in f) for f in E]
        ob = P.link(bpy.data.objects.new(f'chimney {k}', R.mesh('chimney', V + [(x, y + 30, z) for x, y, z in W], F, [grey], flat=False)))
        ob.location, ob.rotation_euler = (e - O[0], n - O[1], 2), (0, 0, math.radians(-46))


def pylons():
    """The high voltage lines of the map, which cross the river here."""
    d = json.loads((SITE / 'track.json').read_text())
    O = np.load(SITE / 'ground.npz')
    g, box, step, o = O['far'], O['far_box'], float(O['far_step']), O['origin']
    steel = R.plain('pylon', (.40, .42, .43), .5, .6, (.28, .29, .30), 0, 1.)
    V, F, bar = R.lattice(1, 1, 1, 1)
    del V[:], F[:]
    H = 34.
    wide = lambda z: 3.1 * (1 - z / H) ** 1.25 + .42
    levels = [0, 5, 9.5, 13.5, 17, 20, 22.6, 25, 27.4, 29.8, 32, H]
    for a, b in zip(levels, levels[1:]):
        ca, cb = ([(x * wide(z), y * wide(z), z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (a, b))
        for k in range(4):
            bar(ca[k], cb[k], .085)
            bar(ca[k], cb[(k + 1) % 4], .04); bar(ca[(k + 1) % 4], cb[k], .04); bar(cb[k], cb[(k + 1) % 4], .04)
    for z, r in ((20, 5.6), (25, 6.6), (29.8, 4.8)):
        for q in (-1, 1):
            for y in (-1, 1):
                bar((q * wide(z), y * wide(z), z), (q * r, 0, z + .35), .05)
                bar((q * wide(z), y * wide(z), z + 1.5), (q * r, 0, z + .35), .04)
            bar((q * r, 0, z + .3), (q * r, 0, z - 1.9), .07)
    me = R.mesh('pylon', V, F, [steel])
    spots = np.array(d['pylons'], float)
    cables = []
    eyes = np.array(json.loads((HERE / 'montcada.json').read_text())['eyes'])[:, :2]
    far = lambda q: np.hypot(*(eyes - q).T).min() > 520
    for line in d['cables']:
        L = np.array(line, float)
        near_ = [int(np.hypot(*(spots - q).T).argmin()) for q in L]
        at = [(k, spots[k]) for k, q in zip(near_, L) if np.hypot(*(spots[k] - q)) < 3 and far(spots[k])]
        for i, (k, q) in enumerate(at):
            t = at[min(i + 1, len(at) - 1)][1] - at[max(i - 1, 0)][1]
            yaw = math.atan2(t[1], t[0]) - math.pi / 2
            ob = P.link(bpy.data.objects.new('pylon', me))
            ob.location, ob.rotation_euler = (*(q - o[:2]), float(P.sample(g, box, step, q[:1], q[1:2])[0]) - .3), (0, 0, yaw)
            if i + 1 < len(at) and far((q + at[i + 1][1]) / 2):
                e = at[i + 1][1]
                u = (e - q) / max(np.hypot(*(e - q)), 1)
                r = np.array([u[1], -u[0]])
                z0, z1 = (float(P.sample(g, box, step, v[:1], v[1:2])[0]) for v in (q, e))
                w = np.linspace(0, 1, 18)
                for z, x in ((18, 5.6), (23, 6.6), (27.8, 4.8)):
                    for y in (-1, 1):
                        A = q[None] + (e - q)[None] * w[:, None] + r * x * y - o[:2]
                        cables.append(np.column_stack([A, z + z0 + (z1 - z0) * w - np.hypot(*(e - q)) * .035 * 4 * w * (1 - w)]))
    R.wires('cables', cables, .017, R.plain('cable aluminium', (.30, .30, .30), .45, .8))


def plants(G, Z, mid, mouth, shot):
    """Everything the scan saw above the ground. Near the cameras a tuft of leaves stands on each point; farther off a small ball is enough."""
    d = np.load(SITE / 'points.npz')
    p, c, size = d['P'], d['C'], d['size']
    near, O = G['near_box'], G['origin']
    s, side = beside(mid, p[:, :2])
    inner = (np.abs(p[:, 0]) < 600) & (np.abs(p[:, 1]) < 600)
    up = np.where(inner, p[:, 2] - P.sample(Z, near, .5, p[:, 0] + O[0], p[:, 1] + O[1]), 9.)
    for e, n in json.loads((SITE / 'track.json').read_text())['pylons']:
        m = (np.hypot(p[:, 0] - (e - O[0]), p[:, 1] - (n - O[1])) > 11) | (up < 3)
        p, c, size, up, s, side = (q[m] for q in (p, c, size, up, s, side))
    line_ = (s > mouth - 30) & (s < mouth + 670) & (np.abs(side) < 9.5)
    p, c, size, up = p[~line_], c[~line_], size[~line_], up[~line_]
    eye = mid.at(mouth + (452 if shot == 'bank' else 120), -7.)[0]
    r = np.hypot(p[:, 0] - eye[0], p[:, 1] - eye[1])
    close = r < (210 if shot == 'bank' else 330)
    P.cloud('plants far', p[~close], c[~close], size[~close] * .60, P.plant_material(1.35))
    q, k, u = p[close], c[close], up[close]
    i = P.thin(q, .26)
    q, k, u = q[i], k[i].astype(float), u[i]
    red = k[:, 0] > k[:, 1] * 1.12
    k[red, 0] = k[red, 1] * 1.06
    k[:, 2] = np.minimum(k[:, 2], k[:, 1] * .92)
    leaf = P.leaf_material()
    low = u < 1.9
    rng = np.random.default_rng(5)
    for name, m, kind, scale in (('leaves', ~low, 'leaf', .36), ('blades', low, 'blade', .30)):
        R.scatter(name, q[m], P.tufts(kind, leaf), scale * rng.uniform(.75, 1.35, m.sum()), 7, True, 1.2 if kind == 'leaf' else .25, k[m])
    print('scan', len(p), 'tufts', len(q), flush=True)


def railway(west, east, mid, mouth, half, Z, near, O, shot):
    a, b = mouth - 120, mouth + 655
    off = mouth - west.near(mid.at(mouth)[0]), mouth - east.near(mid.at(mouth)[0])
    R.track('west', west, a - off[0], b - off[0])
    R.track('east', east, a - off[1], b - off[1])
    bed = R.surface('ballast far', ASSETS / 'gravel_floor_02', 2.2, .62, (1.02, .97, .92), bump=.05)
    top = half + 1.75
    R.swept('ballast', mid, [(-top - 1.1, -.98), (-top, -.235), (-half - .8, -.225), (-half + .8, -.225), (-.7, -.26), (.7, -.26), (half - .8, -.225), (half + .8, -.225), (top, -.235), (top + 1.1, -.98)], a, b, 2., bed, 0, False)
    path = R.surface('formation', ASSETS / 'gravel_ground_01', 3., .95, (1.05, .97, .88))
    R.swept('formation', mid, [(-top - 2.9, -1.6), (-top - 2.6, -.94), (-top - .9, -.92)], a, b, 2., path, 0, False)
    R.swept('formation r', mid, [(top + .9, -.92), (top + 2.6, -.94), (top + 2.9, -1.6)], a, b, 2., path, 0, False)
    for q in (-1, 1):
        shoulder(mid, q, top, a + 100, b, Z, near, O, path)
    stone = R.surface('cable duct', ASSETS / 'concrete_wall_008', 2.5, .9)
    for q in (-1, 1):
        R.swept(f'duct {q}', mid, [(q * (top + 1.35) - .24, -.95), (q * (top + 1.35) - .24, -.70), (q * (top + 1.35) + .24, -.70), (q * (top + 1.35) + .24, -.95)], a, b, 2., stone, 0, False, smooth_=False)
    here = mouth + (452 if shot == 'bank' else 190)
    ballast(mid, half, top, here, 62 if shot == 'bank' else 40)
    wall = R.surface('retaining wall', ASSETS / 'concrete_wall_006', 3.4, .78, (1.05, 1., .94))
    for q, end in ((-1, 245), (1, 262)):
        s = np.arange(mouth - 1, mouth + end, 3.)
        g = np.array([P.sample(Z, near, .5, *(mid.at(s, q * (top + k))[:, i] + O[i] for i in (0, 1))) for k in (4.2, 6.2)]).max(0)
        foot, head = mid.at(s, q * (top + 2.9))[:, 2] - 1.8, None
        head = np.maximum(R.smooth(np.column_stack([g, g]), 14)[:, 0] + .75, foot + .9)
        face(f'wall {q}', mid, s, q * (top + 2.75), q * .38, foot, head, wall)
    portal(mid, mouth, top, wall)
    for line, q, o in ((west, 1, off[0]), (east, -1, off[1])):
        R.overhead(f'overhead {q}', line, mouth - o + 8, mouth - o + 640, q, 51.)


def shoulder(mid, q, top, a, b, Z, near, O, mat):
    """A slope of gravel from the edge of the line down (or up) to the ground beside it."""
    s = np.arange(a, b, 2.)
    rows = [mid.at(s, q * (top + 2.45), -.945)]
    for d in (7.6, 8.5, 9.4):
        e = mid.at(s, q * d)
        g = P.sample(Z, near, .5, e[:, 0] + O[0], e[:, 1] + O[1])
        e[:, 2] = R.smooth(np.column_stack([g, g]), 4)[:, 0] + (.16 if d < 9 else -.25)
        rows.append(e)
    V = np.stack(rows, 1).reshape(-1, 3)
    n, m = len(s), len(rows)
    me = bpy.data.meshes.new('shoulder')
    me.from_pydata(V.tolist(), [], [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)])
    uv = me.uv_layers.new(name='UVMap')
    for li, l in enumerate(me.loops):
        uv.data[li].uv = (V[l.vertex_index, 0], V[l.vertex_index, 1])
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    me.materials.append(mat)
    P.link(bpy.data.objects.new('shoulder', me))


def face(name, line, s, side, thick, foot, head, mat):
    """An upright wall along the line with a coping."""
    A, B = line.at(s, side), line.at(s, side + thick)
    rows = []
    for xy, z in ((A, foot), (A, head - .22), (line.at(s, side - np.sign(thick) * .07), head - .22), (line.at(s, side - np.sign(thick) * .07), head), (line.at(s, side + thick + np.sign(thick) * .07), head), (B, foot)):
        rows.append(np.column_stack([xy[:, :2], z]))
    V = np.stack(rows, 1).reshape(-1, 3)
    n, m = len(s), len(rows)
    F = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(V.tolist(), [], F)
    uv = me.uv_layers.new(name='UVMap')
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(A[:, :2], axis=0).T))]
    for f in me.polygons:
        for li in f.loop_indices:
            v = me.loops[li].vertex_index
            uv.data[li].uv = (d[v // m], V[v, 2] + (v % m) * .3)
    me.materials.append(mat)
    P.link(bpy.data.objects.new(name, me))


def portal(mid, mouth, top, wall):
    """The mouth of the tunnel: a wide box of concrete with a deep lintel, dark within."""
    dark = R.plain('tunnel', (.045, .042, .040), .95, 0, (.02, .02, .02), .01, 1.)
    w = top + 2.75
    R.swept('tunnel box', mid, [(-w, -1.2), (-w, 6.35), (w, 6.35), (w, -1.2)], mouth - 118, mouth + .2, 4., dark, 0, False)
    R.swept('lintel', mid, [(-w - .6, 6.35), (-w - .6, 8.6), (w + .6, 8.6), (w + .6, 6.35)], mouth - 1.2, mouth + .25, 1.45, wall, 0, True, smooth_=False)
    a, b = mid.at(mouth + .25, -w - .6, 8.6)[0], mid.at(mouth + .25, w + .6, 8.6)[0]
    lo = np.array([0, 0, 2.25])
    me = bpy.data.meshes.new('front')
    me.from_pydata([tuple(a - lo), tuple(b - lo), tuple(b), tuple(a)], [], [(0, 1, 2, 3)])
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', [0, 0, 16, 0, 16, 2.3, 0, 2.3])
    me.materials.append(wall)
    P.link(bpy.data.objects.new('front', me))


def ballast(mid, half, top, here, reach):
    """Loose stones, thick near the camera and thinner away from it."""
    rng = np.random.default_rng(8)
    n = int(reach * 2 * (2 * top + 2) * 560)
    s, x = here + rng.uniform(-1, 1, n) * reach, rng.uniform(-top - 1.05, top + 1.05, n)
    keep = rng.random(n) < np.clip(1.25 - np.abs(s - here) / reach, .16, 1)
    s, x = s[keep], x[keep]
    d = np.abs(np.abs(x) - half)
    y = np.where(np.abs(x) > top, -.235 - (np.abs(x) - top) * .68, np.where(d < .8, -.222, -.245)) + rng.normal(0, .012, len(s))
    head = np.abs(d - .7535) < .085
    sleep = (d < 1.28) & (np.abs((s % .60) - .0) < .0)
    s, x, y = s[~head & ~sleep], x[~head & ~sleep], y[~head & ~sleep]
    R.scatter('stones', mid.at(s, x, y), R.stones(), rng.uniform(.034, .070, len(s)), 9, rng.uniform(0, 6.3, (len(s), 3)))


def foreground(eye, look, Z, near, O, mid, n=2600, reach=34., seed=3, avoid=6.6):
    """Real weeds and grasses round the camera."""
    rng = np.random.default_rng(seed)
    a = math.atan2(look[1] - eye[1], look[0] - eye[0]) + rng.uniform(-1.05, 1.05, n)
    d = 1.1 + reach * rng.random(n) ** .62
    p = np.column_stack([eye[0] + np.cos(a) * d, eye[1] + np.sin(a) * d])
    s, side = beside(mid, p)
    ok = np.abs(side) > avoid
    p = p[ok]
    z = P.sample(Z, near, .5, p[:, 0] + O[0], p[:, 1] + O[1])
    p = np.column_stack([p, z - .02])
    kinds = {'grass_medium_01': (.50, 1.0), 'grass_medium_02': (.24, 1.05), 'weed_plant_02': (.08, 1.1), 'wild_rooibos_bush': (.06, .9), 'shrub_02': (.05, .9), 'shrub_04': (.04, .9), 'dandelion_01': (.03, 1.2)}
    pick = rng.choice(len(kinds), len(p), p=np.array([v[0] for v in kinds.values()]) / sum(v[0] for v in kinds.values()))
    for i, (name, (_, size)) in enumerate(kinds.items()):
        q = p[pick == i]
        obs = P.made(ASSETS, name)
        for o in obs:
            o.location, o.parent = (0, 0, 0), None
        if len(q) and obs:
            R.scatter(name, q, obs, size * rng.uniform(.7, 1.35, len(q)), i + 20, True, .12)


def train(series='s103'):
    import importlib
    T = importlib.import_module(series)
    with bpy.data.libraries.load(str(P.ROOT / f'work/trains/{series}.blend')) as (src, dst):
        dst.collections = list(src.collections)
    made = {}
    for c in dst.collections:
        root = next(o for o in c.objects if o.parent is None)
        made[c.name.split('.')[0]] = (root, {o.name: o for o in c.objects if o is not root})
    return R.Train(made, T.TRAIN, T.F.WHEEL)


def bank(stage, frames):
    """Low on the slope beside the crest: the train climbs out of the cutting and storms past on the far track, the right-hand one, which leads to Barcelona."""
    west, east, mid, mouth, Z, near, O = stage
    t = train()
    o = mouth - east.near(mid.at(mouth)[0])
    across = west.near(east.at(mouth - o + 452)[0]) - (mouth - o + 452)
    at = mouth - o + 452
    eye = east.at(at, -6.4, -.18)[0]
    cam = S.camera('bank', 46, 4.0)
    foreground(eye, east.at(at - 60, -4)[0], Z, near, O, mid)
    turf(Z, near, O, mid, [(eye, east.at(at - 90, -14)[0])], 90000, (4, 130))
    for f in range(0, 121):
        sec = f / S.FPS
        front = at - 92 + 27.5 * sec
        t.place(west, front + across, f)
        k = S.ease(sec, 1.6, 3.9)
        nose = west.at(min(front, at + 2.) + across - 2.4 - 11 * k, 0, 1.95)[0]
        far = west.at(at + across - 70, .2, 2.3)[0]
        aim = far * (1 - S.ease(sec, 0, 1.5)) + nose * S.ease(sec, 0, 1.5)
        d = float(np.linalg.norm(nose - eye))
        S.aim(cam, eye, aim, f, max(4.5, d), 56 - 15 * S.ease(sec, 1.9, 3.5), .0016, 4)
    return cam


def flight(stage, frames):
    """From the air, along the river with the train, into the sunrise. The train keeps to the right-hand track, the one to Barcelona."""
    west, east, mid, mouth, Z, near, O = stage
    t = train()
    cam = S.camera('flight', 27, None)
    turf(Z, near, O, mid, [(mid.at(mouth + k, -18)[0], mid.at(mouth + k + 200, -40)[0]) for k in (40, 130, 230)], 90000, (18, 190))
    for f in range(0, 145):
        sec = f / S.FPS
        t.place(west, west.near(mid.at(mouth)[0]) + 205 + 27.5 * sec, f)
        s = mouth + 70 + 24. * sec
        eye = mid.at(s, -15 - 1.2 * sec, 0)[0]
        eye[2] = 36.5 - .9 * sec
        look = mid.at(s + 260, -33, 0)[0]
        look[2] = 21.5 - .6 * sec
        S.aim(cam, eye, look, f, unrest=.0011, seed=7)
    return cam


if __name__ == '__main__':
    shot, out, frames, size, spp, opt = S.arguments()
    stage = build(shot)
    cam = {'bank': bank, 'flight': flight}[shot](stage, frames)
    S.setup(size, spp)
    S.run(cam, frames, out, 'again' in opt, 'places' in opt)
