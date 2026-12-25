"""The wish of the last shot, as exact shapes and as the way of the pen.

The outlines of a script typeface (Great Vibes, TypeSETit, SIL Open Font License 1.1) are made a little heavier, cut into
triangles and saved as geometry, so that a letter has a true edge at any size. The way of the pen is the middle line of each
letter, walked in the order in which a hand writes it: WAY names the points it passes.
Run: python tools/film/letters_bake.py GreatVibes-Regular.ttf      -> public/data/film-letters.json, work/film/letters.png
Needs numpy, scipy, scikit-image, shapely, mapbox_earcut, fonttools, uharfbuzz.
"""
import json, sys
from pathlib import Path
import mapbox_earcut, numpy as np, uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from scipy.ndimage import distance_transform_edt, gaussian_filter1d
from shapely import contains_xy
from shapely.affinity import translate
from shapely.geometry import Polygon
from shapely.ops import unary_union
from skimage.graph import route_through_array
from skimage.morphology import skeletonize

ROOT = Path(__file__).resolve().parents[2]
LINES = (("Bon Nadal", .013), ("Merry Xmas", .017))  # words, and how much heavier than the typeface, in ems on each side
CELL = .001
# the way of the pen: strokes of points in ems, as read off a picture of each letter's middle line
WAY = {
    "B": [[(.39, .47), (.24, .35), (.1, .5), (.6, .76), (.86, .73), (1.05, .57), (.87, .39), (.7, .4), (.87, .38), (1., .2), (.7, -.03), (.4, .05), (.14, .14), (.05, .07), (.18, -.02), (.37, .05), (.6, .4), (.82, .72), (.9, .78)]],
    "o": [[(.262, .19), (.295, .24), (.24, .33), (.07, .1), (.12, .01), (.262, .12), (.262, .19)], [(.262, .12), (.3, .105), (.4, .185)]],
    "n": [[(.21, .335), (.115, .205), (-.035, -.007)], [(.115, .205), (.28, .263), (.355, .33)], [(.28, .263), (.215, .06), (.245, .01), (.4, .185)]],
    "N": [[(.34, .43), (.44, .38), (.2, .13), (.03, .32), (.5, .78), (.67, .65), (.625, .39), (.39, -.05)], [(.625, .39), (1., .73), (1.16, .7), (.89, 0), (1.05, -.11)]],
    "a": [[(.34, .285), (.345, .31), (.27, .34), (.055, .1), (.09, .015), (.24, .11)], [(.37, .273), (.33, .26), (.245, .11), (.245, .04), (.28, .012), (.42, .185)]],
    "d": [[(.34, .32), (.26, .34), (.06, .1), (.1, .017), (.245, .1)], [(.555, .625), (.34, .32), (.245, .1), (.28, .015), (.435, .185)]],
    "l": [[(.12, .26), (.17, .268), (.33, .57), (.3, .6), (.13, .3), (.065, .08), (.1, .01), (.28, .185)]],
    "M": [[(.34, .43), (.45, .35), (.2, .12), (.04, .32), (.53, .8), (.68, .6), (.65, .4), (.42, -.04)], [(.65, .4), (.95, .69), (1.03, .6), (.97, .26), (.82, -.01)], [(.97, .26), (1.38, .65), (1.42, .55), (1.24, 0), (1.4, -.11)]],
    "e": [[(.1, .182), (.2, .19), (.28, .32), (.24, .345), (.12, .25), (.1, .182), (.065, .1), (.14, .005), (.32, .185)]],
    "r": [[(.067, .185), (.135, .312), (.158, .415)], [(.135, .312), (.225, .287), (.265, .31)], [(.225, .287), (.155, .07), (.18, .015), (.325, .185)]],
    "y": [[(.22, .345), (.055, .07), (.09, .012), (.25, .12)], [(.405, .345), (.26, .125), (.235, -.02), (.17, -.08), (-.07, -.305), (-.16, -.23), (0, -.1), (.17, -.07), (.235, -.02), (.28, -.02), (.445, .185)]],
    "X": [[(.115, .59), (.42, .755), (.53, .45), (.54, .2), (.6, -.05), (.855, .185)], [(1.115, .82), (.55, .44), (.5, .36), (-.1, -.2)]],
    "m": [[(.21, .335), (.115, .21), (-.035, -.003)], [(.115, .21), (.28, .27), (.3, .295)], [(.28, .265), (.2, .01)], [(.285, .21), (.45, .265), (.53, .33)], [(.45, .265), (.39, .06), (.42, .01), (.575, .185)]],
    "s": [[(.035, .09), (.155, .305), (.25, .383)], [(.155, .305), (.2, .13), (.185, .035), (.085, .01), (.02, .05), (.035, .09), (.07, .04)], [(.185, .035), (.33, .185)]],
}


