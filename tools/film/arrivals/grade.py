"""Makes the rendered light look like film: haze by distance, glow round bright places, one tone curve, grain.
uv run --no-project --with OpenEXR,numpy,scipy,pillow python tools/film/arrivals/grade.py <folder with exr> <folder for png> [look]
LOOKS, by shot: ev exposure in stops; reach metres until about two thirds are veiled by haze (None: no haze); cool and warm its colour away from the sun and towards it; veil and melt haze on the sky, low and right at the horizon; glow strength of the halo; shafts beams; power contrast; rich colour strength; lift the darkest tone."""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import OpenEXR
from PIL import Image
from scipy import ndimage

LOOKS = {
    'bank': dict(ev=.62, reach=7000., cool=(.62, .40, .47), warm=(1.35, .66, .36), glow=.014, power=1.46, rich=1.34, lift=(.006, .003, .010)),
    'arrive': dict(ev=.75, reach=None, veil=.18, cool=(.50, .33, .36), warm=(1.5, .78, .40), glow=.024, power=1.34, rich=1.30, lift=(.006, .003, .008), shafts=.17),
    'beside': dict(ev=.75, reach=None, veil=.18, cool=(.50, .33, .36), warm=(1.5, .78, .40), glow=.030, power=1.34, rich=1.30, lift=(.006, .003, .008), shafts=.24),
    'station': dict(ev=1.25, reach=None, cool=(.62, .40, .47), warm=(1.35, .66, .36), glow=.014, power=1.42, rich=1.32, lift=(.006, .003, .010)),
    'hillside': dict(ev=.55, reach=7200., melt=.55, cool=(.60, .38, .44), warm=(1.55, .74, .36), glow=.018, power=1.44, rich=1.36, lift=(.006, .003, .010)),
    'flight': dict(ev=.55, reach=6000., melt=.35, cool=(.60, .38, .44), warm=(1.55, .74, .36), glow=.018, power=1.44, rich=1.36, lift=(.006, .003, .010)),
}


SKY = Path(__file__).resolve().parents[3] / 'work/arrivals/sky/sky.npy'


def channels(path):
    """Picture, cover and distance. The distance lies in a part of its own."""
    parts = [p.channels for p in OpenEXR.File(str(path), separate_channels=True).parts]
    find = lambda tail: next((c[k].pixels for c in parts for k in c if k.endswith(tail)), None)
    rgb = np.stack([np.asarray(find(f'Combined.{q}'), np.float32) for q in 'RGB'], -1)
    return rgb, np.clip(np.asarray(find('Combined.A'), np.float32), 0, 1), np.asarray(find('Mist.Z'), np.float32)


def rays(matrix, lens, sensor, h, w):
    m = np.array(matrix)[:3, :3]
    x, y = np.meshgrid((np.arange(w) + .5) / w - .5, (.5 - (np.arange(h) + .5) / h) * h / w)
    d = np.stack([x, y, np.full_like(x, -lens / sensor)], -1) @ m.T
    return d / np.linalg.norm(d, axis=-1, keepdims=True)


def heaven(v, turn):
    """The sky picture in the directions v, turned like the world of the scene."""
    sky = np.load(SKY, mmap_mode='r')
    h, w, _ = sky.shape
    lon = np.arctan2(v[..., 1], v[..., 0]) + np.radians(turn)
    x = ((np.pi - lon) / (2 * np.pi) % 1) * w - .5
    y = np.clip(np.arccos(np.clip(v[..., 2], -1, 1)) / np.pi * h - .5, 0, h - 1.001)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = (x - i)[..., None], (y - j)[..., None]
    at = lambda a, b: np.asarray(sky[a, b % w], np.float32)
    return (at(j, i) * (1 - fx) + at(j, i + 1) * fx) * (1 - fy) + (at(j + 1, i) * (1 - fx) + at(j + 1, i + 1) * fx) * fy


