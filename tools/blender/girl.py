# The girl of the metro in Cycles, from the numbers of girl_export.mjs. One picture, lit and framed like the shot in the train.
#   /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender/girl.py -- [out.png] [--samples 256] [--size 1920x1080] [--clay] [--crop x0,y0,x1,y1]
# Scene units are decimetres: x to her left as the picture shows it, -y towards the lens, z up.
import bpy, json, math, os, sys, time, numpy as np
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return A[A.index('--' + k) + 1] if '--' + k in A else d
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); DIR = opt('data', os.path.join(ROOT, 'work/blender')); OUT = os.path.abspath(A[0]) if A and not A[0].startswith('--') else os.path.join(DIR, 'girl.png')
CLAY, SAMPLES = '--clay' in A, int(opt('samples', 256)); W, H = map(int, opt('size', '1920x1080').split('x')); T0 = time.time()
J = json.load(open(DIR + '/girl.json')); fa = lambda n, *s: np.fromfile(f'{DIR}/{n}.f', np.float32).reshape(*s).astype(np.float64); ia = lambda n, *s: np.fromfile(f'{DIR}/{n}.i', np.int32).reshape(*s)
rng = np.random.default_rng(7); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---------- where things are: metres of the game to decimetres here, and the head turned on its neck
YAW, PITCH, ROLL = math.radians(float(opt('yaw', 9))), math.radians(float(opt('pitch', 9))), math.radians(float(opt('roll', -4)))
def world(P): P = np.asarray(P, np.float64); return np.stack([-P[..., 0], P[..., 2], P[..., 1]], -1) * 10
PIV = world([0, J['neck'][1] + .006, J['neck'][2] + .004]); TURN = np.array((Euler((0, 0, -YAW)).to_matrix() @ Euler((-PITCH, 0, 0)).to_matrix() @ Euler((0, ROLL, 0)).to_matrix()))
def pose(P, soft=True):  # above the jaw all of the turn, at the collar none
    w = ss(-.32, .42, P[..., 2] - PIV[2])[..., None] if soft else 1.; return P * (1 - w) + ((P - PIV) @ TURN.T + PIV) * w

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def link(o): sc.collection.objects.link(o); return o
def mesh(name, P, faces, mat, smooth=True, uv=None, attrs={}):
    me = bpy.data.meshes.new(name); faces = np.asarray(faces); me.from_pydata([], [], []); n, k = faces.shape; me.vertices.add(len(P)); me.vertices.foreach_set('co', np.asarray(P, np.float32).ravel()); me.loops.add(n * k); me.loops.foreach_set('vertex_index', faces.ravel().astype(np.int32)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * k); me.update(calc_edges=True)
    if uv is not None: me.uv_layers.new(name='uv').data.foreach_set('uv', np.asarray(uv, np.float32).ravel())
    for a, v in attrs.items():
        v = np.asarray(v, np.float32)
        if v.ndim == 1: me.attributes.new(a, 'FLOAT', 'POINT').data.foreach_set('value', v)
        else: me.attributes.new(a, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.ravel())
    me.polygons.foreach_set('use_smooth', np.full(n, smooth)); me.validate(); me.materials.append(mat); return link(bpy.data.objects.new(name, me))
def curves(name, P, rad, mat, tip=.15, attr=None):
    """P: strands x points x 3; rad: half thickness at the root, a number or one for each strand."""
    n, k, _ = P.shape; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n); cu.position_data.foreach_set('vector', P.astype(np.float32).ravel()); r = np.broadcast_to(np.asarray(rad, np.float64).reshape(-1, 1), (n, 1)) * (1 - (1 - tip) * np.linspace(0, 1, k) ** 2.2)[None]; at = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); at.data.foreach_set('value', r.astype(np.float32).ravel())
    own = cu.attributes.new('own', 'FLOAT', 'CURVE'); own.data.foreach_set('value', (rng.random(n) if attr is None else attr).astype(np.float32)); cu.materials.append(mat); return link(bpy.data.objects.new(name, cu))

