"""Builds the cars of a train and keeps them in a Blender file, each car in a collection of its own.
blender -b --factory-startup -P tools/trains/make.py -- s103 work/trains/s103.blend"""
import importlib
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from paint import paint  # noqa: E402


def main(series, out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for kind, make in importlib.import_module(series).CARS.items():
        col = bpy.data.collections.new(kind)
        bpy.context.scene.collection.children.link(col)
        heap = make()
        heap.build(kind, col, paint)
        print(series, kind, sum(heap.count().values()), 'triangles', flush=True)
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(out).resolve()), compress=True)


if __name__ == '__main__':
    main(*sys.argv[sys.argv.index('--') + 1:])
