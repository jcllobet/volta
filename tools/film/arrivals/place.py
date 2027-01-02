"""Ground, trees, sky and town of a scanned place, in the open Blender file. x east, y north, z true height; the origin is that of the site."""
import math
from pathlib import Path

import bpy
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
WORK = ROOT / 'work/arrivals'


def link(ob, name='Place'):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    c.objects.link(ob)
    return ob


class Nodes:
    """Short words for shader nodes."""

    def __init__(self, m):
        self.t = m.node_tree
        self.t.nodes.clear()
        self.out = self.t.nodes.new('ShaderNodeOutputMaterial')

    def __call__(self, kind, **put):
        n = self.t.nodes.new('ShaderNode' + kind)
        for k, v in put.items():
            if hasattr(n, k) and not k[0].isupper():
                setattr(n, k, v)
            else:
                self.put(n, k.replace('_', ' '), v)
        return n

    def put(self, n, socket, v):
        s = n.inputs[int(socket[1:])] if socket[0] == 'I' and socket[1:].isdigit() else n.inputs[socket]
        if hasattr(v, 'node') and hasattr(v, 'is_output'):
            self.t.links.new(v, s)
        else:
            s.default_value = v

    def math(self, op, *v, clamp=False):
        n = self.t.nodes.new('ShaderNodeMath')
        n.operation, n.use_clamp = op, clamp
        for i, q in enumerate(v):
            self.put(n, f'I{i}', q)
        return n.outputs[0]

    def mix(self, f, a, b, kind='MIX'):
        n = self.t.nodes.new('ShaderNodeMix')
        n.data_type, n.blend_type = 'RGBA', kind
        self.put(n, 'Factor', f)
        for k, v in (('A', a), ('B', b)):
            s = [q for q in n.inputs if q.name == k and q.type == 'RGBA'][0]
            self.t.links.new(v, s) if hasattr(v, 'is_output') else setattr(s, 'default_value', v)
        return [q for q in n.outputs if q.type == 'RGBA'][0]

    def done(self, shader, slot=0):
        self.t.links.new(shader, self.out.inputs[slot])


def material(name):
    m = bpy.data.materials.new(name)
    return m, Nodes(m)


def picture(path, data=False):
    im = bpy.data.images.load(str(path), check_existing=True)
    if data:
        im.colorspace_settings.name = 'Non-Color'
    return im


