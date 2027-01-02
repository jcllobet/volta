"""The train of the Ferrocarrils leaves Peu del Funicular for Sarrià, at sunrise.
blender -b --factory-startup -P tools/film/arrivals/sarria.py -- <station|hillside> <folder for pictures> <frames> [--size 1280x720] [--spp 64]
FALL: height of the ballast by metres from the parapet of the road, level through the station."""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'trains')]
import people as Q  # noqa: E402
import place as P  # noqa: E402
import rails as R  # noqa: E402
import shoot as S  # noqa: E402
import station as T  # noqa: E402
from franca import library  # noqa: E402
from montcada import beside  # noqa: E402

SITE = P.WORK / 'sarria'
ASSETS = P.WORK / 'assets'
PARAPET = (425745.1, 4584540.1)
FALL = [(-1200, 186.2), (-60, 185.55), (0, 185.1), (20, 183.9), (60, 182.2), (200, 176.25), (340, 170.35), (400, 167.9), (520, 162.9), (800, 152.0)]


def lines(G):
    d = json.loads((SITE / 'track.json').read_text())
    O = G['origin']
    out = []
    for name in ('one', 'two'):
        A = np.array(d[name], float)
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(A, axis=0).T))]
        q = np.arange(0, s[-1], 2.)
        A = np.stack([np.interp(q, s, A[:, i]) for i in (0, 1)], 1)
        s0 = q[np.argmin(np.hypot(*(A - PARAPET).T))]
        keep = np.abs(q - s0) < 790
        z = np.interp(q - s0, *np.array(FALL).T) + .22
        L = R.Line(np.column_stack([A - O[:2], z])[keep], 1., 14)
        L.zero = L.near(np.array(PARAPET) - O[:2])
        out.append(L)
    return out


def ground(G, mid, shot):
    """Hill and town. The ground is taken away in the cutting of the line and in the pit of the station."""
    O, near, far, Z = G['origin'], G['near_box'], G['far_box'], G['near'].copy()
    h, w = Z.shape
    X, Y = np.meshgrid(near[0] - O[0] + (np.arange(w) + .5) * .5, near[3] - O[1] - (np.arange(h) + .5) * .5)
    s, side = beside(mid, np.column_stack([X.ravel(), Y.ravel()]), 30)
    t = s - mid.zero
    rail = np.interp(s, mid.s, mid.P[:, 2])
    z = Z.ravel()
    cut = (np.abs(side) < 4.9) & (t > -4) & (t < 524)
    z[cut] = np.minimum(z[cut], rail[cut] - 1.0)
    if shot == 'station':
        pit = (np.abs(side) < 7.6) & (t > -94) & (t < 24)
        z[pit] = np.minimum(z[pit], rail[pit] - 1.2)
        room = (np.abs(side) < 11) & (t <= -13) & (t > -94)
        z[room] = np.minimum(z[room], rail[room] - 1.2)
        yard = (side < 12) & (side > -24) & (t < -14) & (t > -64)
        z[yard] = np.minimum(z[yard], rail[yard] + 4.6)
        street = (np.abs(side) < 17) & (t < 14) & (t >= -16)
        z[street] = np.minimum(z[street], rail[street] + np.where(np.abs(side[street]) < 7.6, -1.2, 8.7))
    Z = z.reshape(h, w)
    fine, coarse = P.ground_material('ground near', SITE / 'ground-near.png', 1.15), P.ground_material('ground far', SITE / 'ground-far.png', 1.1, False)
    P.sheet('near', Z, near, O, fine, 2 if shot == 'hillside' else 1)
    lo, hi = near[:2] - O[:2], near[2:] - O[:2]
    P.sheet('far', G['far'], far, O, coarse, 1, lambda c: (c[:, 0] > lo[0] + 8) & (c[:, 0] < hi[0] - 8) & (c[:, 1] > lo[1] + 8) & (c[:, 1] < hi[1] - 8))
    a = 80000.
    me = bpy.data.meshes.new('sea')
    me.from_pydata([(-a, -a, .15), (a, -a, .15), (a, a, .15), (-a, a, .15)], [], [(0, 1, 2, 3)])
    me.materials.append(P.water_material('sea', (.014, .020, .026), .14, .22, .36))
    P.link(bpy.data.objects.new('sea', me))
    return Z


