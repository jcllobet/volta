"""The iron hall of the Estació de França (Pedro de Muguruza, 1929): two bent sheds of 44 m, 195 m long.
Axis, span and height of the roof: laser scan of the ICGC. Ribs, glass, feet, platforms and the great window: measured on photographs."""
import math

import bpy
import numpy as np

import place as P
import rails as R

ASSETS = P.WORK / 'assets'
AXIS = [(-22, 28), (30, 5.5), (77.3, -15.1), (108, -24.2), (136, -28.2), (162, -29.4)]
RAIL = 5.1
DECK = .78
SPAN = 44.
ROOF = [(0, 19.9), (4, 21.9), (8, 24.3), (12, 26.1), (16, 27.5), (19, 28.1), (22, 28.3), (25, 28.1), (28, 27.5), (32, 26.1), (36, 24.3), (40, 21.9), (44, 19.9)]
INNER = [(2.1, 1.9), (2.35, 6), (3.1, 11), (4.7, 15.6), (7.6, 19.8), (11.5, 23.2), (16, 25.6), (22, 26.6), (28, 25.6), (32.5, 23.2), (36.4, 19.8), (39.3, 15.6), (40.9, 11), (41.65, 6), (41.9, 1.9)]
GLASS = [(2.2, 9.2), (17.2, 26.8), (34.8, 41.8)]
TRACKS = (-7.25, -11.10, -21.60, -25.45, -35.95, -39.80, 7.25, 11.10, 21.60, 25.45, 35.95, 39.80)
DECKS = [(-5.5, 5.5), (-19.85, -12.85), (-34.2, -27.2), (-46, -41.55), (12.85, 19.85), (27.2, 34.2), (41.55, 46)]


def axis():
    """From the head of the station to the open end and on over the throat of the yard. s = 0 at the first rib."""
    A = np.array(AXIS, float)
    d = A[1] - A[0]
    A = np.vstack([A[0] - d / np.linalg.norm(d) * 40, A, [(200, -25.5), (245, -14), (300, 5), (360, 30), (430, 62)]])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(A, axis=0).T))]
    q = np.arange(0, s[-1], 2.)
    M = np.stack([np.interp(q, s, A[:, i]) for i in (0, 1)], 1)
    L = R.Line(np.column_stack([M, np.full(len(M), RAIL)]), 1., 16)
    L.zero = L.near(AXIS[0])
    return L


def resample(pts, n):
    P_ = np.array(pts, float)
    from numpy import interp
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(P_, axis=0).T))]
    k = np.linspace(0, t[-1], 400)
    D = np.stack([interp(k, t, P_[:, i]) for i in (0, 1)], 1)
    for _ in range(40):
        D[1:-1] = (D[:-2] + 2 * D[1:-1] + D[2:]) / 4
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(D, axis=0).T))]
    k = np.linspace(0, t[-1], n)
    return np.stack([interp(k, t, D[:, i]) for i in (0, 1)], 1)


class Bars:
    """Many straight bars in one mesh."""

    def __init__(self):
        self.V, self.F = [], []

    def bar(self, a, b, w, h=None, up=(0, 0, 1)):
        a, b = np.asarray(a, float), np.asarray(b, float)
        d = b - a
        l = np.linalg.norm(d)
        if l < 1e-6:
            return
        d /= l
        s = np.cross(d, up)
        m = np.linalg.norm(s)
        s = s / m if m > 1e-3 else np.array([1., 0, 0])
        u = np.cross(s, d)
        h = h or w
        n = len(self.V)
        for p in (a, b):
            for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
                self.V.append(p + s * w / 2 * x + u * h / 2 * y)
        self.F += [(n + i, n + (i + 1) % 4, n + 4 + (i + 1) % 4, n + 4 + i) for i in range(4)] + [(n + 3, n + 2, n + 1, n), (n + 4, n + 5, n + 6, n + 7)]

    def done(self, name, mat):
        return P.link(bpy.data.objects.new(name, R.mesh(name, self.V, self.F, [mat])))


