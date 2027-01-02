"""The materials of the trains for Cycles. The pieces name their material; here it gets its look. Dust gathers low on a car and on its nose, in streaks, by the place on the car and not by a picture."""
import bpy


def srgb(h):
    c = [(h >> k & 255) / 255 for k in (16, 8, 0)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


LACQUER = {
    'white': (0xe6e2d8, .30, 0, .8, 1), 'silver': (0x8896a6, .34, .65, .6, .55), 'grey': (0x737b83, .32, .45, .7, 1), 'purple': (0x7a1457, .28, 0, .8, 1),
    'orange': (0xf26200, .28, 0, .8, .8), 'red': (0xc2151c, .28, 0, .8, 1), 'pearl': (0xefeeea, .30, 0, .8, 1), 'graphite': (0x2c3034, .36, .2, .5, 1), 'black_gloss': (0x0b0c0e, .10, 0, .9, .5),
    'frit': (0x060708, .07, 0, .6, .15), 'under': (0x5d5b56, .62, 0, 0, 2.2), 'roof_box': (0x6d757c, .55, .2, 0, 1.2), 'mint': (0x74b62e, .3, 0, .7, .6)}
PLAIN = {
    'rubber': (0x131415, .62, 0), 'gap': (0x08090a, .8, 0), 'bellows': (0x23272a, .7, 0), 'under_dark': (0x1b1815, .9, 0), 'bogie': (0x2f2a25, .72, .1), 'iron': (0x3b2f27, .68, .5), 'steel': (0x77736d, .42, .9),
    'steel_bright': (0xc9c6c0, .16, 1), 'damper': (0x56585a, .45, .3), 'cable': (0x101112, .5, 0), 'insulator': (0x6b3a2a, .28, 0), 'panto': (0x4a4e52, .42, .6), 'carbon': (0x121212, .55, 0), 'mesh': (0x34393d, .6, .6),
    'chrome': (0xd2d4d6, .12, 1), 'lamp_bowl': (0xf0f0ee, .07, 1), 'lamp_house': (0x8f9294, .38, .3), 'black': (0x141517, .38, 0), 'floor': (0x3d4247, .55, 0), 'lining': (0xc9c6bd, .6, 0), 'seat': (0x2b3f63, .85, 0),
    'seat_club': (0x5b3a2a, .6, 0), 'seat_dark': (0x17191c, .7, 0), 'headrest': (0xb9b2a4, .8, 0), 'rack': (0x9aa0a4, .35, .5), 'desk': (0x63686c, .55, 0), 'cab_wall': (0x6f6a62, .7, 0), 'seat_fgc': (0xc4560c, .6, 0), 'seat_civia': (0x4f5a66, .8, 0), 'mark_grey': (0x50565c, .4, .2), 'mark_dark': (0x23262a, .45, 0),
    'yellow': (0xe8b308, .4, 0), 'sign_red': (0xc01818, .5, 0), 'lens_red': (0xb01414, .25, 0), 'decal_white': (0xf2f1ed, .35, 0)}
LIGHT = {
    'lamp_main': ((1, .80, .52), 260), 'lamp_main_glow': ((1, .76, .46), 16), 'lamp_side': ((1, .80, .52), 60), 'lamp_side_glow': ((1, .76, .46), 4), 'lamp_top': ((1, .80, .52), 260), 'lamp_top_glow': ((1, .76, .46), 16),
    'lamp_white': ((1, .95, .86), 200), 'lamp_white_glow': ((1, .94, .84), 12), 'lamp_blade': ((.93, .97, 1), 60), 'strip': ((1, .90, .74), 9), 'led_green': ((.1, 1, .25), 5), 'led_red': ((1, .05, .03), 4), 'led_amber': ((1, .38, .03), 7), 'screen': ((.25, .5, .7), .7), 'lamp_off': ((1, 1, 1), 0)}
PANES = {'glass_side': (.30, .33, .32), 'glass_cab': (.58, .62, .60), 'glass_lamp': (.93, .94, .95), 'glass_clear': (.72, .76, .74)}


def nodes(m):
    t = m.node_tree
    t.nodes.clear()
    out = t.nodes.new('ShaderNodeOutputMaterial')
    return t, out


def weather():
    """Node group: a colour and how dusty it is, in; the dusty colour and how much dust lies there, out."""
    g = bpy.data.node_groups.get('Weather')
    if g:
        return g
    g = bpy.data.node_groups.new('Weather', 'ShaderNodeTree')
    for n, kind, way in (('Color', 'NodeSocketColor', 'INPUT'), ('Amount', 'NodeSocketFloat', 'INPUT'), ('Color', 'NodeSocketColor', 'OUTPUT'), ('Dust', 'NodeSocketFloat', 'OUTPUT')):
        g.interface.new_socket(n, in_out=way, socket_type=kind)
    N, L = g.nodes, g.links
    a, z = N.new('NodeGroupInput'), N.new('NodeGroupOutput')
    place = N.new('ShaderNodeTexCoord')
    xyz = N.new('ShaderNodeSeparateXYZ')
    L.new(place.outputs['Object'], xyz.inputs[0])

    def math(op, *v, clamp=False):
        n = N.new('ShaderNodeMath')
        n.operation, n.use_clamp = op, clamp
        for i, q in enumerate(v):
            if isinstance(q, (int, float)):
                n.inputs[i].default_value = q
            else:
                L.new(q, n.inputs[i])
        return n.outputs[0]

    def noise(scale, detail, stretch):
        q = N.new('ShaderNodeMapping')
        q.inputs['Scale'].default_value = stretch
        L.new(place.outputs['Object'], q.inputs['Vector'])
        n = N.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, detail
        L.new(q.outputs[0], n.inputs['Vector'])
        return n.outputs['Fac']

    height = xyz.outputs['Z']
    low = math('MULTIPLY', math('SUBTRACT', 1.55, height), 1.0, clamp=True)
    low = math('POWER', low, 1.6)
    streak = math('MULTIPLY', math('SUBTRACT', noise(3.0, 6, (2.2, 2.2, .16)), .36), 2.6, clamp=True)
    cloud = math('MULTIPLY', math('SUBTRACT', noise(1.1, 7, (1, 1, 1)), .32), 2.0, clamp=True)
    top = math('MULTIPLY', math('SUBTRACT', height, 3.15), 1.6, clamp=True)
    ahead = math('MULTIPLY', math('ADD', xyz.outputs['Y'], 1.7), .5, clamp=True)
    speck = N.new('ShaderNodeTexVoronoi')
    speck.inputs['Scale'].default_value = 55
    L.new(place.outputs['Object'], speck.inputs['Vector'])
    tone = N.new('ShaderNodeSeparateColor')
    L.new(speck.outputs['Color'], tone.inputs[0])
    dots = math('MULTIPLY', math('MULTIPLY', math('LESS_THAN', speck.outputs['Distance'], math('MULTIPLY', tone.outputs[1], .30)), math('GREATER_THAN', tone.outputs[0], .80)), ahead)
    total = math('ADD', math('MULTIPLY', low, math('ADD', math('MULTIPLY', streak, .55), .25)), math('MULTIPLY', math('MULTIPLY', cloud, streak), .13))
    total = math('ADD', total, math('MULTIPLY', math('MULTIPLY', top, cloud), .28))
    total = math('ADD', total, math('MULTIPLY', dots, .42))
    total = math('MULTIPLY', total, a.outputs['Amount'], clamp=True)
    total = math('MINIMUM', total, .86)
    mix = N.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    L.new(total, mix.inputs['Factor'])
    L.new(a.outputs['Color'], mix.inputs['A'])
    mix.inputs['B'].default_value = (.115, .088, .064, 1)
    L.new(mix.outputs['Result'], z.inputs['Color'])
    L.new(total, z.inputs['Dust'])
    return g


def lacquer(m, colour, rough, metal, coat, dust):
    t, out = nodes(m)
    b = t.nodes.new('ShaderNodeBsdfPrincipled')
    w = t.nodes.new('ShaderNodeGroup')
    w.node_tree = weather()
    w.inputs['Color'].default_value = (*srgb(colour), 1)
    w.inputs['Amount'].default_value = dust
    t.links.new(w.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = metal
    for name, clean, dirty in (('Roughness', rough, .85), ('Coat Weight', coat, 0), ('Coat Roughness', .035, .5)):
        r = t.nodes.new('ShaderNodeMapRange')
        r.inputs['To Min'].default_value, r.inputs['To Max'].default_value, r.inputs['From Max'].default_value = clean, dirty, .7
        t.links.new(w.outputs['Dust'], r.inputs['Value'])
        t.links.new(r.outputs[0], b.inputs[name])
    wave = t.nodes.new('ShaderNodeTexNoise')
    wave.inputs['Scale'].default_value, wave.inputs['Detail'].default_value = 1.7, 1
    place = t.nodes.new('ShaderNodeTexCoord')
    t.links.new(place.outputs['Object'], wave.inputs['Vector'])
    bump = t.nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value, bump.inputs['Strength'].default_value = .0022, .7
    t.links.new(wave.outputs['Fac'], bump.inputs['Height'])
    t.links.new(bump.outputs[0], b.inputs['Normal'])
    t.links.new(bump.outputs[0], b.inputs['Coat Normal'])
    t.links.new(b.outputs[0], out.inputs[0])


def pane(m, tint):
    """A thin pane: it lets light through with a tint and mirrors more the flatter one looks at it. Nothing is bent, so it stays free of noise."""
    t, out = nodes(m)
    clear, shine, mix, f = (t.nodes.new('ShaderNode' + n) for n in ('BsdfTransparent', 'BsdfGlossy', 'MixShader', 'Fresnel'))
    clear.inputs[0].default_value = (*tint, 1)
    shine.inputs['Roughness'].default_value = .0
    shine.inputs['Color'].default_value = (1, 1, 1, 1)
    f.inputs['IOR'].default_value = 1.62
    wave, bump, place = t.nodes.new('ShaderNodeTexNoise'), t.nodes.new('ShaderNodeBump'), t.nodes.new('ShaderNodeTexCoord')
    wave.inputs['Scale'].default_value, wave.inputs['Detail'].default_value = .9, 0
    bump.inputs['Distance'].default_value, bump.inputs['Strength'].default_value = .006, .5
    t.links.new(place.outputs['Object'], wave.inputs['Vector'])
    t.links.new(wave.outputs['Fac'], bump.inputs['Height'])
    t.links.new(bump.outputs[0], shine.inputs['Normal'])
    t.links.new(f.outputs[0], mix.inputs[0])
    t.links.new(clear.outputs[0], mix.inputs[1])
    t.links.new(shine.outputs[0], mix.inputs[2])
    t.links.new(mix.outputs[0], out.inputs[0])


def paint(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    if name in LACQUER:
        lacquer(m, *LACQUER[name])
    elif name in PANES:
        pane(m, PANES[name])
    elif name in LIGHT:
        t, out = nodes(m)
        e = t.nodes.new('ShaderNodeEmission')
        e.inputs[0].default_value, e.inputs[1].default_value = (*LIGHT[name][0], 1), LIGHT[name][1]
        t.links.new(e.outputs[0], out.inputs[0])
    else:
        c, rough, metal = PLAIN.get(name, (0x808080, .5, 0))
        t, out = nodes(m)
        b = t.nodes.new('ShaderNodeBsdfPrincipled')
        b.inputs['Base Color'].default_value = (*srgb(c), 1)
        b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
        t.links.new(b.outputs[0], out.inputs[0])
        if name in ('bogie', 'iron', 'under_dark', 'damper'):
            n, r, mix = t.nodes.new('ShaderNodeTexNoise'), t.nodes.new('ShaderNodeMapRange'), t.nodes.new('ShaderNodeMix')
            n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 5, 8
            r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .35, .7
            mix.data_type = 'RGBA'
            mix.inputs['A'].default_value, mix.inputs['B'].default_value = (*srgb(c), 1), (.14, .088, .052, 1)
            t.links.new(n.outputs['Fac'], r.inputs['Value'])
            t.links.new(r.outputs[0], mix.inputs['Factor'])
            t.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m