def plants(G, Z, mid, shot):
    d = np.load(SITE / 'points.npz')
    p, c, size = d['P'], d['C'], d['size']
    near, O = G['near_box'], G['origin']
    s, side = beside(mid, p[:, :2], 30)
    t = s - mid.zero
    gone = (np.abs(side) < 5.4) & (t > -6) & (t < 530)
    if shot == 'station':
        gone |= (np.abs(side) < 10) & (t > -96) & (t < 30)
        gone |= (side < 10) & (side > -22) & (t < -8) & (t > -36)
        gone |= (np.abs(side) < 13) & (t >= -16) & (t < 22)
    p, c, size = p[~gone], c[~gone].astype(float), size[~gone]
    eye = mid.at(mid.zero + (-14 if shot == 'station' else 60), 0)[0]
    r = np.hypot(p[:, 0] - eye[0], p[:, 1] - eye[1])
    close = r < (230 if shot == 'station' else 300)
    k = c.copy()
    k[:, 0], k[:, 2] = np.minimum(k[:, 0], k[:, 1] * 1.06), np.minimum(k[:, 2], k[:, 1] * .9)
    P.cloud('plants far', p[~close], c[~close], size[~close] * .60, P.plant_material(1.35))
    q, k = p[close], k[close]
    i = P.thin(q, .24)
    q, k = q[i], k[i]
    up = q[:, 2] - P.sample(Z, near, .5, q[:, 0] + O[0], q[:, 1] + O[1])
    low = up < 1.3
    rng = np.random.default_rng(6)
    leaf = P.leaf_material()
    for name, m, kind, scale in (('leaves', ~low, 'leaf', .34), ('blades', low, 'blade', .26)):
        R.scatter(name, q[m], P.tufts(kind, leaf), scale * rng.uniform(.75, 1.35, m.sum()), 7, True, 1.2 if kind == 'leaf' else .25, k[m])
    print('tufts', len(q), flush=True)


def railway(one, two, mid, shot):
    a, b = (-96, 70) if shot == 'station' else (-8, 522)
    for name, line in (('one', one), ('two', two)):
        R.track(name, line, line.zero + a, line.zero + b)
    bed = R.surface('ballast far', ASSETS / 'gravel_floor_02', 2.0, .55, (1.02, .97, .92), bump=.05)
    R.swept('ballast', mid, [(-3.46 if shot == 'station' else -4.3, -.245), (-2.7, -.225), (-.5, -.255), (.5, -.255), (2.7, -.225), (3.46 if shot == 'station' else 4.3, -.245)], mid.zero + a, mid.zero + b, 2., bed, 0, False)
    rng = np.random.default_rng(8)
    lo, hi = (-34, 2) if shot == 'station' else (30, 120)
    n = 190000 if shot == 'station' else 120000
    s, x = mid.zero + rng.uniform(lo, hi, n), rng.uniform(-3.4, 3.4, n)
    d = np.min([np.abs(x + 1.95), np.abs(x - 1.95)], 0)
    ok = np.abs(d - .7535) > .085
    R.scatter('stones', mid.at(s[ok], x[ok], -.232 + rng.normal(0, .013, ok.sum())), R.stones(), rng.uniform(.034, .070, ok.sum()), 9, rng.uniform(0, 6.3, (ok.sum(), 3)))
    if shot == 'hillside':
        wall = R.surface('cutting wall', ASSETS / 'rough_plaster_brick_04', 3., .85, (1.02, .95, .85))
        for q in (-1, 1):
            R.swept(f'kerb {q}', mid, [(q * 4.3, -1.), (q * 4.3, .35), (q * 4.65, .35), (q * 4.65, -1.)], mid.zero + 4, mid.zero + 520, 2., wall, 0, False, smooth_=False)
        for line, q, o in ((one, -1, 0), (two, 1, 0)):
            R.overhead(f'overhead {q}', line, line.zero + 12, line.zero + 515, q, 42., 4.85, 5.95, 2.75, (.30, .31, .32), 6.6, .15)
    else:
        wire = R.plain('wire', (.10, .075, .055), .42, .8)
        for k, line in enumerate((one, two)):
            s = np.arange(line.zero - 95, line.zero + 60, 2.5)
            R.wires(f'contact {k}', [line.at(s, 0, 4.72), line.at(s, .06, 4.72)], .0075, wire)
            R.wires(f'carrier {k}', [line.at(s, 0, 5.28 + .16 * np.cos(s / 24 * 2 * np.pi))], .009, wire)
            R.wires(f'feeder {k}', [line.at(s, (-1, 1)[k] * 1.15, 5.9 + .10 * np.cos(s / 24 * 2 * np.pi))], .012, wire)
            R.wires(f'droppers {k}', [np.array([line.at(q, 0, 4.72)[0], line.at(q, 0, 5.28 + .16 * math.cos(q / 24 * 2 * math.pi))[0]]) for q in s[::2]], .0035, wire)


