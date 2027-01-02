"""Takes the houses, lamp posts and the shore out of a sky picture: the clouds just above them are drawn down to the horizon.
uv run --no-project --with OpenEXR,numpy,scipy python tools/film/arrivals/sky.py the_sky_is_on_fire_8k.exr sky.exr
The sky: 'The Sky Is On Fire' by Greg Zaal and Rico Cilliers, polyhaven.com, CC0."""
import sys

import numpy as np
import OpenEXR
from scipy import ndimage

SKYLINE = [(0, 13), (10, 15), (20, 15), (35, 12), (40, 9), (45, 13), (50, 13), (57, 8), (62, 7.5), (68, 5.5), (76, 3), (86, .8), (200, .8), (210, 2), (222, 4), (236, 6.5), (242, 13), (264, 13), (270, 12), (279, 18), (300, 18), (306, 15), (340, 15), (344, 19), (357, 19), (360, 13)]
POSTS = [(351.4, 35, 4.2), (247.6, 16, 1.4)]
GROUND = (.060, .050, .048)


def main(source, target):
    a = OpenEXR.File(source).channels()['RGB'].pixels.astype(np.float32)
    h, w, _ = a.shape
    u = (np.arange(w) + .5) / w
    az = (90 - np.degrees(np.pi - 2 * np.pi * u)) % 360
    col = lambda q: (np.pi - np.radians(90 - q)) / (2 * np.pi) % 1 * w
    for q, top, half in POSTS:
        c, d = int(col(q)), int(half / 360 * w)
        rows = slice(int((90 - top) / 180 * h), h // 2)
        i = np.arange(c - d, c + d + 1) % w
        t = np.linspace(0, 1, 2 * d + 1)[None, :, None]
        soft = ndimage.gaussian_filter(a[rows], (3, 3, 0))
        left, right = soft[:, (c - d - 4) % w][:, None], soft[:, (c + d + 4) % w][:, None]
        a[rows][:, i] = left * (1 - t) + right * t
    e0 = np.interp(az, *np.array(SKYLINE).T)
    e0 = ndimage.gaussian_filter1d(e0, w / 360 * 2.2, mode='wrap') * 1.06
    e = 90 - (np.arange(h // 2) + .5) / h * 180
    reach = 52.
    lift = np.where(e < reach, (1 - e / reach) ** 2, 0)[:, None] * e0[None]
    row = (90 - (e[:, None] + lift)) / 180 * h - .5
    i = np.floor(row).astype(int).clip(0, h - 2)
    f = (row - i)[..., None].astype(np.float32)
    k = np.arange(w)[None]
    out = np.empty_like(a)
    out[:h // 2] = a[i, k] * (1 - f) + a[i + 1, k] * f
    far = (270 < az) | (az < 40)
    weight = ndimage.gaussian_filter1d(far.astype(np.float32), w / 360 * 9, mode='wrap')[None, :, None]
    mirror = col((480 - az) % 360).astype(int) % w
    other = out[:h // 2][:, mirror]
    build = (other + .02) / (ndimage.gaussian_filter(other, (h / 180 * 5, w / 360 * 7, 0), mode=('nearest', 'wrap', 'nearest')) + .02)
    out[:h // 2] *= 1 + weight * (np.clip(build, .55, 2.2) * (1.16, .98, .88) - 1)
    edge = ndimage.gaussian_filter1d(out[h // 2 - 12:h // 2].mean(0), 60, axis=0, mode='wrap')
    down = (np.arange(h - h // 2) / (h * .03)).clip(0, 1)[:, None, None]
    out[h // 2:] = edge[None] * .30 * (1 - down) + np.array(GROUND, np.float32) * down
    out = np.minimum(out, 60).astype(np.float32)
    OpenEXR.File({'compression': OpenEXR.ZIP_COMPRESSION, 'type': OpenEXR.scanlineimage}, {'RGB': out.astype(np.float16)}).write(target)


if __name__ == '__main__':
    main(*sys.argv[1:3])