def materials():
    m = {}
    m['iron'] = R.plain('hall iron', (.050, .052, .055), .55, .35, (.085, .075, .065), .0015, 5)
    m['red'] = R.plain('hinge red', (.50, .035, .02), .5, 0, (.33, .03, .02), .001, 6)
    m['tin'] = R.plain('hall tin', (.060, .060, .060), .8, 0, (.035, .034, .033), 0, .6)
    g, n = P.material('hall glass')
    dirt = n('TexNoise', Scale=.55, Detail=6., Roughness=.7, Vector=n('TexCoord').outputs['Object'])
    f = n('MapRange', Value=dirt.outputs[0], From_Min=.35, From_Max=.68).outputs[0]
    c = n.mix(f, (.80, .78, .70, 1), (.50, .38, .20, 1))
    a, b = n('BsdfTranslucent', Color=c), n('BsdfTransparent', Color=(.86, .84, .78, 1))
    n.done(n('MixShader', I0=n('MapRange', Value=f, To_Min=.45, To_Max=.9).outputs[0], I1=b.outputs[0], I2=a.outputs[0]).outputs[0])
    m['glass'] = g
    w, n = P.material('hall pane')
    clear, shine, k = n('BsdfTransparent', Color=(.90, .91, .90, 1)), n('BsdfGlossy', Roughness=.02), n('Fresnel', IOR=1.5)
    n.done(n('MixShader', I0=k.outputs[0], I1=clear.outputs[0], I2=shine.outputs[0]).outputs[0])
    m['pane'] = w
    m['floor'] = floor_material()
    m['edge'] = R.surface('platform edge', ASSETS / 'concrete_wall_008', 2.2, .95, (1.02, 1., .95))
    m['stone'] = R.plain('hall stone', (.50, .43, .33), .85, 0, (.36, .30, .22), .003, 1.6)
    m['dark'] = R.plain('hall dark', (.03, .032, .035), .4)
    m['strip'] = R.plain('tactile', (.16, .155, .15), .7, 0, (.10, .10, .095), .002, 30)
    m['yellow'] = R.plain('line yellow', (.62, .42, .05), .6, 0, (.45, .32, .08), 0, 8)
    m['white'] = R.plain('sign white', (.72, .72, .70), .45)
    m['ink'] = R.plain('sign ink', (.02, .02, .022), .5)
    m['steel'] = R.plain('hall steel', (.55, .55, .55), .28, .95)
    return m


def floor_material():
    """Large polished slabs, worn and a little damp, that mirror the light."""
    m, n = P.material('platform floor')
    v = n('TexCoord').outputs['Object']
    a = n('TexNoise', Scale=.35, Detail=9., Roughness=.62, Vector=v)
    b = n('TexNoise', Scale=55., Detail=3., Vector=v)
    c = n.mix(n('MapRange', Value=a.outputs[0], From_Min=.3, From_Max=.7).outputs[0], (.30, .275, .245, 1), (.45, .42, .38, 1))
    c = n.mix(.35, c, n('MapRange', Value=b.outputs[0], From_Min=.3, From_Max=.7, To_Min=.5, To_Max=1.4).outputs[0], 'MULTIPLY')
    s = n('BsdfPrincipled', Base_Color=c)
    n.put(s, 'Roughness', n('MapRange', Value=a.outputs[0], From_Min=.34, From_Max=.66, To_Min=.11, To_Max=.38).outputs[0])
    n.put(s, 'Normal', n('Bump', Height=a.outputs[0], Distance=.010, Strength=.5).outputs[0])
    n.done(s.outputs[0])
    return m


def sweep(name, L, prof, s, mat, smooth=True, uvw=1.):
    """A section (side, height above the rail) along the axis at the places s."""
    rows = np.stack([L.at(L.zero + s, x, np.full(len(s), y)) for x, y in prof], 1)
    n, m = len(s), len(prof)
    F = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]
    return P.link(bpy.data.objects.new(name, R.mesh(name, rows.reshape(-1, 3), F, [mat], flat=not smooth)))


