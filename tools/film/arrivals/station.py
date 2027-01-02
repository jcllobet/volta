"""Peu del Funicular seen from the road over the tracks: stairs under folded roofs on both sides, the footbridge, the vault, the yellow house of the funicular. Measured on photographs.
Local frame: x to the right, y into the station (north-west), z above the rail; the origin lies between the tracks under the parapet of the road."""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

import place as P
import rails as R

ASSETS = P.WORK / 'assets'
TRACK = 1.95
EDGE, DECK = 3.45, .95
STAIR = (4.62, 6.95)
FOOT, HEAD = (15.6, .95), (-2.2, 8.9)


class Kit:
    """Boxes, plates and bars gathered by material and set down together in the frame of the station."""

    def __init__(self, frame):
        self.frame, self.parts, self.words = frame, {}, []

    def put(self, mat, V, F):
        v, f = self.parts.setdefault(mat, ([], []))
        n = len(v)
        v.extend([tuple(map(float, p)) for p in V])
        f.extend([tuple(n + i for i in q) for q in F])

    def box(self, mat, lo, hi):
        V = [(x, y, z) for z in (lo[2], hi[2]) for y in (lo[1], hi[1]) for x in (lo[0], hi[0])]
        self.put(mat, V, ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)))

    def prism(self, mat, outline, a, b, axis='x'):
        """An outline in the two other directions drawn from a to b."""
        at = {'x': lambda t, p: (t, p[0], p[1]), 'y': lambda t, p: (p[0], t, p[1]), 'z': lambda t, p: (p[0], p[1], t)}[axis]
        n = len(outline)
        V = [at(a, p) for p in outline] + [at(b, p) for p in outline]
        self.put(mat, V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))])

    def rod(self, mat, a, b, r, n=10):
        a, b = Vector(a), Vector(b)
        d = (b - a).normalized()
        u = d.orthogonal().normalized()
        v = d.cross(u)
        t = [2 * math.pi * i / n for i in range(n)]
        V = [tuple(p + (u * math.cos(q) + v * math.sin(q)) * r) for p in (a, b) for q in t]
        self.put(mat, V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))])

    def done(self, mats):
        for name, (V, F) in self.parts.items():
            me = R.mesh('station ' + name, V, F, [mats[name]])
            uv = me.uv_layers.new(name='UVMap')
            me.calc_normals_split() if hasattr(me, 'calc_normals_split') else None
            co = np.array(V)
            data = np.zeros((len(me.loops), 2), np.float32)
            for f in me.polygons:
                n = f.normal
                k = max(range(3), key=lambda i: abs(n[i]))
                a, b = {0: (1, 2), 1: (0, 2), 2: (0, 1)}[k]
                for li in f.loop_indices:
                    v = co[me.loops[li].vertex_index]
                    data[li] = (v[a], v[b])
            uv.data.foreach_set('uv', data.ravel())
            o = P.link(bpy.data.objects.new('station ' + name, me))
            o.matrix_world = self.frame
        for text, at, n, size, mat in self.words:
            c = bpy.data.curves.new('word', 'FONT')
            c.body, c.size, c.align_x = text, size, 'CENTER'
            c.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf', check_existing=True)
            c.materials.append(mats[mat])
            o = P.link(bpy.data.objects.new('word', c))
            n, up = Vector(n), Vector((0, 0, 1))
            m = Matrix((up.cross(n), up, n)).transposed().to_4x4()
            m.translation = Vector(at)
            o.matrix_world = self.frame @ m


def tiles(name, tone, joint, size, gloss=.35, vary=.10):
    """Glazed bricks by metres on the wall."""
    m, n = P.material(name)
    b = n('TexBrick', Vector=n('TexCoord').outputs['UV'], Color1=(*tone, 1), Color2=(*(q * (1 - vary) for q in tone), 1), Mortar=(*joint, 1), Scale=1., Mortar_Size=.006, Brick_Width=size[0], Row_Height=size[1])
    b.offset = 0.
    d = n('TexNoise', Scale=.9, Detail=7., Vector=n('TexCoord').outputs['Object'])
    c = n.mix(.7, b.outputs[0], n('MapRange', Value=d.outputs[0], From_Min=.3, From_Max=.7, To_Min=.62, To_Max=1.12).outputs[0], 'MULTIPLY')
    s = n('BsdfPrincipled', Base_Color=c, Roughness=gloss)
    n.put(s, 'Normal', n('Bump', Height=b.outputs[1], Distance=-.006, Strength=.8).outputs[0])
    n.done(s.outputs[0])
    return m


