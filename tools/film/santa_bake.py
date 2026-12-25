"""Santa Claus for the film, on the bones of src/hero/rig.js: skin and clothes as distance functions, hair and fur as single strands.

He is the man of our first film (barcelona-pixel-map, cinema/santa_body.py): the same beard, brows, hair and cap, now on a skeleton. His face comes from
"Male_Adult_03" of the Microsoft Rocketbox avatar library (MIT licence, github.com/microsoft/Microsoft-Rocketbox), rounded, with lines of age and red cheeks.
With him what hides him: a commuter's long navy overcoat with its collar up, a thick grey scarf, a wool cap and a bike helmet.

Everything is modelled standing, in the rig's own numbers: centimetres, x to HIS left, y up, z the way he faces; saved in the game's: metres, facing -z.
Run: python tools/film/santa_bake.py head.npz (from santa_head.py) folder/of/Male_Adult_03
     -> public/data/film-santa.json, film-santa.bin.gz, film-santa-face.webp, film-santa-face-n.webp
Needs numpy, scipy, scikit-image, pillow, and node for the bones.
"""
import gzip, json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parents[2]
RIG = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", f"import * as r from '{ROOT}/src/hero/rig.js'; console.log(JSON.stringify({{ bones: r.BONES, fingers: r.FINGERS, hand: r.HAND }}))"]))
AT = {n: np.array(p, float) for n, _, p in RIG["bones"]}
INDEX = {n: i for i, (n, _, _) in enumerate(RIG["bones"])}
EYES = np.array([0, 166.4, 8.22])
HEAD = 1.07  # he has a big head, as all good Santas
unit = lambda v: v / np.linalg.norm(v)