def glow(a, strength):
    """Light that spreads in the lens: three widths, redder the wider."""
    h, w, _ = a.shape
    hot = np.maximum(a - 1.5, 0)
    hot = hot / (1 + hot.max(-1, keepdims=True) / 30)
    k = 4
    small = hot[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k, 3).mean((1, 3))
    out = 0
    for width, part, tint in ((.004, .50, (1, 1, 1)), (.016, .32, (1, .86, .74)), (.07, .22, (1, .70, .50))):
        out = out + part * ndimage.gaussian_filter(small, (width * w / k, width * w / k, 0)) * np.array(tint, np.float32)
    big = np.stack([ndimage.zoom(out[..., i], (h / out.shape[0], w / out.shape[1]), order=1) for i in range(3)], -1)
    return a + big * strength * 10


TO_2020 = np.array([[.6274, .3293, .0433], [.0691, .9195, .0113], [.0164, .0880, .8956]])
FROM_2020 = np.array([[1.6605, -.5876, -.0728], [-.1246, 1.1329, -.0083], [-.0182, -.1006, 1.1187]])
INSET = np.array([[.856627153315983, .137318972929847, .11189821299995], [.0951212405381588, .761241990602591, .0767994186031903], [.0482516061458583, .101439036467562, .811302368396859]])
OUTSET = np.array([[1.1271005818144368, -.11060664309660323, -.016493938717834573], [-.1413297634984383, 1.157823702216272, -.016493938717834257], [-.14132976349843826, -.11060664309660294, 1.2519364065950405]])


def shafts(light, v, sun, matrix, lens, sensor):
    """Beams from the bright openings away from the sun: the open sky drawn out along lines through the place where the sun stands."""
    h, w, _ = light.shape
    k = 3
    small = light[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k, 3).mean((1, 3))
    d = np.array(matrix)[:3, :3].T @ sun
    if d[2] > -.05:
        return 0
    f = lens / sensor * w
    cx, cy = (w / 2 + d[0] / -d[2] * f) / k, (h / 2 - d[1] / -d[2] * f) / k
    hh, ww, _ = small.shape
    y, x = np.mgrid[0:hh, 0:ww].astype(np.float32)
    out, total = np.zeros_like(small), 0
    for i in range(56):
        t = i / 56 * .92
        weight = (1 - t) ** 1.2
        q = np.stack([ndimage.map_coordinates(small[..., c], [cy + (y - cy) * (1 - t), cx + (x - cx) * (1 - t)], order=1, mode='constant') for c in range(3)], -1)
        out += q * weight
        total += weight
    out = ndimage.gaussian_filter(out / total, (1.5, 1.5, 0))
    return np.stack([ndimage.zoom(out[..., c], (h / hh, w / ww), order=1) for c in range(3)], -1)


def curve(x, power, rich):
    """The AgX curve of Troy Sobotka: bright places lose their colour softly and never break. power: contrast; rich: colour strength."""
    x = np.maximum(x @ (INSET @ TO_2020).T, 1e-10)
    t = np.clip((np.log2(x) + 12.47393) / 16.5, 0, 1)
    t = 15.5 * t ** 6 - 40.14 * t ** 5 + 31.96 * t ** 4 - 6.868 * t ** 3 + .4298 * t ** 2 + .1191 * t - .00232
    t = np.clip(t, 0, 1) ** power
    y = t @ np.array([.2126, .7152, .0722])
    t = np.maximum(y[..., None] + (t - y[..., None]) * rich, 0)
    t = np.maximum(t @ OUTSET.T, 0) ** 2.2
    return np.clip(t @ FROM_2020.T, 0, 1)