def render_(name, tone):
    """Painted render with rain marks running down and a few hair cracks."""
    m, n = P.material(name)
    v = n('TexCoord').outputs['Object']
    a = n('TexNoise', Scale=.7, Detail=8., Roughness=.6, Vector=v)
    run = n('TexNoise', Scale=2.6, Detail=6., Vector=n('Mapping', Vector=v, Scale=(.7, .7, .10)).outputs[0])
    c = n.mix(1., (*tone, 1), n('MapRange', Value=a.outputs[0], From_Min=.3, From_Max=.7, To_Min=.80, To_Max=1.10).outputs[0], 'MULTIPLY')
    c = n.mix(.30, c, n('MapRange', Value=run.outputs[0], From_Min=.35, From_Max=.62, To_Min=.62, To_Max=1.08).outputs[0], 'MULTIPLY')
    fine = n('TexNoise', Scale=90., Detail=2., Vector=v)
    s = n('BsdfPrincipled', Base_Color=c, Roughness=.86)
    n.put(s, 'Normal', n('Bump', Height=fine.outputs[0], Distance=.0025, Strength=.6).outputs[0])
    n.done(s.outputs[0])
    return m


def ribbed():
    """Corrugated sheet, painted pale grey long ago."""
    m, n = P.material('vault tin')
    o = n('SeparateXYZ', I0=n('TexCoord').outputs['Object'])
    wave = n.math('SINE', n.math('MULTIPLY', o.outputs[1], 2 * math.pi / .13))
    d = n('TexNoise', Scale=.5, Detail=7., Vector=n('TexCoord').outputs['Object'])
    c = n.mix(n('MapRange', Value=d.outputs[0], From_Min=.3, From_Max=.7).outputs[0], (.34, .33, .31, 1), (.50, .49, .46, 1))
    s = n('BsdfPrincipled', Base_Color=c, Roughness=.45, Metallic=.15)
    n.put(s, 'Normal', n('Bump', Height=wave, Distance=.018, Strength=1.).outputs[0])
    n.done(s.outputs[0])
    return m


def materials():
    yellow = render_('yellow render', (.70, .50, .215))
    m = {
        'yellow': yellow, 'cream': tiles('cream bricks', (.60, .47, .27), (.17, .12, .07), (.34, .088)),
        'deck': tiles('studded floor', (.12, .115, .11), (.05, .05, .05), (.10, .10), .20), 'edge': R.surface('station edge', ASSETS / 'concrete_wall_008', 2., 1.0, (1.05, 1., .93)),
        'concrete': R.surface('station concrete', ASSETS / 'concrete_wall_006', 2.6, .85), 'steel': R.plain('grey steel', (.155, .17, .19), .42, .2, (.11, .12, .13), 0, 3), 'blue': R.plain('blue steel', (.20, .27, .36), .40, .1, (.16, .21, .28), 0, 2),
        'dark': R.plain('door blue', (.045, .06, .085), .45), 'white': R.plain('white beam', (.58, .58, .57), .5, 0, (.36, .36, .36), 0, 1.2), 'canopy': R.plain('canopy', (.55, .66, .74), .35),
        'stone': R.surface('rubble', ASSETS / 'rough_plaster_brick_04', 2.4, 1.0, (1.05, .95, .80), bump=.06), 'brick': tiles('old brick', (.33, .145, .085), (.20, .15, .11), (.25, .065), .8, .3),
        'corten': R.plain('corten', (.16, .055, .025), .85, .2, (.09, .032, .018), .002, 2.2), 'tin': ribbed(), 'black': R.plain('station black', (.012, .012, .013), .8),
        'chrome': R.plain('station chrome', (.62, .62, .62), .22, 1.), 'green': R.plain('green glaze', (.03, .11, .06), .25), 'ochre': R.plain('ochre glaze', (.50, .25, .05), .25), 'pale': R.plain('station pale', (.62, .60, .55), .45, 0, (.46, .44, .40), 0, 5), 'red': R.plain('station red', (.40, .02, .02), .3), 'navy': R.plain('station navy', (.01, .022, .11), .3), 'sign': R.plain('station sign', (.70, .70, .68), .4), 'ink': R.plain('station ink', (.015, .015, .016), .5), 'orange': R.plain('station orange', (.75, .16, .03), .4), 'lime': R.plain('station lime', (.10, .48, .08), .4), 'print plum': R.plain('print plum', (.10, .035, .12), .3), 'print rose': R.plain('print rose', (.50, .12, .17), .3), 'print coral': R.plain('print coral', (.72, .24, .12), .3), 'print gold': R.plain('print gold', (.80, .47, .14), .3), 'print pale': R.plain('print pale', (.72, .68, .58), .3), 'print far': R.plain('print far', (.16, .10, .16), .3), 'print hill': R.plain('print hill', (.03, .07, .05), .3), 'wood': R.plain('slats', (.17, .095, .055), .75, 0, (.11, .065, .04), 0, 4)}
    for name, colour, power in (('tube', (1, .86, .66), 11.), ('exit', (.05, .60, .25), 2.2), ('pane', (.9, .75, .5), .5)):
        k, n = P.material('light ' + name)
        n.done(n('Emission', Color=(*colour, 1), Strength=power).outputs[0])
        m[name] = k
    return m