def outline(glyphs, name, upm, n=48):
    """A glyph as one polygon in ems, with every curve cut into n pieces."""
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    rings, ring, t = [], [], np.linspace(0, 1, n + 1)[1:, None]
    for op, a in pen.value:
        if op == "moveTo":
            ring = [np.array(a[0], float)]
        elif op == "lineTo":
            ring.append(np.array(a[0], float))
        elif op == "curveTo":
            p, (q, r, s) = ring[-1], np.array(a, float)
            ring += list((1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * q + 3 * (1 - t) * t * t * r + t ** 3 * s)
        elif op == "qCurveTo":
            *off, end = np.array(a, float)
            for i, q in enumerate(off):
                p, e = ring[-1], end if i == len(off) - 1 else (q + off[i + 1]) / 2
                ring += list((1 - t) ** 2 * p + 2 * (1 - t) * t * q + t * t * e)
        else:
            rings.append(np.array(ring) / upm)
    area = [.5 * np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1]) for c in rings]
    way = np.sign(max(area, key=abs))
    ink, holes = ([Polygon(c).buffer(0) for c, k in zip(rings, area) if np.sign(k) == w] for w in (way, -way))
    return unary_union(ink).difference(unary_union(holes)) if holes else unary_union(ink)


def written(shape, strokes):
    """The way of the pen through one letter: x, y, half the width of the ink there, and which stroke it is."""
    x0, y0, x1, y1 = shape.bounds
    X, Y = np.meshgrid(np.arange(x0 - .01, x1 + .01, CELL), np.arange(y0 - .01, y1 + .01, CELL))
    ink = contains_xy(shape, X, Y)
    line, wide = skeletonize(ink), distance_transform_edt(ink) * CELL
    rows, cols = np.nonzero(line)
    on = np.stack([X[0, cols], Y[rows, 0]], 1)
    cost, out = np.where(line, 1., np.where(ink, 60., 4000.)), []
    for k, stroke in enumerate(strokes):
        at = [np.argmin(((on - p) ** 2).sum(1)) for p in stroke]
        path = []
        for i, j in zip(at, at[1:]):
            if i != j:
                path += route_through_array(cost, (rows[i], cols[i]), (rows[j], cols[j]), fully_connected=True, geometric=True)[0][1 if path else 0:]
        path = np.array(path)
        p = np.stack([X[0, path[:, 1]], Y[path[:, 0], 0], wide[path[:, 0], path[:, 1]]], 1)
        p = np.concatenate([p[:1], gaussian_filter1d(p, 7, axis=0, mode="nearest"), p[-1:]])
        far = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))]
        s = np.linspace(0, far[-1], max(4, int(far[-1] / .006)))
        out.append(np.stack([np.interp(s, far, p[:, 0]), np.interp(s, far, p[:, 1]), np.interp(s, far, p[:, 2]), np.full(len(s), k)], 1))
    return out


def main():
    path = sys.argv[1]
    font, blob = TTFont(path), hb.Blob.from_file_path(path)
    glyphs, upm, shaper, out = font.getGlyphSet(), font["head"].unitsPerEm, hb.Font(hb.Face(blob)), []
    for text, heavier in LINES:
        b = hb.Buffer()
        b.add_str(text)
        b.guess_segment_properties()
        hb.shape(shaper, b, {"kern": True, "liga": False, "calt": False})
        x, shapes, pen, stroke = 0., [], [], 0
        for info, pos in zip(b.glyph_infos, b.glyph_positions):
            ch, at = text[info.cluster], x + pos.x_offset / upm
            if ch != " ":
                shape = outline(glyphs, font.getGlyphName(info.codepoint), upm).buffer(heavier, quad_segs=24)
                shapes.append(translate(shape, at))
                for s in written(shape, WAY[ch]):
                    pen += [[round(q[0] + at, 5), round(q[1], 5), round(q[2], 4), stroke] for q in s]
                    stroke += 1
            x += pos.x_advance / upm
        whole = unary_union(shapes).simplify(2e-5)
        points, faces = [], []
        for p in getattr(whole, "geoms", [whole]):
            rings = [np.array(r.coords)[:-1] for r in (p.exterior, *p.interiors)]
            v = np.concatenate(rings)
            faces.append(mapbox_earcut.triangulate_float64(v, np.cumsum([len(r) for r in rings]).astype(np.uint32)) + sum(map(len, points)))
            points.append(v)
        v, f = np.concatenate(points), np.concatenate(faces)
        out.append({"text": text, "box": [round(q, 5) for q in whole.bounds], "at": [round(float(q), 5) for q in v.ravel()], "faces": f.tolist(), "pen": pen})
        print(text, len(v), "points", len(f) // 3, "triangles", len(pen), "steps of the pen", whole.bounds)
    (ROOT / "public/data/film-letters.json").write_text(json.dumps({"font": "Great Vibes, TypeSETit, SIL OFL 1.1", "lines": out}, separators=(",", ":")))
    picture(out)


def picture(lines):
    """For looking: the shapes, with the way of the pen from blue (first) to red (last)."""
    from PIL import Image, ImageDraw
    k, im = 340, Image.new("RGB", (2000, 900), "white")
    d = ImageDraw.Draw(im)
    for n, l in enumerate(lines):
        v = np.array(l["at"]).reshape(-1, 2) * [k, -k] + [60, 330 + n * 420]
        for t in np.array(l["faces"]).reshape(-1, 3):
            d.polygon([tuple(v[i]) for i in t], fill=(214, 214, 214))
        for i, (x, y, _, s) in enumerate(l["pen"]):
            u = i / len(l["pen"])
            q = (x * k + 60, 330 + n * 420 - y * k)
            d.ellipse([q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2], fill=(int(255 * u), 60, int(255 * (1 - u))))
    (ROOT / "work/film").mkdir(parents=True, exist_ok=True)
    im.save(ROOT / "work/film/letters.png")


if __name__ == "__main__":
    main()