def sheet(name, Z, box, origin, mat, every=1, skip=None):
    """A ground of heights, north row first, with a UV over its whole box."""
    Z = Z[::every, ::every]
    h, w = Z.shape
    step = (box[2] - box[0]) / (w * 1.)
    x = box[0] - origin[0] + (np.arange(w) + .5) * step
    y = box[3] - origin[1] - (np.arange(h) + .5) * step
    X, Y = np.meshgrid(x, y)
    V = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
    i = np.arange(w * h).reshape(h, w)
    F = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    if skip is not None:
        c = V[F].mean(1)
        F = F[~skip(c)]
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
    uv = me.uv_layers.new(name='UVMap')
    U = np.stack([(V[:, 0] + origin[0] - box[0]) / (box[2] - box[0]), (V[:, 1] + origin[1] - box[1]) / (box[3] - box[1])], 1)
    uv.data.foreach_set('uv', U[F.ravel()].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    me.update(calc_edges=True)
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def ground_material(name, image, gain=1.0, grain=True):
    m, n = material(name)
    t = n('TexImage', image=picture(image))
    c = n('Gamma', Color=n('HueSaturation', Color=t.outputs[0], Saturation=1.15, Value=gain).outputs[0], Gamma=1.25).outputs[0]
    b = n('BsdfPrincipled', Roughness=.95)
    b.inputs['Specular IOR Level'].default_value = .15
    if grain:
        g = n('TexNoise', Scale=2.2, Detail=10., Roughness=.72, Vector=n('TexCoord').outputs['Object'])
        c = n.mix(.55, c, n('MapRange', Value=g.outputs[0], To_Min=.35, To_Max=1.55).outputs[0], 'MULTIPLY')
        p = n('Bump', Height=g.outputs[0], Distance=.16, Strength=.8)
        n.put(b, 'Normal', p.outputs[0])
    n.put(b, 'Base Color', c)
    n.done(b.outputs[0])
    return m


def plant_material(gain=1.5):
    m, n = material('scan plants')
    a = n('Attribute', attribute_name='rgb')
    c = n('HueSaturation', Color=a.outputs[0], Saturation=1.35, Value=gain).outputs[0]
    d, t = n('BsdfDiffuse', Color=c), n('BsdfTranslucent', Color=c)
    n.done(n('MixShader', I0=.32, I1=d.outputs[0], I2=t.outputs[0]).outputs[0])
    return m


def cloud(name, P, C, r, mat):
    """Coloured points as small balls."""
    pc = bpy.data.pointclouds.new(name)
    pc.resize(len(P))
    pc.attributes['position'].data.foreach_set('vector', P.astype(np.float32).ravel())
    (pc.attributes.get('radius') or pc.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', r.astype(np.float32))
    c = C.astype(np.float32) / 255
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    a = pc.attributes.new('rgb', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', np.column_stack([c, np.ones(len(c), np.float32)]).astype(np.float32).ravel())
    pc.materials.append(mat)
    return link(bpy.data.objects.new(name, pc))


def sky(image, sun_az, sun_el, strength=1., sun=5., colour=(1, .56, .27), width=1.0, own=None):
    """The picture of a sky, turned so that its brightest place stands at the bearing sun_az, and a sun there. own: bearing of the brightest place as the picture hangs by itself."""
    w = bpy.data.worlds.new('sky')
    bpy.context.scene.world = w
    bpy.context.scene['sky'] = [sun_az - own, strength]
    t = w.node_tree
    t.nodes.clear()
    new = lambda k: t.nodes.new('ShaderNode' + k)
    out, bg, env, mp, tc = new('OutputWorld'), new('Background'), new('TexEnvironment'), new('Mapping'), new('TexCoord')
    env.image = picture(image)
    t.links.new(tc.outputs['Generated'], mp.inputs['Vector']); t.links.new(mp.outputs[0], env.inputs[0]); t.links.new(env.outputs[0], bg.inputs[0]); t.links.new(bg.outputs[0], out.inputs[0])
    mp.inputs['Rotation'].default_value[2] = math.radians(sun_az - own)
    bg.inputs[1].default_value = strength
    d = np.array([math.sin(math.radians(sun_az)) * math.cos(math.radians(sun_el)), math.cos(math.radians(sun_az)) * math.cos(math.radians(sun_el)), math.sin(math.radians(sun_el))])
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.color, l.angle = sun, colour, math.radians(width)
    o = link(bpy.data.objects.new('sun', l))
    from mathutils import Vector
    o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()
    return o


def disc(az, el, size=1.0, strength=260., colour=(1, .74, .42), far=9000.):
    """The sun itself, for pictures that keep their sky: seen by the camera and in mirrors, it lights nothing."""
    import bmesh
    me = bpy.data.meshes.new('sun disc')
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=far * math.tan(math.radians(size / 2)))
    bm.to_mesh(me)
    bm.free()
    m, n = material('sun disc')
    n.done(n('Emission', Color=(*colour, 1), Strength=strength).outputs[0])
    me.materials.append(m)
    o = link(bpy.data.objects.new('sun disc', me))
    a, e = math.radians(az), math.radians(el)
    o.location = (far * math.sin(a) * math.cos(e), far * math.cos(a) * math.cos(e), far * math.sin(e))
    o.visible_diffuse = o.visible_shadow = o.visible_volume_scatter = False
    return o


def brightest(image):
    """Bearing and height of the sun in a sky picture, degrees: east of north as Blender hangs it."""
    im = picture(image)
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[..., :3].sum(-1)
    k = max(1, w // 720)
    s = a[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k).mean((1, 3))
    j, i = np.unravel_index(np.argmax(s), s.shape)
    u, v = (i + .5) / s.shape[1], (j + .5) / s.shape[0]
    lon = math.pi - 2 * math.pi * u
    return math.degrees(math.atan2(math.cos(lon), math.sin(lon))), (v - .5) * 180, float(s.max())


def roof_material(far, near, far_box, near_box, origin):
    """Roofs in the colours of the scan: fine near the cameras, coarse beyond, with rows of tiles where they are red."""
    m, n = material('town roofs')
    a = n('TexImage', image=picture(far))
    v = n('Mapping', Vector=n('TexCoord').outputs['Object'])
    w = near_box[2] - near_box[0]
    v.inputs['Location'].default_value = ((origin[0] - near_box[0]) / w, (origin[1] - near_box[1]) / w, 0)
    v.inputs['Scale'].default_value = (1 / w, 1 / w, 1)
    b = n('TexImage', image=picture(near), Vector=v.outputs[0], extension='CLIP')
    q = n('SeparateXYZ', I0=v.outputs[0])
    edge = n.math('MINIMUM', n.math('MINIMUM', q.outputs[0], n.math('SUBTRACT', 1, q.outputs[0])), n.math('MINIMUM', q.outputs[1], n.math('SUBTRACT', 1, q.outputs[1])))
    c = n.mix(n.math('GREATER_THAN', edge, .004), a.outputs[0], b.outputs[0])
    c = n('Gamma', Color=n('HueSaturation', Color=c, Saturation=1.1, Value=1.1).outputs[0], Gamma=1.3).outputs[0]
    o = n('SeparateXYZ', I0=n('TexCoord').outputs['Object'])
    wave = n.math('SINE', n.math('MULTIPLY', n.math('ADD', o.outputs[0], n.math('MULTIPLY', o.outputs[1], .35)), 28.))
    grain = n('TexNoise', Scale=6., Detail=6., Vector=n('TexCoord').outputs['Object'])
    c = n.mix(.5, c, n('MapRange', Value=grain.outputs[0], From_Min=.3, From_Max=.7, To_Min=.6, To_Max=1.3).outputs[0], 'MULTIPLY')
    s = n('BsdfPrincipled', Base_Color=c, Roughness=.9)
    n.put(s, 'Normal', n('Bump', Height=wave, Distance=.03, Strength=.7).outputs[0])
    n.done(s.outputs[0])
    return m


def sample(Z, box, step, x, y):
    i, j = ((x - box[0]) / step).astype(int).clip(0, Z.shape[1] - 1), ((box[3] - y) / step).astype(int).clip(0, Z.shape[0] - 1)
    return Z[j, i]


def wall_material(near=False):
    """Plaster and brick of many houses, with windows, blinds, balconies and here and there a lamp, by metres along and up the wall.
    near: openings and balconies are shapes of facade.py; only panes (front 0) carry glass and blinds."""
    m, n = material('near walls' if near else 'town walls')
    uv = n('SeparateXYZ', I0=n('TexCoord').outputs['UV'])
    u, v = uv.outputs[0], uv.outputs[1]
    tone = n('Attribute', attribute_name='tone').outputs['Fac']
    f = lambda a, lo, hi: n.math('MULTIPLY', n.math('GREATER_THAN', a, lo), n.math('LESS_THAN', a, hi))
    bay = n.math('ADD', 2.5, n.math('MULTIPLY', n.math('FRACT', n.math('MULTIPLY', tone, 13.7)), 1.3))
    cu, cv = n.math('DIVIDE', u, bay), n.math('DIVIDE', v, 3.05)
    lu, lv = n.math('FRACT', cu), n.math('FRACT', cv)
    cell = n('CombineXYZ', I0=n.math('FLOOR', cu), I1=n.math('FLOOR', cv), I2=n.math('MULTIPLY', tone, 977))
    noise = n('TexWhiteNoise', Vector=cell.outputs[0])
    chance = n('SeparateColor', I0=noise.outputs['Color'])
    wide = n.math('MULTIPLY', .14, n.math('FRACT', n.math('MULTIPLY', tone, 31.1)))
    hole = n.math('MULTIPLY', f(lu, n.math('SUBTRACT', .32, wide), n.math('ADD', .68, wide)), f(lv, .30, .80))
    has = n.math('GREATER_THAN', n.math('FRACT', n.math('MULTIPLY', tone, 7.3)), .42)
    balcony = n.math('MULTIPLY', n.math('MULTIPLY', has, f(lv, .02, .36)), f(lu, .12, .88))
    slab = n.math('MULTIPLY', n.math('MULTIPLY', has, f(lv, .0, .055)), f(lu, .08, .92))
    bars = n.math('GREATER_THAN', n.math('FRACT', n.math('MULTIPLY', u, 7.5)), .62)
    if near:
        balcony = slab = 0.
    foot = n.math('SUBTRACT', .322, n.math('MULTIPLY', has, .272)) if near else .322
    rim = n.math('MAXIMUM', n.math('SUBTRACT', 1, f(lu, n.math('SUBTRACT', .345, wide), n.math('ADD', .655, wide))), n.math('SUBTRACT', 1, f(lv, foot, .778)))
    rim = n.math('MAXIMUM', rim, f(lu, .488, .512))
    lines_ = n.math('GREATER_THAN', n.math('FRACT', n.math('MULTIPLY', v, 11.)), .30)
    ramp = n('ValToRGB', Fac=tone)
    e = ramp.color_ramp.elements
    e[0].color, e[1].color = (.60, .52, .41, 1), (.56, .54, .50, 1)
    for p, c in ((.18, (.50, .36, .23)), (.32, (.30, .175, .125)), (.46, (.60, .55, .47)), (.6, (.47, .33, .26)), (.72, (.36, .24, .18)), (.86, (.62, .58, .52))):
        q = e.new(p); q.color = (*c, 1)
    ramp.color_ramp.interpolation = 'CONSTANT'
    dirt = n('TexNoise', Scale=.09, Detail=7., Roughness=.7, Vector=n('TexCoord').outputs['Object'])
    wall = n.mix(1., ramp.outputs[0], n('MapRange', Value=dirt.outputs[0], To_Min=.55, To_Max=1.15).outputs[0], 'MULTIPLY')
    rail = n.mix(bars, n.mix(.75, wall, (.03, .028, .026, 1)), (.055, .05, .046, 1))
    wall = n.mix(slab, n.mix(balcony, wall, rail), n.mix(.5, wall, (.55, .52, .47, 1)))
    shut = n.math('GREATER_THAN', chance.outputs[0], .52)
    blind = n.mix(chance.outputs[1], (.30, .22, .15, 1), (.50, .47, .41, 1))
    blind = n.mix(lines_, n.mix(.6, blind, (.02, .018, .016, 1)), blind)
    glass = n.mix(shut, (.018, .020, .024, 1), blind)
    glass = n.mix(rim, glass, n.mix(chance.outputs[1], (.62, .60, .56, 1), (.14, .09, .06, 1)))
    only = n.math('SUBTRACT', 1, n('Attribute', attribute_name='front').outputs['Fac']) if near else n.math('MULTIPLY', hole, n.math('SUBTRACT', 1, balcony))
    b = n('BsdfPrincipled', Base_Color=n.mix(only, wall, glass))
    n.put(b, 'Roughness', n.math('SUBTRACT', .9, n.math('MULTIPLY', .84, n.math('MULTIPLY', only, n.math('SUBTRACT', 1, shut)))))
    lamp = n.math('MULTIPLY', n.math('MULTIPLY', only, n.math('SUBTRACT', 1, shut)), n.math('GREATER_THAN', chance.outputs[2], .93))
    b.inputs['Emission Color'].default_value = (1, .52, .22, 1)
    inside = n('MapRange', Value=lv, From_Min=.34, From_Max=.80, To_Min=.05, To_Max=.55).outputs[0]
    curtain = n.math('ADD', .35, n.math('MULTIPLY', .65, n.math('FRACT', n.math('MULTIPLY', lu, n.math('ADD', 1.3, chance.outputs[1])))))
    n.put(b, 'Emission Strength', n.math('MULTIPLY', lamp, n.math('MULTIPLY', inside, curtain)))
    n.done(b.outputs[0])
    return m


def town(path, roof, keep=None, near=None):
    """near: (centre, metres): houses there get real windows and balconies."""
    d = np.load(path)
    V, F, UV, kind, tone = d['V'], d['F'], d['UV'], d['kind'], d['tone']
    if keep is not None or near:
        ok = keep(V[F].mean(1)) if keep else np.ones(len(F), bool)
        if near:
            import facade
            ok &= ~facade.stand(path, keep, *near)
        F, kind, tone = F[ok], kind[ok], tone[ok]
    me = bpy.data.meshes.new('town')
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, dtype=np.int32))
    me.polygons.foreach_set('material_index', kind.astype(np.int32))
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', UV[F.ravel()].ravel())
    me.attributes.new('tone', 'FLOAT', 'FACE').data.foreach_set('value', tone)
    me.update(calc_edges=True)
    me.materials.append(wall_material()); me.materials.append(roof)
    return link(bpy.data.objects.new('town', me))


def water_material(name='river', colour=(.020, .024, .018), ripple=.05, scale=1.6, rough=.05):
    """rough: the unrest of waves too small or too far to see one by one."""
    m, n = material(name)
    place = n('TexCoord').outputs['Object']
    a = n('TexNoise', Scale=scale, Detail=6., Roughness=.6, Vector=n('Mapping', Vector=place, Scale=(1, 1, 1)).outputs[0])
    b = n('TexNoise', Scale=scale * .17, Detail=3., Vector=place)
    h = n.math('ADD', a.outputs[0], n.math('MULTIPLY', b.outputs[0], 1.6))
    s = n('BsdfPrincipled', Base_Color=(*colour, 1), Roughness=rough, IOR=1.33)
    n.put(s, 'Normal', n('Bump', Height=h, Distance=ripple, Strength=1.).outputs[0])
    n.done(s.outputs[0])
    return m


def strip(name, P, half, mat):
    """A level band along a line of points (x, y, z)."""
    P = np.asarray(P, float)
    d = np.gradient(P[:, :2], axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    r = np.column_stack([d[:, 1], -d[:, 0], 0 * d[:, 0]])
    V = np.vstack([P - r * half, P + r * half])
    n = len(P)
    me = bpy.data.meshes.new(name)
    me.from_pydata(V.tolist(), [], [(i, i + n, i + n + 1, i + 1) for i in range(n - 1)])
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def leaf_material():
    m, n = material('leaves')
    a = n('Attribute', attribute_name='rgb', attribute_type='INSTANCER')
    r = n('ObjectInfo').outputs['Random']
    c = n('HueSaturation', Color=a.outputs[0], Hue=n('MapRange', Value=r, To_Min=.485, To_Max=.515).outputs[0], Saturation=1.45, Value=n('MapRange', Value=r, To_Min=1.0, To_Max=2.1).outputs[0]).outputs[0]
    d = n('BsdfPrincipled', Base_Color=c, Roughness=.55)
    d.inputs['Specular IOR Level'].default_value = .35
    t = n('BsdfTranslucent', Color=n.mix(1., c, (1.25, 1.15, .55, 1), 'MULTIPLY'))
    n.done(n('MixShader', I0=.42, I1=d.outputs[0], I2=t.outputs[0]).outputs[0])
    return m


def tufts(kind, mat, n=3, seed=2):
    """Small bundles of leaves or blades, about 1 in radius, to be set on the points of the scan."""
    out = []
    rng = np.random.default_rng(seed)
    for k in range(n):
        V, F = [], []
        for _ in range(30 if kind == 'leaf' else 16):
            i = len(V)
            if kind == 'leaf':
                c = rng.normal(size=3); c *= rng.random() ** .4 / np.linalg.norm(c)
                a = rng.normal(size=3); a /= np.linalg.norm(a)
                b = np.cross(a, rng.normal(size=3)); b /= np.linalg.norm(b)
                l, w = .34 * (.7 + .6 * rng.random()), .15 * (.7 + .6 * rng.random())
                q = np.cross(a, b) * .05
                V += [c - a * l, c + b * w + q, c + a * l, c - b * w + q]
                F += [(i, i + 1, i + 2), (i, i + 2, i + 3)]
            else:
                c = np.r_[rng.normal(size=2) * .45, -1.]
                lean = np.r_[rng.normal(size=2) * .42, 0]
                side = np.r_[rng.normal(size=2), 0]; side /= np.linalg.norm(side)
                h, w = 1.2 + 1.2 * rng.random(), .045
                V += [c - side * w, c + side * w, c + lean * .4 + [0, 0, h * .6] + side * w * .8, c + lean * .4 + [0, 0, h * .6] - side * w * .8, c + lean * 1.3 + [0, 0, h]]
                F += [(i, i + 1, i + 2), (i, i + 2, i + 3), (i + 3, i + 2, i + 4)]
        me = bpy.data.meshes.new(f'{kind} {k}')
        me.from_pydata([tuple(map(float, v)) for v in V], [], F)
        me.materials.append(mat)
        out.append(me)
    return out


def thin(P, cube):
    q = np.floor((P - P.min(0)) / cube).astype(np.int64)
    return np.unique((q[:, 0] << 40) | (q[:, 1] << 20) | q[:, 2], return_index=True)[1]


def made(path, name):
    """Meshes of a Poly Haven model, its parts at the origin. Returns objects that stand outside the scene."""
    with bpy.data.libraries.load(str(path / name / f'{name}.blend')) as (src, dst):
        dst.objects = list(src.objects)
    return [o for o in dst.objects if o and o.type == 'MESH' and len(o.data.polygons)]