def height(y):
    """Height of the nosing of the stair at y."""
    t = (FOOT[0] - y) / (FOOT[0] - HEAD[0])
    return FOOT[1] + (HEAD[1] - FOOT[1]) * min(max(t, 0), 1)


def side(k, q):
    """One side: platform, yellow wall with its doors, stair, parapet, tiled wall, folded roof with its tubes."""
    X = lambda a, b: (min(q * a, q * b), max(q * a, q * b))
    a, b = X(EDGE, 9.2)
    k.box('deck', (a, -26, DECK - .22), (b, 92, DECK))
    a, b = X(EDGE - .06, EDGE + .42)
    k.box('edge', (a, -26, DECK - .12), (b, 92, DECK + .006))
    a, b = X(EDGE - .02, EDGE + .2)
    k.box('concrete', (a, -26, -.6), (b, 92, DECK - .1))
    a, b = X(EDGE + .55, EDGE + .62)
    k.box('ochre', (a, -26, DECK), (b, 92, DECK + .008))
    inner, outer = STAIR
    n = 46
    step = (FOOT[0] - HEAD[0]) / n
    a, b = X(inner - .14, inner + .06)
    wall = [(FOOT[0] + .5, DECK - .3), (HEAD[0] - 6, DECK - .3), (HEAD[0] - 6, HEAD[1] + .05)]
    for i in range(n, 0, -1):
        y0, y1 = FOOT[0] - i * step, FOOT[0] - (i - 1) * step
        z = FOOT[1] + (HEAD[1] - FOOT[1]) * i / n
        wall += [(y0, z + .05), (y1, z + .05)]
    wall += [(FOOT[0] + .5, DECK + .06)]
    k.prism('yellow', wall, a, b)
    a, b = X(inner, outer)
    for i in range(1, n + 1):
        y0, y1 = FOOT[0] - i * step, FOOT[0] - (i - 1) * step
        z = FOOT[1] + (HEAD[1] - FOOT[1]) * i / n
        k.box('concrete', (a, y0, z - .22), (b, y1 + .03, z))
    k.box('concrete', (a, HEAD[0] - 6, HEAD[1] - .25), (b, HEAD[0], HEAD[1]))
    a, b = X(outer, outer + .3)
    k.prism('cream', [(20, DECK), (-9, DECK), (-9, HEAD[1] + 2.6), (HEAD[0], HEAD[1] + 2.6), (FOOT[0], DECK + 2.9), (20, DECK + 2.9)], a, b)
    at = lambda y, up: (q * (inner + .02), y, height(y) + up)
    ys = np.linspace(FOOT[0] - .2, HEAD[0], 11)
    for y0, y1 in zip(ys, ys[1:]):
        for lo, hi in ((.10, .34), (.47, .98)):
            a, b = X(inner - .02, inner + .03)
            k.prism('steel', [(y0 - .05, height(y0) + lo), (y1 + .05, height(y1) + lo), (y1 + .05, height(y1) + hi), (y0 - .05, height(y0) + hi)], a, b)
        for j in range(12):
            y = y0 - .05 + (y1 - y0 + .1) * (j + .5) / 12
            a, b = X(inner - .02, inner + .03)
            k.box('steel', (a, y - .035, height(y) + .33), (b, y + .035, height(y) + .48))
        k.box('steel', (X(inner - .05, inner + .06)[0], y0 - .035, height(y0)), (X(inner - .05, inner + .06)[1], y0 + .035, height(y0) + 1.06))
    for up, off in ((1.10, 0), (.93, .09)):
        k.rod('steel' if up > 1 else 'chrome', (q * (inner + off), ys[0], height(ys[0]) + up), (q * (inner + off), ys[-1], height(ys[-1]) + up), .024)
    k.rod('chrome', (q * (outer - .10), ys[0], height(ys[0]) + .92), (q * (outer - .10), ys[-1], height(ys[-1]) + .92), .022)
    line = [(18.6, 4.05), (12.6, 4.75), (HEAD[0] - .6, 11.55), (HEAD[0] - 6, 11.55)]
    a, b = X(inner - .55, outer + .35)
    for (y0, z0), (y1, z1) in zip(line, line[1:]):
        k.prism('steel', [(y0, z0), (y1, z1), (y1, z1 + .16), (y0, z0 + .16)], a, b)
        for e in (inner - .56, outer + .30):
            c, d = X(e, e + .10)
            k.prism('blue', [(y0, z0 - .10), (y1, z1 - .10), (y1, z1 + .22), (y0, z0 + .22)], c, d)
        m = max(1, int(abs(y1 - y0) / 1.5))
        for j in range(m):
            t = (j + .5) / m
            y, z = y0 + (y1 - y0) * t, z0 + (z1 - z0) * t
            k.box('steel', (a, y - .05, z - .16), (b, y + .05, z))
        for e in (inner + .35, outer - .45):
            p, r = (q * e, y0 + (y1 - y0) * .05, z0 + (z1 - z0) * .05 - .19), (q * e, y0 + (y1 - y0) * .95, z0 + (z1 - z0) * .95 - .19)
            k.rod('tube', p, r, .028, 8)
    for y in (17.6, 12.4, 7.0, 1.6):
        z = np.interp(-y, [-p[0] for p in line], [p[1] for p in line])
        base = height(y) if y < FOOT[0] else DECK
        k.rod('steel', (q * (inner + .02), y, base), (q * (inner + .02), y, z), .075, 14)
        k.rod('steel', (q * (inner + .02), y, z - .28), (q * (inner + .02), y, z - .10), .12, 14)
    for y, w, h in ((10.9, .95, 2.15), (7.2, 1.5, 2.2), (3.9, .9, 2.15)):
        a, b = X(inner - .165, inner - .13)
        k.box('dark', (a, y - w / 2, DECK + .02), (b, y + w / 2, DECK + h))
        k.box('steel', (X(inner - .175, inner - .16)[0], y - w / 2 - .05, DECK + .02), (X(inner - .175, inner - .16)[1], y - w / 2, DECK + h + .05))
        k.box('chrome', (X(inner - .20, inner - .165)[0], y + w / 2 - .16, DECK + 1.0), (X(inner - .20, inner - .165)[1], y + w / 2 - .06, DECK + 1.06))
    a, b = X(outer - .05, outer)
    k.box('exit', (a, 9.0, height(9.0) + 1.55), (b, 9.55, height(9.0) + 1.85))