def level(one, two, mid):
    """Under the vault the tracks run straight and level."""
    o, d = mid.at(mid.zero)[0], mid.along(mid.zero)[0]
    d = np.array([d[0], d[1], 0]) / np.hypot(d[0], d[1])
    t = np.arange(-230, 60, 1.)
    out = []
    for q in (-T.TRACK, T.TRACK, 0):
        L = R.Line(o + d * t[:, None] + np.array([d[1], -d[0], 0]) * q, 1., 0)
        L.zero = 230.
        out.append(L)
    return out


def build(shot, sun):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    G = np.load(SITE / 'ground.npz')
    one, two = lines(G)
    k = np.linspace(0, min(one.length, two.length) - 1, 1000)
    near_ = np.array([two.near(p) for p in one.at(k)])
    mid = R.Line((one.at(k) + two.at(near_)) / 2, 1., 10)
    mid.zero = mid.near(np.array(PARAPET) - G['origin'][:2])
    if shot == 'station':
        one, two, mid = level(one, two, mid)
    Z = ground(G, mid, shot)
    coarse = P.roof_material(SITE / 'ground-far.png', SITE / 'roofs-near.png', G['far_box'], G['near_box'], G['origin'])

    def keep(c):
        s, side = beside(mid, c[:, :2], 40)
        t = s - mid.zero
        return ~((np.abs(side) < 9) & (t > -96) & (t < 30)) & ~((side < 16) & (side > -32) & (t < -10) & (t > -74)) if shot == 'station' else ~((np.abs(side) < 5) & (t > -6) & (t < 524))
    P.town(SITE / 'town.npz', coarse, keep, None if shot == 'station' else (mid.at(mid.zero + 50)[0], 260))
    plants(G, Z, mid, shot)
    railway(one, two, mid, shot)
    P.sky(str(P.WORK / 'sky/sky.exr'), sun[0], sun[1], 1.0, sun[2], (1, .52, .24), .9, own=149.76)
    az, el = map(math.radians, sun[:2])
    bpy.context.scene['sun'] = [math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)]
    return G, Z, one, two, mid