# ---------- shapes
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def join(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25


def cut(a, b, k):
    return -join(-a, b, k)


def ellipsoid(p, c, r):
    q, r = p - np.asarray(c, float), np.asarray(r, float)
    a, b = np.linalg.norm(q / r, axis=-1), np.linalg.norm(q / (r * r), axis=-1)
    return a * (a - 1) / np.maximum(b, 1e-9)


def capsule(p, a, b, r0, r1=None):
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = b - a
    t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (r0 + ((r0 if r1 is None else r1) - r0) * t)


def half(p):
    return np.concatenate([np.abs(p[..., :1]), p[..., 1:]], -1)


def ring(p, c, rx, rz, thick, tilt=0., tall=1.):
    x, y, z = np.moveaxis(p - np.asarray(c, float), -1, 0)
    a = np.arctan2(z / rz, x / rx)
    return np.sqrt((x - rx * np.cos(a)) ** 2 + (z - rz * np.sin(a)) ** 2 + ((y + tilt * z) / tall) ** 2) - thick


# ---------- the body, left side; p is mirrored where both sides are alike
ARM, FORE, HAND, THIGH, SHIN, FOOT, TOE = (AT[n + "L"] for n in ("arm", "fore", "hand", "thigh", "shin", "foot", "toe"))
UP, LOW = unit(FORE - ARM), unit(HAND - FORE)


def trunk(p):
    q = half(p)
    d = join(ellipsoid(p, (0, 112.5, 8.5), (28, 22, 28.5)), ellipsoid(p, (0, 131, .5), (22, 20, 18.5)), 10)
    d = join(d, capsule(q, (3, 140, -2), (15.5, 142, -2.5), 9.5, 8.4), 6)
    d = join(d, ellipsoid(p, (0, 96, 2), (26.5, 15, 25.5)), 6)
    return join(d, capsule(p, (0, 143, -2), (0, 151, -1.5), 8, 7), 4)


 
# The coat is modelled with the arms lifted, so that there is cloth under them, and then carried back to the rest pose by the same bones that will move it later.
UP2, LOW2 = unit(np.array([.93, -.30, .20])), unit(np.array([.90, -.27, .34]))
FORE2 = ARM + UP2 * np.linalg.norm(FORE - ARM)
HAND2 = FORE2 + LOW2 * np.linalg.norm(HAND - FORE)


def lobes(t):
    """Folds as heavy cloth makes them: round backs and narrow valleys."""
    return np.abs(np.sin(t)) ** .75 - .62


def wander(p, k, seed=0.):
    """A slow, irregular drift, so that no two folds are alike."""
    x, y, z = np.moveaxis(p, -1, 0)
    return (np.sin(x * k + 1.7 * np.sin(y * k * .7 + seed) + seed) + np.sin(z * k * 1.1 + 1.3 * np.sin(x * k * .8 + 2 + seed)) + np.sin(y * k * .9 + 1.5 * np.sin(z * k * .6 + 4 + seed))) / 3


def sleeve(p, more=0., end=2.2):
    q = half(p)
    s1, s2 = (q - ARM) @ UP2, (q - FORE2) @ LOW2
    d = join(capsule(q, ARM, FORE2, 8.6 + more, 7.9 + more), capsule(q, FORE2, HAND2 - LOW2 * end, 7.9 + more, 6.5 + more), 2.5)
    e = (q - FORE2) @ unit(UP2 + LOW2)
    a = np.arctan2((q - FORE2) @ unit(np.cross(UP2, [0, 0, 1.])), (q - FORE2) @ [0, 0, 1.])
    w = wander(q, .16)
    d = d - .85 * lobes(e * .52 + .8 * np.sin(a + .6) + 1.6 * w) * np.exp(-(e / 8.5) ** 2) - .62 * lobes(s2 * .72 + .9 * np.sin(a * 2) + 1.8 * w) * np.exp(-((s2 - 17) / 6.) ** 2)
    d = d - .5 * lobes(a * 2.5 + s1 * .2 + 1.4 * w) * np.exp(-((s1 - 7) / 7.5) ** 2)
    return np.maximum(d, (q - HAND2) @ LOW2 + end)


LINE = lambda p: p[..., 1] - 108.2 - .035 * p[..., 2]  # the belt lies across the belly


def coat(p):
    d = trunk(p)
    x, y, z = np.moveaxis(p, -1, 0)
    a, h, w = np.arctan2(x, z - 1), LINE(p), wander(p, .13)
    d = d - .75 * np.exp(-((h - 5.5) / 3.6) ** 2) * lobes(a * 8.5 + 1.8 * w + .8 * np.sin(a * 3)) - .95 * np.exp(-((h + 8) / 5.5) ** 2) * lobes(a * 7 + 1.5 * w + 1)
    d = d - .62 * np.exp(-((y - 128) / 9) ** 2) * lobes(y * .36 + np.abs(x) * .20 * np.sign(z + .1) + 1.7 * w) - .4 * np.exp(-((y - 139) / 6) ** 2) * lobes(np.abs(x) * .42 + y * .1 + 1.5 * w) * (np.abs(x) > 3)
    d = d + 1.0 * np.exp(-(h / 3.6) ** 2)
    d = np.maximum(d, 87.5 + .8 * np.sin(a * 5) - y)
    return join(d, sleeve(p), 4)


def seams(p):
    """Signed distance to the nearest seam of the coat: round the arm, along the sleeve, down the sides and the back."""
    q = half(p)
    s1, s2 = (q - ARM) @ UP2, (q - FORE2) @ LOW2
    arm = sleeve(p) < trunk(p) - .5
    low = np.where(s2 > 0, (q - FORE2) @ [0, 0, 1.] + 1.5, (q - ARM) @ [0, 0, 1.] + 1.5)  # behind, on the underside of the sleeve
    under = np.where((q - np.where(s2[:, None] > 0, FORE2, ARM))[:, 1] < 0, low, 9)
    D = np.stack([np.where(q[:, 0] > 12, s1 - 1.0, 9), np.where(arm & (s1 > 1), under, 9), np.where(~arm & (q[:, 0] > 14), q[:, 2] - .5, 9), np.where(~arm & (p[:, 2] < 0), p[:, 0], 9)], 1)
    return np.take_along_axis(D, np.abs(D).argmin(1)[:, None], 1)[:, 0]


belt = lambda p: np.maximum(trunk(p) + .4 * np.exp(-(LINE(p) / 3.6) ** 2) - 1.45 - 1.0 * ss(7, 3, np.abs(p[..., 0])) * (p[..., 2] > 0), np.abs(LINE(p)) - 3.3)
placket = lambda p: np.maximum(np.maximum(np.maximum(trunk(p) - 1.5, np.abs(p[..., 0]) - 3.3), 8 - p[..., 2]), p[..., 1] - 146)


def buckle(p):
    """A brass frame with its tongue, lying on the belt."""
    x, y, z = p[..., 0], LINE(p), p[..., 2]
    lie = np.abs(trunk(p) - 2.75) - .38
    box = lambda cx, cy, w, h, r=.5: np.hypot(np.maximum(np.abs(x - cx) - w + r, 0), np.maximum(np.abs(y - cy) - h + r, 0)) - r
    frame = np.maximum(box(0, 0, 5.4, 4.6, 1.3), -box(0, 0, 4.1, 3.3, .7))
    tongue = np.maximum(box(-1.4, 0, 3.4, .42, .4), np.abs(trunk(p) - 3.0) - .34)
    d = np.minimum(cut_round(frame, lie, .35), tongue)
    return np.maximum(d, 6 - z)


def cut_round(a, b, k):
    return -join(-a, -b, k)


hem = lambda p: np.maximum(trunk(p) - 1.9, np.abs(p[..., 1] - 90.4) - 3.4)
collar = lambda p: ring(p, (0, 150.0, -.6), 10.8, 10.6, 3.1, -.22, 1.15)
cuff = lambda p: round_limb(half(p), HAND - LOW * 1.5, LOW, 6.0, 2.4)


def round_limb(q, at, way, r, thick):
    s = (q - at) @ way
    return np.sqrt((np.linalg.norm(q - at - s[..., None] * way, axis=-1) - r) ** 2 + (s / 1.35) ** 2) - thick


def trousers(p):
    q = half(p)
    d = join(capsule(q, THIGH + [0, -2, 0], SHIN, 12.2, 9.4), capsule(q, SHIN, [9.9, 30, 0], 9.4, 8.4), 3)
    d = join(d, ellipsoid(p, (0, 96, -.5), (20, 13, 16)), 6)
    e = q[..., 1] - SHIN[1]
    a = np.arctan2(q[..., 0] - 9.6, q[..., 2])
    w = wander(q, .15, 2)
    d = d - .75 * lobes(e * .45 + .8 * np.sin(a) + 1.6 * w) * np.exp(-((e - 1) / 9) ** 2) - .6 * lobes(q[..., 1] * .62 + .9 * np.sin(a * 2) + 1.5 * w) * np.exp(-((q[..., 1] - 38) / 5) ** 2)
    return np.maximum(d, 27 - p[..., 1])


def boot(p):
    q = half(p)
    a = np.arctan2(q[..., 0] - 10, q[..., 2])
    shaft = capsule(q, (9.9, 33, .2), (10.2, 11, -.8), 7.9, 6.0) + .3 * np.sin(q[..., 1] * .62 + 1.6 * np.sin(a)) * ss(27, 12, q[..., 1])
    shaft = np.maximum(shaft, q[..., 1] - 33)
    foot = join(capsule(q, (10.2, 6.2, -4), (11.2, 5.6, 14.5), 4.9, 4.5), capsule(q, (10.4, 6.6, 5), (11.3, 5.9, 14), 5.1, 4.6), 2)
    d = join(shaft, foot, 4)
    sole = np.maximum(np.maximum(np.minimum(d, foot) - .55, q[..., 1] - 2.6), -q[..., 1] + 1.5 * ((q[..., 2] > -.5) & (q[..., 2] < 3.5)))
    return np.minimum(np.maximum(d, 1.2 - q[..., 1]), sole)


boottop = lambda p: round_limb(half(p), np.array([9.9, 33.2, .2]), np.array([0, 1., 0]), 7.6, 2.4)


def hand_at(q):
    h = RIG["hand"]
    o, d, t, n = (np.array(h[k], float) for k in "odtn")
    return o + q[0] * d + q[1] * t - q[2] * n


FINGERS = {k: [hand_at(q) for q in v] for k, v in RIG["fingers"].items()}


def glove(p):
    q, d = half(p), None
    for k, P in FINGERS.items():
        r = (1.42, 1.3, 1.16) if k == "thumb" else (1.08, 1.0, .92) if k == "little" else (1.2, 1.1, 1.0)
        f = None
        for i in range(3):
            c = capsule(q, P[i], P[i + 1] - (unit(P[i + 1] - P[i]) * r[2] * .4 if i == 2 else 0), r[i], r[min(i + 1, 2)])
            f = c if f is None else join(f, c, .35)
        d = f if d is None else join(d, f, .28)
    palm = capsule(q, hand_at((1.2, .9, -.3)), hand_at((8.1, 1.9, 0)), 2.1, 1.75)
    for y0, y1 in ((.2, .5), (-1.1, -1.3), (-1.7, -2.7)):
        palm = join(palm, capsule(q, hand_at((1.2, y0 * .8, -.3)), hand_at((8.0, y1, 0)), 2.05, 1.65), 1.2)
    d = join(d, palm, .9)
    d = join(d, capsule(q, HAND - LOW * 5, HAND + LOW * 1.2, 4.0, 3.0), 1.6)
    s = (q - HAND) @ LOW
    return d + .07 * np.sin(s * 3.1 + 2 * np.sin(q[..., 0] * 1.3)) * np.exp(-((s - 1) / 2.4) ** 2)


# ---------- the head: the shapes of the first film, given there in metres (x forwards, y left, z up, eyes at .205, 0, 1.620)
def old(f):
    def g(p):
        q = (p - EYES) / (100 * HEAD)
        return f(np.stack([q[..., 2] + .205, q[..., 0], q[..., 1] + 1.620], -1)) * 100 * HEAD
    return g


mir = lambda p: np.concatenate([p[..., :1], np.abs(p[..., 1:2]), p[..., 2:]], -1)


def onhead(f):
    """A shape given in centimetres from the middle between his eyes: x to his left, y up, z forwards (the tip of the nose is at 0, -4, 14)."""
    return lambda p: f(p - [0, EYES[1], 0])


@onhead
def beard(p):
    """Full at the sides, where it grows out of the hair without a gap, and open round the mouth."""
    q = half(p)
    d = join(ellipsoid(p, (0, -15.0, 8.4), (10.6, 7.4, 6.6)), ellipsoid(p, (0, -21.5, 10.0), (8.6, 10.5, 6.0)), 4)
    d = join(d, capsule(q, (10.0, 1.5, .9), (9.4, -9.8, 3.4), 1.7, 4.0), 3)
    d = cut(d, ellipsoid(p, (0, -8.3, 13.5), (4.3, 1.55, 13)), 1.0)
    return cut(d, ellipsoid(p, (0, -10, 5.5), (4.6, 5.0, 5.6)), .5)  # hollow behind the mouth, or its inside would show when he laughs


@onhead
def moustache(p):
    """Parted under the nose, over the lip and out, with tips that turn up."""
    q = half(p)
    d = join(capsule(q, (.6, -6.2, 12.7), (2.7, -6.8, 12.3), .22, .42), capsule(q, (2.7, -6.8, 12.3), (5.2, -8.2, 11.3), .42, .40), .8)
    return join(d, capsule(q, (5.2, -8.2, 11.3), (7.2, -8.8, 9.9), .40, .2), .8)


@onhead
def brows(p):
    q = half(p)
    return join(capsule(q, (1.7, 3.05, 11.75), (4.3, 3.35, 11.1), .20, .24), capsule(q, (4.3, 3.35, 11.1), (7.1, 1.75, 8.9), .24, .13), .4)


@onhead
def hair(p):
    q = half(p)
    d = join(ellipsoid(p, (0, .8, -1.4), (11.8, 11.8, 11.6)), ellipsoid(q, (4.6, -9.5, -7.4), (6.6, 9.0, 5.4)), 3)
    d = join(d, capsule(q, (10.5, 3.5, -.6), (10.2, -10, -1.2), 2.2, 3.6), 3)
    return np.maximum(np.maximum(d, p[..., 2] - 1.4 - .25 * np.maximum(-2 - p[..., 1], 0)), np.abs(p[..., 1] + 4.5) - 13)


@onhead
def skull(p):
    return join(ellipsoid(p, (0, 1.5, .8), (8.8, 12.0, 10.6)), ellipsoid(p, (0, -5.5, 4.4), (7.9, 6.8, 7.8)), 3)


@onhead
def band(p):
    """The fur of the cap, low on the forehead."""
    a = np.arctan2(p[..., 2] / 13.0, p[..., 0] / 11.9)
    return np.sqrt((p[..., 0] - 11.9 * np.cos(a)) ** 2 + (p[..., 2] - 13.0 * np.sin(a) - .6) ** 2 + ((p[..., 1] - 7.75 - .04 * p[..., 2] - .25 * np.sin(a * 3 + 1)) / 1.2) ** 2) - 2.6 - .18 * np.sin(a * 7)


def catmull(P, n):
    P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    t = np.linspace(0, len(P) - 3 - 1e-6, n)
    i, u = t.astype(int), (t % 1)[:, None]
    a, b, c, d = P[i], P[i + 1], P[i + 2], P[i + 3]
    return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)