def bridge(k):
    """The footbridge with its roof, and the two little curved canopies."""
    y0, y1 = 11.9, 14.3
    k.box('white', (-9.4, y0, 5.12), (9.4, y0 + .22, 5.92)); k.box('white', (-9.4, y1 - .2, 5.12), (9.4, y1, 5.92)); k.box('concrete', (-9.4, y0, 5.80), (9.4, y1, 5.95))
    for x in np.arange(-9.0, 9.1, 1.5):
        k.box('white', (x - .04, y0 - .02, 5.12), (x + .04, y0 + .02, 5.92))
    for x in (-7.55, -4.55, -1.52, 1.50, 4.52, 7.5):
        for y in (y0 + .02, y1 - .18):
            k.box('blue', (x - .085, y, 5.92), (x + .085, y + .16, 8.72))
    k.box('blue', (-9.5, y0 - .06, 8.60), (9.5, y0 + .10, 8.98)); k.box('blue', (-9.5, y1 - .10, 8.60), (9.5, y1 + .06, 8.98)); k.box('steel', (-9.6, y0 - .12, 8.96), (9.6, y1 + .12, 9.10))
    k.rod('chrome', (-9.3, y0 + .07, 7.06), (9.3, y0 + .07, 7.06), .032)
    k.box('steel', (-9.3, y0 + .04, 6.02), (9.3, y0 + .10, 6.06)); k.box('steel', (-9.3, y0 + .04, 6.92), (9.3, y0 + .10, 6.96))
    for x in np.arange(-9.2, 9.25, .115):
        k.box('steel', (x - .008, y0 + .055, 6.04), (x + .008, y0 + .075, 6.94))
    k.box('tube', (-8.8, y0 + 1.1, 8.50), (8.8, y0 + 1.18, 8.55))
    for c in (-1.72, 2.40):
        w, n = .98, 10
        P_ = [(c - w + 2 * w * i / n, 4.86 + .30 * math.sin(math.pi * i / n)) for i in range(n + 1)]
        for (xa, za), (xb, zb) in zip(P_, P_[1:]):
            V = [(xa, y0 - .85, za - .05), (xb, y0 - .85, zb - .05), (xb, y0 + .05, zb + .06), (xa, y0 + .05, za + .06)]
            k.put('canopy', V + [(x, y, z + .018) for x, y, z in V], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4)])
        for x in (c - w, c + w):
            k.rod('steel', (x, y0 - .8, 4.84), (x, y0 - .02, 5.75), .016)