def station(frames):
    """On the platform for Barcelona, under the vault: the train comes out of the hill into the low sun that shines in behind us."""
    G, Z, one, two, mid = build('station', (115.5, 5.0, 20.))
    from mathutils import Vector
    M = T.frame_at(mid, mid.zero)
    T.build(M)
    at = lambda *p: np.array(M @ Vector(p))
    for o in bpy.data.objects:
        if o.name.split('.')[0] in ('near', 'far', 'plants far', 'leaves', 'blades', 'town', 'sea'):
            o.visible_shadow = False

    def towards(turn):
        """Heading in degrees from the tunnel, clockwise: 90 looks at the track."""
        d = M.to_3x3() @ Vector((math.sin(math.radians(turn)), math.cos(math.radians(turn)), 0))
        return math.atan2(d.x, -d.y)
    t = library('fgc113')()
    line = one if (M.inverted() @ Vector(one.at(one.zero - 20)[0])).x < 0 else two
    who = [('Male_Adult_08', -5.02, 27.6, 62, 'idle', None), ('Female_Adult_14', -4.80, 30.8, 35, 'idle', None), ('Male_Adult_13', -5.10, 33.9, 84, 'idle', None), ('Female_Adult_07', -4.85, 37.0, 50, 'idle', None), ('Male_Adult_04', -6.3, 30.0, 0, 'walk', 1.15), ('Female_Adult_02', -4.95, 41.0, 70, 'idle', None), ('Male_Adult_20', -4.85, 44.5, 40, 'idle', None), ('Female_Adult_13', -5.9, 52.0, 180, 'walk', 1.2), ('Male_Adult_03', -4.95, 49.0, 75, 'idle', None), ('Female_Adult_05', -7.9, 44.3, 100, 'idle', None),
           ('Female_Adult_09', 4.6, 33.0, -70, 'idle', None), ('Male_Adult_17', 4.8, 41.0, -95, 'idle', None), ('Male_Adult_06', 5.6, 48.0, 180, 'walk', 1.1)]
    for i, (name, x, y, turn, clip, speed) in enumerate(who):
        Q.person(name, at(x, y, T.DECK + .005), towards(turn), clip, (i * .29) % 1, 1., speed, (0, 130))
    cam = S.camera('station', 30, 3.6)
    for f in range(0, 131):
        sec = f / S.FPS
        front = line.zero - 74 + 12.2 * sec - .55 * sec * sec
        t.place(line, front, f)
        eye = at(-5.25 - .03 * sec, 18.6 + .10 * sec, T.DECK + 1.50)
        k = S.ease(sec, 1.8, 4.6)
        look = at(-2.75 - .25 * k, 46 - 8 * k, 2.95 - .15 * k)
        nose = line.at(front, 0, 1.9)[0]
        S.aim(cam, eye, look, f, float(np.clip(np.linalg.norm(nose - eye), 7.5, 30)), None, .0015, 3)
    return cam


def hillside(frames):
    """Above the line as it bends along the hill, with the whole town and the sea before it. Trains keep to the right: to Barcelona on track two."""
    G, Z, one, two, mid = build('hillside', (124., 5.2, 7.5))
    go = library('fgc113')
    t = go()
    cam = S.camera('hillside', 28, None)
    frames = range(0, 146)
    sec = np.array(frames) / S.FPS
    way_ahead = 132 + 14.5 * sec
    s0 = mid.zero - 24 + 14.2 * sec
    eye = np.array([mid.at(s, -7 - 2.6 * q)[0] for s, q in zip(s0, sec)])
    base = mid.at(mid.zero - 24)[0][2]
    eye[:, 2] = base + 27 + 2.3 * sec
    train = np.array([one.at(one.zero + s - 34, 0, 2.)[0] for s in way_ahead])
    to = np.degrees(np.unwrap(np.arctan2(train[:, 0] - eye[:, 0], train[:, 1] - eye[:, 1])))
    way = np.polyval(np.polyfit(sec, .52 * to + .48 * 124.5, 3), sec)
    for f, q, e, w, n in zip(frames, sec, eye, way, way_ahead):
        t.place(two, two.zero + n, f)
        look = e + np.array([math.sin(math.radians(w)), math.cos(math.radians(w)), -.196 + .012 * q])
        S.aim(cam, e, look, f, unrest=.0011, seed=21)
    return cam


if __name__ == '__main__':
    shot, out, frames, size, spp, opt = S.arguments()
    cam = {'station': station, 'hillside': hillside}[shot](frames)
    S.setup(size, spp, apart=shot != 'station')
    S.run(cam, frames, out, 'again' in opt, 'places' in opt)