# ---------- materials
class Tree:
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.t.nodes.new('ShaderNodeOutputMaterial')
    def n(s, kind, inp={}, **kw):
        o = s.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items(): setattr(o, k, v)
        for k, v in inp.items():
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, o.inputs[k])
            else: o.inputs[k].default_value = v
        return o
    def math(s, op, a, b=0., c=None, clamp=False):
        o = s.t.nodes.new('ShaderNodeMath'); o.operation = op; o.use_clamp = clamp
        for i, v in enumerate([a, b] + ([c] if c is not None else [])):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, o.inputs[i])
            else: o.inputs[i].default_value = v
        return o.outputs[0]
    def range(s, v, a, b, c=0., d=1.): return s.n('MapRange', {0: v, 1: a, 2: b, 3: c, 4: d}, interpolation_type='SMOOTHSTEP').outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        o = s.t.nodes.new('ShaderNodeMix'); o.data_type = 'RGBA'; o.blend_type = mode; o.clamp_factor = True
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, o.inputs[i])
            else: o.inputs[i].default_value = v if i == 0 or len(v) == 4 else (*v, 1)
        return o.outputs[2]
    def attr(s, name, out='Fac', kind='GEOMETRY'): return s.n('Attribute', attribute_name=name, attribute_type=kind).outputs[out]
    def end(s, sh, disp=None):
        s.t.links.new(sh, s.out.inputs['Surface'])
        if disp is not None: s.t.links.new(disp, s.out.inputs['Displacement'])
        return s.m