def vault(k):
    """The barrel of corrugated steel over the platforms, its ribs, and the old mouth of stone and brick before it."""
    half, spring, rise = 8.9, 4.05, 3.75
    a = np.linspace(0, math.pi, 25)
    arc = lambda r=0.: [(-(half - r) * math.cos(t), spring + (rise - r) * math.sin(t)) for t in a]
    A = arc()
    y0, y1 = 15.3, 92.
    for i in range(24):
        V = [(A[i][0], y0, A[i][1]), (A[i + 1][0], y0, A[i + 1][1]), (A[i + 1][0], y1, A[i + 1][1]), (A[i][0], y1, A[i][1])]
        k.put('tin', V, [(0, 1, 2, 3)])
    for y in np.arange(y0 + .6, y1, 2.9):
        B, C = arc(.06), arc(.22)
        for i in range(24):
            k.put('steel', [(p[0], yy, p[1]) for yy in (y - .05, y + .05) for p in (B[i], B[i + 1], C[i + 1], C[i])], [(0, 1, 5, 4), (2, 3, 7, 6), (0, 3, 2, 1), (4, 5, 6, 7)])
        k.rod('steel', (-half + .1, y, spring + .25), (half - .1, y, spring + .25), .03)
    for q in (-1, 1):
        x = sorted((q * (half - .05), q * (half + .25)))
        k.box('cream', (x[0], y0, DECK), (x[1], y1, spring + .2))
        for s in np.arange(y0 + 2, y1, 2.6):
            k.box('tube', (q * 5.6 - .05, s, 4.35), (q * 5.6 + .05, s + 2.2, 4.42))
    c = np.linspace(0, math.pi, 25)
    hole = [(-4.3, 0.), *[(-4.3 * math.cos(t), 3.1 + 3.0 * math.sin(t)) for t in c], (4.3, 0.)]
    for (xa, za), (xb, zb) in zip(hole, hole[1:]):
        if abs(xb - xa) > 1e-6:
            k.put('cream', [(xa, y1, za), (xb, y1, zb), (xb, y1, 8.2), (xa, y1, 8.2)], [(0, 1, 2, 3)])
    for q in (-1, 1):
        x = sorted((q * 4.3, q * half))
        k.box('cream', (x[0], y1, 0), (x[1], y1 + .2, 8.2))
        k.box('dark', (sorted((q * 6.0, q * 7.1))[0], y1 - .05, DECK), (sorted((q * 6.0, q * 7.1))[1], y1, DECK + 2.1))
    k.box('black', (-4.6, y1 + 26, -.5), (4.6, y1 + 26.2, 8)); k.box('black', (-4.5, y1, -.5), (-4.3, y1 + 26, 8)); k.box('black', (4.3, y1, -.5), (4.5, y1 + 26, 8)); k.box('black', (-4.5, y1, 6.1), (4.5, y1 + 26, 6.3))
    furnish(k, y0, y1, half)
    b = np.linspace(0, math.pi, 41)
    ring = lambda r0, r1: [[(-(half + r) * math.cos(t), 14.95, spring - .3 + (rise + .1 + r) * math.sin(t)) for t in b] for r in (r0, r1)]
    for mat, r0, r1, y in (('steel', -.12, .12, 14.88), ('brick', .12, .95, 14.93)):
        I, O = ring(r0, r1)
        for i in range(40):
            V = [(*I[i][:1], y, I[i][2]), (*I[i + 1][:1], y, I[i + 1][2]), (*O[i + 1][:1], y, O[i + 1][2]), (*O[i][:1], y, O[i][2])]
            k.put(mat, V + [(x, 15.4, z) for x, _, z in V], [(0, 1, 2, 3), (0, 4, 5, 1)])
    I, _ = ring(.9, .9)
    for i in range(40):
        k.put('stone', [(I[i][0], 14.97, I[i][2]), (I[i + 1][0], 14.97, I[i + 1][2]), (I[i + 1][0], 14.97, 9.35), (I[i][0], 14.97, 9.35)], [(0, 1, 2, 3)])
    k.box('brick', (-10.2, 14.75, 8.95), (7.0, 15.3, 9.25)); k.box('brick', (-10.2, 14.66, 9.25), (7.0, 15.3, 9.42))
    k.box('yellow', (-10.5, 14.95, 9.42), (6.4, 15.5, 10.55)); k.box('edge', (-10.6, 14.85, 10.55), (6.45, 15.6, 10.66))


