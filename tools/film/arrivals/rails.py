"""A railway line in the open Blender file: where it runs, rails, sleepers, ballast, the wire above, and trains on it."""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

from place import Nodes, link, material, picture

HEAD = [(-.036, 0), (-.034, -.008), (-.036, -.038), (-.010, -.052), (-.008, -.140), (-.068, -.160), (-.075, -.172), (.075, -.172), (.068, -.160), (.008, -.140), (.010, -.052), (.036, -.038), (.034, -.008), (.036, 0), (.028, .004), (-.028, .004)]


def smooth(a, n, closed=False):
    k = np.exp(-np.linspace(-2.2, 2.2, 2 * n + 1) ** 2)
    k /= k.sum()
    pad = np.concatenate([2 * a[0] - a[n:0:-1], a, 2 * a[-1] - a[-2:-n - 2:-1]])
    return np.stack([np.convolve(pad[:, i], k, 'valid') for i in range(a.shape[1])], 1)


class Line:
    """The middle of a track at the height of the rail head. s: metres along it."""

    def __init__(self, points, step=1., ease=18):
        P = np.asarray(points, float)
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        q = np.arange(0, s[-1], step)
        P = np.stack([np.interp(q, s, P[:, i]) for i in range(3)], 1)
        self.P = smooth(P, ease) if ease else P
        self.s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(self.P, axis=0), axis=1))]
        self.length = self.s[-1]

    def at(self, s, side=0., up=0.):
        """side: metres to the right of the way of travel."""
        s = np.atleast_1d(np.asarray(s, float))
        p = np.stack([np.interp(s, self.s, self.P[:, i]) for i in range(3)], 1)
        d = self.along(s)
        r = np.stack([d[:, 1], -d[:, 0], 0 * s], 1)
        r /= np.linalg.norm(r, axis=1)[:, None]
        return p + r * np.asarray(side)[..., None] + np.array([0, 0, 1.]) * np.asarray(up)[..., None]

    def along(self, s):
        a = np.stack([np.interp(np.clip(np.atleast_1d(s) + h, 0, self.length), self.s, self.P[:, i]) for h in (-.5, .5) for i in range(3)], 1)
        d = a[:, 3:] - a[:, :3]
        return d / np.linalg.norm(d, axis=1)[:, None]

    def near(self, p):
        return float(self.s[np.argmin(np.hypot(self.P[:, 0] - p[0], self.P[:, 1] - p[1]))])