def lin(h): return tuple(((c / 255) / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in ((h >> 16) & 255, (h >> 8) & 255, h & 255))

def skin():
    t = Tree('skin'); img = bpy.data.images.load(DIR + '/skin.png'); col = t.n('TexImage', image=img, interpolation='Cubic').outputs['Color']; pos = t.n('NewGeometry').outputs['Position']; ob = t.n('TexCoord').outputs['Object']
    lips, cheek, nose, ear, thin, inside = (t.attr(a) for a in ('lips', 'cheek', 'nosy', 'ear', 'lid', 'inside')); N = lambda sc, d=3, r=.55: t.n('TexNoise', {'Vector': ob, 'Scale': sc, 'Detail': d, 'Roughness': r}).outputs['Fac']
    # mottled blood: cold on cheeks and nose
    blot = t.math('MULTIPLY', t.range(N(5.5, 5, .65), .32, .72), 1.); redk = t.math('MULTIPLY', t.math('ADD', t.math('MULTIPLY', cheek, .46), t.math('MULTIPLY', nose, .66)), t.math('ADD', t.math('MULTIPLY', blot, .5), .5)); redk = t.math('ADD', redk, t.math('MULTIPLY', ear, .55), clamp=True); c = t.mix(redk, col, t.mix(1., col, (1.02, .50, .44), 'MULTIPLY')); c = t.mix(t.range(N(2.2, 6, .7), .38, .70, 0, .30), c, (.62, .38, .27)); c = t.mix(t.range(N(38, 3), .3, .7, 0, .22), c, t.mix(1., c, (.80, .62, .55), 'MULTIPLY')); c = t.mix(t.math('MULTIPLY', lips, .85), c, t.mix(t.range(N(9, 4), .3, .7), (.44, .130, .108), (.57, .205, .165))); c = t.mix(inside, c, (.20, .035, .03))
    # pores as small pits, fine folds between them, lips with their creases
    vo = t.n('TexVoronoi', {'Vector': ob, 'Scale': 120., 'Randomness': 1.}, feature='SMOOTH_F1'); pit = t.range(vo.outputs['Distance'], .05, .42); cell = t.n('TexVoronoi', {'Vector': ob, 'Scale': 180.}, feature='DISTANCE_TO_EDGE').outputs['Distance']; hgt = t.math('ADD', t.math('MULTIPLY', pit, t.math('ADD', t.math('MULTIPLY', t.math('ADD', nose, cheek), .55), .45)), t.math('MULTIPLY', t.range(cell, 0., .12), .45)); hgt = t.math('ADD', hgt, t.math('MULTIPLY', N(34, 5, .6), .5))
    m = t.n('Mapping', {'Vector': ob, 'Scale': (46, 7, 5)}); cr = t.n('TexNoise', {'Vector': m.outputs[0], 'Scale': 1., 'Detail': 3, 'Distortion': .5}).outputs['Fac']; hh = t.n('Mix', {0: lips, 2: hgt, 3: t.math('MULTIPLY', cr, 4.2)}).outputs[0]; b = t.n('Bump', {'Strength': .85, 'Distance': .0070, 'Height': hh}).outputs['Normal']
    rough = t.math('SUBTRACT', t.math('ADD', .43, t.math('MULTIPLY', N(30), .10)), t.math('ADD', t.math('MULTIPLY', nose, .11), t.math('ADD', t.math('MULTIPLY', lips, .10), t.math('MULTIPLY', thin, .10))))
    p = t.n('BsdfPrincipled', {'Base Color': c, 'Roughness': rough, 'IOR': 1.42, 'Subsurface Weight': 1., 'Subsurface Radius': (1., .30, .16), 'Subsurface Scale': .050, 'Specular IOR Level': .5, 'Coat Weight': t.math('MULTIPLY', lips, .14), 'Coat Roughness': .28, 'Sheen Weight': .10, 'Sheen Roughness': .4, 'Normal': b}); p.subsurface_method = 'RANDOM_WALK_SKIN'; p.inputs['Subsurface IOR'].default_value = 1.4; p.inputs['Subsurface Anisotropy'].default_value = .75; return t.end(p.outputs[0])
def hairmat(name, dark, light, rough=.32, own=.5):
    t = Tree(name); k = t.attr('own'); i = t.n('HairInfo'); f = t.math('ADD', t.math('MULTIPLY', i.outputs['Intercept'], .55), t.math('MULTIPLY', k, .45)); c = t.mix(f, dark, light); h = t.n('BsdfHairPrincipled', {'Color': c, 'Roughness': rough, 'Radial Roughness': .42, 'Coat': 0., 'Random Roughness': .25}); h.parametrization = 'COLOR'; return t.end(h.outputs[0])
def wool(name, a, b, trans=.35):
    t = Tree(name); c = t.mix(t.attr('own'), a, b); d = t.n('BsdfDiffuse', {'Color': c, 'Roughness': 1.}); s = t.n('BsdfTranslucent', {'Color': c}); g = t.n('BsdfPrincipled', {'Base Color': c, 'Roughness': .7, 'Sheen Weight': .5}); m = t.n('MixShader', {0: trans, 1: g.outputs[0], 2: s.outputs[0]}); return t.end(m.outputs[0])
def plain(name, c, rough=.6, **kw): t = Tree(name); return t.end(t.n('BsdfPrincipled', {'Base Color': (*c, 1), 'Roughness': rough, **kw}).outputs[0])
clay = plain('clay', (.55, .52, .49), .55)

# ---------- head
C = fa('skin_c', -1, 3); P0 = world(fa('skin_p', -1, 3)); P = pose(P0); Q = ia('skin_q', -1, 4); uv = fa('skin_uv', -1, 2); x, y, z = np.abs(C[:, 0]), C[:, 1], C[:, 2]; bell = lambda v, w: np.exp(-(v / w) ** 2); front = ss(.5, .85, z)
lipmid = 6.637; dl = np.sqrt((x / .285) ** 2 + ((y - lipmid) / np.where(y > lipmid, .085, .115)) ** 2); isin = np.zeros(len(P)); uu = np.zeros((len(P), 2)); uu[Q.ravel()] = uv; isin[(uu[:, 0] > .665) & (uu[:, 1] < .735)] = 1; sock = isin * (uu[:, 1] < .495); uv = np.stack([uv[:, 0], 1 - uv[:, 1]], -1)  # Blender counts rows from below
AT = dict(lips=ss(1.03, .80, dl) * front * (1 - isin), cheek=bell(x - .43, .23) * bell(y - 6.90, .20) * front, nosy=bell(x, .13) * bell(y - 6.93, .13) * ss(1.45, 1.62, z), ear=np.clip(fa('skin_ear', -1), 0, 1) * (x > .7), lid=ss(.20, .13, np.hypot(x - .31, (y - 7.285) * 1.3)) * front, inside=isin * (1 - (sock > 0)))
face = mesh('face', P, Q, clay if CLAY else skin(), uv=uv, attrs=AT); mo = face.modifiers.new('s', 'SUBSURF'); mo.levels = mo.render_levels = 1 if CLAY else 2
MC = fa('mouth_c', -1, 3); ME = fa('mouth_ear', -1); MP = pose(world(fa('mouth_p', -1, 3))); t = Tree('mouth'); teeth = t.attr('tooth'); gum = t.attr('gum'); sp = t.n('SeparateXYZ', {0: t.attr('spot', 'Vector')}); an = t.math('MULTIPLY', t.math('ARCTAN2', sp.outputs[0], t.math('SUBTRACT', sp.outputs[2], 1.08)), 7.6); gap = t.range(t.math('ABSOLUTE', t.math('SUBTRACT', t.math('FRACT', an), .5)),   .44, .50); c = t.mix(teeth, (.50, .14, .12), t.mix(gum, t.mix(gap, (.90, .86, .78), (.58, .45, .38)), (.50, .15, .13))); mm = t.end(t.n('BsdfPrincipled', {'Base Color': c, 'Roughness': .16, 'Subsurface Weight': .5, 'Subsurface Radius': (1, .5, .35), 'Subsurface Scale': .04}).outputs[0]); up = ME < .45; down_ = float(opt('teeth', .038)); MP[up] += TURN @ np.array([0, -.020, -down_])  # milk teeth just show under the lip
mo = mesh('mouth', MP, ia('mouth_q', -1, 4), clay if CLAY else mm, attrs=dict(spot=MC, tooth=(ME < .8).astype(float), gum=np.where(up, ss(6.722, 6.750, MC[:, 1]), ss(6.55, 6.52, MC[:, 1])))).modifiers.new('s', 'SUBSURF'); mo.levels = mo.render_levels = 1

# ---------- eyes: a white ball with a clear window, the iris a shallow bowl behind it, a wet edge along the lid
GAZE = Vector((float(opt('gx', -.36)), -1, float(opt('gz', .43)))).normalized()
def eyes():
    w = Tree('white'); ob = w.n('TexCoord').outputs['Object']; sep = w.n('SeparateXYZ', {0: ob}); rad = w.n('VectorMath', {0: w.n('CombineXYZ', {0: sep.outputs[0], 1: 0., 2: sep.outputs[2]}).outputs[0]}, operation='LENGTH').outputs['Value']; vein = w.range(w.n('TexNoise', {'Vector': ob, 'Scale': 13., 'Detail': 6, 'Distortion': 1.6}).outputs['Fac'], .56, .66); c = w.mix(w.math('MULTIPLY', vein, w.range(rad, .6, 1.0, 0, .55)), (.76, .72, .68), (.62, .20, .15)); c = w.mix(w.range(rad, .70, 1.05, 0, .55), c, (.66, .42, .36)); base = w.n('BsdfPrincipled', {'Base Color': c, 'Roughness': .12, 'IOR': 1.376, 'Subsurface Weight': .6, 'Subsurface Radius': (1, .6, .45), 'Subsurface Scale': .05, 'Coat Weight': 1., 'Coat Roughness': .03}); glass = w.n('BsdfRefraction', {'IOR': 1.336, 'Roughness': 0.}); gl = w.n('BsdfGlossy', {'Roughness': .012}); fr = w.n('Fresnel', {'IOR': 1.42}); cor = w.n('MixShader', {0: fr.outputs[0], 1: glass.outputs[0], 2: gl.outputs[0]}); lp = w.n('LightPath'); clear = w.n('MixShader', {0: w.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']), 1: cor.outputs[0], 2: w.n('BsdfTransparent').outputs[0]}); fwd = w.math('LESS_THAN', sep.outputs[1], 0.); lim = w.math('MULTIPLY', w.range(rad, .535, .46), fwd); sh = w.n('MixShader', {0: lim, 1: base.outputs[0], 2: clear.outputs[0]}); white = w.end(sh.outputs[0])
    i = Tree('iris'); ob = i.n('TexCoord').outputs['Object']; sep = i.n('SeparateXYZ', {0: ob}); rad = i.n('VectorMath', {0: i.n('CombineXYZ', {0: sep.outputs[0], 1: 0., 2: sep.outputs[2]}).outputs[0]}, operation='LENGTH').outputs['Value']; an = i.math('ARCTAN2', sep.outputs[2], sep.outputs[0]); q = i.math('DIVIDE', rad, .50); fib = lambda f, r, s: i.n('TexNoise', {'Vector': i.n('CombineXYZ', {0: i.math('MULTIPLY', i.math('COSINE', an), f), 1: i.math('MULTIPLY', i.math('SINE', an), f), 2: i.math('MULTIPLY', q, r)}).outputs[0], 'Scale': s, 'Detail': 5, 'Distortion': .35}).outputs['Fac']; f = i.math('ADD', i.math('MULTIPLY', fib(3.2, .9, 3.4), .6), i.math('MULTIPLY', fib(6., 1.3, 4.2), .4)); c = i.mix(i.range(f, .34, .66), (.030, .016, .008), (.17, .088, .034)); c = i.mix(i.math('MULTIPLY', i.range(q, .72, .44), i.range(f, .4, .62)), c, (.27, .125, .036)); c = i.mix(i.range(q, .78, .98, 0, .92), c, (.018, .013, .010)); c = i.mix(i.range(q, .44, .40), c, (.0012, .001, .001)); iris = i.end(i.n('BsdfPrincipled', {'Base Color': c, 'Roughness': .55, 'Specular IOR Level': .2, 'Normal': i.n('Bump', {'Strength': .5, 'Distance': .02, 'Height': f}).outputs[0]}).outputs[0])
    out = []
    for k, e in enumerate(J['eyes']):
        r = e['r'] * 10 * .990; cen = pose(world(e['c'])[None])[0]; bul = max(.004, (e['c'][2] - e['r'] - e['front']) * 9.2); g = GAZE.copy(); inward = .035 if cen[0] < pose(world([0, J['eyeY'], J['headZ']])[None])[0][0] else -.035; g.x += inward; g.normalize(); rot = g.to_track_quat('-Y', 'Z')
        n, m = 96, 128; a = np.linspace(0, math.pi, n + 1); q = np.clip(a / .56, 0, 1); R = 1 + bul / r * (1 - q * q) ** 1.5; b = np.arange(m) / m * 2 * math.pi; V = np.stack([np.outer(np.sin(a) * R, np.cos(b)), -np.outer(np.cos(a) * R, np.ones(m)), np.outer(np.sin(a) * R, np.sin(b))], -1).reshape(-1, 3); ii, jj = np.meshgrid(np.arange(n), np.arange(m), indexing='ij'); v = lambda i, j: i * m + j % m; FQ = np.stack([v(ii, jj), v(ii, jj + 1), v(ii + 1, jj + 1), v(ii + 1, jj)], -1).reshape(-1, 4)
        o = mesh(f'ball{k}', V, FQ, clay if CLAY else white); o.matrix_world = Matrix.Translation(Vector(cen)) @ rot.to_matrix().to_4x4() @ Matrix.Scale(r, 4)
        rr = np.concatenate([np.linspace(0, .578, 37), [.590, .602, .610]]); dep = np.concatenate([-.788 - .020 * (np.linspace(0, 1, 37)) ** 2, [-.78, -.66, -.35]])  # behind its rim it turns back into the ball, so that nothing blue shines past it
        V2 = np.stack([np.outer(rr, np.cos(b)), np.outer(dep, np.ones(m)), np.outer(rr, np.sin(b))], -1).reshape(-1, 3); ii, jj = np.meshgrid(np.arange(39), np.arange(m), indexing='ij'); FQ = np.stack([v(ii, jj), v(ii, jj + 1), v(ii + 1, jj + 1), v(ii + 1, jj)], -1).reshape(-1, 4)
        if not CLAY: o = mesh(f'iris{k}', V2, FQ, iris); o.matrix_world = Matrix.Translation(Vector(cen)) @ rot.to_matrix().to_4x4() @ Matrix.Scale(r, 4)
        out.append((cen, r, g))
    return out
E3 = eyes(); FACE = (E3[0][0] + E3[1][0]) / 2
def tears():  # the film of water that stands between ball and lower lid
    import bmesh; from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(face, dg); G = Tree('water'); lp = G.n('LightPath'); g = G.n('BsdfPrincipled', {'Base Color': (1, 1, 1, 1), 'Roughness': .02, 'IOR': 1.336, 'Transmission Weight': 1.}); mat = G.end(G.n('MixShader', {0: lp.outputs['Is Shadow Ray'], 1: g.outputs[0], 2: G.n('BsdfTransparent').outputs[0]}).outputs[0]); L = []
    fw = Vector(TURN @ np.array([0, -1, 0])); up = Vector(TURN @ np.array([0, 0, 1])); sd = fw.cross(up)
    for cen, r, _ in E3:
        c = Vector(cen); pts = []
        for a in np.linspace(math.radians(200), math.radians(340), 60):  # from the middle of the ball outwards until the lid stands in the way
            for th in np.linspace(.12, 1.3, 240):
                d = (fw * math.cos(th) + (sd * math.cos(a) + up * math.sin(a)) * math.sin(th)).normalized(); h = bv.ray_cast(c + d * r * 1.004, d, .12)
                if h[0] is not None: pts.append(c + d * (r * 1.012)); break
        if len(pts) > 8: q = np.array(pts); q = np.stack([np.convolve(np.pad(q[:, i], 3, 'edge'), np.ones(7) / 7, 'valid') for i in range(3)], -1); L.append(np.stack([np.interp(np.linspace(0, len(q) - 1, 40), np.arange(len(q)), q[:, i]) for i in range(3)], -1))
    if L: curves('tears', np.array(L), .0062, mat, tip=1.)
if not CLAY: bpy.context.view_layer.update(); tears()

# ---------- lashes, brows, hair
def smooth_curves(P, k):  # Catmull-Rom through the points
    n = P.shape[1]; t = np.linspace(0, n - 1, k); i = np.clip(t.astype(int), 0, n - 2); f = (t - i)[None, :, None]; g = lambda j: P[:, np.clip(j, 0, n - 1)]; a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)
lash = pose(world(fa('lash', -1, 4, 3))); brow = pose(world(fa('brows', -1, 4, 3))); HP = pose(world(fa('hair', -1, J['hairK'], 3)))
if not CLAY:
    dark = hairmat('lashes', (.018, .011, .008), (.040, .024, .016), .35); curves('lashes', smooth_curves(lash, 9), .0024, dark, tip=.08); curves('brows', smooth_curves(brow, 7), .0009, hairmat('brows', (.020, .011, .007), (.060, .032, .018), .4), tip=.10)
    curves('hair', smooth_curves(HP, 40), .0009 + .0008 * rng.random(len(HP)), hairmat('hair', (.013, .0062, .0030), (.082, .039, .0165), .34), tip=.35)
    # down: short clear hairs over cheek, lip and temple
    me = face.data; tri = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); keep = (front[tri].min(1) > .1) & (isin[tri].max(1) < .5) & (AT['lips'][tri].max(1) < .05) & (AT['lid'][tri].max(1) < .3); tri = tri[keep]; e1, e2 = P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]; nn = np.cross(e1, e2); ar = np.linalg.norm(nn, axis=1); nn /= ar[:, None] + 1e-12; pick = rng.choice(len(tri), 8000, p=ar / ar.sum()); u, v = rng.random((2, 8000)); fl = u + v > 1; u[fl], v[fl] = 1 - u[fl], 1 - v[fl]; b = P[tri[pick, 0]] + e1[pick] * u[:, None] + e2[pick] * v[:, None]; nn = nn[pick]; nn *= np.sign(np.einsum('ij,ij->i', nn, b - (FACE + [0, .8, 0])))[:, None]; L = (.007 + .008 * rng.random(8000))[:, None]; dn = np.array([0, 0, -1.]) + rng.normal(0, .35, (8000, 3)); down = np.stack([b, b + nn * L * .45 + dn * L * .25, b + nn * L * .65 + dn * L * .85], 1); curves('down', down, .00045, hairmat('down', (.75, .55, .38), (.85, .68, .50), .4), tip=.2)

