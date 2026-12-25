"""Santa Claus for the film, on the bones of src/hero/rig.js: skin and clothes as distance functions, hair and fur as single strands.

He is the man of our first film (barcelona-pixel-map, cinema/santa_body.py): the same beard, brows, hair and cap, now on a skeleton. His face comes from
"Male_Adult_03" of the Microsoft Rocketbox avatar library (MIT licence, github.com/microsoft/Microsoft-Rocketbox), rounded, with lines of age and red cheeks.
With him the dark long coat with a hood that hides him, and nothing in the hood but black.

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


def sleeve(p, more=0., end=2.2):
    q = half(p)
    along = (q - ARM) @ UP
    a = capsule(q, ARM, FORE, 8.0 + more, 7.3 + more)
    b = capsule(q, FORE, HAND - LOW * end, 7.3 + more, 6.0 + more)
    d = join(a, b, 2.5)
    e = (q - FORE) @ unit(UP + LOW)
    side = np.arctan2((q - FORE) @ np.cross(UP, [0, 0, 1.]), q[..., 2] - FORE[2])
    d = d + .38 * np.sin(e * 1.15 + 1.3 * np.sin(side * 2 + 1)) * np.exp(-(e / 9.) ** 2) + .16 * np.sin(along * .9 + 2 * np.sin(side * 2)) * np.exp(-((along - 9) / 8.) ** 2)
    return np.maximum(d, (q - HAND) @ LOW + end)


def coat(p):
    d = trunk(p)
    x, y, z = np.moveaxis(p, -1, 0)
    a, h = np.arctan2(x, z - 1), y - 105 + .13 * z
    d = d + .42 * np.exp(-((np.abs(h) - 4.6) / 4.6) ** 2) * np.sin(a * 17 + 2.2 * np.sin(a * 3)) + .3 * np.sin(y * .5 + 3 * np.sin(a * 2)) * np.exp(-((y - 126) / 9) ** 2)
    d = d + .6 * np.exp(-(h / 3.4) ** 2)
    d = np.maximum(d, 87.5 + .8 * np.sin(a * 5) - y)
    return join(d, sleeve(p), 3.2)


LINE = lambda p: p[..., 1] - 105 + .13 * p[..., 2]
belt = lambda p: np.maximum(trunk(p) + .6 * np.exp(-(LINE(p) / 3.4) ** 2) - 1.05, np.abs(LINE(p)) - 2.9)
placket = lambda p: np.maximum(np.maximum(np.maximum(trunk(p) - 1.5, np.abs(p[..., 0]) - 3.1), 8 - p[..., 2]), p[..., 1] - 146)
hem = lambda p: np.maximum(trunk(p) - 1.9, np.abs(p[..., 1] - 90.4) - 3.3)
collar = lambda p: ring(p, (0, 150.2, -.6), 10.2, 10.0, 2.9, -.22, 1.15)
cuff = lambda p: round_limb(half(p), HAND - LOW * 1.5, LOW, 5.6, 2.2)


def round_limb(q, at, way, r, thick):
    s = (q - at) @ way
    return np.sqrt((np.linalg.norm(q - at - s[..., None] * way, axis=-1) - r) ** 2 + (s / 1.35) ** 2) - thick


def trousers(p):
    q = half(p)
    d = join(capsule(q, THIGH + [0, -2, 0], SHIN, 12.2, 9.4), capsule(q, SHIN, [9.9, 30, 0], 9.4, 8.4), 3)
    d = join(d, ellipsoid(p, (0, 96, -.5), (20, 13, 16)), 6)
    e = q[..., 1] - SHIN[1]
    a = np.arctan2(q[..., 0] - 9.6, q[..., 2])
    d = d + .35 * np.sin(e * .8 + 1.5 * np.sin(a * 2)) * np.exp(-((np.abs(e) - 5) / 8) ** 2)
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


@old
def beard(p):
    q = mir(p)
    d = join(ellipsoid(p, (.212, 0, 1.478), (.060, .083, .078)), ellipsoid(p, (.236, 0, 1.400), (.050, .062, .098)), .03)
    d = join(d, capsule(q, (.158, .083, 1.625), (.196, .072, 1.520), .013, .027), .022)
    return np.maximum(d, -ellipsoid(p, (.262, 0, 1.546), (.020, .022, .0065)))


@old
def moustache(p):
    q = mir(p)
    return join(capsule(q, (.250, .006, 1.557), (.246, .036, 1.549), .0085, .0100), capsule(q, (.246, .036, 1.549), (.226, .068, 1.560), .0100, .0040), .008)


@old
def brows(p):
    q = mir(p)  # high at the nose and falling outwards: a kind look
    return join(capsule(q, (.2412, .0125, 1.6470), (.2370, .031, 1.6485), .0034, .0034), capsule(q, (.2370, .031, 1.6485), (.2235, .0515, 1.6415), .0034, .0022), .004)


@old
def hair(p):
    q = mir(p)
    d = join(ellipsoid(p, (.118, 0, 1.625), (.110, .101, .116)), ellipsoid(q, (.052, .040, 1.535), (.050, .058, .085)), .03)
    d = join(d, capsule(q, (.112, .088, 1.650), (.092, .090, 1.525), .017, .025), .025)
    return np.maximum(np.maximum(d, p[..., 0] - .142 - .25 * np.maximum(1.60 - p[..., 2], 0)), np.abs(p[..., 2] - 1.585) - .115)


@old
def skull(p):
    return join(ellipsoid(p, (.135, 0, 1.635), (.100, .080, .115)), ellipsoid(p, (.17, 0, 1.57), (.07, .062, .075)), .03)


BAND = np.array([0, 1.690, .137])


@old
def band(p):
    q = p[..., [1, 2, 0]] - [0, 1.690, .137]
    a = np.arctan2(q[..., 2] / .123, q[..., 0] / .104)
    return np.sqrt((q[..., 0] - .104 * np.cos(a)) ** 2 + (q[..., 2] - .123 * np.sin(a)) ** 2 + ((q[..., 1] - .16 * q[..., 2]) / 1.12) ** 2) - .0245


def catmull(P, n):
    P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    t = np.linspace(0, len(P) - 3 - 1e-6, n)
    i, u = t.astype(int), (t % 1)[:, None]
    a, b, c, d = P[i], P[i + 1], P[i + 2], P[i + 3]
    return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)


# the cap: a soft cone that rises, bends and hangs down on his left, with a bobble. s runs from 0 at the band to 1 at the bobble
CAP = catmull(np.array([(.137, 0, 1.680), (.136, 0, 1.722), (.126, .006, 1.772), (.106, .030, 1.812), (.080, .074, 1.826), (.062, .116, 1.800), (.053, .146, 1.742), (.052, .158, 1.676)]), 90)
CAPR = np.interp(np.linspace(0, 1, 90), np.linspace(0, 1, 8), [.112, .111, .098, .078, .057, .042, .031, .021])
BOB = np.array([.052, .160, 1.640])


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
    d = d + .0042 * np.sin(a * 5 + p[..., 2] * 60) * np.exp(-((s - .33) / .16) ** 2) + .0022 * np.sin(s * 70 + 2 * np.sin(a * 2)) * ss(.3, .5, s) * ss(1, .8, s)
    return np.maximum(d, 1.683 - p[..., 2])


@old
def bobble(p):
    return np.linalg.norm(p - BOB, axis=-1) - .033


# ---------- the dark coat, a size larger, down below the knee, with a hood
def cloak_out(p):
    q = half(p)
    x, y, z = np.moveaxis(p, -1, 0)
    a = np.arctan2(x, z)
    d = trunk(p) - 2.6
    low = np.clip((100 - y) / 52, 0, 1)
    rx, rz = 30 + 7 * low, 29 + 8 * low
    skirt = (np.hypot(x / rx, (z - .5) / rz) - 1) * np.minimum(rx, rz) + (.4 + 1.6 * low) * np.sin(a * 9 + 1.7 * np.sin(a * 2) + y * .03)
    skirt = np.maximum(skirt, y - 104)
    d = join(d, skirt, 7)
    d = join(d, sleeve(p, 1.5, -.4), 3)
    h = join(ellipsoid(p, (0, 167.5, -1.5), (14.8, 17.5, 16.5)), ellipsoid(p, (0, 176, -6), (11, 11, 14)), 7)
    h = join(h, ellipsoid(p, (0, 171, 7), (12.8, 14.5, 11.5)), 6)
    h = h + .35 * np.sin(y * .55 + 2 * np.sin(a * 2)) * ss(178, 158, y)
    return join(d, join(h, ellipsoid(p, (0, 150, -1), (16, 8, 15)), 7), 6)


def hole(p):  # the opening of the hood: he looks out of it, nobody looks in
    return ellipsoid(p, (0, 164.5, 21), (10.2, 14.2, 14.5))


def cloak(p):
    d = cloak_out(p)
    y = p[..., 1]
    x, z = p[..., 0], p[..., 2]
    slit = np.maximum(np.abs(x) - .55 - .05 * np.clip(99 - y, 0, 60), np.maximum(y - 97, z))  # cut open behind, for riding
    shell = np.maximum(d, -(d + 1.15) * np.where(y < 97, 1, 0) - 1e3 * np.where(y < 97, 0, 1) * 1)
    shell = np.where(y < 97, np.maximum(d, -(d + 1.15)), np.where(y > 154, np.maximum(d, -(d + 1.6)), d))
    shell = np.maximum(shell, 49 + 1.2 * np.sin(np.arctan2(x, z) * 4) - y)
    return cut(cut(shell, slit, .8), hole(p), 1.6)


def void(p):
    return np.maximum(cloak_out(p) + 1.9, np.maximum(152 - p[..., 1], p[..., 2] - 9.5))


# ---------- weights
def torso_weights(p):
    y = p[:, 1]
    a, b = ss(99, 112, y), ss(113, 127, y)
    return {"hips": 1 - a, "spine": a * (1 - b), "chest": a * b}


def limb(p, side, trunk_d, sleeve_d):
    q = p * [side, 1, 1]
    s = "L" if side > 0 else "R"
    mask = ss(-7, 4.5, trunk_d - sleeve_d) * (q[:, 0] > 5)
    a = mask * ss(-3.5, 7, (q - ARM) @ UP)
    e, g = ss(-5, 5, (q - FORE) @ unit(UP + LOW)), ss(8, 23, (q - FORE) @ LOW)
    k = 1 - np.abs(2 * e - 1)
    clav = (1 - a) * ss(6, 15, q[:, 0]) * ss(136, 146, q[:, 1]) * .65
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
    w = coat_weights(p, lambda q: trunk(q) - 2.6, lambda q: sleeve(q, 1.5, -.4))
    y, z = p[:, 1], p[:, 2]
    neck, head = ss(150, 157, y) * (np.abs(p[:, 0]) < 22), ss(155, 163, y)
    for k in w:
        w[k] = w[k] * (1 - neck)
    w |= {"neck": neck * (1 - head), "head": neck * head}
    low = ss(101, 80, y)
    leg = low * (.12 + .83 * ss(-14, 8, z)) * (1 - neck)
    left = ss(-8, 8, p[:, 0])
    base = w["hips"] + w["thighL"] + w["thighR"]
    return w | {"hips": base * (1 - leg), "thighL": base * leg * left, "thighR": base * leg * (1 - left)}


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


SOLID = (coat, trousers, boot, glove, collar, beard, hair, band, cap, skull)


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


def save(name, v, faces, n, skin, light, aux=None, uv=None):
    q = np.round((v - LO) / (HI - LO) * 65535).clip(0, 65535).astype(np.uint16)
    ids, w = skin
    # one side of the world is mirrored twice (x and z), so the order of the corners stays
    o = {"n": len(v), "pos": put(np.concatenate([q, np.zeros((len(q), 1), np.uint16)], 1)), "nrm": put(np.concatenate([np.round(game(n) * 127), np.zeros((len(n), 1))], 1).astype(np.int8)), "ids": put(ids), "w": put(w), "aux": put(np.stack([light * 255, (np.zeros(len(v)) if aux is None else aux) * 255], 1).clip(0, 255).astype(np.uint8)), "faces": put(faces.astype(np.uint16 if len(v) < 65536 else np.uint32)), "wide": len(v) >= 65536, "f": len(faces)}
    if uv is not None:
        o["uv"] = put(uv.astype(np.float32))
    OUT["parts"][name] = o
    print(f"{name:10s} {len(v):7d} points {len(faces):7d} triangles")


# ---------- hair and fur
def roots(v, faces, n, count, rng, keep=None):
    a, b, c = (v[faces[:, i]] for i in range(3))
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    if keep is not None:
        area = area * keep((a + b + c) / 3, n[faces].mean(1))
    pick = rng.choice(len(faces), count, p=area / area.sum())
    u, w = rng.random((2, count, 1))
    u, w = np.where(u + w > 1, 1 - u, u), np.where(u + w > 1, 1 - w, w)
    f = faces[pick]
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
    ball = W[:, [names.index("LEye"), names.index("REye")]].max(1) > .9
    P[~ball] += slope_of(P, faces)[~ball] * .25 * ss(1.5, -3, P[~ball, 1:2] - 164) * ss(2, 7, np.abs(P[~ball, :1])) * (P[~ball, 2:] > 0)  # fuller cheeks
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
    save("face", P[v], inv.reshape(-1, 3), N[v], pack(w, len(v)), light, eyeball * 1., uv.reshape(-1, 2)[first])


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
    warm = np.maximum.reduce([.40 * np.exp(-(((x - 4.7) / 2.1) ** 2 + ((y + 3.6) / 1.7) ** 2)), .42 * np.exp(-((x / 1.5) ** 2 + ((y + 3.0) / 1.4) ** 2)) * (z > 9.5)]) * skin
    col = col * (1 - warm[..., None] * (1 - np.array([1.0, .52, .46])))
    # lines: each a curve y(x) with a depth, a width and an extent, in cm from the middle of the eyes
    h = np.zeros((S, S), np.float32)
    for x0, x1, y0, slope, bow, deep, wide in ((5.3, 7.4, .35, .42, .10, .9, .10), (5.4, 7.6, .0, .08, .06, 1., .10), (5.3, 7.4, -.45, -.28, -.05, .9, .10), (5.0, 6.9, -.95, -.55, -.08, .7, .10),  # crow's feet
                                               (1.7, 4.9, -1.35, -.02, .16, .9, .14), (1.9, 5.3, -2.0, -.05, .16, .55, .16),  # under the eyes
                                               (0, 4.8, 3.6, .02, -.03, .55, .14), (0, 5.2, 4.6, .03, -.03, .5, .15)):  # brow
        m = (x0 + x1) / 2
        line = y0 + slope * (x - x0) + bow * (x - m) ** 2 - (bow * (x0 - m) ** 2)
        line = line + .05 * np.sin(x * 5.1 + y0 * 9)
        h -= deep * np.exp(-((y - line) / wide) ** 2) * ss(x0 - .25, x0 + .45, x) * ss(x1 + .3, x1 - .6, x) * skin
    h = gaussian_filter(h, 1.1)
    gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0)
    n = rel * 2 - 1
    n[..., 0] -= gx * 3.6
    n[..., 1] += gy * 3.6
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    col = col * (1 + .24 * np.minimum(h, 0))[..., None]
    # clear blue eyes: only the ring of colour turns, the white and the black stay
    top = int(S * .84)
    e = col[top:, int(S * .2):int(S * .36)]
    sat = (e.max(-1) - e.min(-1)) / np.maximum(e.max(-1), 1e-3)
    yy, xx = np.mgrid[0:e.shape[0], 0:e.shape[1]]
    cy, cx = S * .932 - top, S * .2637 - int(S * .2)
    r = np.hypot(yy - cy, xx - cx) / S
    k = ss(.0185, .0150, r) * ss(.0045, .0062, r)
    g = e.mean(-1, keepdims=True)
    e[:] = e * (1 - k[..., None]) + k[..., None] * (g * 1.2 + .03) * np.array([.80, .95, 1.10])
    Image.fromarray((col.clip(0, 1) * 255 + .5).astype(np.uint8)).save(ROOT / "public/data/film-santa-face.webp", quality=92, method=6)
    Image.fromarray(((n * .5 + .5).clip(0, 1) * 255 + .5).astype(np.uint8)).save(ROOT / "public/data/film-santa-face-n.webp", quality=92, method=6)


# ---------- everything
def main():
    rng = np.random.default_rng(24)
    meshes = {}

    def part(name, f, box, step, weights, solids=SOLID, aux=None, light=1., least=0.):  # least: shade that must not stay when an arm is raised
        v, faces, n = surface(f, box, step)
        meshes[name] = (v, faces, n)
        save(name, v, faces, n, pack(weights(v), len(v)), np.maximum(open_sky(v, n, solids), least) * light, None if aux is None else aux(v))

    head_old = lambda x0, y0, z0, x1, y1, z1: tuple(np.concatenate([(np.array([y0, z0, x0]) - [0, 1.62, .205]) * 100 * HEAD + EYES, (np.array([y1, z1, x1]) - [0, 1.62, .205]) * 100 * HEAD + EYES]))
    swing = lambda v: ss(.12, 1, cap_at(((v - EYES) / (100 * HEAD))[:, [2, 0, 1]] + [.205, 0, 1.62])[1])
    part("coat", coat, (-50, 84, -32, 50, 160, 42), .72, coat_weights, least=.62)
    part("belt", belt, (-34, 95, -28, 34, 113, 42), .55, coat_weights)
    part("hem", hem, (-34, 84, -30, 34, 96, 36), .7, coat_weights, light=.75)
    part("placket", placket, (-5, 86, 6, 5, 148, 42), .6, coat_weights, light=.75)
    part("collar", collar, (-16, 143, -16, 16, 157, 16), .5, only("chest"), light=.75)
    part("cuff", cuff, (-62, 88, -14, 62, 120, 24), .5, lambda p: {"foreL": (p[:, 0] > 0) * .3, "twistL": (p[:, 0] > 0) * .7, "foreR": (p[:, 0] <= 0) * .3, "twistR": (p[:, 0] <= 0) * .7}, light=.75)
    part("trousers", trousers, (-25, 25, -22, 25, 112, 22), .85, leg_weights)
    part("boot", boot, (-20, -1, -12, 20, 35, 22), .42, boot_weights)
    part("boottop", boottop, (-24, 28, -14, 24, 39, 14), .5, sided("shin"), light=.75)
    part("glove", glove, (-66, 76, -12, 66, 110, 34), .23, glove_weights, solids=(glove, coat))
    part("cap", cap, head_old(-.02, -.15, 1.66, .28, .21, 1.90), .4, only("head"), aux=swing)
    part("band", band, head_old(-.03, -.15, 1.63, .30, .15, 1.75), .4, only("head"), light=.75)
    part("bobble", bobble, head_old(.0, .11, 1.59, .1, .21, 1.69), .3, only("head"), aux=lambda v: np.ones(len(v)), light=.75)
    part("beard", beard, head_old(.12, -.12, 1.28, .31, .12, 1.65), .3, only("head"), light=.6)
    part("moustache", moustache, head_old(.2, -.09, 1.53, .28, .09, 1.59), .16, only("head"), light=.7)
    part("brows", brows, head_old(.2, -.06, 1.625, .26, .06, 1.665), .12, sided("brow"), light=.8)
    part("hair", hair, head_old(-.02, -.14, 1.44, .2, .14, 1.72), .34, only("head"), light=.6)
    loose = lambda v: ss(94, 50, v[:, 1]) * (1 - .8 * ss(-12, 10, v[:, 2])) + .25 * ss(152, 160, v[:, 1]) * ss(4, -14, v[:, 2])
    part("cloak", cloak, (-60, 46, -42, 60, 192, 46), 1., cloak_weights, solids=(cloak,), aux=loose)
    part("void", void, (-18, 150, -20, 18, 190, 12), .8, only("head"))
    face(sys.argv[1], Path(sys.argv[2]))

    def fur(name, on, count, length, weights, **o):
        keep = o.pop("keep", None)
        at, n = roots(*(meshes[on][i] for i in (0, 1, 2)), count, rng, keep)
        o = {"fall": .42, "thick": .04, "clump": .8, "tangle": 1.0, "gather": .3} | {k: (v(at) if k in ("sway", "comb") and callable(v) else v) for k, v in o.items()}
        strands(name, at, n, np.interp(at[:, 1], *length) if isinstance(length, tuple) else length, o.pop("fall"), pack(weights(at), count), rng, o.pop("thick"), o.pop("clump"), o.pop("tangle"), light=np.maximum(open_sky(at, n, SOLID), .62 if on == "coat" else 0), **o)

    out_of_trunk = lambda m, n: ((n * slope(trunk, m, .5)).sum(1) > .15) * 1.
    fur("hem", "hem", 30000, 1.75, coat_weights, keep=out_of_trunk)
    fur("placket", "placket", 12000, 1.75, coat_weights, keep=out_of_trunk)
    fur("collar", "collar", 15000, 1.9, only("chest"))
    fur("cuff", "cuff", 18000, 1.7, lambda p: {"foreL": (p[:, 0] > 0) * .3, "twistL": (p[:, 0] > 0) * .7, "foreR": (p[:, 0] <= 0) * .3, "twistR": (p[:, 0] <= 0) * .7})
    fur("boottop", "boottop", 18000, 1.7, sided("shin"))
    fur("band", "band", 34000, 1.8, only("head"))
    fur("bobble", "bobble", 10000, 2.2, only("head"), sway=lambda v: np.ones(len(v)), fall=.2)
    y = lambda z: (z - 1.62) * 100 * HEAD + EYES[1]
    side = lambda v, k, down, back: np.stack([np.sign(v[:, 0]) * k, np.full(len(v), down), np.full(len(v), back)], 1)
    fur("beard", "beard", 34000, ([y(1.40), y(1.48), y(1.56), y(1.63)], [9.5, 8.6, 4.4, 2.4]), only("head"), fall=.88, comb=(0, -.98, .12), curl=.55, clump=1.15, tangle=.2, gather=.55, thick=.026, sway=lambda v: ss(y(1.52), y(1.36), v[:, 1]))
    fur("hair", "hair", 26000, ([y(1.48), y(1.56), y(1.68)], [3.6, 7., 11.]), only("head"), fall=.92, comb=(0, -.99, -.12), curl=.7, clump=1.2, tangle=.2, gather=.5, thick=.026, keep=lambda m, n: ((m[:, 1] < y(1.69)) & (n[:, 1] > -.6)) * 1.)
    fur("moustache", "moustache", 11000, 3.4, only("head"), fall=.92, comb=lambda v: side(v, .88, -.40, -.10), curl=.2, clump=.75, tangle=.12, gather=.45, thick=.022)
    fur("brows", "brows", 4200, 1.05, sided("brow"), fall=.93, comb=lambda v: side(v, .93, .02, .05), clump=.45, tangle=.16, gather=.2, thick=.02, keep=lambda m, n: (n[:, 2] > .2) * 1.)
    nap = dict(fall=.55, thick=.013, clump=.5, tangle=1.3, gather=.1)  # the nap of the wool, which catches light at the edge of him
    fur("woolcoat", "coat", 56000, .42, coat_weights, **nap)
    fur("woolcap", "cap", 20000, .42, only("head"), sway=swing, **nap)
    front = np.arange(10, 48, .02)
    line = np.stack([np.zeros_like(front), 105 - .13 * front, front], -1)
    OUT["buckle"] = [round(float(q), 3) for q in line[np.flatnonzero(belt(line[:, None])[:, 0] < 0)[-1]]]
    OUT.update({"min": [LO[0], LO[1], LO[2]], "max": [HI[0], HI[1], HI[2]], "bobble": [round(float(q), 3) for q in (np.array([BOB[1], BOB[2], BOB[0]]) - [0, 1.62, .205]) * 100 * HEAD + EYES], "head": HEAD, "credit": "Face: Male_Adult_03, Microsoft Rocketbox avatar library, MIT licence"})
    (ROOT / "public/data/film-santa.bin.gz").write_bytes(gzip.compress(b"".join(BLOB), 9, mtime=0))
    (ROOT / "public/data/film-santa.json").write_text(json.dumps(OUT, separators=(",", ":")))
    print("film-santa.bin.gz", SIZE / 1e6, "MB before packing,", (ROOT / "public/data/film-santa.bin.gz").stat().st_size / 1e6, "after")


if __name__ == "__main__":
    main()