def poster(k, x, y, out, kind):
    """A printed sheet 1.3 by 1.75 m on the wall at x, seen from the side `out` (1 or -1): the hill at sunrise, or the lines."""
    at = lambda u, v, d: (x + out * .002 * d, y + out * u, 1.55 + v)

    def flat(mat, points, d):
        k.put(mat, [at(u, v, d) for u, v in points], [tuple(range(len(points)))])
    sheet = lambda mat, u0, v0, u1, v1, d: flat(mat, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], d)
    disc = lambda mat, u, v, r, d: flat(mat, [(u + r * math.cos(t * math.pi / 12), v + r * math.sin(t * math.pi / 12)) for t in range(24)], d)
    word = lambda text, u, v, size, mat: k.words.append((text, at(u, v, 6), (out, 0, 0), size, mat))
    if kind == 'hill':
        for i, mat in enumerate(('print plum', 'print rose', 'print coral', 'print gold')):
            sheet(mat, -.65, 1.75 - .42 * (i + 1), .65, 1.75 - .42 * i, 1)
        disc('print pale', -.18, .80, .17, 2)
        flat('print far', [(-.65, .07), (-.65, .58), (-.40, .70), (-.12, .62), (.16, .84), (.30, .90), (.44, .80), (.65, .62), (.65, .07)], 3)
        flat('print hill', [(-.65, .07), (-.65, .40), (-.30, .48), (.05, .36), (.36, .52), (.65, .40), (.65, .07)], 4)
        sheet('print pale', .292, .88, .304, 1.20, 3); sheet('print pale', .272, 1.02, .324, 1.06, 3)
        sheet('print pale', -.65, 0, .65, .20, 5)
        word('COLLSEROLA', 0, 1.50, .155, 'print pale'); word('El parc, a un quart d\u2019hora', 0, 1.39, .066, 'print pale'); word('Peu del Funicular', 0, .07, .085, 'ink')
        return
    sheet('print pale', -.65, 0, .65, 1.75, 1); sheet('navy', -.65, 1.55, .65, 1.75, 2)
    word('Barcelona \u2013 Vall\u00e8s', 0, 1.61, .10, 'print pale')
    for i, (mat, way) in enumerate((('orange', [(-.05, .2), (-.05, .75), (-.45, 1.2), (-.45, 1.42)]), ('lime', [(0, .2), (0, .78), (.42, 1.2), (.42, 1.42)]), ('print plum', [(.05, .2), (.05, .6), (.38, .84)]))):
        for (a, b), (c, d) in zip(way, way[1:]):
            s = .016 / math.hypot(c - a, d - b)
            du, dv = (d - b) * s, -(c - a) * s
            flat(mat, [(a - du, b - dv), (a + du, b + dv), (c + du, d + dv), (c - du, d - dv)], 3 + i * .3)
            for t in (0, .33, .67):
                disc('ink', a + (c - a) * t, b + (d - b) * t, .017, 4); disc('print pale', a + (c - a) * t, b + (d - b) * t, .010, 5)


