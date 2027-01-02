"""Camera, render settings and the run over the frames. Pictures are kept as EXR with the distance beside them; grade.py makes them look like film."""
import json
import math
import sys
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

FPS = 24
MIST = 30000.


def setup(size=(1920, 1080), samples=96, threshold=.02, apart=True):
    """apart: leave the sky out and keep the cover of every pixel, so that grade.py can lay haze and sky exactly. Not behind much glass: there the cover is noisy."""
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'
    p.get_devices()
    for d in p.devices:
        d.use = d.type == 'METAL'
    c = s.cycles
    c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = 'GPU', samples, True, threshold
    c.use_denoising, c.denoiser, c.denoising_prefilter, c.denoising_quality, c.denoising_use_gpu = True, 'OPENIMAGEDENOISE', 'ACCURATE', 'HIGH', True
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces, c.volume_bounces = 7, 3, 4, 4, 32, 1
    c.sample_clamp_indirect, c.caustics_reflective, c.caustics_refractive = 6., False, False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = *size, 100
    s.render.fps = FPS
    s.render.use_motion_blur, s.render.motion_blur_shutter = True, .5
    s.render.use_persistent_data = True
    s.render.film_transparent = apart
    v = s.view_layers[0]
    v.use_pass_mist = True
    s.world.mist_settings.start, s.world.mist_settings.depth, s.world.mist_settings.falloff = 0, MIST, 'LINEAR'
    i = s.render.image_settings
    i.media_type = 'MULTI_LAYER_IMAGE' if hasattr(i, 'media_type') else None
    i.file_format, i.color_depth, i.exr_codec = 'OPEN_EXR_MULTILAYER', '16', 'DWAA'
    return s


def camera(name, lens=35., stop=None, sensor=36.):
    c = bpy.data.cameras.new(name)
    c.lens, c.sensor_width, c.clip_start, c.clip_end = lens, sensor, .05, 90000
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_mode = 'QUATERNION'
    if stop:
        c.dof.use_dof, c.dof.aperture_fstop, c.dof.aperture_blades = True, stop, 9
    return o


def ease(t, a=0., b=1.):
    t = np.clip((t - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def shake(t, seed, amount):
    """The small unrest of a hand or a drone: a few slow waves."""
    r = np.random.default_rng(seed)
    f, p, a = r.uniform(.25, 1.9, 7), r.uniform(0, 7, 7), r.uniform(.3, 1, 7)
    return amount * sum(k / (1 + q) * math.sin(2 * math.pi * q * t + o) for q, o, k in zip(f, p, a))


def aim(cam, eye, at, frame, focus=None, lens=None, unrest=0., seed=1, roll=0.):
    t = frame / FPS
    eye, at = Vector(eye), Vector(at)
    q = (at - eye).to_track_quat('-Z', 'Y')
    if unrest or roll:
        from mathutils import Euler
        q = q @ Euler((shake(t, seed, unrest), shake(t, seed + 9, unrest), shake(t, seed + 5, unrest * .6) + roll)).to_quaternion()
    if cam.get('q') is not None and q.dot(cam['q']) < 0:
        q.negate()
    cam['q'] = q[:]
    cam.location, cam.rotation_quaternion = eye, q
    cam.keyframe_insert('location', frame=frame)
    cam.keyframe_insert('rotation_quaternion', frame=frame)
    if focus is not None:
        cam.data.dof.focus_distance = focus
        cam.data.dof.keyframe_insert('focus_distance', frame=frame)
    if lens is not None:
        cam.data.lens = lens
        cam.data.keyframe_insert('lens', frame=frame)


def straight():
    """Movement between two frames is a straight line, so that blur runs the right way."""
    for a in bpy.data.actions:
        for layer in a.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for c in bag.fcurves:
                        for k in c.keyframe_points:
                            k.interpolation = 'LINEAR'


def run(cam, frames, out, again=False, only_places=False):
    """only_places: writes where camera and train are, for the sound, and draws nothing."""
    s = bpy.context.scene
    s.camera = cam
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    straight()
    took = []
    for f in frames:
        name = out / f'{f:04d}.exr'
        half = s.render.motion_blur_shutter / 2
        seen = []
        for g in np.linspace(f - half, f + half, 7):
            s.frame_set(int(np.floor(g)), subframe=float(g - np.floor(g)))
            e = cam.evaluated_get(bpy.context.evaluated_depsgraph_get())
            seen.append([[list(r) for r in e.matrix_world], e.data.lens])
        s.frame_set(f)
        cars = [[list(o.matrix_world.translation), [o.matrix_world[i][1] for i in range(3)]] for o in sorted((o for o in bpy.data.objects if o.name.startswith('car ')), key=lambda o: (len(o.name), o.name))]
        (out / f'{f:04d}.json').write_text(json.dumps({'cars': cars, 'seen': seen, 'sensor': cam.data.sensor_width, 'mist': MIST, 'sun': list(s.get('sun', (0, 0, 1))), 'sky': list(s.get('sky', (0, 1)))}))
        if only_places or name.exists() and not again:
            continue
        t = time.time()
        s.render.filepath = str(name)
        bpy.ops.render.render(write_still=True)
        took.append(time.time() - t)
        print(f'FRAME {f} {took[-1]:.1f} s', flush=True)
    if took:
        print(f'DONE {len(took)} frames, first {took[0]:.1f} s, then {np.mean(took[1:] or took):.1f} s each', flush=True)


def arguments():
    """shot out frames [--size 1280x720] [--spp 64]; frames: 24 or 1-96 or 1-96/8"""
    a = sys.argv[sys.argv.index('--') + 1:]
    opt = {a[i][2:]: a[i + 1] for i in range(len(a) - 1) if a[i].startswith('--')}
    shot, out, span = a[:3]
    step = 1
    if '/' in span:
        span, step = span.split('/')
    lo, hi = (span.split('-') + [span])[:2]
    size = tuple(int(q) for q in opt.get('size', '1920x1080').split('x'))
    return shot, out, range(int(lo), int(hi) + 1, int(step)), size, int(opt.get('spp', 96)), opt