def build(L, m, first=0., last=194.6, step=10.8):
    """Roof, ribs and end window."""
    ribs = np.linspace(first, last, int(round((last - first) / step)) + 1)
    s = np.linspace(first - .4, last + .4, 92)
    outer, inner = resample(ROOF, 45), resample(INNER, 61)
    frame, fine = Bars(), Bars()
    for q in (-1, 1):
        at = lambda c, k=q: k * c
        cuts = sorted({0., SPAN, *[v for g in GLASS for v in g]})
        for a, b in zip(cuts, cuts[1:]):
            lit = any(g[0] <= a and b <= g[1] for g in GLASS)
            c = np.linspace(a, b, max(3, int((b - a) / 1.2)))
            sweep('roof', L, [(at(x), float(np.interp(x, outer[:, 0], outer[:, 1])) + .32) for x in c], s, m['glass' if lit else 'tin'])
        c = np.linspace(18.8, 25.2, 4)
        sweep('lantern', L, [(at(18.8), 29.0), (at(20), 30.0), (at(22), 30.3), (at(24), 30.0), (at(25.2), 29.0)], s, m['tin'])
        for r in ribs:
            pt = lambda c, z: L.at(L.zero + r, at(c), z)[0]
            tan = L.along(L.zero + r)[0]
            for curve, w, h in ((outer, .34, .16), (inner, .42, .13)):
                for a, b in zip(curve, curve[1:]):
                    frame.bar(pt(*a), pt(*b), w, h, up=np.cross(tan, pt(*b) - pt(*a)))
            legs = [(1.0, 1.9), (.85, 7), (.55, 13), (.15, 19.9)]
            legs2 = [(SPAN - c, z) for c, z in legs]
            for g in (legs, legs2):
                for a, b in zip(g, g[1:]):
                    frame.bar(pt(*a), pt(*b), .34, .16, up=np.cross(tan, pt(*b) - pt(*a)))
            full = np.vstack([resample(legs, 14), outer[2:-2], resample(legs2, 14)[::-1]])
            k = np.linspace(0, 1, 47)
            f = lambda C, t: np.stack([np.interp(t, np.linspace(0, 1, len(C)), C[:, i]) for i in (0, 1)], -1)
            A, B = f(full, k), f(inner, k)
            for i in range(46):
                p, e = (A[i], B[i + 1]) if i % 2 else (B[i], A[i + 1])
                frame.bar(pt(*p), pt(*e), .10, .07, up=tan)
                if i:
                    frame.bar(pt(*A[i]), pt(*B[i]), .09, .07, up=tan)
        for c in (2.2, 5.7, 9.2, 13.2, 17.2, 22, 26.8, 30.8, 34.8, 38.3, 41.8):
            z = float(np.interp(c, outer[:, 0], outer[:, 1]))
            low = max(z - 1.05, float(np.interp(c, inner[:, 0], inner[:, 1])) + .1)
            for a, b in zip(ribs, ribs[1:]):
                n = 8
                t = np.linspace(a, b, n + 1)
                U, D = L.at(L.zero + t, at(c), np.full(n + 1, z)), L.at(L.zero + t, at(c), np.full(n + 1, low))
                for i in range(n):
                    fine.bar(U[i], U[i + 1], .11, .09); fine.bar(D[i], D[i + 1], .10, .08)
                    fine.bar(U[i], D[i + 1] if i % 2 else D[i], .055); fine.bar(D[i] if i % 2 else U[i], U[i + 1] if i % 2 else D[i + 1], .055)
        for g in GLASS:
            for c in np.arange(g[0], g[1] + .01, .58):
                z = float(np.interp(c, outer[:, 0], outer[:, 1])) + .24
                t = np.linspace(first, last, 40)
                Q = L.at(L.zero + t, at(c), np.full(40, z))
                for a, b in zip(Q, Q[1:]):
                    fine.bar(a, b, .035, .06)
            for r in np.arange(first, last, 1.8):
                c = np.linspace(*g, 6)
                Q = np.array([L.at(L.zero + r, at(x), float(np.interp(x, outer[:, 0], outer[:, 1])) + .18)[0] for x in c])
                for a, b in zip(Q, Q[1:]):
                    fine.bar(a, b, .05, .07)
        window(L, m, q, last + .25, frame, fine, inner, outer)
    feet(L, m, ribs)
    for r in ribs:
        tree(L, r, frame)
    frame.done('hall frame', m['iron'])
    fine.done('hall bars', m['iron'])