def develop(path, out, look):
    L = LOOKS[look]
    a, cover, mist = channels(path)
    meta = json.loads(path.with_suffix('.json').read_text())
    h, w, _ = a.shape
    sun = np.array(meta['sun'])

    def air(v):
        """Colour of the lit haze: rosy away from the sun, golden towards it."""
        c = np.clip(v @ sun, 0, 1)
        side = (c ** 5)[..., None]
        return (np.array(L['cool']) * (1 - side) + np.array(L['warm']) * side * (1 + 1.1 * (c ** 40)[..., None])) * .62

    back = 0
    for matrix, lens in meta['seen'] if cover.min() < .999 else ():
        v = rays(matrix, lens, meta['sensor'], h, w)
        q = heaven(v, meta['sky'][0]) * np.array(L.get('dye', (1, 1, 1)))
        low = np.maximum(v[..., 2], 0)
        veil = (L.get('veil', .30) * np.exp(-low * 16) + L.get('melt', 0) * np.exp(-low * 95))[..., None]
        q = q * (1 - veil) + air(v) * veil
        off = np.degrees(np.arccos(np.clip(v @ sun, -1, 1)))[..., None]
        q = q + (26 * np.exp(-(off / .75) ** 4) + 2.6 * np.exp(-off / 1.7) + .55 * np.exp(-off / 7)) * np.array((1, .72, .42)) * L.get('sun', 1)
        back = back + q / len(meta['seen'])
    v = rays(*meta['seen'][len(meta['seen']) // 2], meta['sensor'], h, w)
    near = np.clip((mist - 1 + cover) / np.maximum(cover, 1e-3), 0, 1)
    solid = ndimage.minimum_filter(cover, 5) > .97
    near = np.where(solid, ndimage.median_filter(near, 5), near)
    flat = np.clip(1 - np.abs(v[..., 2] + .02) * 1.1, .25, 1)
    far = (1 - np.exp(-near * meta['mist'] / (L['reach'] or 1e9) * flat))[..., None]
    c = cover[..., None]
    if L['reach']:
        a = a * (1 - far) + air(v) * far * c + back * (1 - c)
    if L.get('shafts'):
        matrix, lens = meta['seen'][len(meta['seen']) // 2]
        off = np.degrees(np.arccos(np.clip(v @ sun, -1, 1)))[..., None]
        bright = a * np.clip((a.max(-1, keepdims=True) - 1.3) / .8, 0, 1) * np.exp(-(off / 24) ** 4) * np.clip(v[..., 2:] * 30 + .3, 0, 1)
        beam = shafts(np.minimum(bright, 7), v, sun, matrix, lens, meta['sensor'])
        a = a + beam * np.array((1., .74, .50)) * L['shafts']
    a = glow(a, L['glow']) * 2 ** L['ev']
    b = curve(a, L['power'], L['rich']) * (1 - np.array(L['lift'])) + np.array(L['lift'])
    x, yy = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h))
    b = b * (1 - .20 * np.clip((x * x * .8 + yy * yy * .7), 0, 1.6) ** 1.3)[..., None]
    s = np.where(b <= .0031308, b * 12.92, 1.055 * np.maximum(b, 1e-9) ** (1 / 2.4) - .055)
    rng = np.random.default_rng(int(path.stem))
    g = ndimage.gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), .62)
    g = g / g.std() * (.0075 * (1 - .55 * np.clip(s.mean(-1), 0, 1)))
    s = s + g[..., None]
    Path(out).mkdir(parents=True, exist_ok=True)
    Image.fromarray((np.clip(s, 0, 1) * 255 + .5).astype(np.uint8)).save(Path(out) / f'{path.stem}.png', compress_level=3)


def main(source, out, look=None):
    picture = SKY.with_suffix('.exr')
    if not SKY.exists() or SKY.stat().st_mtime < picture.stat().st_mtime:
        np.save(SKY, OpenEXR.File(str(picture)).channels()['RGB'].pixels.astype(np.float16))
    files = sorted(Path(source).glob('*.exr'))
    look = look or Path(source).name
    with ProcessPoolExecutor(8) as pool:
        list(pool.map(develop, files, [out] * len(files), [look] * len(files)))
    print(len(files), 'pictures in', out)


if __name__ == '__main__':
    main(*sys.argv[1:])
