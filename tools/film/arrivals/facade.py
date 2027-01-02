"""Houses close to the camera, with depth: windows set back, balconies with rails, awnings, sills, parapets and what stands on flat roofs.
The bays are those of place.wall_material, so that a house keeps its face when it comes near."""
import bpy
import numpy as np

import rails as R
from place import link, material, wall_material

FLOOR, DEEP = 3.05, .24


def boxes(b):
    """(k, 6) of u0 u1 e0 e1 v0 v1 (along, out of and up the wall) to (6 k, 4, 3)."""
    u0, u1, e0, e1, v0, v1 = np.asarray(b, float).reshape(-1, 6).T
    p = lambda *c: np.stack([np.stack(q, 1) for q in c], 1)
    return np.concatenate([
        p((u0, e1, v0), (u1, e1, v0), (u1, e1, v1), (u0, e1, v1)), p((u1, e0, v0), (u0, e0, v0), (u0, e0, v1), (u1, e0, v1)),
        p((u0, e0, v0), (u0, e1, v0), (u0, e1, v1), (u0, e0, v1)), p((u1, e1, v0), (u1, e0, v0), (u1, e0, v1), (u1, e1, v1)),
        p((u0, e1, v1), (u1, e1, v1), (u1, e0, v1), (u0, e0, v1)), p((u0, e0, v0), (u1, e0, v0), (u1, e1, v0), (u0, e1, v0))])


class Heap:
    def __init__(self):
        self.P, self.UV, self.tone, self.front, self.mat = [], [], [], [], []

    def add(self, place, mat, Q, tone, front=1., uv=None):
        Q = np.asarray(Q, float).reshape(-1, 4, 3)
        if not len(Q):
            return
        self.P.append(place(Q))
        self.UV.append(Q[..., [0, 2]] if uv is None else uv)
        self.tone.append(np.full(len(Q), tone)); self.front.append(np.full(len(Q), front)); self.mat.append(np.full(len(Q), mat))

    def build(self, name, mats):
        P, UV = np.concatenate(self.P), np.concatenate(self.UV)
        n = len(P)
        me = bpy.data.meshes.new(name)
        me.vertices.add(n * 4); me.vertices.foreach_set('co', P.astype(np.float32).ravel())
        me.loops.add(n * 4); me.loops.foreach_set('vertex_index', np.arange(n * 4, dtype=np.int32))
        me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 4, 4, dtype=np.int32))
        me.polygons.foreach_set('material_index', np.concatenate(self.mat).astype(np.int32))
        me.uv_layers.new(name='UVMap').data.foreach_set('uv', UV.astype(np.float32).ravel())
        me.attributes.new('tone', 'FLOAT', 'FACE').data.foreach_set('value', np.concatenate(self.tone).astype(np.float32))
        me.attributes.new('front', 'FLOAT', 'FACE').data.foreach_set('value', np.concatenate(self.front).astype(np.float32))
        me.update(calc_edges=True)
        for m in mats:
            me.materials.append(m)
        print(name, n, 'faces', flush=True)
        return link(bpy.data.objects.new(name, me))


def awning():
    """Striped cloth in the greens, ochres and faded reds of the town."""
    m, n = material('awnings')
    uv = n('SeparateXYZ', I0=n('TexCoord').outputs['UV'])
    tone = n('Attribute', attribute_name='tone').outputs['Fac']
    ramp = n('ValToRGB', Fac=n.math('FRACT', n.math('MULTIPLY', tone, 91.7)))
    e = ramp.color_ramp.elements
    e[0].color, e[1].color = (.035, .11, .055, 1), (.42, .23, .07, 1)
    for p, c in ((.35, (.50, .15, .045)), (.6, (.055, .13, .07)), (.8, (.48, .36, .2))):
        e.new(p).color = (*c, 1)
    ramp.color_ramp.interpolation = 'CONSTANT'
    stripe = n.math('GREATER_THAN', n.math('FRACT', n.math('MULTIPLY', uv.outputs[0], 4.2)), .62)
    c = n.mix(n.math('MULTIPLY', stripe, n.math('GREATER_THAN', n.math('FRACT', n.math('MULTIPLY', tone, 37.3)), .4)), ramp.outputs[0], (.55, .51, .43, 1))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=.9)
    n.done(b.outputs[0])
    return m