def window(L, m, q, s, frame, fine, inner, outer):
    """The glazed end: a great half round above a girder 9.4 m up, hung on slim posts."""
    pt = lambda c, z: L.at(L.zero + s, q * c, z)[0]
    base = 9.4
    arch = inner[(inner[:, 1] > base - .01)]
    for off, w in ((0, .40), (-.55, .26)):
        A = arch.copy()
        A[:, 1] += off
        for a, b in zip(A, A[1:]):
            frame.bar(pt(*a), pt(*b), .5, w)
    for z, h in ((base, .42), (base + 1.15, .18)):
        frame.bar(pt(1.2, z), pt(SPAN - 1.2, z), .5, h)
    for c in np.arange(1.6, SPAN - 1, 1.15):
        frame.bar(pt(c, base), pt(c + .57, base + 1.15), .07); frame.bar(pt(c + .57, base + 1.15), pt(c + 1.15, base), .07)
    for c in np.arange(4.4, SPAN - 3, 2.2):
        top = float(np.interp(c, inner[7:-7, 0] if False else arch[:, 0], arch[:, 1]))
        big = abs((c - 4.4) / 2.2 % 2) < .1
        frame.bar(pt(c, base), pt(c, top), .30 if big else .09, .42 if big else .12)
    for z in np.arange(base + 2.9, 26, 2.9):
        ok = arch[arch[:, 1] > z]
        if len(ok) > 2:
            fine.bar(pt(ok[0, 0], z), pt(ok[-1, 0], z), .07, .10)
    V = [pt(c, z) for c, z in arch] + [pt(22, base)]
    n = len(arch)
    me = R.mesh('end panes', V, [(i, i + 1, n) for i in range(n - 1)], [m['pane']])
    P.link(bpy.data.objects.new('end panes', me))
    O = resample(ROOF, n)
    V = [pt(*a) for a in arch] + [pt(c, z) for c, z in O]
    me = R.mesh('end tin', V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], [m['tin']])
    P.link(bpy.data.objects.new('end tin', me))


def tree(L, r, frame):
    """Above its riveted foot each leg of the middle row opens into two latticed arms."""
    pt = lambda c, z: L.at(L.zero + r, c, z)[0]
    tan = L.along(L.zero + r)[0]
    for q in (-1, 1):
        arm = [(q * .78, 5.7), (q * 1.15, 8.5), (q * 1.9, 12), (q * 3.2, 15.5), (q * 5.4, 19)]
        core = [(q * .22, 5.7), (q * .30, 8.5), (q * .45, 12), (q * .9, 15.5), (q * 2.0, 20.4)]
        for side in (-.30, .30):
            at = lambda p: pt(*p) + tan * side
            for g in (arm, core):
                for a, b in zip(g, g[1:]):
                    frame.bar(at(a), at(b), .15, .20, up=tan)
            for i in range(4):
                a, b = (arm[i], core[i + 1]) if i % 2 else (core[i], arm[i + 1])
                frame.bar(at(a), at(b), .09, .09, up=tan)
                frame.bar(at(arm[i + 1]), at(core[i + 1]), .09, .09, up=tan)
        for c in arm[1:]:
            frame.bar(pt(*c) - tan * .30, pt(*c) + tan * .30, .09)
    frame.bar(pt(-1.9, 12), pt(1.9, 12), .22, .30)
    frame.bar(pt(-1.15, 8.5), pt(1.15, 8.5), .20, .24)