def swept(name, line, outline, s0, s1, step, mat, side=0., closed=True, uv=None, smooth_=True):
    """An outline (across to the right, up) drawn along the line."""
    s = np.arange(s0, s1 + step * .5, step)
    L = np.array(outline, float)
    n = len(L)
    rows = np.stack([line.at(s, side + x, np.full(len(s), y)) for x, y in L], 1)
    V = rows.reshape(-1, 3)
    i = np.arange(len(s) * n).reshape(len(s), n)
    j = np.roll(i, -1, 1) if closed else i[:, 1:]
    i2 = i if closed else i[:, :-1]
    F = np.stack([i2[:-1], j[:-1], j[1:], i2[1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.from_pydata(V.tolist(), [], F.tolist())
    u = np.r_[0, np.cumsum(np.hypot(*np.diff(np.vstack([L, L[:1]]), axis=0).T))]
    layer = me.uv_layers.new(name='UVMap')
    k = (n if closed else n - 1)
    a, b = np.tile(u[:k], len(s) - 1), np.tile(u[1:k + 1], len(s) - 1)
    sa, sb = np.repeat(s[:-1], k), np.repeat(s[1:], k)
    layer.data.foreach_set('uv', np.stack([a, sa, b, sa, b, sb, a, sb], 1).astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.full(len(F), smooth_))
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def plain(name, colour, rough=.6, metal=0., noise=None, bump=0., scale=3.):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m, n = material(name)
    b = n('BsdfPrincipled', Roughness=rough, Metallic=metal)
    c = (*colour, 1)
    if noise:
        t = n('TexNoise', Scale=scale, Detail=8., Roughness=.65, Vector=n('TexCoord').outputs['Object'])
        f = n('MapRange', Value=t.outputs[0], From_Min=.32, From_Max=.68).outputs[0]
        c = n.mix(f, (*colour, 1), (*noise, 1))
        if bump:
            n.put(b, 'Normal', n('Bump', Height=t.outputs[0], Distance=bump, Strength=1.).outputs[0])
    n.put(b, 'Base Color', c)
    n.done(b.outputs[0])
    return m


def surface(name, folder, size, gain=1., tint=(1, 1, 1), coords='UV', rough=1., bump=.03):
    """A photographed surface, `size` metres for one picture."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m, n = material(name)
    v = n('Mapping', Vector=n('TexCoord').outputs['UV' if coords == 'UV' else 'Object'], Scale=(1 / size,) * 3).outputs[0]
    im = lambda f, data: n('TexImage', image=picture(folder / f'{f}.jpg', data), Vector=v, projection='FLAT' if coords == 'UV' else 'BOX', projection_blend=.25).outputs[0]
    big = n('TexNoise', Scale=.35, Detail=6., Vector=n('TexCoord').outputs['Object'])
    c = n.mix(1., im('diff', False), (*(gain * t for t in tint), 1), 'MULTIPLY')
    c = n.mix(.6, c, n('MapRange', Value=big.outputs[0], To_Min=.55, To_Max=1.4).outputs[0], 'MULTIPLY')
    b = n('BsdfPrincipled', Base_Color=c)
    n.put(b, 'Roughness', n.math('MULTIPLY', im('rough', True), rough))
    n.put(b, 'Normal', n('Bump', Height=im('disp', True), Distance=bump, Strength=.8).outputs[0])
    n.done(b.outputs[0])
    return m


def mesh(name, V, F, mats, index=None, flat=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F])
    for m in mats:
        me.materials.append(m)
    if index is not None:
        me.polygons.foreach_set('material_index', index)
    me.polygons.foreach_set('use_smooth', np.full(len(F), not flat))
    return me


def boxes(list_):
    """list_: (lo, hi, material number)."""
    V, F, K = [], [], []
    for lo, hi, k in list_:
        n = len(V)
        V += [(x, y, z) for z in (lo[2], hi[2]) for y in (lo[1], hi[1]) for x in (lo[0], hi[0])]
        F += [tuple(n + q for q in f) for f in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5))]
        K += [k] * 6
    return V, F, K


def sleeper(gauge=1.435, wood=False):
    con = plain('sleeper wood', (.105, .078, .058), .88, 0, (.055, .042, .034), .012, 14) if wood else plain('sleeper concrete', (.30, .28, .25), .85, 0, (.17, .15, .13), .006, 9)
    clip = plain('clip', (.09, .06, .045), .7, .4)
    g = gauge / 2 + .036
    L = [((-1.3, -.15, -.40), (1.3, .15, -.178), 0)]
    V, F, K = boxes(L)
    V = [(x, y * (.82 if z > -.3 else 1.) * (.86 if z > -.3 and abs(x) < .4 else 1.), z - (.035 if z > -.3 and abs(x) < .4 else 0)) for x, y, z in V]
    for s in (-1, 1):
        for q in (-1, 1):
            a, b, k = boxes([((s * g + q * .125 - .05, -.05, -.18), (s * g + q * .125 + .05, .05, -.145), 1)])
            F += [tuple(len(V) + i for i in f) for f in b]; V += a; K += k
    me = mesh('sleeper', V, F, [con, clip], K)
    return me


def scatter(name, points, meshes, scale, seed=1, spin=True, tilt=0., colour=None):
    """Copies of a few meshes on points, by geometry nodes. scale: a number per point."""
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(points)); me.vertices.foreach_set('co', np.asarray(points, np.float32).ravel())
    rng = np.random.default_rng(seed)
    put = lambda n, v, kind: me.attributes.new(n, kind, 'POINT').data.foreach_set({'FLOAT': 'value', 'FLOAT_VECTOR': 'vector', 'INT': 'value', 'FLOAT_COLOR': 'color'}[kind], np.asarray(v).ravel())
    put('size', np.broadcast_to(np.asarray(scale, np.float32), (len(points),)).astype(np.float32), 'FLOAT')
    turn = np.zeros((len(points), 3), np.float32)
    if spin is True:
        turn[:, 2] = rng.random(len(points)) * 2 * np.pi
    elif spin is not False:
        turn[:, :] = spin
    if tilt:
        turn[:, :2] += (rng.random((len(points), 2)) - .5) * 2 * tilt
    put('turn', turn.astype(np.float32), 'FLOAT_VECTOR')
    put('which', rng.integers(0, len(meshes), len(points)).astype(np.int32), 'INT')
    if colour is not None:
        c = np.asarray(colour, np.float32) / 255
        c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
        put('rgb', np.column_stack([c, np.ones(len(c))]).astype(np.float32), 'FLOAT_COLOR')
    col = bpy.data.collections.new(name + ' kinds')
    for i, m in enumerate(meshes):
        o = m if isinstance(m, bpy.types.Object) else bpy.data.objects.new(f'{name} {i:02d}', m)
        if o.name not in col.objects:
            col.objects.link(o)
    o = link(bpy.data.objects.new(name, me))
    t = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    t.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    t.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    new = t.nodes.new
    a, z, inst, info = new('NodeGroupInput'), new('NodeGroupOutput'), new('GeometryNodeInstanceOnPoints'), new('GeometryNodeCollectionInfo')
    info.inputs['Collection'].default_value = col
    info.inputs['Separate Children'].default_value = True
    info.inputs['Reset Children'].default_value = True
    inst.inputs['Pick Instance'].default_value = True

    def read(n, kind):
        q = new('GeometryNodeInputNamedAttribute')
        q.data_type = kind
        q.inputs['Name'].default_value = n
        return [s for s in q.outputs if s.enabled][0]
    e = new('FunctionNodeEulerToRotation')
    t.links.new(read('turn', 'FLOAT_VECTOR'), e.inputs[0])
    for x, y in ((a.outputs[0], inst.inputs['Points']), (info.outputs[0], inst.inputs['Instance']), (read('which', 'INT'), inst.inputs['Instance Index']), (e.outputs[0], inst.inputs['Rotation']), (read('size', 'FLOAT'), inst.inputs['Scale']), (inst.outputs[0], z.inputs[0])):
        t.links.new(x, y)
    o.modifiers.new('scatter', 'NODES').node_group = t
    return o


def stones(n=9, seed=4):
    """Broken stones for ballast, about 1 across."""
    m, k = material('ballast stone')
    r = k('ObjectInfo').outputs['Random']
    ramp = k('ValToRGB', Fac=r)
    e = ramp.color_ramp.elements
    e[0].color, e[1].color = (.13, .12, .11, 1), (.34, .31, .28, 1)
    q = e.new(.55); q.color = (.22, .20, .185, 1)
    q = e.new(.8); q.color = (.24, .165, .115, 1)
    b = k('BsdfPrincipled', Roughness=.9, Base_Color=ramp.outputs[0])
    k.done(b.outputs[0])
    out, rng = [], random.Random(seed)
    for i in range(n):
        import bmesh
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.5)
        planes = [Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized() for _ in range(9)]
        cut = [.30 + .14 * rng.random() for _ in planes]
        for v in bm.verts:
            for p, c in zip(planes, cut):
                d = v.co.dot(p)
                if d > c:
                    v.co -= p * (d - c)
            v.co.x *= 1.25; v.co.z *= .8
        me = bpy.data.meshes.new(f'stone {i}')
        bm.to_mesh(me); bm.free()
        me.materials.append(m)
        out.append(me)
    return out


def track(name, line, s0, s1, gauge=1.435, gap=.60, wood=False):
    rust, shine = plain('rail rust', (.115, .060, .034), .82, .25, (.17, .095, .055), .0015, 40), plain('rail head', (.62, .60, .57), .16, 1.)
    g = gauge / 2 + .036
    for s in (-1, 1):
        swept(f'{name} rail {s}', line, HEAD, s0, s1, 1.5, rust, s * g)
        swept(f'{name} head {s}', line, [(-.030, .0045), (-.012, .0062), (.012, .0062), (.030, .0045)], s0, s1, 1.5, shine, s * g, False)
    q = np.arange(s0, s1, gap)
    d = line.along(q)
    yaw = np.arctan2(d[:, 1], d[:, 0]) - np.pi / 2
    pitch = np.arcsin(d[:, 2])
    scatter(f'{name} sleepers', line.at(q), [sleeper(gauge, wood)], 1., 3, np.stack([pitch, 0 * yaw, yaw], 1))


def lattice(h, w=.34, foot=.5, r=.014):
    """A mast of four angles with crossed bars."""
    L = []
    c = [(-w / 2, -w / 2), (w / 2, -w / 2), (w / 2, w / 2), (-w / 2, w / 2)]
    V, F = [], []

    def bar(a, b, r):
        a, b = Vector(a), Vector(b)
        d = (b - a).normalized()
        u = d.orthogonal().normalized()
        v = d.cross(u)
        n = len(V)
        for p in (a, b):
            V.extend([tuple(p + u * r * x + v * r * y) for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))])
        F.extend([(n + i, n + (i + 1) % 4, n + 4 + (i + 1) % 4, n + 4 + i) for i in range(4)])
    for x, y in c:
        bar((x, y, 0), (x, y, h), r * 2)
    n = int(h / .62)
    for i in range(n):
        z0, z1 = h * i / n, h * (i + 1) / n
        for k in range(4):
            a, b = c[k], c[(k + 1) % 4]
            if i % 2:
                a, b = b, a
            bar((*a, z0), (*b, z1), r)
    return V, F, bar


def wires(name, paths, r, mat):
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', r, 1
    for P in paths:
        s = c.splines.new('POLY')
        s.points.add(len(P) - 1)
        s.points.foreach_set('co', np.column_stack([P, np.ones(len(P))]).astype(np.float32).ravel())
    c.materials.append(mat)
    return link(bpy.data.objects.new(name, c))


def overhead(name, line, s0, s1, side, span=52., contact=5.30, carrier=6.70, off=3.35, colour=(.34, .36, .37), high=8.3, stagger=.2):
    """Masts on one side of a track, arms with insulators, carrying and contact wire with droppers, and a feeder on top."""
    steel = plain('mast ' + '%02x%02x%02x' % tuple(int(q * 255) for q in colour), colour, .55, .55, tuple(q * .6 for q in colour), .0, 2.5)
    copper, glass, foot = plain('wire', (.05, .042, .036), .5, .6), plain('insulator', (.30, .32, .30), .2), plain('mast foot', (.42, .40, .37), .9, 0, (.30, .28, .26), .004, 6)
    V, F, _ = lattice(high + .6)
    pole = mesh(name + ' pole', V, F, [steel])
    V, F, K = boxes([((-.36, -.36, -1.4), (.36, .36, .06), 0)])
    block = mesh(name + ' foot', V, F, [foot], K)
    at = np.arange(s0, s1 + .1, span)
    top, low, drops, arms, feed = [], [], [], [], []
    for i, s in enumerate(at):
        p, d = line.at(s, side * off, -.55)[0], line.along(s)[0]
        yaw = math.atan2(d[1], d[0]) - math.pi / 2
        for me in (pole, block):
            o = link(bpy.data.objects.new(f'{name} {i}', me))
            o.location, o.rotation_euler = p, (0, 0, yaw)
        z = stagger * (1 if i % 2 else -1)
        m, c = line.at(s, 0, carrier)[0], line.at(s, z, contact)[0]
        root, root2 = line.at(s, side * (off - .2), carrier + .25)[0], line.at(s, side * (off - .2), contact + .45)[0]
        arms += [(root, line.at(s, side * .02, carrier + .03)[0], .024), (root2, m + np.array([0, 0, -.02]), .028), (line.at(s, side * (off - .25), contact + .62)[0], line.at(s, -side * .5, contact + .42)[0], .020), (line.at(s, side * .9, contact + .46)[0], c, .014)]
        for a, b in ((root, m), (root2, m)):
            u = (b - a) / np.linalg.norm(b - a)
            arms.append((a + u * .12, a + u * .62, .062))
        top.append(line.at(s, side * (off + .0), high + .62)[0] + np.array([0, 0, 0]))
        feed.append(line.at(s, side * (off + .95), high + .30)[0])
        arms.append((line.at(s, side * (off - .1), high + .36)[0], feed[-1] + np.array([0, 0, .10]), .03))
    bars = {}
    for a, b, r in arms:
        bars.setdefault(r, []).append(np.array([a, b]))
    for r, l in bars.items():
        wires(f'{name} arm {r}', l, r, glass if r > .05 else steel)
    t = np.linspace(0, 1, 15)
    for i, (a, b) in enumerate(zip(at, at[1:])):
        q = a + (b - a) * t
        sag = 1.05 * 4 * t * (1 - t)
        side_ = stagger * ((1 if i % 2 else -1) * (1 - t) + (1 if (i + 1) % 2 else -1) * t)
        up, down = line.at(q, 0, carrier - sag), line.at(q, side_, np.full(len(q), contact))
        low.append(down)
        drops += [np.array([x, y]) for x, y in zip(up[1:-1:2], down[1:-1:2])]
        wires(f'{name} carrier {i}', [up], .0065, copper)
        f0, f1 = feed[i], feed[i + 1]
        wires(f'{name} feeder {i}', [f0 + (f1 - f0) * t[:, None] - np.array([0, 0, 1.]) * (1.3 * 4 * t * (1 - t))[:, None], top[i] + (top[i + 1] - top[i]) * t[:, None] - np.array([0, 0, 1.]) * (.9 * 4 * t * (1 - t))[:, None]], .0085, copper)
    wires(f'{name} contact', low, .0062, copper)
    wires(f'{name} droppers', drops, .0026, copper)


RED = {}


def tail(o):
    """Turns the lamps of a cab that runs behind: red lamps lit, white ones dark or red."""
    for s in o.material_slots:
        name = s.material.name.split('.')[0] if s.material else ''
        if name != 'lens_red' and not name.startswith('lamp_') or name in ('lamp_house', 'lamp_bowl', 'lamp_off'):
            continue
        shine = 2.2 if name == 'lens_red' else 0 if 'top' in name or name == 'lamp_white_glow' else 3.5 if 'glow' in name else 34
        if shine not in RED:
            m, n = material(f'tail lamp {shine}')
            n.done(n('Emission', Color=(1, .018, .008, 1), Strength=shine).outputs[0] if shine else n('BsdfPrincipled', Base_Color=(.5, .5, .5, 1), Roughness=.1, Metallic=1.).outputs[0])
            RED[shine] = m
        s.link = 'OBJECT'
        s.material = RED[shine]


class Train:
    """Cars of one train, each an empty that carries its parts. cars: (name of a made car, length, (front pivot, back pivot), turned round)."""

    def __init__(self, makers, cars, wheel):
        self.cars, self.wheel = [], wheel
        at = 0.
        for k, (kind, length, pivots, back) in enumerate(cars):
            src_root, parts = makers[kind]
            root = link(bpy.data.objects.new(f'car {k + 1}', None), 'Train')
            turning = []
            for o in parts.values():
                c = o.copy()
                link(c, 'Train')
                c.parent = root if o.parent == src_root else None
                if c.parent is None:
                    c.parent = root
                c.matrix_parent_inverse = Matrix()
                if 'wheels' in o.name:
                    turning.append(c)
                if back and k == len(cars) - 1:
                    tail(c)
            self.cars.append((root, at, length, pivots, back, turning))
            at += length
        self.length = at

    def place(self, line, s, frame=None):
        """s: where the foremost point stands."""
        for root, at, length, (a, b), back, turning in self.cars:
            front, rear = (length - b, length - a) if back else (a, b)
            p, q = line.at(s - at - front)[0], line.at(s - at - rear)[0]
            d = (p - q) / np.linalg.norm(p - q)
            o = p + d * front
            if back:
                o, d = o - d * length, -d
            y, up = Vector(d), Vector((0, 0, 1))
            x = y.cross(up).normalized()
            m = Matrix((x, y, x.cross(y))).transposed().to_4x4()
            m.translation = Vector(o)
            root.matrix_world = m
            root.rotation_mode = 'QUATERNION'
            loc, rot, _ = m.decompose()
            if frame and root.get('q') is not None and rot.dot(root['q']) < 0:
                rot.negate()
            root['q'] = rot[:]
            root.location, root.rotation_quaternion = loc, rot
            roll = (-1 if back else 1) * -s / self.wheel
            for w in turning:
                w.rotation_euler = (roll, 0, 0)
            if frame is not None:
                root.keyframe_insert('location', frame=frame)
                root.keyframe_insert('rotation_quaternion', frame=frame)
                for w in turning:
                    w.keyframe_insert('rotation_euler', index=0, frame=frame)
