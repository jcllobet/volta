"""Takes the head out of a Rocketbox character (Microsoft Rocketbox avatar library, MIT licence) for santa_bake.py.
Run: blender -b --factory-startup --python tools/film/santa_head.py -- Male_Adult_03.fbx head.npz
"""
import sys
import bpy
import numpy as np

source, out = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.fbx_import(filepath=source)
body = next(o for o in bpy.data.objects if o.type == "MESH")
bones = next(o for o in bpy.data.objects if o.type == "ARMATURE")
slot = next(i for i, s in enumerate(body.material_slots) if s.material.name.split(".")[0].endswith("_head"))
mesh, faces, uvs = body.data, [], []
uv = mesh.uv_layers.active.data
for p in mesh.polygons:
    if p.material_index == slot:
        v, l = list(p.vertices), list(p.loop_indices)
        for i in range(1, len(v) - 1):
            faces.append([v[0], v[i], v[i + 1]])
            uvs.append([uv[l[j]].uv[:] for j in (0, i, i + 1)])
names = [g.name for g in body.vertex_groups]
weights = np.zeros((len(mesh.vertices), len(names)), np.float32)
for v in mesh.vertices:
    for g in v.groups:
        weights[v.index, g.group] = g.weight
at = {b.name: (bones.matrix_world @ b.head_local)[:] for b in bones.data.bones}
np.savez(out, points=np.array([(body.matrix_world @ v.co)[:] for v in mesh.vertices]), faces=np.array(faces), uvs=np.array(uvs), weights=weights,
         bones=np.array(names), at=np.array([at.get(n, (0, 0, 0)) for n in names]))