def clock(k, x, y, z, hour, r=.33):
    """Face towards -y."""
    k.rod('steel', (x, y, z), (x, y + .12, z), r + .03, 32)
    k.rod('print pale', (x, y - .004, z), (x, y, z), r, 32)
    hand = lambda a, b, turn, w: k.put('ink', [(x + math.sin(turn) * q + math.cos(turn) * s, y - .006, z + math.cos(turn) * q - math.sin(turn) * s) for q, s in ((a, -w), (a, w), (b, w), (b, -w))], [(0, 1, 2, 3)])
    for i in range(12):
        hand(r * .80, r * .94, i * math.pi / 6, .012 if i % 3 == 0 else .006)
    hand(-.05, r * .55, hour / 12 * 2 * math.pi, .013)
    hand(-.06, r * .82, hour % 1 * 2 * math.pi, .009)


def furnish(k, y0, y1, half):
    """What stands and hangs under the vault: signs, benches, bins, posters, a clock, lighter bands in the floor, pipes."""
    for q in (-1, 1):
        X = lambda a, b: sorted((q * a, q * b))
        wall = half - .06
        for z, w in ((3.05, .135), (1.75, .05)):
            k.box('pale', (X(wall, wall + .05)[0], y0, z), (X(wall, wall + .05)[1], y1, z + w))
        k.box('steel', (X(wall - .01, wall + .05)[0], y0, DECK), (X(wall - .01, wall + .05)[1], y1, DECK + .32))
        for a, w in ((EDGE + .68, .36), (EDGE + 1.52, .16)):
            k.box('pale', (X(a, a + w)[0], y0 - 8, DECK), (X(a, a + w)[1], y1, DECK + .004))
        for y in (23.5, 37, 51, 66, 80):
            x = q * (wall - .03)
            for mat, h, w, d in (('red', .50, 1.02, 0.), ('pale', .34, .70, .012)):
                xx = x - q * d
                V = [(xx, y - w, 2.35), (xx, y, 2.35 - h), (xx, y + w, 2.35), (xx, y, 2.35 + h)]
                k.put(mat, V, [(0, 1, 2, 3), (3, 2, 1, 0)])
            k.box('navy', (X(wall - .065, wall - .05)[0], y - .60, 2.245), (X(wall - .065, wall - .05)[1], y + .60, 2.455))
            k.words.append(('Peu del Funicular', (q * (wall - .068), y, 2.295), (-q, 0, 0), .135, 'pale'))
        for y in (28.5, 44, 59):
            k.box('steel', (X(wall - .52, wall - .05)[0], y - 1.3, DECK + .42), (X(wall - .52, wall - .05)[1], y + 1.3, DECK + .46))
            k.box('steel', (X(wall - .12, wall - .08)[0], y - 1.3, DECK + .46), (X(wall - .12, wall - .08)[1], y + 1.3, DECK + .88))
            for d in (-1.0, 1.0):
                k.box('steel', (X(wall - .45, wall - .10)[0], y + d - .03, DECK), (X(wall - .45, wall - .10)[1], y + d + .03, DECK + .42))
        for y in (32.5, 55):
            poster(k, q * (wall - .052), y, -q, 'hill' if (y < 40) == (q < 0) else 'lines')
            k.box('steel', (X(wall - .045, wall)[0], y - .72, 1.48), (X(wall - .045, wall)[1], y + .72, 3.37))
        for y in (21.2, 41):
            k.rod('steel', (q * (wall - .30), y, DECK), (q * (wall - .30), y, DECK + .80), .20, 16)
        k.box('red', (X(wall - .10, wall)[0], 26.0, 1.7), (X(wall - .10, wall)[1], 26.45, 2.5))
        for z, r in ((3.75, .035), (3.86, .022), (3.93, .022)):
            k.rod('steel', (q * (wall - .06), y0, z), (q * (wall - .06), y1, z), r, 8)
    for y, text in ((27.0, 'Barcelona'), (58.0, 'Barcelona')):
        k.box('sign', (-6.9, y - .06, 3.42), (-4.5, y + .06, 3.98)); k.box('steel', (-7.1, y - .08, 3.98), (-4.3, y + .08, 4.06))
        for x in (-6.8, -4.6):
            k.rod('steel', (x, y, 4.06), (x, y, 5.7), .018, 6)
        k.words += [('Direcció', (-6.0, y - .065, 3.78), (0, -1, 0), .12, 'ink'), (text, (-6.02, y - .065, 3.56), (0, -1, 0), .20, 'ink'), ('via 2', (-4.78, y - .065, 3.60), (0, -1, 0), .20, 'ink')]
        for i, (mat, name) in enumerate((('orange', 'S1'), ('lime', 'S2'))):
            k.box(mat, (-5.42, y - .07, 3.72 - .25 * i), (-5.10, y - .062, 3.92 - .25 * i))
            k.words.append((name, (-5.26, y - .074, 3.765 - .25 * i), (0, -1, 0), .15, 'pale'))
    clock(k, -7.6, 40., 4.35, 8 + 10 / 60)