def feet(L, m, ribs):
    """The riveted legs of the middle row on their red hinges, and lighter ones along the walls."""
    V, F, K = [], [], []
    studs = []
    for r in ribs:
        x, y, o = L.along(L.zero + r)[0], None, L.at(L.zero + r, 0, 0.)[0]
        y = np.array([x[1], -x[0], 0])
        for c in (0, -SPAN + .6, SPAN - .6):
            mid = o + y * c
            big = c == 0
            tiers = [(DECK + .62, .46, .36), (DECK + 1.5, .50, .38), (5.9, .86, .40)] if big else [(DECK + .62, .34, .30), (4.6, .55, .32), (9.5, .75, .32)]
            for (z0, a0, b0), (z1, a1, b1) in zip(tiers, tiers[1:]):
                n = len(V)
                for z, a, b in ((z0, a0, b0), (z1, a1, b1)):
                    V += [mid + y * i * a + x * j * b + [0, 0, z] for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                faces = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
                F += [tuple(n + q for q in f) for f in faces]; K += [0] * 4
                if big:
                    for side in (-1, 1):
                        for t in np.linspace(.04, .96, max(4, int((z1 - z0) / .17))):
                            z, a, b = z0 + (z1 - z0) * t, a0 + (a1 - a0) * t, b0 + (b1 - b0) * t
                            studs += [mid + y * e * (a - .07) + x * side * (b + .004) + [0, 0, z] for e in (-1, 1)]
            bx = [((-.62, -.50, DECK), (.62, .50, DECK + .28), 2), ((-.52, -.42, DECK + .28), (.52, .42, DECK + .44), 1), ((-.20, -.44, DECK + .44), (.20, .44, DECK + .70), 1)]
            for lo, hi, k in bx:
                W, E, _ = R.boxes([(lo, hi, 0)])
                n = len(V)
                V += [mid + y * p[0] * (1 if big else .7) + x * p[1] + [0, 0, p[2]] for p in W]
                F += [tuple(n + q for q in f) for f in E]; K += [k] * 6
    me = R.mesh('legs', V, F, [m['iron'], m['red'], m['edge']], K)
    P.link(bpy.data.objects.new('legs', me))
    stud = bpy.data.meshes.new('stud')
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.022); bm.to_mesh(stud); bm.free()
    stud.materials.append(m['iron'])
    R.scatter('rivets', np.array(studs), [stud], 1., 2)


def platforms(L, m, first=-14., last=330., head=20.):
    """Decks with their pale edge, tactile band and yellow line, the cross deck at the head, track beds between."""
    s = np.arange(head, last, 2.)
    for a, b in DECKS:
        sweep('deck', L, [(a + .45, DECK), (b - .45, DECK)], s, m['floor'], False)
        for e, q in ((a, 1), (b, -1)):
            if abs(e) > 45:
                continue
            sweep('edge', L, [(e + .0, -.55), (e, DECK - .16), (e - q * .07, DECK - .15), (e - q * .07, DECK + .004), (e + q * .45, DECK + .004)], s, m['edge'], False)
            sweep('tactile', L, [(e + q * .58, DECK + .006), (e + q * 1.30, DECK + .006)], s, m['strip'], False)
            sweep('line', L, [(e + q * 1.36, DECK + .005), (e + q * 1.46, DECK + .005)], s, m['yellow'], False)
    sweep('head deck', L, [(-46, DECK), (46, DECK)], np.arange(first, head + .1, 2.), m['floor'], False)
    sweep('head wall', L, [(-46, DECK), (-46, -.4), (46, -.4)], np.array([head, head + .01]), m['edge'], False)
    beds = [(-12.85, -5.5), (-27.2, -19.85), (-41.55, -34.2), (5.5, 12.85), (19.85, 27.2), (34.2, 41.55)]
    bed = R.surface('hall ballast', ASSETS / 'gravel_floor_02', 1.9, .50, (1.02, .97, .92), bump=.05)
    for a, b in beds:
        sweep('bed', L, [(a, -.24), (b, -.24)], s, bed, False)