def stand(path, keep, centre, reach):
    """Builds the houses within `reach` metres of `centre` and says which faces of the town they stand for: a mask over its triangles."""
    d = np.load(path)
    V, F, UV, kind, tone = d['V'].astype(float), d['F'], d['UV'].astype(float), d['kind'], d['tone'].astype(float)
    ok = keep(V[F].mean(1)) if keep else np.ones(len(F), bool)
    wall = kind == 0
    first = np.flatnonzero(wall)[::2]
    middle = (V[F[first, 0]] + V[F[first, 1]]) / 2
    close = np.hypot(middle[:, 0] - centre[0], middle[:, 1] - centre[1]) < reach
    houses = np.unique(tone[first[close & ok[first]]])
    mine = np.isin(tone, houses) & ok
    H = Heap()
    wood = R.plain('balcony stone', (.47, .43, .37), .85, 0, (.34, .30, .26), 0, 2.)
    mats = [wall_material(True), wood, R.plain('balcony rail', (.045, .042, .04), .5, .6), awning(), R.plain('roof boxes', (.50, .47, .43), .8, 0, (.34, .32, .30), 0, 1.3), R.plain('cooler', (.52, .52, .50), .45, .1)]
    count = 0
    for i in first[mine[first]]:
        a, b, c = F[i]
        t, ua, ub, high = tone[i], UV[a, 0], UV[b, 0], UV[c, 1]
        along = V[b] - V[a]
        size = np.hypot(*along[:2])
        along = along / max(size, 1e-9)
        out, base = np.array([along[1], -along[0], 0]), V[a] + [0, 0, 2.]
        place = lambda Q, base=base, along=along, out=out, ua=ua: base + (Q[..., :1] - ua) * along + Q[..., 1:2] * out + Q[..., 2:] * np.array([0, 0, 1.])
        bay, wide, has = 2.5 + 1.3 * (t * 13.7 % 1), .14 * (t * 31.1 % 1), t * 7.3 % 1 > .42
        lo, hi = (.03 if has else .30) * FLOOR, .80 * FLOOR
        rng = np.random.default_rng(int(i))
        k = np.arange(int(ua / bay), int(ub / bay) + 1)
        x0, x1 = bay * (k + .32 - wide), bay * (k + .68 + wide)
        fit = (x0 > ua + .3) & (x1 < ub - .3)
        k, x0, x1 = k[fit], x0[fit], x1[fit]
        rows = np.arange(0, max(int((high - .35 - hi) / FLOOR) + 1, 0))
        flat = lambda u0, u1, v0, v1, e=0.: np.stack([np.stack([u0, 0 * u0 + e, v0], 1), np.stack([u1, 0 * u0 + e, v0], 1), np.stack([u1, 0 * u0 + e, v1], 1), np.stack([u0, 0 * u0 + e, v1], 1)], 1)
        if not len(k) or not len(rows):
            one = np.ones(1)
            H.add(place, 0, flat(ua * one, ub * one, -2 * one, high * one), t)
        else:
            s0, s1 = np.r_[ua, x1], np.r_[x0, ub]
            H.add(place, 0, flat(s0, s1, 0 * s0 - 2, 0 * s0 + high), t)
            v0, v1 = np.r_[-2, rows * FLOOR + hi], np.r_[rows * FLOOR + lo, high]
            U0, W0 = np.meshgrid(x0, v0); U1, W1 = np.meshgrid(x1, v1)
            H.add(place, 0, flat(U0.ravel(), U1.ravel(), W0.ravel(), W1.ravel()), t)
            X0, J = np.meshgrid(x0, rows); X1, _ = np.meshgrid(x1, rows)
            X0, X1, J = X0.ravel(), X1.ravel(), J.ravel()
            B, T = J * FLOOR + lo, J * FLOOR + hi
            H.add(place, 0, flat(X0, X1, B, T, -DEEP), t, 0.)
            q = lambda *c: np.stack([np.stack(p, 1) for p in c], 1)
            z, e = 0 * X0, 0 * X0 - DEEP
            H.add(place, 0, np.concatenate([q((X0, e, B), (X0, e, T), (X0, z, T), (X0, z, B)), q((X1, z, B), (X1, z, T), (X1, e, T), (X1, e, B)), q((X0, e, T), (X1, e, T), (X1, z, T), (X0, z, T)), q((X0, z, B), (X1, z, B), (X1, e, B), (X0, e, B))]), t)
            H.add(place, 1, boxes(np.stack([X0 - .06, X1 + .06, z - DEEP + .02, z + .06, B - .07, B], 1)), t)
            if has:
                up = J > 0
                u0, u1, f = bay * (np.floor(X0 / bay) + .07)[up], bay * (np.floor(X0 / bay) + .93)[up], J[up] * FLOOR
                u0, u1 = np.maximum(u0, ua + .05), np.minimum(u1, ub - .05)
                g, far = 0 * u0, 1.12
                H.add(place, 1, boxes(np.stack([u0, u1, g, g + far, f - .12, f + .06], 1)), t)
                if t * 57.1 % 1 < .38:
                    for a_ in ((u0, u1, g + far - .11, g + far, f + .06, f + .98), (u0, u0 + .11, g, g + far - .11, f + .06, f + .98), (u1 - .11, u1, g, g + far - .11, f + .06, f + .98)):
                        H.add(place, 0, boxes(np.stack(a_, 1)), t)
                else:
                    for v in (.12, 1.0):
                        for a_ in ((u0, u1, g + far - .05, g + far - .01, f + v, f + v + .04), (u0, u0 + .04, g, g + far, f + v, f + v + .04), (u1 - .04, u1, g, g + far, f + v, f + v + .04)):
                            H.add(place, 2, boxes(np.stack(a_, 1)), t)
                    for p0, p1, fl in zip(u0, u1, f):
                        x = np.arange(p0 + .12, p1 - .05, .125)
                        y = np.arange(.12, far - .06, .125)
                        H.add(place, 2, boxes(np.stack([x - .008, x + .008, 0 * x + far - .038, 0 * x + far - .022, 0 * x + fl + .14, 0 * x + fl + 1.0], 1)), t)
                        for s in (p0 + .012, p1 - .028):
                            H.add(place, 2, boxes(np.stack([0 * y + s, 0 * y + s + .016, y - .008, y + .008, 0 * y + fl + .14, 0 * y + fl + 1.0], 1)), t)
                for p0, p1, fl in zip(u0, u1, f):
                    r = rng.random()
                    if r < .24:
                        drop = rng.uniform(.55, 1.1)
                        o = .5 + .75 * (1.1 - drop) + .25
                        H.add(place, 3, [[(p0 + .1, .03, fl + 2.55), (p0 + .1, o, fl + 2.55 - drop), (p1 - .1, o, fl + 2.55 - drop), (p1 - .1, .03, fl + 2.55)], [(p0 + .1, o, fl + 2.55 - drop), (p0 + .1, o + .01, fl + 2.33 - drop), (p1 - .1, o + .01, fl + 2.33 - drop), (p1 - .1, o, fl + 2.55 - drop)]], t)
                    elif r > .90:
                        H.add(place, 5, boxes([[p1 - 1.05, p1 - .2, .05, .36, fl + 2.05, fl + 2.65]]), t)
        H.add(place, 0, boxes([[ua, ub, -.24, 0., high - .01, high + .95]]), t)
        H.add(place, 1, boxes([[ua - .07, ub + .07, -.30, .07, high + .95, high + 1.03]]), t)
        if high > 6:
            H.add(place, 1, boxes([[ua - .05, ub + .05, -.05, .10, high - .22, high - .04]]), t)
        count += 1
    still = lambda Q: Q
    for t in houses:
        f = F[mine & (kind == 1) & (tone == t)]
        if not len(f):
            continue
        A = V[f]
        area = np.abs(np.cross(A[:, 1, :2] - A[:, 0, :2], A[:, 2, :2] - A[:, 0, :2])) / 2
        if area.sum() < 90:
            continue
        rng = np.random.default_rng(int(t * 1e6))
        big = A[np.argsort(-area)[:6]].mean(1)
        x, y, z = big[0]
        a = rng.uniform(0, np.pi)
        turn = np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]])
        H.add(still, 4, boxes([[-1.5, 1.5, -2.1, 2.1, 0, 2.5], [-1.65, 1.65, -2.25, 2.25, 2.5, 2.62]]) @ turn + [x, y, z], t)
        for p in big[1:]:
            for _ in range(rng.integers(0, 3)):
                o = p + [*rng.uniform(-1.6, 1.6, 2), 0]
                H.add(still, 5, boxes([[-.45, .45, -.18, .18, .12, .78]]) @ turn + o, t)
        o = big[min(1, len(big) - 1)]
        H.add(still, 2, boxes([[-.02, .02, -.02, .02, 0, 3.6], [-.7, .7, -.012, .012, 3.2, 3.224], *[[q - .01, q + .01, -.25, .25, 3.2, 3.22] for q in (-.5, -.25, 0, .25, .5)]]) @ turn + o, t)
    print('houses near', len(houses), 'walls', count, flush=True)
    if H.P:
        H.build('houses near', mats)
    return mine & wall