# ---------- wool
def fuzz(P, F, n, L, curl, seed):
    e1, e2 = P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]; nn = np.cross(e1, e2); a = np.linalg.norm(nn, axis=1); nn /= a[:, None] + 1e-12; g = np.random.default_rng(seed); k = g.choice(len(F), n, p=a / a.sum()); u, v = g.random((2, n)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; q = P[F[k, 0]] + e1[k] * u[:, None] + e2[k] * v[:, None]; d = nn[k] * .5 + g.normal(0, .8, (n, 3)); pts = [q - nn[k] * .01]; l = (L * (.4 + .9 * g.random(n)))[:, None]
    for _ in range(6): d = d / np.linalg.norm(d, axis=1, keepdims=True); pts.append(pts[-1] + d * l / 6); d = d + g.normal(0, curl, (n, 3)) + nn[k] * .10
    return np.stack(pts, 1)
CP, CF = world(fa('coat_p', -1, 3)), ia('coat_t', -1, 3); SP, SF = world(fa('shirt_p', -1, 3)), ia('shirt_t', -1, 3); mesh('shirt', SP, SF, clay if CLAY else plain('shirt', (.03, .06, .06), .9))
t = Tree('coat'); ob = t.n('TexCoord').outputs['Object']; n1 = t.n('TexNoise', {'Vector': ob, 'Scale': 22., 'Detail': 6, 'Roughness': .7}).outputs['Fac']; cc = t.mix(t.range(n1, .3, .7), (.24, .115, .022), (.56, .31, .075)); coat = t.end(t.n('BsdfPrincipled', {'Base Color': cc, 'Roughness': .95, 'Sheen Weight': .6, 'Sheen Tint': (.9, .62, .3, 1), 'Normal': t.n('Bump', {'Strength': .8, 'Distance': .05, 'Height': n1}).outputs[0]}).outputs[0]); mesh('coat', CP, CF, clay if CLAY else coat)
leg = world(fa('scarf', -1, 5, 3)); GREEN, GREEN2 = (.012, .060, .034), (.050, .190, .110)
if CLAY: curves('scarf', smooth_curves(leg, 9), .020, clay, tip=1.)
else:
    hi = CP[CF].mean(1); near = CF[(hi[:, 2] > PIV[2] - 3.2) & (hi[:, 1] < 1.2)]; curves('coatfuzz', fuzz(CP, near, 240000, .060, .55, 3), .0011, wool('coatwool', (.30, .15, .03), (.78, .47, .15)), tip=.5)
    k, fib = 12, 20; c = smooth_curves(leg, k); tan = np.gradient(c, axis=1); tan /= np.linalg.norm(tan, axis=2, keepdims=True); ref = np.array([.31, .52, .80]); a = np.cross(tan, ref); a /= np.linalg.norm(a, axis=2, keepdims=True); b = np.cross(tan, a); n = len(c); curves('core', c, .0140, wool('core', tuple(v * .6 for v in GREEN), GREEN, .1), tip=1.)
    ph = rng.random((n, fib)) * 6.283; rad = .0205 * np.sqrt(.45 + .75 * rng.random((n, fib))); tw = np.linspace(0, 1, k) * 5.2; out = []
    for j in range(fib): an = ph[:, j:j + 1] + tw[None] + .35 * np.sin(ph[:, j:j + 1] * 3 + tw[None] * 2); w = rad[:, j:j + 1] * (1 + .18 * np.sin(ph[:, j:j + 1] * 5 + tw[None] * 3)); out.append(c + a * (np.cos(an) * w)[..., None] + b * (np.sin(an) * w)[..., None])
    curves('yarn', np.concatenate(out), .0030, wool('yarn', GREEN, GREEN2, .25), tip=1.); m = 90000; i = rng.integers(0, n, m); s = c[i, rng.integers(2, k - 2, m)]; cen = np.array([PIV[0], PIV[1], 0]); o = s - cen; o[:, 2] = 0; o /= np.linalg.norm(o, axis=1, keepdims=True); d = o * .7 + rng.normal(0, .8, (m, 3)); pts = [s]; l = (.045 + .11 * rng.random(m) ** 2)[:, None]
    for _ in range(7): d = d / np.linalg.norm(d, axis=1, keepdims=True); pts.append(pts[-1] + d * l / 7); d = d + rng.normal(0, .5, (m, 3)) + o * .05
    curves('fluff', np.stack(pts, 1), .0008, wool('fluffy', GREEN2, (.16, .42, .28), .4), tip=.4)

# ---------- the car behind her, the light of the shot, the lens
Z = FACE[2]; wall = Tree('wall'); ob = wall.n('TexCoord').outputs['Object']; mp = wall.n('Mapping', {'Vector': ob, 'Scale': (.02, 1, .5)}); wv = wall.n('TexNoise', {'Vector': mp.outputs[0], 'Scale': 2., 'Detail': 3}).outputs['Fac']; wc = wall.mix(wall.range(wv, .3, .7), (.026, .024, .023), (.046, .041, .037)); wallm = wall.end(wall.n('BsdfPrincipled', {'Base Color': wc, 'Roughness': .42}).outputs[0])
def slab(name, x0, x1, y, z0, z1, mat): return mesh(name, np.array([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], float), [[0, 1, 2, 3]], mat, smooth=False)
slab('wall', -30, 30, 3.2, Z - 12, Z + 12, clay if CLAY else wallm)
if not CLAY:
    slab('joint', -30, 30, 3.19, Z + .52, Z + .535, plain('joint', (.004, .004, .004))); slab('rail', -30, 30, 3.17, Z + 2.55, Z + 2.68, plain('rail', (.30, .19, .10), .3)); blue = plain('seat', (.012, .042, .22), .4)
    for q in range(-2, 3): slab(f'seat{q}', q * 4.75 - 2.33, q * 4.75 + 2.33, 1.85, Z - 9, Z - 1.72, blue)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.60, .54, .48, 1); w.node_tree.nodes['Background'].inputs[1].default_value = float(opt('sky', .16))
