"""Passengers: figures of the Microsoft Rocketbox library (MIT, Copyright (c) 2020 Microsoft) with their own walk and rest. Their colours are laid on again here as cloth, skin and hair.
The skeletons come from a folder of GLB files (ROCKETBOX), the pictures from the library itself, in work/arrivals/people/<name>/*.tga."""
import os
import random
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

from place import WORK, Nodes, link, picture

GLB = Path(os.environ.get('ROCKETBOX', WORK / 'rocketbox'))
TEX = WORK / 'people'
KEPT = {}


def dress(m, folder, part, dark=1.):
    n = Nodes(m)
    im = lambda f, data=False: n('TexImage', image=picture(folder / f, data))
    colour = im(f'{part}_color.tga')
    if part == 'opacity':
        b = n('BsdfPrincipled', Base_Color=n.mix(1., colour.outputs[0], (.8 * dark, .78 * dark, .76 * dark, 1), 'MULTIPLY'), Roughness=.45, Alpha=colour.outputs[1])
        n.done(b.outputs[0])
        return
    b = n('BsdfPrincipled', Base_Color=n.mix(1., colour.outputs[0], (dark, dark, dark, 1), 'MULTIPLY'))
    shine = n('SeparateColor', I0=im(f'{part}_specular.tga', True).outputs[0]).outputs[0]
    n.put(b, 'Roughness', n('MapRange', Value=shine, From_Max=.6, To_Min=.88 if part == 'body' else .62, To_Max=.45 if part == 'body' else .36).outputs[0])
    bump = n('NormalMap', Color=im(f'{part}_normal.tga', True).outputs[0], Strength=1.)
    n.put(b, 'Normal', bump.outputs[0])
    if part == 'body':
        b.inputs['Sheen Weight'].default_value, b.inputs['Sheen Roughness'].default_value = .25, .5
    else:
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = .18, .006
        b.inputs['Subsurface Radius'].default_value = (1., .32, .16)
    n.done(b.outputs[0])


def load(name):
    """One figure with its skeleton and its motions, kept outside the scene."""
    if name in KEPT:
        return KEPT[name]
    before = set(bpy.data.objects), set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=str(GLB / name / 'lod0.glb'))
    new = [o for o in bpy.data.objects if o not in before[0]]
    clips = {a.name.split('_')[0].split('.')[0]: a for a in bpy.data.actions if a not in before[1]}
    body = [o for o in new if o.type == 'MESH' and len(o.data.polygons) > 500 or o.type == 'MESH' and o.find_armature()]
    rig = next(o for o in new if o.type == 'ARMATURE')
    for o in body:
        for s in o.material_slots:
            part = next(p for p in ('body', 'head', 'opacity') if p in s.material.name)
            s.material = s.material.copy()
            dress(s.material, TEX / name, part)
        for f in o.data.polygons:
            f.use_smooth = True
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
    KEPT[name] = rig, [o for o in body if o.find_armature() == rig or o.parent == rig], clips, [o for o in new if o.type == 'EMPTY']
    return KEPT[name]


def person(name, at, yaw, clip='idle', phase=0., pace=1., walk=None, frames=(0, 120), fps=24):
    """Stands somebody at a place. yaw: radians, 0 looks to -y. walk: metres per second in that direction; the steps of the motion fit it."""
    rig0, body0, clips, _ = load(name)
    rig = rig0.copy()
    rig.data = rig0.data
    link(rig, 'People')
    for o in body0:
        c = o.copy()
        link(c, 'People')
        c.parent = rig
        for m in c.modifiers:
            if m.type == 'ARMATURE':
                m.object = rig
    action = clips[clip]
    rig.animation_data_clear()
    a = rig.animation_data_create()
    t = a.nla_tracks.new()
    first, last = action.frame_range
    s = t.strips.new(clip, int(frames[0]) - 200, action)
    if action.slots:
        s.action_slot = action.slots[0]
    length = last - first
    s.action_frame_start, s.action_frame_end = first, last
    s.scale, s.repeat = pace, (frames[1] - frames[0] + 420) / max(length * pace, 1)
    s.frame_start = frames[0] - 200 - phase * length * pace
    d = Vector((-1 * __import__('math').sin(-yaw), -1 * __import__('math').cos(yaw), 0))
    hold = bpy.data.objects.new(f'{name} place', None)
    link(hold, 'People')
    rig.parent = hold
    hold.rotation_euler = (0, 0, yaw)
    if walk:
        for f in (frames[0] - 30, frames[1] + 30):
            hold.location = Vector(at) + d * walk * f / fps
            hold.keyframe_insert('location', frame=f)
    else:
        hold.location = at
    return hold