# the cap: a soft cone that rises, bends and hangs down on his left, with a bobble. s runs from 0 at the band to 1 at the bobble
CAP = catmull(np.array([(.137, 0, 1.666), (.135, .002, 1.704), (.122, .013, 1.748), (.099, .044, 1.778), (.076, .092, 1.778), (.061, .134, 1.742), (.055, .160, 1.684), (.053, .170, 1.622)]), 90)
CAPR = np.interp(np.linspace(0, 1, 90), np.linspace(0, 1, 8), [.119, .119, .104, .081, .059, .044, .033, .022])
BOB = np.array([.053, .172, 1.588])


def cap_at(p):
    """nearest place on the cap's middle line, and the distance to its cloth"""
    best, where = np.full(p.shape[:-1], 1e9), np.zeros(p.shape[:-1])
    for i in range(89):
        a, b = CAP[i], CAP[i + 1]
        t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        d = np.linalg.norm(p - a - t[..., None] * (b - a), axis=-1) - (CAPR[i] + (CAPR[i + 1] - CAPR[i]) * t)
        near = d < best
        best, where = np.where(near, d, best), np.where(near, (i + t) / 89, where)
    return best, where


@old
def cap(p):
    q = p * [1, 1.0, 1]
    q = np.stack([(q[..., 0] - .137) / (1 + .11 * ss(1.80, 1.70, p[..., 2])) + .137, q[..., 1] * (1 + .10 * ss(1.80, 1.70, p[..., 2])), q[..., 2]], -1)  # wider from front to back at the rim
    d, s = cap_at(q)
    a = np.arctan2(p[..., 1], p[..., 0] - .12)
    w = wander(p, 16., 1)
    d = d - .0085 * lobes(s * 17 + .9 * np.sin(a) + 1.7 * w) * ss(.16, .34, s) * ss(1, .8, s) - .0055 * lobes(a * 3 + 1.8 * w + s * 9) * ss(.02, .10, s) * ss(.4, .2, s)
    return np.where(p[..., 1] < .125, np.maximum(d, 1.684 - p[..., 2]), d)  # open below, but for the end that hangs down


@old
def bobble(p):
    return np.linalg.norm(p - BOB, axis=-1) - .033


# ---------- what hides him: overcoat, scarf, wool cap, helmet
def overcoat_out(p):
    """Navy wool down below the knee, collar up, big and a little round."""
    x, y, z = np.moveaxis(p, -1, 0)
    a, w = np.arctan2(x, z), wander(p, .12, 5)
    d = trunk(p) - 2.5
    low = np.clip((102 - y) / 53, 0, 1)
    rx, rz = 30.5 + 6 * low, 30 + 6.5 * low
    skirt = (np.hypot(x / rx, (z - 1.5) / rz) - 1) * np.minimum(rx, rz) - (.3 + 1.5 * low) * lobes(a * 4.5 + 1.4 * w + .6)
    d = join(d, np.maximum(skirt, y - 106), 8)
    d = d - .6 * np.exp(-((y - 122) / 10) ** 2) * lobes(y * .27 + np.abs(x) * .16 + 1.7 * w)
    front = z > 0
    lapel = ss(1.2, -.2, np.abs(x) - 3.2 - .30 * np.clip(y - 117, 0, 40)) * ss(116, 118, y) * ss(149, 146, y) * front
    flap = ss(.4, -.2, np.abs(np.abs(x) - 17) - 6.2) * ss(.4, -.2, np.abs(y - 101 + .12 * np.abs(x)) - 2.6) * front
    d = d - .75 * lapel - .5 * flap + .5 * np.exp(-((x - 3.4 - .28 * np.clip(y - 117, 0, 40)) / .35) ** 2) * front * (y < 146)  # the edge where it closes
    for by in (97, 107.5, 118):
        for bx in (-4.2, 0.9):
            d = join(d, np.maximum(np.hypot(x - bx, y - by) - 1.25, np.abs(trunk(p) - 3.0) - .45), .25) * 1. if by > 105 else d
    return join(d, sleeve(p, 1.6, -.6), 4)


def cloak(p):
    d = overcoat_out(p)
    x, y, z = np.moveaxis(p, -1, 0)
    slit = np.maximum(np.abs(x) - .5 - .05 * np.clip(99 - y, 0, 60), np.maximum(y - 95, z))  # cut open behind, for riding
    shell = np.where(y < 97, np.maximum(d, -(d + 1.2)), np.maximum(d, y - 149))
    shell = cut(np.maximum(shell, 49 + .8 * np.sin(np.arctan2(x, z) * 3) - y), slit, .8)
    up = y - 146
    r = np.hypot(x / (12.6 + .20 * up), (z + .8) / (12.4 + .22 * up)) - 1
    stand = np.maximum(np.maximum(np.abs(r * 13) - .75, np.abs(y - 154.5 - .12 * np.maximum(-z, 0)) - 8.5), 5.5 + .25 * (y - 150) - np.abs(np.where(z > 0, x, 99)))
    return join(shell, stand, 1.6)


def scarf(p):
    """Thick grey wool, twice round the neck and up over the chin, one end in front, one behind."""
    x, y, z = np.moveaxis(p, -1, 0)
    a, w = np.arctan2(x, z), wander(p, .3, 3)
    wave = lambda k: p - np.stack([0 * y, k, 0 * y], -1)
    d = join(ring(wave(.4 * np.sin(a * 2 + 1)), (0, 151.6, .6), 9.6, 10.6, 3.2, .05, 1.35), ring(wave(.7 * np.sin(a + .8)), (0, 157.6, 2.0), 9.3, 10.9, 3.0, -.10, 1.45), 1.0)
    d = d - .38 * lobes((y + 2.5 * np.sin(a + 1)) * .85 + 1.6 * w)
    lie = trunk(p) - 2.7
    tail = lambda cx, lo, hi, f: np.maximum(np.maximum(np.abs(lie - 1.1 - .35 * lobes((x - cx) * .5 + w)) - 1.0, np.abs(x - cx - .10 * (150 - y)) - 4.6), np.maximum(np.maximum(lo - y, y - hi), -z * f + 2))
    return join(join(d, tail(3.5, 123, 151, 1), 1.5), tail(-5, 116, 151, -1), 1.5)


@onhead
def toque(p):
    """A dark wool cap under the helmet, over forehead and ears."""
    rim = 3.3 - 5.2 * ss(9, -2, p[..., 2])
    d = np.maximum(ellipsoid(p, (0, 2.4, -.2), (11.3, 11.6, 13.0)), rim - p[..., 1])
    roll = np.maximum(ellipsoid(p, (0, 2.4, -.2), (12.0, 12.4, 13.8)), np.abs(p[..., 1] - rim - 1.6) - 1.6)
    return join(d, roll, .8)