def house(k):
    """The yellow house: its corner with green ribs and an iron crown, a tall dark window, the terrace on top."""
    k.box('yellow', (7.1, 16.6, 4.5), (17.5, 30, 15.3)); k.box('yellow', (6.95, 16.45, 14.2), (17.7, 30.1, 14.5)); k.box('edge', (6.85, 16.35, 14.5), (17.8, 30.2, 14.66)); k.box('yellow', (7.05, 16.55, 14.66), (17.6, 30, 15.75)); k.box('edge', (6.95, 16.45, 15.75), (17.7, 30.1, 15.88))
    k.box('yellow', (6.55, 16.0, 4.5), (7.95, 17.4, 17.3))
    for x in (6.62, 7.02, 7.42):
        k.box('green', (x, 15.90, 15.6), (x + .24, 16.02, 17.55))
    for y in (16.2, 16.7):
        k.box('green', (6.45, y, 15.6), (6.57, y + .24, 17.55))
    cell = .31
    for i in range(5):
        for j in range(3):
            k.box('green' if (i + j) % 2 else 'ochre', (6.50 + i * cell, 15.95, 9.72 + j * cell), (6.50 + (i + 1) * cell, 16.01, 9.72 + (j + 1) * cell))
    for i in range(3):
        k.rod('black', (7.25 + math.cos(i * 2.1) * .75, 16.7 + math.sin(i * 2.1) * .75, 17.9), (7.25, 16.7, 17.5), .03, 6)
    t = np.linspace(0, 2 * math.pi, 15)
    for p, q in zip(t, t[1:]):
        k.rod('black', (7.25 + .82 * math.cos(p), 16.7 + .82 * math.sin(p), 18.05), (7.25 + .82 * math.cos(q), 16.7 + .82 * math.sin(q), 18.05), .03, 6)
    k.rod('black', (7.25, 16.7, 17.3), (7.25, 16.7, 20.4), .035, 8)
    k.box('green', (10.3, 16.53, 10.5), (11.9, 16.62, 13.3)); k.box('pane', (10.42, 16.50, 10.62), (11.05, 16.56, 13.18)); k.box('black', (11.15, 16.50, 10.62), (11.78, 16.56, 13.18))
    for x in np.arange(8.3, 17.4, .55):
        k.box('black', (x - .012, 16.7, 15.88), (x + .012, 16.72, 17.0))
    for z in (16.2, 16.55, 16.98):
        k.box('black', (8.2, 16.69, z), (17.5, 16.73, z + .035))
    k.prism('stone', [(6.2, 4.5), (15.5, 4.5), (15.5, 10.4), (12, 10.3), (9.5, 9.6), (7.6, 8.6), (6.2, 7.2)], 15.6, 16.58, 'y')
    k.box('corten', (-20, 15.6, 5), (-9.6, 16.4, 10.2)); k.box('corten', (-9.9, 11.5, 5), (-9.5, 16.4, 9.9))
    a = np.linspace(.15, 2.2, 22)
    for p, q in zip(a, a[1:]):
        for y in np.arange(18, 31, .42):
            k.put('wood', [(-17 - 5.5 * math.cos(r) , yy, 9.6 + 5.2 * math.sin(r)) for yy in (y, y + .17) for r in (p, q)], [(0, 1, 3, 2)])


def frame_at(line, s, O=None):
    """Where the station stands on the map: on the line at s, looking against the way of travel to Barcelona."""
    o, d = line.at(s)[0], -line.along(s)[0]
    y = Vector((d[0], d[1], 0)).normalized()
    x = y.cross(Vector((0, 0, 1)))
    M = Matrix((x, y, Vector((0, 0, 1)))).transposed().to_4x4()
    M.translation = Vector(o)
    return M


def build(frame):
    k = Kit(frame)
    for q in (-1, 1):
        side(k, q)
    bridge(k)
    vault(k)
    house(k)
    k.done(materials())
    return k