def walls(L, m, first=-14., last=150.):
    """The long stone fronts inside the hall: arches below, windows with balconies above."""
    V, F, K = [], [], []
    pane = []

    def box(s0, s1, c0, c1, z0, z1, k):
        W = [L.at(L.zero + s, c, z)[0] for z in (z0, z1) for c in (c0, c1) for s in (s0, s1)]
        n = len(V)
        V.extend(W)
        F.extend([tuple(n + q for q in f) for f in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5))])
        K.extend([k] * 6)
    bay = 3.6
    for q in (-1, 1):
        c = q * 46.
        for i in range(int((last - first) / bay)):
            a = first + i * bay
            for z0, z1, w, spring in ((DECK, 6.0, 1.9, 4.2), (7.0, 9.2, 1.6, 8.0), (10.6, 15.2, 2.3, 13.2)):
                box(a, a + (bay - w) / 2, c, c + q * .8, z0, z1, 0); box(a + (bay + w) / 2, a + bay, c, c + q * .8, z0, z1, 0)
                t = np.linspace(0, np.pi, 9)
                for t0, t1 in zip(t, t[1:]):
                    x0, x1 = a + bay / 2 - math.cos(t0) * w / 2, a + bay / 2 - math.cos(t1) * w / 2
                    y = spring + min(math.sin(t0), math.sin(t1)) * min(w / 2, z1 - spring - .05)
                    box(x0, x1, c, c + q * .8, y, z1, 0)
                box(a + (bay - w) / 2, a + (bay + w) / 2, c + q * .55, c + q * .6, z0, z1, 1)
            for z0, z1, out in ((6.0, 7.0, .0), (9.2, 10.6, .0), (15.2, 20.2, .0), (6.3, 6.6, .22), (9.7, 10.0, .32), (16.0, 16.35, .30), (18.6, 19.2, .55)):
                box(a, a + bay, c - q * out, c + q * .8, z0, z1, 0)
            for k in range(7):
                x = a + .45 + k * .45
                box(x, x + .14, c - q * .22, c - q * .06, 10.0, 10.75, 0)
            box(a, a + bay, c - q * .28, c, 10.75, 10.92, 0)
    me = R.mesh('hall walls', V, F, [m['stone'], m['dark']], K)
    P.link(bpy.data.objects.new('hall walls', me))


def side_glass(L, m, first=150., last=194.6):
    """Past the stone fronts the sides are glazed above and open below."""
    f = Bars()
    for q in (-1, 1):
        sweep('side panes', L, [(q * 44.2, 11.5), (q * 44.2, 19.6)], np.linspace(first, last, 20), m['glass'], False)
        for z in (11.5, 13.5, 15.5, 17.5, 19.6):
            Q = L.at(L.zero + np.linspace(first, last, 20), q * 44.15, np.full(20, z))
            for a, b in zip(Q, Q[1:]):
                f.bar(a, b, .09 if z not in (11.5, 19.6) else .35, .12 if z not in (11.5, 19.6) else .5)
        for s in np.arange(first, last, .9):
            f.bar(L.at(L.zero + s, q * 44.15, 11.5)[0], L.at(L.zero + s, q * 44.15, 19.6)[0], .05)
    f.done('side bars', m['iron'])


def head_wall(L, m, s=-14.):
    """The back of the entrance hall with three great arches and the clock."""
    V, F, K = [], [], []

    def box(a, b, z0, z1, d0, d1, k):
        W = [L.at(L.zero + s - d, c, z)[0] for z in (z0, z1) for c in (a, b) for d in (d0, d1)]
        n = len(V)
        V.extend(W)
        F.extend([tuple(n + q for q in f) for f in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5))])
        K.extend([k] * 6)
    edges = [-46.]
    for c in np.arange(-42, 43, 7.0):
        w, spring, top = 4.6, 6.2, 9.2
        box(edges[-1], c - w / 2, DECK, 19, 0, 1, 0)
        t = np.linspace(0, np.pi, 13)
        for t0, t1 in zip(t, t[1:]):
            box(c - math.cos(t0) * w / 2, c - math.cos(t1) * w / 2, spring + min(math.sin(t0), math.sin(t1)) * w / 2, 19, 0, 1, 0)
        box(c - w / 2, c + w / 2, DECK, top, .8, .85, 1)
        edges.append(c + w / 2)
    box(edges[-1], 46, DECK, 19, 0, 1, 0)
    for z0, z1, o in ((10.2, 10.6, .3), (17.6, 18.2, .5)):
        box(-46, 46, z0, z1, -o, 0, 0)
    P.link(bpy.data.objects.new('head wall', R.mesh('head wall', V, F, [m['stone'], m['dark']], K)))