@onhead
def helmet(p):
    """An ordinary bike helmet: a shell with long openings and a short peak."""
    q = half(p)
    x, y, z = np.moveaxis(q, -1, 0)
    c = (0, 5.2, -.6)
    out = ellipsoid(p, c, (13.7, 11.8, 16.6))
    d = np.maximum(np.maximum(out, -ellipsoid(p, c, (11.9, 10.0, 14.4))), 6.4 + .05 * p[..., 2] - 2.6 * ss(-3, -11, p[..., 2]) - y)
    lane = (x + .12 * np.abs(p[..., 2])) / (1 + .02 * y)
    for x0, z0, z1 in ((0, 1.5, 13), (0, -13, -1.5), (4.3, -1, 12), (4.3, -13, -4), (8.5, -7, 8)):
        slot = np.maximum(np.abs(lane - x0) - .95, np.maximum(z0 - p[..., 2], p[..., 2] - z1))
        d = cut(d, slot, .9)
    peak = np.maximum(np.maximum(np.abs(y - 7.2 + .10 * (p[..., 2] - 14)) - .35, np.hypot(x / 11.5, (p[..., 2] - 3) / 16.2) * 11.5 - 11.5), 9 - p[..., 2])
    strap = np.minimum(capsule(q, (11.6, 7, 4.5), (9.9, -6, 4.2), .3), capsule(q, (11.6, 7, -4), (9.9, -6, 4.0), .3))
    return np.minimum(join(d, peak, .6), strap)


# ---------- weights
def torso_weights(p):
    y = p[:, 1]
    a, b = ss(99, 112, y), ss(113, 127, y)
    return {"hips": 1 - a, "spine": a * (1 - b), "chest": a * b}


def limb(p, side, trunk_d, sleeve_d):
    q = p * [side, 1, 1]
    s = "L" if side > 0 else "R"
    a = ss(-5, 3, trunk_d - sleeve_d) * ss(-3, 6, (q - ARM) @ UP2) * (q[:, 0] > 5)
    e, g = ss(-5, 5, (q - FORE2) @ unit(UP2 + LOW2)), ss(8, 23, (q - FORE2) @ LOW2)
    k = 1 - np.abs(2 * e - 1)
    clav = (1 - a) * ss(6, 15, q[:, 0]) * ss(134, 146, q[:, 1]) * .65
    w = {"arm" + s: a * (1 - e) * (1 - .55 * k), "elbow" + s: a * .55 * k, "fore" + s: a * e * (1 - .55 * k) * (1 - g), "twist" + s: a * e * (1 - .55 * k) * g, "clav" + s: clav}
    return w, a + clav


def coat_weights(p, tr=trunk, sl=sleeve):
    w, rest = torso_weights(p), 1.
    td, sd = tr(p), sl(p)
    for side in (1, -1):
        l, a = limb(p, side, td, sd)
        w |= l
        rest = rest - a
    for k in ("hips", "spine", "chest"):
        w[k] = w[k] * np.clip(rest, 0, 1)
    k = ss(99, 86, p[:, 1]) * .5 * ss(-8, 12, p[:, 2]) * w["hips"]
    left = ss(-7, 7, p[:, 0])
    w["hips"] = w["hips"] - k
    return w | {"thighL": k * left, "thighR": k * (1 - left)}


def cloak_weights(p):
    w = coat_weights(p, lambda q: trunk(q) - 2.5, lambda q: sleeve(q, 1.6, -.6))
    low = ss(101, 80, p[:, 1])
    leg = low * (.12 + .83 * ss(-14, 8, p[:, 2]))
    left = ss(-8, 8, p[:, 0])
    base = w["hips"] + w["thighL"] + w["thighR"]
    return w | {"hips": base * (1 - leg), "thighL": base * leg * left, "thighR": base * leg * (1 - left)}


def scarf_weights(p):
    y = p[:, 1]
    up, near = ss(150, 159, y), (np.hypot(p[:, 0], p[:, 2] - 1) < 17)
    return {"chest": 1 - up * near * .85, "neck": up * near * .45, "head": up * near * .40}


def spread(w, faces, n, rounds):
    """Lets the weights run along the cloth: what is near through the air but far along the cloth, like sleeve and flank, does not mix."""
    names = list(w)
    W = np.stack([np.broadcast_to(np.asarray(w[k], float), (n,)) for k in names], 1)
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr()
    A = A.multiply(1 / np.maximum(np.asarray(A.sum(1)), 1)).tocsr()
    for _ in range(rounds):
        W = .4 * W + .6 * (A @ W)
    return {k: W[:, i] for i, k in enumerate(names)}


def rotation(a, b):
    v, c = np.cross(a, b), a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


def lowered(p, n, w):
    """From the pose with lifted arms, in which coats are modelled, back to the rest pose: undoes, point by point, what the bones will do."""
    R, t = np.zeros((len(p), 3, 3)), np.zeros((len(p), 3))
    for k, v in w.items():
        v = np.asarray(v, float)
        M, at = np.eye(3), np.zeros(3)
        name, side = k[:-1], -1. if k[-1] == "R" else 1.
        if name in ("arm", "elbow", "fore", "twist"):
            flip = np.diag([side, 1, 1])
            A, B = rotation(UP, UP2), rotation(LOW, LOW2)
            M = {"arm": A, "elbow": rotation(unit(UP + LOW), unit(UP2 + LOW2))}.get(name, B)
            old_at, new_at = (ARM, ARM) if name == "arm" else (FORE, FORE2)
            M = flip @ M @ flip
            at = flip @ new_at - M @ (flip @ old_at)
        R += v[:, None, None] * M
        t += v[:, None] * at
    q = np.linalg.solve(R, (p - t)[..., None])[..., 0]
    m = np.einsum("nij,ni->nj", R, n)
    return q, m / np.linalg.norm(m, axis=1, keepdims=True)


def leg_weights(p):
    q = half(p)
    a, k = ss(104, 86, q[:, 1]), ss(59, 46, q[:, 1])
    m, j = 1 - np.abs(2 * k - 1), (1 - np.abs(2 * a - 1)) * .5
    left = ss(-4, 4, p[:, 0])
    w = {"hips": (1 - a) * (1 - j)}
    for s, f in (("L", left), ("R", 1 - left)):
        w |= {"hip" + s: f * j, "thigh" + s: f * a * (1 - j) * (1 - k) * (1 - .6 * m), "knee" + s: f * a * (1 - j) * .6 * m, "shin" + s: f * a * (1 - j) * k * (1 - .6 * m)}
    return w


def boot_weights(p):
    foot, toe = ss(16, 9, p[:, 1]), ss(8.5, 14, p[:, 2])
    w = {}
    for s, f in (("L", p[:, 0] > 0), ("R", p[:, 0] <= 0)):
        w |= {"shin" + s: f * (1 - foot), "foot" + s: f * foot * (1 - toe), "toe" + s: f * foot * toe}
    return w


def glove_weights(p):
    q = half(p)
    s = (q - HAND) @ LOW
    d = {"palm": np.minimum.reduce([capsule(q, hand_at((0, y, 0)), hand_at((7.6, y * 1.4, 0)), 1.9) for y in (1.6, 0, -1.6)])}
    for f, P in FINGERS.items():
        for i in range(3):
            d[f"{f}{i + 1}"] = capsule(q, P[i] + (unit(P[1] - P[0]) * .9 if i == 0 else 0), P[i + 1], 1.)
    names = list(d)
    D = np.stack([d[n] for n in names], 1)
    W = np.exp(-(D - D.min(1, keepdims=True)) / .22)
    W /= W.sum(1, keepdims=True)
    arm, w = ss(1.0, -3.0, s), {}
    for side, f in (("L", p[:, 0] > 0), ("R", p[:, 0] <= 0)):
        w["fore" + side] = f * arm * .3
        w["twist" + side] = f * arm * .7
        for i, n in enumerate(names):
            w[("hand" if n == "palm" else n) + side] = f * (1 - arm) * W[:, i]
    return w


