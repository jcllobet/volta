"""Plants and surfaces from Poly Haven (CC0), each in a folder of its own: python3 -I tools/film/arrivals/fetch.py <folder>"""
import json
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

MODELS = {'1k': ['dandelion_01', 'celandine_01', 'nettle_plant', 'weed_plant_02', 'periwinkle_plant', 'wall_clock'], '2k': ['grass_medium_01', 'grass_medium_02', 'grass_bermuda_01', 'shrub_01', 'shrub_02', 'shrub_03', 'shrub_04', 'wild_rooibos_bush', 'tree_small_02', 'island_tree_02', 'pine_tree_01', 'modular_chainlink_fence']}
SURFACES = ['concrete_wall_006', 'concrete_wall_008', 'gravel_ground_01', 'rocky_gravel', 'worn_asphalt', 'concrete_floor_worn_001', 'terrazzo_tiles', 'yellow_plaster_02', 'rough_plaster_brick_04', 'gravel_floor_02', 'painted_concrete', 'castle_brick_02_red', 'rusty_metal_02', 'clay_roof_tiles_02']
MAPS = {'Diffuse': 'diff', 'nor_gl': 'nor', 'Rough': 'rough', 'Displacement': 'disp'}


def get(url, path=None):
    for k in range(4):
        try:
            b = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'volta-train-film'}), timeout=90).read()
            break
        except OSError:
            if k == 3:
                raise
            time.sleep(3 * (k + 1))
    if path is None:
        return json.loads(b)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b)


def model(out, name, size):
    d = out / name
    if (d / f'{name}.blend').exists():
        return name
    f = get(f'https://api.polyhaven.com/files/{name}')['blend'][size]['blend']
    for rel, q in f.get('include', {}).items():
        get(q['url'], d / rel)
    get(f['url'], d / f'{name}.blend')
    return name


def surface(out, name, size='2k'):
    d = out / name
    f = get(f'https://api.polyhaven.com/files/{name}')
    for key, short in MAPS.items():
        if key in f and not (d / f'{short}.jpg').exists():
            get(f[key][size]['jpg']['url'], d / f'{short}.jpg')
    return name


if __name__ == '__main__':
    out = Path(sys.argv[1])
    with ThreadPoolExecutor(5) as pool:
        jobs = [pool.submit(model, out, n, s) for s, l in MODELS.items() for n in l] + [pool.submit(surface, out, n) for n in SURFACES]
        for j in jobs:
            try:
                print(j.result(), flush=True)
            except Exception as e:
                print('failed', e, flush=True)