def furniture(L, m, spots):
    """Sector signs, track numbers, benches, bins, fire boxes."""
    V, F, K = [], [], []

    def box(o, x, y, lo, hi, k):
        n = len(V)
        V.extend([o + x * a + y * b + np.array([0, 0, c]) for c in (lo[2], hi[2]) for b in (lo[1], hi[1]) for a in (lo[0], hi[0])])
        F.extend([tuple(n + q for q in f) for f in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5))])
        K.extend([k] * 6)
    words = []
    for kind, s, c in spots:
        o = L.at(L.zero + s, c, DECK)[0]
        x = L.along(L.zero + s)[0]
        y = np.array([x[1], -x[0], 0])
        if kind in 'ABC':
            box(o, x, y, (-.05, -.05, 0), (.05, .05, 3.35), 0); box(o, x, y, (-.13, -.13, 0), (.13, .13, .03), 1)
            box(o, x, y, (-.07, -.30, 2.72), (.07, .30, 3.42), 2)
            for side in (-1, 1):
                words.append((kind, o + x * side * .076 + [0, 0, 2.90], side, x, y, .46))
        elif kind == 'bench':
            box(o, x, y, (-1.3, -.32, .40), (1.3, .32, .48), 3); box(o, x, y, (-.9, -.22, 0), (-.6, .22, .40), 4); box(o, x, y, (.6, -.22, 0), (.9, .22, .40), 4)
        elif kind == 'bin':
            a = np.linspace(0, 2 * np.pi, 21)[:-1]
            n = len(V)
            for z in (0, .92):
                V.extend([o + x * .24 * math.cos(t) + y * .24 * math.sin(t) + np.array([0, 0, z]) for t in a])
            F.extend([(n + i, n + (i + 1) % 20, n + 20 + (i + 1) % 20, n + 20 + i) for i in range(20)] + [tuple(n + 20 + i for i in range(20))])
            K.extend([3] * 20 + [0])
        elif kind == 'fire':
            box(o, x, y, (-.18, -.24, 0), (.18, .24, 1.25), 1)
        elif kind.isdigit():
            box(o, x, y, (-.09, -.09, 0), (.09, .09, 5.2), 0); box(o, x, y, (-.05, -.1, 4.9), (.05, 2.4, 5.0), 0)
            box(o, x, y, (-.06, 1.15, 3.55), (.06, 2.25, 4.75), 2); box(o, x, y, (-.10, 1.05, 2.75), (.10, 2.35, 3.40), 4)
            for side in (-1, 1):
                words.append((kind, o + y * 1.7 + x * side * .066 + [0, 0, 3.78], side, x, y, .82))
    P.link(bpy.data.objects.new('furniture', R.mesh('furniture', V, F, [m['iron'], m['red'], m['white'], m['steel'], m['dark']], K)))
    from mathutils import Matrix, Vector
    for text, at, side, x, y, size in words:
        c = bpy.data.curves.new('sign', 'FONT')
        c.body, c.size, c.align_x = text, size, 'CENTER'
        c.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf', check_existing=True)
        c.materials.append(m['ink'])
        o = P.link(bpy.data.objects.new('sign', c))
        r, n = Vector(y * side * -1), Vector(x * side)
        u = Vector((0, 0, 1))
        r = u.cross(n)
        M = Matrix((r, u, n)).transposed().to_4x4()
        M.translation = Vector(at)
        o.matrix_world = M