def sided(bone):
    return lambda p: {bone + "L": (p[:, 0] > 0) * 1., bone + "R": (p[:, 0] <= 0) * 1.}


only = lambda bone: lambda p: {bone: np.ones(len(p))}


def pack(w, n):
    names = list(w)
    W = np.stack([np.broadcast_to(np.asarray(w[k], float), (n,)) for k in names], 1)
    ids = np.array([INDEX[k] for k in names])
    order = np.argsort(-W, 1)[:, :4]
    if order.shape[1] < 4:
        order = np.pad(order, ((0, 0), (0, 4 - order.shape[1])))
        top = np.take_along_axis(W, order, 1) * (np.arange(4) < W.shape[1])
    else:
        top = np.take_along_axis(W, order, 1)
    top = np.maximum(top, 0)
    top = np.round(top / np.maximum(top.sum(1, keepdims=True), 1e-9) * 255)
    top[:, 0] += 255 - top.sum(1)
    return ids[order].astype(np.uint8), top.astype(np.uint8)


# ---------- from a distance function to a mesh
def surface(f, box, step):
    axes = [np.arange(a, b + step, step) for a, b in zip(box[:3], box[3:])]
    X, Z = np.meshgrid(axes[0], axes[2], indexing="ij")
    field = np.stack([f(np.stack([X, np.full_like(X, y), Z], -1)) for y in axes[1]], 1).astype(np.float32)
    field = np.clip(field, -4 * step, 4 * step)
    for i in range(3):
        s = [slice(None)] * 3
        for e in (0, -1):
            s[i] = e
            field[tuple(s)] = np.maximum(field[tuple(s)], step)
    v, faces, _, _ = marching_cubes(field, 0., spacing=(step,) * 3)
    v = v + [a[0] for a in axes]
    n = slope(f, v, step * .5)
    v = v - np.clip(f(v), -step, step)[:, None] * n * .8
    a, b, c = (v[faces[:, i]] for i in range(3))
    if (np.cross(b - a, c - a) * n[faces[:, 0]]).sum() < 0:
        faces = faces[:, ::-1]
    return v, faces, slope(f, v, step * .5)


def slope(f, v, e):
    g = np.stack([f(v + e * np.eye(3)[i]) - f(v - e * np.eye(3)[i]) for i in range(3)], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


SOLID = (trunk, trousers, boot, glove, collar, beard, hair, band, cap, skull)


def open_sky(v, n, solids):
    """How much of the light round about reaches a point: 1 all, 0 none."""
    shut = np.zeros(len(v))
    for h, k in ((.8, .5), (1.8, .4), (4., .32), (8., .26)):
        q = v + n * h
        d = np.minimum.reduce([f(q) for f in solids])
        shut += k * np.clip((h - d) / h, 0, 1.6)
    return np.clip(1 - .62 * shut, .06, 1)


OUT, BLOB, SIZE = {"parts": {}, "strands": {}}, [], 0


def put(a):
    global SIZE
    a = np.ascontiguousarray(a)
    b = a.tobytes()
    at = SIZE
    b += b"\0" * (-len(b) % 4)
    BLOB.append(b)
    SIZE += len(b)
    return at


LO, HI = np.array([-90, -5, -60.]), np.array([90, 205, 60.])
game = lambda v: v * [-1, 1, -1]


def save(name, v, faces, n, skin, light, aux=None, uv=None, jaw=None, seam=None):
    """aux: light, swing (or looseness), jaw (how far a point goes with it), seam (distance, .5 is on it, 6 cm from 0 to 1)"""
    q = np.round((v - LO) / (HI - LO) * 65535).clip(0, 65535).astype(np.uint16)
    ids, w = skin
    # one side of the world is mirrored twice (x and z), so the order of the corners stays
    o = {"n": len(v), "pos": put(np.concatenate([q, np.zeros((len(q), 1), np.uint16)], 1)), "nrm": put(np.concatenate([np.round(game(n) * 127), np.zeros((len(n), 1))], 1).astype(np.int8)), "ids": put(ids), "w": put(w), "aux": put(np.round(np.stack([np.broadcast_to(np.asarray(x, float), (len(v),)) for x in (light, 0 if aux is None else aux, 0 if jaw is None else jaw, 1 if seam is None else .5 + seam / 6)], 1) * 255).clip(0, 255).astype(np.uint8)), "faces": put(faces.astype(np.uint16 if len(v) < 65536 else np.uint32)), "wide": len(v) >= 65536, "f": len(faces)}
    if uv is not None:
        o["uv"] = put(uv.astype(np.float32))
    OUT["parts"][name] = o
    print(f"{name:10s} {len(v):7d} points {len(faces):7d} triangles")


# ---------- hair and fur
MIX = [None, None]  # the corners and shares of the last roots, to give them the weights of the cloth they stand on


def roots(v, faces, n, count, rng, keep=None):
    a, b, c = (v[faces[:, i]] for i in range(3))
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    if keep is not None:
        area = area * keep((a + b + c) / 3, n[faces].mean(1))
    pick = rng.choice(len(faces), count, p=area / area.sum())
    u, w = rng.random((2, count, 1))
    u, w = np.where(u + w > 1, 1 - u, u), np.where(u + w > 1, 1 - w, w)
    f = faces[pick]
    MIX[:] = [f, np.concatenate([1 - u - w, u, w], 1)]
    m = n[f[:, 0]] * (1 - u - w) + n[f[:, 1]] * u + n[f[:, 2]] * w
    return a[pick] + u * (b - a)[pick] + w * (c - a)[pick], m / np.linalg.norm(m, axis=1, keepdims=True)


def strands(name, at, normal, length, fall, skin, rng, thick, clump, tangle, comb=(0, -1, 0), curl=0., gather=.4, sway=None, steps=13, light=None):
    """Each strand leaves along the normal and bends towards comb. Neighbours in one cell lean alike and draw together at their tips: locks, not fuzz."""
    count = len(at)
    _, key = np.unique(np.floor((at + rng.normal(0, clump * .18, at.shape)) / clump).astype(np.int64), axis=0, return_inverse=True)
    key = key.ravel()
    cells = key.max() + 1
    lean = rng.normal(0, 1, (cells, 3))[key] * tangle + rng.normal(0, 1, (count, 3)) * tangle * .4
    size = length * rng.uniform(.62, 1.12, count) * rng.uniform(.8, 1.15, cells)[key]
    goal = np.broadcast_to(np.asarray(comb, float), (count, 3))
    P, p = np.empty((count, steps, 3)), at.copy()
    for k in range(steps):
        P[:, k] = p
        t = k / (steps - 1)
        m = fall * min(1., 1.5 * t + .15)
        d = normal * (1 - m) + goal * m + lean * .5
        p = p + d / np.linalg.norm(d, axis=1, keepdims=True) * (size / (steps - 1))[:, None]
    tip = P[:, -1]
    total, n = np.zeros((cells, 3)), np.zeros(cells)
    np.add.at(total, key, tip)
    np.add.at(n, key, 1)
    pull = (total[key] / n[key][:, None] - tip) * gather
    P = P + pull[:, None] * (np.linspace(0, 1, steps) ** 1.7)[None, :, None]
    # four points of a Bezier curve that pass through the thirds
    a, d, x, y = P[:, 0], P[:, -1], P[:, (steps - 1) // 3], P[:, 2 * (steps - 1) // 3]
    b, c = (-5 * a + 18 * x - 9 * y + 2 * d) / 6, (2 * a - 9 * x + 18 * y - 5 * d) / 6
    q = np.concatenate([a, b, c, d], 1)
    ids, w = skin
    order = rng.permutation(count)  # so that a part of the list is a thinner coat of the same shape
    byte = lambda v: np.broadcast_to(np.round(np.asarray(v, float) * 255).clip(0, 255), (count,)).astype(np.uint8)
    look = np.stack([byte(rng.random(count)), byte(thick * rng.uniform(.75, 1.2, count) / .06), byte(0 if sway is None else sway), byte(curl / .8), byte(rng.random(cells)[key]), byte(1 if light is None else light), byte(0), byte(0)], 1)
    OUT["strands"][name] = {"n": count, "at": put(np.round((game(q.reshape(-1, 3)).reshape(-1, 12) - np.tile([0, 100, 0], 4)) * 250).clip(-32767, 32767).astype(np.int16)[order]), "nrm": put(np.concatenate([np.round(game(normal) * 127), np.zeros((count, 1))], 1).astype(np.int8)[order]), "ids": put(ids[order]), "w": put(w[order]), "look": put(look[order])}
    print(f"{name:10s} {count:7d} strands")


# ---------- the face
def loop(faces, n):
    """One round of Loop's subdivision: the matrix from old points to new ones, and the new faces."""
    e = np.sort(np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]), 1)
    E, inv, cnt = np.unique(e, axis=0, return_inverse=True, return_counts=True)
    inv = inv.ravel()
    m, far = len(faces), np.concatenate([faces[:, 2], faces[:, 0], faces[:, 1]])
    edge = cnt[inv] == 1
    row, col, val = [], [], []
    add = lambda r, c, v: (row.append(r), col.append(c), val.append(np.broadcast_to(v, len(r)).astype(float)))
    rim = np.flatnonzero(cnt == 1)
    inner = np.flatnonzero(cnt != 1)
    for i in (0, 1):
        add(n + rim, E[rim, i], .5)
        add(n + inner, E[inner, i], .375)
    add(n + inv[~edge], far[~edge], .25 / np.maximum(cnt[inv[~edge]], 1))
    onrim = np.zeros(n, bool)
    onrim[E[rim].ravel()] = True
    deg = np.bincount(E.ravel(), minlength=n)
    b = np.where(deg == 3, 3 / 16, 3 / (8 * np.maximum(deg, 1)))
    soft = np.flatnonzero(~onrim)
    add(soft, soft, 1 - deg[soft] * b[soft])
    for i in (0, 1):
        r = E[:, i]
        k = ~onrim[r]
        add(r[k], E[k, 1 - i], b[r[k]])
        add(E[rim, i], E[rim, 1 - i], .125)
    hard = np.flatnonzero(onrim)
    add(hard, hard, .75)
    M = coo_matrix((np.concatenate(val), (np.concatenate(row), np.concatenate(col))), (n + len(E), n)).tocsr()
    a, b2, c = n + inv[:m], n + inv[m:2 * m], n + inv[2 * m:]
    F = np.concatenate([np.stack([faces[:, 0], a, c], 1), np.stack([a, faces[:, 1], b2], 1), np.stack([c, b2, faces[:, 2]], 1), np.stack([a, b2, c], 1)])
    return M.multiply(1 / np.asarray(M.sum(1))).tocsr(), F


