"""The near side of the moon as one round picture, straight on, from NASA's map of the Lunar Reconnaissance Orbiter
(CGI Moon Kit, NASA's Scientific Visualization Studio, public domain: https://svs.gsfc.nasa.gov/4720, lroc_color_16bit_srgb_8k.tif).
Run: python tools/film/moon_bake.py lroc_color_16bit_srgb_8k.tif      -> public/data/film-moon.webp
"""
import sys
from pathlib import Path
import numpy as np, tifffile
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

N, OUT = 3072, Path(__file__).resolve().parents[2] / "public/data/film-moon.webp"
m = tifffile.imread(sys.argv[1])[..., :3].astype(np.float32) / 65535
h, w = m.shape[:2]
y, x = np.mgrid[0:N, 0:N].astype(np.float32)
x, y = (x + .5) / N * 2 - 1, 1 - (y + .5) / N * 2
x, y = x / .985, y / .985  # a little air round the disc
r = np.sqrt(x * x + y * y)
k = np.minimum(1, .9995 / np.maximum(r, 1e-6))  # beyond the edge the last ring goes on, so that no dark seam is filtered in
X, Y = x * k, y * k
Z = np.sqrt(np.maximum(0, 1 - X * X - Y * Y))
u, v = (np.arctan2(X, Z) / (2 * np.pi) + .5) * w - .5, (.5 - np.arcsin(np.clip(Y, -1, 1)) / np.pi) * h - .5
im = np.stack([map_coordinates(m[..., c], [v, u], order=3, mode="nearest") for c in range(3)], -1)
im = im + .55 * (im - gaussian_filter(im, (2.2, 2.2, 0)))  # the map is slightly soft at this size
lo, hi = np.percentile(im[r < .97], [.4, 99.7])
im = np.clip((im - lo) / (hi - lo), 0, 1) * .86 + .12
Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT, quality=88, method=6)
print(OUT, OUT.stat().st_size)
