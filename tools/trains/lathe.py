"""Collecting the pieces of a train and handing them to Blender. Points are (x right, y up, z back); Blender gets (x, -z, y), the front of the train towards +y."""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'cars' / 'own'))
from body_make import box_line, crease, drawn, grid, join, lid, mirrored, placed, tidy, turned  # noqa: E402

__all__ = ['Heap', 'block', 'box_line', 'crease', 'drawn', 'grid', 'join', 'lid', 'mirrored', 'moved', 'placed', 'rod', 'tidy', 'tube', 'turned']


def moved(M, by):
    return M[0] + np.asarray(by, float), M[1], M[2]


def rod(a, b, r, n=14, r2=None):
    """A round bar between two points."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    L = np.linalg.norm(b - a)
    up = (0, 1, 0) if abs((b - a)[1]) < .9 * L else (1, 0, 0)
    q = r if r2 is None else r2
    return placed(turned([(1e-5, 0), (r, 0), (r, 0), (q, L), (q, L), (1e-5, L)], n), a, b - a, up)


def tube(path, r, n=10):
    a = np.linspace(0, 2 * np.pi, n + 1)[:-1]
    P = np.asarray(path, float)
    d = P[-1] - P[0]
    up = (0, 1, 0) if abs(d[1]) < .9 * np.linalg.norm(d) else (1, 0, 0)
    return drawn(P, np.c_[np.cos(a), np.sin(a)] * r, up=up)


def block(lo, hi, r=0., k=2):
    """A box between two corners, its long edges rounded."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    size, mid = hi - lo, (lo + hi) / 2
    ax = int(np.argmax(size))
    d = np.eye(3)[ax]
    up = np.array([0, 1, 0]) if ax != 1 else np.array([0, 0, 1])
    s = np.cross(d, up)
    w, h = abs(s @ size), abs(up @ size)
    return drawn([mid - d * size[ax] / 2, mid + d * size[ax] / 2], box_line(w, h, min(r, w * .49, h * .49), k), up=up)


class Heap:
    """Pieces by part and material. A part may hang on another and have a place of its own."""

    def __init__(self):
        self.parts, self.where = {}, {}

    def part(self, name, at=(0, 0, 0), parent=None):
        self.where.setdefault(name, (np.array(at, float), parent))
        return self.parts.setdefault(name, {})

    def add(self, part, mat, *pieces):
        self.part(part)
        for m in pieces:
            if len(m[2]):
                self.parts[part].setdefault(mat, []).append(m)

    def both(self, part, mat, *pieces):
        for m in pieces:
            self.add(part, mat, m, mirrored(m))

    def count(self):
        return {n: sum(len(q[2]) for l in d.values() for q in l) for n, d in self.parts.items()}

    def build(self, name, collection=None, paint=None):
        """Makes the objects in the open Blender file. Returns them by part; the empty object `name` holds all."""
        import bpy
        turn = lambda A: np.c_[A[:, 0], -A[:, 2], A[:, 1]]
        col = collection or bpy.context.scene.collection
        root = bpy.data.objects.new(name, None)
        col.objects.link(root)
        made = {}
        for part, (at, parent) in self.where.items():
            d = self.parts[part]
            mats = sorted(d)
            sets = [tidy(*join(*d[m])) for m in mats]
            me = bpy.data.meshes.new(f'{name}_{part}')
            if sets:
                n = np.cumsum([0] + [len(s[0]) for s in sets])
                V, N = np.vstack([s[0] for s in sets]), np.vstack([s[1] for s in sets])
                T = np.vstack([s[2] + n[i] for i, s in enumerate(sets)])
                me.vertices.add(len(V)); me.vertices.foreach_set('co', turn(V).astype(np.float32).ravel())
                me.loops.add(3 * len(T)); me.loops.foreach_set('vertex_index', T.astype(np.int32).ravel())
                me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, 3 * len(T), 3, dtype=np.int32))
                me.polygons.foreach_set('material_index', np.repeat(np.arange(len(sets)), [len(s[2]) for s in sets]).astype(np.int32))
                me.update(calc_edges=True)
                me.normals_split_custom_set_from_vertices(turn(N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)).tolist())
                for m in mats:
                    me.materials.append(paint(m) if paint else bpy.data.materials.get(m) or bpy.data.materials.new(m))
            o = bpy.data.objects.new(f'{name}_{part}', me)
            col.objects.link(o)
            o.location = turn(at[None])[0]
            o.parent = made[parent] if parent else root
            made[part] = o
        return root, made