FACE = {"REyeBlinkTop": "lidR", "LEyeBlinkTop": "lidL", "REyeBlinkBottom": "lowR", "LEyeBlinkBottom": "lowL", "REye": "eyeR", "LEye": "eyeL", "RInnerEyebrow": "browR", "ROuterEyebrow": "browR", "LInnerEyebrow": "browL", "LOuterEyebrow": "browL",
        "RCheek": "cheekR", "LCheek": "cheekL", "RMouthCorner": "cornR", "LMouthCorner": "cornL", "MUpperLip": "lipU", "RUpperlip": "lipU", "LUpperlip": "lipU", "MBottomLip": "lipD", "RMouthBottom": "lipD", "LMouthBottom": "lipD", "Neck": "neck", "Spine2": "chest"}


EYE = np.array([3.427 * 1.105, 0, EYES[2]])  # the middle of his left eyeball
BIG = 1.24


def kinder(P, ball):
    """The kindest old man of Barcelona: a round face with full cheeks, a broad nose, larger eyes."""
    q = P - [0, EYES[1], 0]
    side, x = np.where(q[:, :1] < 0, -1., 1.), np.abs(q[:, 0])
    y, z = q[:, 1], q[:, 2]
    wide = 1.105 + .05 * ss(-1, -6, y) * ~ball
    x = x * wide
    out = np.stack([x, y, z], 1)
    front = ss(1, 6, z)
    apple = np.exp(-(((x - 5.6) / 2.7) ** 2 + ((y + 3.9) / 2.3) ** 2)) * front * ~ball
    out += apple[:, None] * [.45, .10, 1.15]
    jowl = np.exp(-(((x - 6.8) / 2.6) ** 2 + ((y + 7.5) / 2.8) ** 2)) * front * ~ball
    out += jowl[:, None] * [.6, 0, .6]
    tip = np.exp(-((x / 1.9) ** 2 + ((y + 4.1) / 1.7) ** 2)) * ss(9.5, 12, z)
    out = out + tip[:, None] * ((out - [0, -4.1, 11.8]) * [.30, .20, .16] + [0, .05, .25])
    kind = lambda cx, cy, rx, ry: (np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)) * front * ~ball)[:, None]
    out += kind(1.7, 2.0, 1.7, 1.3) * [.10, .55, .20] + kind(6.6, 1.6, 1.8, 1.5) * [.10, -.40, .10] + kind(4.2, 2.6, 2.6, 1.0) * [0, .25, .10]  # brows that rise towards the middle, without a frown
    r = np.linalg.norm((out - EYE) * [1, 1, .6], axis=1)
    k = np.where(ball, 1., np.exp(-(np.maximum(r - 1.9, 0) / 1.2) ** 2))
    out = EYE + (out - EYE) * (1 + (BIG - 1) * k[:, None])
    return out * np.concatenate([side, np.ones((len(q), 2))], 1) + [0, EYES[1], 0]


def face(path, folder):
    d = np.load(path)
    names = [str(b).replace("Bip01 ", "") for b in d["bones"]]
    P = d["points"][:, [0, 2, 1]] * [100, 100, -100]
    at = d["at"][:, [0, 2, 1]] * [100, 100, -100]
    eye = (at[names.index("LEye")] + at[names.index("REye")]) / 2
    P = (P - eye) * HEAD + EYES
    used, faces = np.unique(d["faces"], return_inverse=True)
    faces, P, W, uv = faces.reshape(-1, 3), P[used], d["weights"][used], d["uvs"]
    _, first, weld = np.unique(np.round(P, 3), axis=0, return_index=True, return_inverse=True)  # one point where the character has two for its picture's seam
    faces, P, W = weld.ravel()[faces], P[first], W[first]
    good = (faces[:, 0] != faces[:, 1]) & (faces[:, 1] != faces[:, 2]) & (faces[:, 0] != faces[:, 2])
    faces, uv = faces[good], uv[good]
    P = kinder(P, W[:, [names.index("LEye"), names.index("REye")]].max(1) > .9)
    for _ in range(2):
        M, faces2 = loop(faces, len(P))
        P, W = M @ P, M @ W
        mid = lambda a, b: (uv[:, a] + uv[:, b]) / 2
        ab, bc, ca = mid(0, 1), mid(1, 2), mid(2, 0)
        uv = np.concatenate([np.stack([uv[:, 0], ab, ca], 1), np.stack([ab, uv[:, 1], bc], 1), np.stack([ca, bc, uv[:, 2]], 1), np.stack([ab, bc, ca], 1)])
        faces = faces2
    N = slope_of(P, faces)
    paint(P, faces, uv, folder)
    corner = np.concatenate([faces.reshape(-1, 1), np.round(uv.reshape(-1, 2) * 16384)], 1)
    U, first, inv = np.unique(corner, axis=0, return_index=True, return_inverse=True)
    v = U[:, 0].astype(int)
    w = {}
    for i, n in enumerate(names):
        w[FACE.get(n, "head")] = w.get(FACE.get(n, "head"), 0) + W[v, i]
    eyeball = (w["eyeL"] + w["eyeR"]) > .85
    light = open_sky(P[v], N[v], (beard, hair, band, moustache))
    light = np.where(eyeball, 1, light)
    jaw = sum(W[v, names.index(b)] * k for b, k in (("MJaw", 1), ("MBottomLip", 1), ("LMouthBottom", 1), ("RMouthBottom", 1), ("MTongue", 1), ("LMouthCorner", .45), ("RMouthCorner", .45), ("LMasseter", .35), ("RMasseter", .35)))
    save("face", P[v], inv.reshape(-1, 3), N[v], pack(w, len(v)), light, eyeball * 1., uv.reshape(-1, 2)[first], jaw=np.clip(jaw, 0, 1))
    OUT["eye"] = [EYE[0], EYE[1] + EYES[1], EYE[2]]


