"""A Civia of Rodalies comes in from the sunrise under the iron hall of the Estació de França.
blender -b --factory-startup -P tools/film/arrivals/franca.py -- <arrive|beside> <folder for pictures> <frames> [--size 1280x720] [--spp 64]"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'trains')]
import hall as H  # noqa: E402
import people as Q  # noqa: E402
import place as P  # noqa: E402
import rails as R  # noqa: E402
import shoot as S  # noqa: E402

SITE = P.WORK / 'franca'
ASSETS = P.WORK / 'assets'
SUN = (105., 6.2)
GAUGE = 1.668


def track_line(L, side):
    s = np.arange(0, L.length - 1, 1.)
    return R.Line(L.at(s, side, 0.), 1., 0)


def outside(L):
    """The yard, the trees of the zoo and the town beyond the open end, from the scan."""
    G = np.load(SITE / 'ground.npz')
    O, near, far, Z = G['origin'], G['near_box'], G['far_box'], G['near'].copy()
    h, w = Z.shape
    X, Y = np.meshgrid(near[0] - O[0] + (np.arange(w) + .5) * .5, near[3] - O[1] - (np.arange(h) + .5) * .5)
    from montcada import beside
    s, side = beside(L, np.column_stack([X.ravel(), Y.ravel()]), 70)
    z = Z.ravel()
    m = (np.abs(side) < 52) & (s > L.zero - 60) & (s < L.zero + 205)
    z[m] = np.minimum(z[m], H.RAIL - 1.6)
    yard = (np.abs(side) < 47) & (s >= L.zero + 205) & (s < L.zero + 400)
    z[yard] = np.minimum(z[yard], H.RAIL - .32)
    fine, coarse = P.ground_material('ground near', SITE / 'ground-near.png', 1.1), P.ground_material('ground far', SITE / 'ground-far.png', 1.1, False)
    P.sheet('near', z.reshape(h, w), near, O, fine, 2)
    lo, hi = near[:2] - O[:2], near[2:] - O[:2]
    P.sheet('far', G['far'], far, O, coarse, 1, lambda c: (c[:, 0] > lo[0] + 6) & (c[:, 0] < hi[0] - 6) & (c[:, 1] > lo[1] + 6) & (c[:, 1] < hi[1] - 6))
    me = bpy.data.meshes.new('sea')
    a = 60000.
    me.from_pydata([(-a, -a, -.3), (a, -a, -.3), (a, a, -.3), (-a, a, -.3)], [], [(0, 1, 2, 3)])
    me.materials.append(P.water_material('sea', (.012, .018, .022), .10, .35))
    P.link(bpy.data.objects.new('sea', me))

    def keep(c):
        s, side = beside(L, c[:, :2], 90)
        before = (s > L.zero + 190) & (s < L.zero + 470) & (np.abs(side) < 74)
        return ~((np.abs(side) < 64) & (s > L.zero - 70) & (s < L.zero + 205)) & ~before
    P.town(SITE / 'town.npz', P.roof_material(SITE / 'ground-far.png', SITE / 'roofs-near.png', far, near, O), keep)
    d = np.load(SITE / 'points.npz')
    p, c, size = d['P'], d['C'], d['size']
    s, side = beside(L, p[:, :2], 70)
    ok = ~((np.abs(side) < 50) & (s > L.zero - 70) & (s < L.zero + 420))
    p, c, size = p[ok], c[ok].astype(float), size[ok]
    eye = L.at(L.zero + 190, 0)[0]
    close = np.hypot(p[:, 0] - eye[0], p[:, 1] - eye[1]) < 320
    P.cloud('plants far', p[~close], c[~close], size[~close] * .6, P.plant_material(1.3))
    q, k = p[close], c[close]
    i = P.thin(q, .42)
    q, k = q[i], k[i]
    k[:, 0], k[:, 2] = np.minimum(k[:, 0], k[:, 1] * 1.05), np.minimum(k[:, 2], k[:, 1] * .9)
    R.scatter('leaves', q, P.tufts('leaf', P.leaf_material()), np.random.default_rng(4).uniform(.40, .72, len(q)), 7, True, 1.2, k)


def library(series):
    import importlib
    T = importlib.import_module(series)
    with bpy.data.libraries.load(str(P.ROOT / f'work/trains/{series}.blend')) as (src, dst):
        dst.collections = list(src.collections)
    made = {}
    for c in dst.collections:
        root = next(o for o in c.objects if o.parent is None)
        made[c.name.split('.')[0]] = (root, {o.name: o for o in c.objects if o is not root})
    return lambda: R.Train(made, T.TRAIN, T.F.WHEEL)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    L = H.axis()
    m = H.materials()
    H.build(L, m)
    H.platforms(L, m)
    H.walls(L, m)
    H.side_glass(L, m)
    H.head_wall(L, m)
    outside(L)
    tracks = {}
    a, b = L.zero + 21, L.zero + 405
    for side in H.TRACKS:
        line = tracks[side] = track_line(L, side)
        R.track(f't{side}', line, a, b, GAUGE, wood=True)
        wire = R.plain('wire', (.05, .042, .036), .5, .6)
        s = np.arange(a + 4, b, 5.4)
        R.wires(f'contact {side}', [line.at(np.arange(a, b, 4.), 0, 5.22)], .0065, wire)
        R.wires(f'carrier {side}', [line.at(np.arange(a, b, 2.7), 0, 6.35 + .28 * np.cos(np.arange(a, b, 2.7) / 21.6 * 2 * np.pi))], .007, wire)
        R.wires(f'droppers {side}', [np.array([line.at(q, 0, 5.22)[0], line.at(q, 0, 6.35 + .28 * math.cos(q / 21.6 * 2 * math.pi))[0]]) for q in s], .003, wire)
    stones(L)
    P.sky(str(P.WORK / 'sky/sky.exr'), SUN[0], SUN[1], 2.1, 11.0, (1, .58, .32), .8, own=149.76)
    P.disc(*SUN)
    az, el = map(math.radians, SUN)
    bpy.context.scene['sun'] = [math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)]
    spots = [('A', 62, -1.8), ('B', 112, -1.8), ('C', 168, -1.8), ('A', 62, -16.3), ('B', 112, -16.3), ('C', 168, -16.3), ('A', 66, -30.7), ('A', 62, 16.3), ('bin', 74, .4), ('bin', 122, .4), ('bench', 88, -.2), ('bench', 134, -.2), ('bench', 78, -16.3), ('bench', 126, -16.3), ('fire', 97, 1.9), ('bin', 92, -16.9), ('10', 31, -14.2), ('9', 31, -4.6), ('12', 31, -28.6)]
    H.furniture(L, m, spots)
    lamps(L)
    return L, tracks


def stones(L):
    """Loose ballast between the near tracks."""
    rng = np.random.default_rng(8)
    n = 150000
    s, x = L.zero + rng.uniform(21, 110, n), rng.uniform(-12.7, -5.6, n)
    keep = rng.random(n) < np.clip(1.4 - (s - L.zero - 21) / 70, .25, 1)
    s, x = s[keep], x[keep]
    d = np.min([np.abs(x + 7.25), np.abs(x + 11.10)], 0)
    ok = np.abs(d - .87) > .085
    s, x = s[ok], x[ok]
    R.scatter('stones', L.at(s, x, -.235 + rng.normal(0, .012, len(s))), R.stones(), rng.uniform(.034, .068, len(s)), 9, rng.uniform(0, 6.3, (len(s), 3)))


def lamps(L):
    """The old lamps high in the crown, still lit at dawn."""
    g, n = P.material('hall lamp')
    e = n('Emission', Color=(1, .62, .30, 1), Strength=55.)
    n.done(e.outputs[0])
    import bmesh
    me = bpy.data.meshes.new('hall lamp')
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.17); bm.to_mesh(me); bm.free()
    me.materials.append(g)
    for s in np.arange(26, 190, 21.6):
        for q in (-15.5, -28.5, 15.5, 28.5):
            o = P.link(bpy.data.objects.new('hall lamp', me))
            o.location = L.at(L.zero + s, q, 23.6)[0]


def crowd(L, who, frames):
    """who: (name, s, side, heading in degrees from the way out of the hall, clip, speed)"""
    for i, (name, s, c, turn, clip, speed) in enumerate(who):
        o = L.at(L.zero + s, c, H.DECK + .004)[0]
        d = L.along(L.zero + s)[0]
        yaw = math.atan2(d[0], -d[1]) + math.radians(turn)
        Q.person(name, o, yaw, clip, (i * .37) % 1, 1. if clip != 'walk' else 1.0, speed, frames)


def arrive(stage, frames):
    """Down by the rails: the train grows out of the light and sweeps in along the platform."""
    L, tracks = stage
    go = library('civia')
    t, parked = go(), go()
    line = tracks[-7.25]
    parked.place(tracks[-25.45], L.zero + 148)
    cam = S.camera('arrive', 29, 5.6)
    eye = L.at(L.zero + 33.5, -10.75, 1.95)[0]
    who = [('Female_Adult_14', 73, -4.1, 20, 'idle', None), ('Male_Adult_03', 76.5, -3.7, -25, 'idle', None), ('Female_Adult_07', 90, -3.9, 15, 'idle', None), ('Male_Adult_08', 95, -3.3, 180, 'walk', 1.25), ('Female_Adult_02', 103, -4.2, 0, 'idle', None), ('Male_Adult_13', 108, -3.6, 25, 'idle', None), ('Male_Adult_04', 84, -14.6, 170, 'walk', 1.3), ('Female_Adult_13', 97, -14.3, 60, 'idle', None), ('Male_Adult_20', 118, -15.0, 100, 'idle', None), ('Female_Adult_05', 124, -3.9, 10, 'idle', None), ('Male_Adult_17', 131, -4.0, 20, 'idle', None)]
    crowd(L, who, (0, 130))
    for f in range(0, 131):
        sec = f / S.FPS
        front = L.zero + 88 - 11.5 * sec + .55 * sec * sec
        t.place(reverse(line), line.length - front, f)
        look = L.at(L.zero + 112 - 2.0 * sec, -8.6 + .25 * sec, 6.6 - .34 * sec)[0]
        e = eye + np.array([0, 0, .05 * sec]) + L.along(L.zero + 35)[0] * .10 * sec
        nose = line.at(front, 0, 2.)[0]
        S.aim(cam, e, look, f, float(np.linalg.norm(nose - e)), 29 + .4 * sec, .0007, 6)
    return cam


REVERSED = {}


def reverse(line):
    """The same track run the other way."""
    if id(line) not in REVERSED:
        r = R.Line(line.P[::-1].copy(), 1., 0)
        REVERSED[id(line)] = r
    return REVERSED[id(line)]


def beside_(stage, frames):
    """On the platform among those who wait: the train draws up beside them against the sun."""
    L, tracks = stage
    go = library('civia')
    t, parked = go(), go()
    line = tracks[-7.25]
    parked.place(tracks[11.10], L.zero + 150)
    cam = S.camera('beside', 36, 3.2)
    who = [('Female_Adult_07', 84.9, -3.80, 30, 'idle', None), ('Male_Adult_03', 88.6, -3.3, 12, 'idle', None), ('Female_Adult_14', 92.5, -3.95, 45, 'idle', None), ('Male_Adult_08', 98, -3.2, 180, 'walk', 1.2), ('Male_Adult_13', 101, -3.95, 20, 'idle', None), ('Female_Adult_02', 107, -3.9, 30, 'idle', None), ('Male_Adult_04', 113, -3.6, 15, 'idle', None), ('Female_Adult_09', 120, -4.1, 25, 'idle', None), ('Male_Adult_20', 127, -3.7, 190, 'walk', 1.3)]
    crowd(L, who, (0, 130))
    for f in range(0, 131):
        sec = f / S.FPS
        front = L.zero + 106 - 7.2 * sec + .62 * sec * sec
        t.place(reverse(line), line.length - front, f)
        e = L.at(L.zero + 77.2 + .22 * sec, -2.55 - .05 * sec, H.DECK + 1.52)[0]
        look = L.at(L.zero + 104, -6.9 - .10 * sec, 3.15)[0]
        S.aim(cam, e, look, f, 9.5, None, .0016, 12)
    return cam


if __name__ == '__main__':
    shot, out, frames, size, spp, opt = S.arguments()
    stage = build()
    cam = {'arrive': arrive, 'beside': beside_}[shot](stage, frames)
    S.setup(size, spp, apart=False)
    S.run(cam, frames, out, 'again' in opt, 'places' in opt)