else: w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .25
def area(name, at, size, power, col, to=None):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col; o = link(bpy.data.objects.new(name, l)); o.location = Vector(FACE) + Vector(at); o.rotation_euler = ((Vector(to) if to else Vector(FACE)) - o.location).to_track_quat('-Z', 'Y').to_euler(); return o
K = float(opt('key', 1)); area('key', (-7.5, -8.5, 7.0), (3.0, 2.6), 2500 * K, (1., .80, .60)); area('fill', (9, -11, 0), (9, 9), 300 * K, (1., .84, .70)); area('rim', (5.5, 2.6, 6.5), (3, 5), 1000 * K, (.86, .90, 1.)); area('warm', (6, 1.0, 5.0), (2, 2), 420 * K, (1., .48, .18), (Vector(FACE) + Vector((5.5, 3.2, 2.6))))
cam = bpy.data.cameras.new('cam'); co = link(bpy.data.objects.new('cam', cam)); sc.camera = co; MM = float(opt('mm', 68)); cam.lens = MM; cam.sensor_width = 36; at = Vector(FACE) + Vector((float(opt('cx', 1.0)), 0, float(opt('cz', -.62)))); co.location = at + Vector((.35, -13.2, 1.1)); co.rotation_euler = (at - co.location).to_track_quat('-Z', 'Y').to_euler(); ax = co.rotation_euler.to_matrix() @ Vector((0, 0, -1)); cam.dof.use_dof = not CLAY; cam.dof.focus_distance = (Vector(FACE) - co.location).dot(ax) - .15; cam.dof.aperture_fstop = float(opt('f', 4)) / 10  # ten times life size

r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
cy.device = 'GPU'; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .012; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 10; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 6; cy.caustics_refractive = cy.caustics_reflective = False; bpy.data.scenes[0].cycles_curves.shape = 'THICK' if '--thick' in A else 'RIBBONS'
r.resolution_x, r.resolution_y = W, H; r.image_settings.file_format = 'PNG'; r.filepath = OUT; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(opt('ev', 0))
if '--crop' in A: r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = map(float, opt('crop', '').split(','))
print('built', round(time.time() - T0, 1), 's'); t1 = time.time(); bpy.ops.render.render(write_still=True); print('drawn', round(time.time() - t1, 1), 's', OUT)