def slope_of(P, F):
    n = np.zeros_like(P)
    c = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for i in range(3):
        np.add.at(n, F[:, i], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def paint(P, F, uv, folder):
    """Colour and relief of the face: the character's own, with red cheeks and nose, and the lines that years of laughing leave."""
    col = np.asarray(Image.open(folder / "m004_head_color.tga").convert("RGB"), np.float32) / 255
    rel = np.asarray(Image.open(folder / "m004_head_normal.tga").convert("RGB"), np.float32) / 255
    S = col.shape[0]
    where = np.zeros((S, S, 3), np.float32)
    q = uv * [S, -S] + [0, S]
    for f, t in zip(F, q):
        x0, y0 = np.floor(t.min(0)).astype(int).clip(0, S - 1)
        x1, y1 = np.ceil(t.max(0)).astype(int).clip(0, S - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        a, b, c = t
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-9:
            continue
        u = ((b[1] - c[1]) * (X + .5 - c[0]) + (c[0] - b[0]) * (Y + .5 - c[1])) / den
        v = ((c[1] - a[1]) * (X + .5 - c[0]) + (a[0] - c[0]) * (Y + .5 - c[1])) / den
        k = (u > -.02) & (v > -.02) & (u + v < 1.02)
        where[Y[k], X[k]] = (u[k, None] * P[f[0]] + v[k, None] * P[f[1]] + (1 - u - v)[k, None] * P[f[2]])
    x, y, z = np.abs(where[..., 0]), where[..., 1] - EYES[1], where[..., 2]
    skin = (z > 3) & (y > -8.5) & (where[..., 1] > 0) & (np.arange(S)[:, None] < S * .72)
    veil = lambda cx, cy, rx, ry: np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
    warm = np.maximum.reduce([.42 * veil(5.4, -3.7, 2.7, 2.1), .46 * veil(0, -4.1, 2.0, 1.6) * (z > 10.5), .16 * veil(0, 4.6, 6, 1.6), .22 * veil(8.0, -2, 2, 4)]) * skin
    col = np.where(skin[..., None], col * 1.06 * (1 - .10 * np.array([0, .6, 1.])) + .02, col)
    col = col * (1 - warm[..., None] * (1 - np.array([1.0, .50, .47])))
    # fine veins on cheeks and nose, as frost and good wine leave them
    rng = np.random.default_rng(12)
    from PIL import ImageDraw
    veins = Image.new("L", (S * 2, S * 2), 0)
    pen = ImageDraw.Draw(veins)
    rows, cols = np.nonzero((warm > .22) & (z > 6) & (y < 0))
    chance = warm[rows, cols] ** 2
    for i in rng.choice(len(rows), 420, p=chance / chance.sum()):
        a, q0 = rng.uniform(0, 6.3), np.array([cols[i], rows[i]], float) * 2
        for _ in range(int(rng.integers(8, 34))):
            a += rng.normal(0, .55)
            q1 = q0 + 3.2 * np.array([np.cos(a), np.sin(a)])
            pen.line([tuple(q0), tuple(q1)], fill=int(rng.integers(90, 230)), width=int(rng.choice([1, 2, 2])))
            q0 = q1
    veins = gaussian_filter(np.asarray(veins, np.float32).reshape(S, 2, S, 2).mean((1, 3)) / 255, .55) * skin * ss(.12, .40, warm)
    col = col * (1 - veins[..., None] * np.array([.22, .62, .55]))
    # lines: each a curve y(x) with a depth, a width and an extent, in cm from the middle of the eyes
    h = np.zeros((S, S), np.float32)
    for x0, x1, y0, slope, bow, deep, wide in ((6.1, 8.7, .55, .40, .08, .65, .15), (6.2, 9.0, .15, .10, .05, .75, .15), (6.2, 8.8, -.35, -.22, -.05, .7, .15), (5.9, 8.4, -.9, -.45, -.07, .6, .15), (5.6, 7.6, -1.5, -.55, -.06, .45, .15),  # laughter lines
                                               (1.9, 5.6, -1.75, -.02, .13, 1., .16), (2.1, 6.1, -2.45, -.05, .13, .7, .19),  # under the eyes
                                               (0, 5.4, 4.0, .02, -.03, .6, .16), (0, 5.8, 4.9, .03, -.03, .5, .17)):  # brow
        m = (x0 + x1) / 2
        line = y0 + slope * (x - x0) + bow * (x - m) ** 2 - (bow * (x0 - m) ** 2)
        line = line + .05 * np.sin(x * 5.1 + y0 * 9)
        h -= deep * np.exp(-((y - line) / wide) ** 2) * ss(x0 - .25, x0 + .45, x) * ss(x1 + .3, x1 - .6, x) * skin
    fold = 2.7 + (-4.6 - y) * .95  # from the wings of the nose down past the mouth
    h -= 1.0 * np.exp(-((x - fold) / .20) ** 2) * ss(-4.4, -5.0, y) * ss(-8.6, -7.4, y) * skin
    h = gaussian_filter(h, 1.1)
    gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0)
    n = rel * 2 - 1
    n[..., 0] -= gx * 3.6
    n[..., 1] += gy * 3.6
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    col = col * (1 + .11 * np.minimum(h, 0))[..., None]
    Image.fromarray((col.clip(0, 1) * 255 + .5).astype(np.uint8)).save(ROOT / "public/data/film-santa-face.webp", quality=92, method=6)
    Image.fromarray(((n * .5 + .5).clip(0, 1) * 255 + .5).astype(np.uint8)).save(ROOT / "public/data/film-santa-face-n.webp", quality=92, method=6)


# ---------- everything
def main():
    rng = np.random.default_rng(24)
    meshes = {}

    def part(name, f, box, step, weights, solids=SOLID, aux=None, light=1., rounds=0, raised=False, seam=None):
        """raised: modelled with lifted arms; seam: its seams"""
        v, faces, n = surface(f, box, step)
        w = weights(v)
        if rounds:
            w = spread(w, faces, len(v), rounds)
        shade = open_sky(v, n, solids) * light
        more = None if aux is None else aux(v), None if seam is None else seam(v)
        if raised:
            v, n = lowered(v, n, w)
        meshes[name], SKIN[name] = (v, faces, n), (list(w), np.stack([np.broadcast_to(np.asarray(k, float), (len(v),)) for k in w.values()], 1), shade)
        save(name, v, faces, n, pack(w, len(v)), shade, more[0], seam=more[1])

    SKIN = {}
    head_old = lambda x0, y0, z0, x1, y1, z1: tuple(np.concatenate([(np.array([y0, z0, x0]) - [0, 1.62, .205]) * 100 * HEAD + EYES, (np.array([y1, z1, x1]) - [0, 1.62, .205]) * 100 * HEAD + EYES]))
    swing = lambda v: ss(.12, 1, cap_at(((v - EYES) / (100 * HEAD))[:, [2, 0, 1]] + [.205, 0, 1.62])[1])
    wrist = lambda p: {"foreL": (p[:, 0] > 0) * .3, "twistL": (p[:, 0] > 0) * .7, "foreR": (p[:, 0] <= 0) * .3, "twistR": (p[:, 0] <= 0) * .7}
    head = lambda x, y0, y1, z0, z1: (-x, EYES[1] + y0, z0, x, EYES[1] + y1, z1)
    part("coat", coat, (-76, 84, -34, 76, 162, 44), .62, coat_weights, solids=(coat, belt, hem, collar, beard), rounds=14, raised=True, seam=seams)
    part("belt", belt, (-34, 100, -30, 34, 117, 44), .5, coat_weights, solids=(trunk, belt, trousers))
    part("buckle", buckle, (-8, 100, 6, 8, 118, 46), .17, coat_weights, solids=(belt, buckle))
    part("hem", hem, (-34, 84, -30, 34, 96, 38), .7, coat_weights, light=.8)
    part("placket", placket, (-5, 86, 6, 5, 148, 44), .6, coat_weights, light=.8)
    part("collar", collar, (-17, 142, -17, 17, 157, 17), .5, only("chest"), light=.8)
    part("cuff", cuff, (-62, 88, -14, 62, 120, 24), .5, wrist, light=.8)
    part("trousers", trousers, (-25, 25, -22, 25, 112, 22), .75, leg_weights, rounds=4)
    part("boot", boot, (-20, -1, -12, 20, 35, 22), .42, boot_weights)
    part("boottop", boottop, (-24, 28, -14, 24, 39, 14), .5, sided("shin"), light=.8)
    part("glove", glove, (-66, 76, -12, 66, 110, 34), .23, glove_weights, solids=(glove,))
    part("cap", cap, head_old(-.02, -.15, 1.64, .28, .22, 1.86), .4, only("head"), aux=swing)
    part("band", band, head(16, 1, 12, -17, 18), .4, only("head"), light=.8)
    part("bobble", bobble, head_old(.0, .12, 1.54, .1, .22, 1.64), .3, only("head"), aux=lambda v: np.ones(len(v)), light=.8)
    part("beard", beard, head(15, -34, 6, -4, 18), .3, only("head"), light=.7)
    part("moustache", moustache, head(9, -10, -4, 8, 15), .16, only("head"), light=.8)
    part("brows", brows, head(8, 1, 5, 7, 13), .10, sided("brow"), light=.8)
    part("hair", hair, head(15, -19, 9.5, -15, 6), .34, only("head"), light=.7)
    loose = lambda v: ss(94, 50, v[:, 1]) * (1 - .8 * ss(-12, 10, v[:, 2]))
    part("cloak", cloak, (-80, 46, -44, 80, 166, 48), .85, cloak_weights, solids=(cloak,), aux=loose, rounds=10, raised=True)
    part("scarf", scarf, (-20, 114, -34, 20, 166, 34), .42, scarf_weights, solids=(scarf, overcoat_out), aux=lambda v: ss(146, 118, v[:, 1]) * (v[:, 2] < 0))
    part("toque", toque, head(14, -5, 15, -15, 15), .42, only("head"), solids=(helmet, toque))
    part("helmet", helmet, head(15, -7, 18, -18, 18), .30, only("head"), solids=(helmet,))
    face(sys.argv[1], Path(sys.argv[2]))

    def fur(name, on, count, length, **o):
        keep = o.pop("keep", None)
        at, n = roots(*meshes[on], count, rng, keep)
        corners, share = MIX
        names, W, shade = SKIN[on]
        own = lambda a: (a[corners] * (share[..., None] if a.ndim == 2 else share)).sum(1)
        w = own(W)
        o = {"fall": .42, "thick": .04, "clump": .8, "tangle": 1.0, "gather": .3} | {k: (v(at) if k in ("sway", "comb") and callable(v) else v) for k, v in o.items()}
        strands(name, at, n, length(at) if callable(length) else length, o.pop("fall"), pack({k: w[:, i] for i, k in enumerate(names)}, count), rng, o.pop("thick"), o.pop("clump"), o.pop("tangle"), light=np.clip(own(shade) * o.pop("lit", 1.15), 0, 1), **o)

    out_of_trunk = lambda m, n: ((n * slope(trunk, m, .5)).sum(1) > .15) * 1.
    free = lambda m, n: out_of_trunk(m, n) * (np.abs(LINE(m)) > 3.7)  # not under the belt
    fur("hem", "hem", 34000, 1.9, keep=out_of_trunk)
    fur("placket", "placket", 15000, 1.8, keep=free)
    fur("collar", "collar", 18000, 2.1)
    fur("cuff", "cuff", 28000, 1.8, thick=.030, tangle=.8)
    fur("boottop", "boottop", 19000, 1.8)
    fur("band", "band", 56000, 1.9, thick=.028, tangle=.75, clump=1.0, fall=.5)
    fur("bobble", "bobble", 15000, 2.3, thick=.028, sway=lambda v: np.ones(len(v)), fall=.2)
    up = lambda v: v[:, 1] - EYES[1]
    x = lambda v: np.abs(v[:, 0])
    side = lambda v, k, down, back: np.stack([np.sign(v[:, 0]) * k, np.broadcast_to(down, len(v)), np.broadcast_to(back, len(v))], 1)
    # shorter round the mouth, so that the smile stays free; combed out at the sides
    mouth = lambda v: np.exp(-((x(v) / 5.2) ** 2 + ((up(v) + 9.2) / 2.2) ** 2))
    fur("beard", "beard", 46000, lambda v: np.interp(up(v), [-26, -16, -8, 2], [8.5, 8., 5.4, 3.2]) * (1 - .72 * mouth(v)), fall=.86, comb=lambda v: side(v, .22 * ss(2, 9, x(v)), -.95, .14), curl=.6, clump=1.1, tangle=.24, gather=.5, thick=.026, sway=lambda v: ss(-10, -26, up(v)),
        keep=lambda m, n: 1. * ~((np.abs(m[:, 0]) < 4.8) & (((up(m) > -9.9) & (m[:, 2] > 3)) | ((up(m) > -15.5) & (np.linalg.norm((m - [0, EYES[1] - 10, 5.5]) / [4.6, 5.0, 5.6], axis=1) < 1.12)))), lit=1.45)
    fur("hair", "hair", 34000, lambda v: np.interp(up(v), [-15, -6, 6], [4.5, 7.5, 10.5]), fall=.9, comb=lambda v: side(v, .10, -.98, -.10), curl=.75, clump=1.2, tangle=.24, gather=.5, thick=.026, lit=1.45, keep=lambda m, n: ((up(m) < 7) & (n[:, 1] > -.6)) * 1.)
    fur("moustache", "moustache", 17000, lambda v: np.interp(x(v), [0, 1.2, 3, 7], [1.2, 1.9, 3.9, 3.0]), fall=.80, comb=lambda v: side(v, .84, np.interp(x(v), [0, 3, 5, 7], [-.62, -.55, -.42, .05]), np.interp(x(v), [0, 2.5, 4], [.35, .15, -.05])), curl=.35, clump=.75, tangle=.30, gather=.42, thick=.021, keep=lambda m, n: ((n[:, 2] > .25) | (np.abs(m[:, 0]) > 5)) * 1.)  # none behind the lip
    fur("brows", "brows", 4600, 1.35, fall=.80, comb=lambda v: side(v, .90, np.interp(x(v), [1.5, 4, 6.5], [.30, .02, -.50]), .10), clump=.4, tangle=.38, gather=.12, thick=.017, keep=lambda m, n: (n[:, 2] > 0) * 1.)
    nap = dict(fall=.7, thick=.010, clump=.45, tangle=.9, gather=.1)  # the nap of the wool, which catches light at the edge of him
    fur("woolcoat", "coat", 90000, .20, **nap)
    fur("woolcap", "cap", 26000, .20, sway=swing, **nap)
    OUT.update({"min": [LO[0], LO[1], LO[2]], "max": [HI[0], HI[1], HI[2]], "credit": "Face: Male_Adult_03, Microsoft Rocketbox avatar library, MIT licence"})
    (ROOT / "public/data/film-santa.bin.gz").write_bytes(gzip.compress(b"".join(BLOB), 9, mtime=0))
    (ROOT / "public/data/film-santa.json").write_text(json.dumps(OUT, separators=(",", ":")))
    print("film-santa.bin.gz", SIZE / 1e6, "MB before packing,", (ROOT / "public/data/film-santa.bin.gz").stat().st_size / 1e6, "after")


if __name__ == "__main__":
    main()
