"""What stands on the roof: the current collector, insulators, boxes."""
import numpy as np

from lathe import block, box_line, drawn, moved, placed, rod, tube, turned

UP = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)


def upright(M, at):
    V, N, T = M
    return V @ UP + np.asarray(at, float), N @ UP, T


def insulator(heap, name, at, h=.30, r=.085, sheds=6, mat='insulator'):
    L = [(.0005, 0), (.05, 0)]
    for i in range(sheds):
        y = h * (i + .5) / sheds
        L += [(.045, y - h / sheds * .42), (r, y - .006), (r, y + .004), (.045, y + h / sheds * .3)]
    L += [(.045, h), (.0005, h)]
    heap.add(name, mat, upright(turned(L, 24, sharp=30), at))


def collector(heap, name, at, wire, width=1.6, long=1.9, foot=.32, way=1, base=.95, mat='panto'):
    """A single-arm collector raised to the wire. at: the middle of its foot on the roof; way: to which end its knee points."""
    x0, y0, z0 = at
    knee = np.array([0, 0, way * long * .52])
    hinge = np.array([0, foot + .10, -way * long * .28])
    head = np.array([0, wire - y0, -way * long * .18])
    a, b = 1.45 * long / 1.9, 1.62 * long / 1.9
    d = head - hinge
    L = np.hypot(d[1], d[2])
    a, b = max(a, L * .56), max(b, L * .60)
    c = (a * a + L * L - b * b) / (2 * a * L)
    t = np.arctan2(d[1], d[2] * way) - np.arccos(np.clip(c, -1, 1))
    knee = hinge + np.array([0, np.sin(t), way * np.cos(t)]) * a
    if knee[1] < hinge[1] + .05:
        knee[1] = hinge[1] + .05
    o = np.array([x0, y0, z0])
    for sx in (-1, 1):
        for sz in (-1, 1):
            insulator(heap, name, o + [sx * base / 2, 0, sz * long * .30], foot)
        heap.add(name, mat, block(o + [sx * base / 2 - .035, foot, -long * .36], o + [sx * base / 2 + .035, foot + .06, long * .36], .012))
    for z in (-long * .30, -way * long * .28, long * .30):
        heap.add(name, mat, block(o + [-base / 2, foot + .005, z - .035], o + [base / 2, foot + .065, z + .035], .012))
    for sx in (-1, 1):
        heap.add(name, mat, block(o + [sx * .16 - .03, foot + .05, hinge[2] - .07], o + [sx * .16 + .03, hinge[1] + .05, hinge[2] + .07], .01))
    heap.add(name, mat, rod(o + hinge - [.20, 0, 0], o + hinge + [.20, 0, 0], .035, 16))
    heap.add(name, mat, rod(o + hinge, o + knee, .052, 16, .040))
    heap.add(name, mat, rod(o + hinge + [0, -.06, way * .30], o + knee + [0, .05, way * .10], .018))
    heap.add(name, mat, rod(o + knee - [.14, 0, 0], o + knee + [.14, 0, 0], .04, 16))
    neck = head - [0, .11, 0]
    for sx in (-1, 1):
        heap.add(name, mat, rod(o + knee + [sx * .10, 0, 0], o + neck + [sx * .42, 0, 0], .020, 12, .016))
    heap.add(name, mat, rod(o + knee + [0, .04, 0], o + neck + [0, -.02, 0], .010))
    heap.add(name, mat, rod(o + neck - [.46, 0, 0], o + neck + [.46, 0, 0], .022))
    for dz in (-.16, .16):
        u = np.linspace(-1, 1, 25)
        horn = np.stack([u * width / 2, head[1] - .018 - np.maximum(0, np.abs(u) - .66) ** 1.7 * 1.9, np.full(25, head[2] + dz)], 1)
        heap.add(name, mat, drawn(o + horn, box_line(.045, .022, .006)))
        heap.add(name, 'carbon', block(o + [-width * .32, head[1] - .009, head[2] + dz - .019], o + [width * .32, head[1] + .0, head[2] + dz + .019]))
    for sx in (-.46, .46):
        heap.add(name, mat, rod(o + head + [sx, -.05, -.17], o + head + [sx, -.05, .17], .013))
        heap.add(name, mat, rod(o + head + [sx, -.05, 0], o + neck + [sx, 0, 0], .016))


def box(heap, name, lo, hi, mat='roof_box', r=.03, slats=0):
    heap.add(name, mat, block(lo, hi, r))
    lo, hi = np.array(lo, float), np.array(hi, float)
    for i in range(slats):
        z = lo[2] + (hi[2] - lo[2]) * (i + .5) / slats
        for x in (lo[0] - .002, hi[0] + .002):
            heap.add(name, 'gap', block([x - .002, lo[1] + .05, z - .02], [x + .002, hi[1] - .05, z + .02]))


def conduit(heap, name, pts, r=.018, mat='cable'):
    heap.add(name, mat, tube(pts, r))
