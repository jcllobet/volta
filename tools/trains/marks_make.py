"""Generate local lettering and destination signs for the Blender trains from macOS fonts.
uv run --no-project --with fonttools,svgelements,pillow,numpy python tools/trains/marks_make.py [folder-with-authorised-artwork]
"""
import json
import sys
from pathlib import Path

import numpy as np
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from svgelements import SVG, Path as Curve, Shape

FONTS = {'bold': ('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 0), 'narrow': ('/System/Library/Fonts/Supplemental/Arial Narrow.ttf', 0), 'black': ('/System/Library/Fonts/Supplemental/Arial Black.ttf', 0)}
WORDS = {'ave_05': ('05', 'narrow'), 'ave_uic': ('9671 9-103 205-0', 'narrow'), 'R': ('R', 'black'), 'rodalies': ('Rodalies de Catalunya', 'bold'), 'civia_uic': ('465 237', 'narrow'), 'fgc_113': ('113.07', 'bold'), 'fgc_out': ('Deixeu sortir', 'narrow')}
SIGNS = {'civia': 'EST. DE FRANÇA', 'fgc': 'S1 BARCELONA'}


def flat(points):
    return [[round(float(x), 4), round(float(y), 4)] for x, y in points]


def word(text, font):
    f = TTFont(FONTS[font][0])
    glyphs, names, size = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm
    loops, x = [], 0
    for c in text:
        g = glyphs[names[ord(c)]]
        pen = DecomposingRecordingPen(glyphs)
        g.draw(pen)
        now, loop = None, []
        for op, a in pen.value:
            if op == 'moveTo':
                loop, now = [a[0]], a[0]
            elif op == 'lineTo':
                loop.append(a[0]); now = a[0]
            elif op == 'qCurveTo':
                q = list(a)
                on = [((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2) for i in range(len(q) - 2)] + [q[-1]]
                for b, e in zip(q[:-1], on):
                    for t in np.linspace(0, 1, 7)[1:]:
                        loop.append(tuple((1 - t) ** 2 * now[k] + 2 * t * (1 - t) * b[k] + t * t * e[k] for k in (0, 1)))
                    now = e
            elif op in ('closePath', 'endPath'):
                loops.append([((px + x) / size, py / size) for px, py in loop])
        x += g.width
    return loops


def logo(path, keep):
    out = {}
    for e in SVG.parse(str(path)).elements():
        if not isinstance(e, Shape):
            continue
        p = Curve(e)
        p.reify()
        group = []
        for sub in p.as_subpaths():
            q = [s for s in Curve(sub) if type(s).__name__ != 'Move']
            L = []
            for s in q:
                n = 1 if type(s).__name__ in ('Line', 'Close') else 12
                L += [(s.point(k / n).x, -s.point(k / n).y) for k in range(n)]
            if len(L) > 3:
                group.append(L)
        if group:
            out.setdefault(keep.get(str(e.fill), 'mark_grey'), []).append(group)
    P = np.array([p for g in out.values() for l in g for q in l for p in q])
    lo, w = P.min(0), np.ptp(P[:, 0])
    return {m: [[flat((np.array(q) - lo) / w) for q in l] for l in g] for m, g in out.items()}


def dots(text, high=13):
    font = ImageFont.truetype(FONTS['bold'][0], high + 4)
    w = int(font.getlength(text)) + 4
    im = Image.new('L', (w, high + 8), 0)
    ImageDraw.Draw(im).text((2, 1), text, fill=255, font=font)
    a = np.array(im) > 118
    r, c = np.where(a)
    a = a[r.min():r.max() + 1, c.min():c.max() + 1]
    return [''.join('#' if q else '.' for q in row) for row in a]


def label(text, bottom, height):
    loops = [np.array(q) for q in word(text, 'bold')]
    p = np.vstack(loops)
    scale = height / np.ptp(p[:, 1])
    centre = (p[:, 0].max() + p[:, 0].min()) / 2
    return [flat((q - [centre, p[:, 1].min()]) * scale + [.5, bottom]) for q in loops]


if __name__ == '__main__':
    marks = {n: {'ink': [[flat(q) for q in word(*v)]]} for n, v in WORDS.items()}
    marks['renfe_ave'] = {'purple': [label('TREN', .34, .22), label('AV', .02, .24)]}
    marks['fgc'] = {'decal_white': [label('FC', .31, .38)]}
    if len(sys.argv) > 1:
        folder = Path(sys.argv[1])
        for name, colours in [('renfe_ave', {'#851765': 'purple'}), ('fgc', {'#ffffff': 'decal_white'})]:
            artwork = folder / f'{name}.svg'
            if artwork.exists():
                marks[name] = logo(artwork, colours)
    out = Path(__file__).resolve().parents[2] / 'work/trains/marks.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({'marks': marks, 'signs': {n: dots(t) for n, t in SIGNS.items()}}, separators=(',', ':'), ensure_ascii=False))
    print({n: {m: len(l) for m, l in v.items()} for n, v in marks.items()})
