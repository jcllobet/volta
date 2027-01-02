"""The Civia of series 465 (CAF and Alstom) in the colours of Rodalies de Catalunya: five cars on six bogies, the inner ones shared.
Lengths 22.4 and 17.75, width 2.94, height 4.26, gauge 1.668: presentation of CAF, rodalies.gencat.cat and the technical table of the UPC. The face is measured on photographs."""
from types import SimpleNamespace

import numpy as np

from aloft import collector, conduit, insulator
from hull import Prow, any_of, band, both, either, inside, no, seen, shape
from lathe import Heap, block, box_line, drawn, placed, rod, tube, turned
from marks import letter, sign
from running import bogie, wheelset
from shell import Shell, sheet
from within import bulkhead, seat

F = SimpleNamespace(END=22.40, MID=17.75, GAP=.30, WHEEL=.445, AXLE=1.15, GAUGE=1.668)
HALF, FLOOR = 1.47, 1.12
ABOVE = [(1.47, 1.9), (1.468, 2.3), (1.452, 2.7), (1.418, 3.05), (1.35, 3.35), (1.235, 3.57), (1.05, 3.72), (.78, 3.81), (.4, 3.845), (0, 3.855)]
BELOW = [(1.47, 1.9), (1.47, 1.5), (1.462, 1.1), (1.43, .80), (1.36, .58), (1.22, .42), (.95, .34), (.5, .32), (0, .32)]
FACE = [(.3, .34), (.45, .22), (.7, .09), (1.0, .03), (1.3, .03), (1.55, .09), (1.8, .22), (2.1, .41), (2.5, .68), (3.0, 1.03), (3.45, 1.37), (3.7, 1.62), (3.86, 1.95)]
BOW = [(0, 0), (.35, .02), (.7, .085), (1.0, .20), (1.25, .36), (1.47, .58)]
BELT, LINE = (1.86, 2.96), (1.775, 1.86)
OUTER = [(-.4, 3.98), (1.6, 3.98), (1.50, 3.55), (1.435, 3.15), (1.37, 2.72), (1.235, 2.28), (1.02, 1.90), (.79, 1.64), (.635, 1.50), (.62, 1.30), (-.4, 1.30)]
INNER = [(-.4, 3.745), (.45, 3.73), (.83, 3.64), (1.08, 3.42), (1.19, 3.08), (1.165, 2.72), (1.04, 2.37), (.80, 2.07), (.48, 1.885), (.15, 1.825), (-.4, 1.825)]
COVER = [(-.4, .71), (.60, .71), (.63, .95), (.625, 1.50), (.53, 1.68), (-.4, 1.69)]
DOORS = {'end': (8.35, 16.85), 'mid': (4.45, 13.3)}


def box(z0, z1, y0, y1, r=.05, h=.007):
    return seen('side', shape([(z0, y0), (z1, y0), (z1, y1), (z0, y1)], r, h, .06))


def front(pts, r=.03, h=.004, even=0):
    return seen('front', shape(pts, r, h, .06, even))


class Cheeks(Prow):
    """The leaning face with the two white blocks that stand out beside the coupler."""

    def __call__(self, P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
        low = .60 + .10 * np.clip((z - .6) / 1.6, 0, 1)
        high = 1.40 - .03 * np.clip((z - .5) / 1.2, 0, 1)
        fade = .012 * np.clip((z - .9) / 1.1, 0, 1) ** 2 * 9
        lump = both(.645 - x, x - 1.475 + fade, low - y, y - high, .045 + .10 * np.clip((x - 1.1) / .37, 0, 1) ** 2 - z, z - 2.3, r=.085)
        return either(super().__call__(P), lump, r=.045)


def eye(car, heap, at, size, lean, kind):
    """One of the slanted lamps in the orange: a clear oval over a bowl."""
    c = car.hull.ahead(*at)[0]
    u, v = np.array([np.cos(lean), np.sin(lean)]), np.array([-np.sin(lean), np.cos(lean)])
    d = lambda P: np.stack([P[:, 0] - at[0], P[:, 1] - at[1]], 1)
    g = lambda P: np.maximum((np.hypot(d(P) @ u / size[0], d(P) @ v / size[1]) - 1) * size[1], P[:, 2] - 2)
    car.well(g, .10, 'lamp_house', 'lamp_house')
    car.heap.both('body', 'rubber', car.cut(lambda P: np.maximum(g(P) - .010, -g(P)), True).sheet(.001))
    car.heap.both('body', 'glass_lamp', car.cut(g, True).sheet(-.003))
    o = c + car.skin.normal(c[None])[0] * -.045 + [u[0] * .03, u[1] * .03, .01]
    r = size[1] * .86
    ax = [.12, .05, -1]
    heap.both('body', 'lamp_bowl', placed(turned([(r * s, -.045 * (1 - s * s) ** .5) for s in np.linspace(.02, 1, 9)], 28, flip=True), o, ax))
    heap.both('body', kind, placed(turned([(.0005, .003), (r * .72, 0)], 24, flip=True), o, ax))
    return g


def face(car, H, heap):
    early = lambda P: P[:, 2] - 2.9
    ring, oval, cover = inside(front(OUTER, .10, .006, .12), early), inside(front(INNER, .10, .005, .10), early), inside(front(COVER, .05, .004, .03), lambda P: P[:, 2] - .9)
    screen = inside(front(INNER, .10, .005, .10), lambda P: 2.345 - P[:, 1], lambda P: P[:, 1] - 3.27, early, r=.05)
    screen = (lambda f: lambda P: f(P) + .035)(screen)
    led = inside(front([(-.4, 1.975), (.50, 1.975), (.50, 2.165), (-.4, 2.165)], .085, .003), early)
    lamp = lambda P: np.maximum((np.hypot(P[:, 0] / .215, (P[:, 1] - 3.475) / .125) - 1) * .125, early(P))
    mark = lambda P: np.maximum(np.hypot(P[:, 0] - .83, P[:, 1] - 3.45) - .055, early(P))
    spy = lambda P: np.maximum(np.hypot(P[:, 0], P[:, 1] - 1.895) - .045, early(P))
    eyes = [eye(car, heap, (1.055, 2.055), (.130, .082), .92, 'lamp_white_glow'), eye(car, heap, (.825, 1.735), (.130, .082), .66, 'lamp_white_glow')]
    car.seam(cover, width=.007)
    car.seam(oval, width=.004)
    car.seam(lambda P: P[:, 1] - 2.285, where=oval, width=.003)
    car.seam(lambda P: P[:, 1] - 3.315, where=oval, width=.003)
    hook = lambda P: np.maximum(np.hypot(P[:, 0] / 1.3, P[:, 1] - .72) - .075, P[:, 2] - .8)
    white = [no(ring), no(cover)]
    car.lay('orange', inside(ring, no(oval), no(cover), *(no(e) for e in eyes), r=1e-4), under=.014)
    car.lay('orange', inside(cover, no(hook), r=1e-4), under=.0)
    car.lay('black_gloss', inside(oval, no(screen), no(led), no(lamp), no(mark), no(spy), r=1e-4), under=.0)
    car.lay('glass_cab', screen, -.003, whole=True)
    car.lay('rubber', lambda P: np.maximum(screen(P) - .014, -screen(P)), .0012, whole=True)
    car.lay('gap', led, -.006, whole=True)
    m = H.ahead(0, 2.07)[0]
    up = H.ahead(0, 2.12)[0] - H.ahead(0, 2.02)[0]
    sign(heap, 'body', 'civia', m - [0, -.003, .010], [-1, 0, 0], up / np.linalg.norm(up), .098)
    car.well(lamp, .09, 'lamp_house', 'lamp_house')
    heap.both('body', 'glass_lamp', car.cut(lamp, True).sheet(-.003))
    for x in (.085,):
        o = H.ahead(x, 3.475)[0] + [0, 0, .05]
        heap.both('body', 'lamp_bowl', placed(turned([(.082 * s, -.04 * (1 - s * s) ** .5) for s in np.linspace(.02, 1, 9)], 28, flip=True), o, [0, .1, -1]))
        heap.both('body', 'lamp_top_glow', placed(turned([(.0005, .003), (.064, 0)], 24, flip=True), o, [0, .1, -1]))
    car.lay('sign_red', mark, -.004, whole=True)
    car.lay('mesh', spy, -.008, whole=True)
    car.well(hook, .2, 'gap', 'gap')
    heap.add('body', 'iron', rod([0, .74, .20], [0, .56, -.10], .020), rod([0, .56, -.10], [0, .54, -.13], .026))
    letters(car)
    wipers(car, H, heap)
    return white, early


def letters(car):
    from marks import DATA, figure
    def across(name, width, y, mat, where, slant=0.):
        loops = DATA['marks'][name]['ink']
        size = width / max(p[0] for l in loops for q in l for p in q)
        for side in (1, -1):
            g = figure([[[(-side * (x * size - width / 2 + slant * v * size), y + v * size) for x, v in q] for q in l] for l in loops], .0016)
            V, N, T = car.skin.part(lambda P: np.maximum(g(P[:, 0], P[:, 1]), where(P)), least=.003, fit=.0005).sheet(.0012)
            car.heap.add('body', mat, (V, N, T) if side > 0 else (V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]))
    across('R', .40, 1.04, 'decal_white', lambda P: P[:, 2] - .8)


def wipers(car, H, heap):
    for s in (-1, 1):
        a, b, c = H.ahead(.86, 2.33)[0], H.ahead(.74, 2.62)[0], H.ahead(.52, 3.12)[0]
        out = np.array([.02, .02, -.045])
        flip = np.array([s, 1, 1])
        heap.add('body', 'black', rod((a + [0, 0, .03]) * flip, (a + out * 1.3) * flip, .028), tube([(a + out) * flip, (b + out) * flip, (b + (c - b) * .45 + out) * flip], .012), drawn([(b + out * .6) * flip, (b + (c - b) * .5 + out * .6) * flip, (c + out * .6) * flip], box_line(.012, .03)))


def leaves(car, H, z, door=1.34):
    """Two leaves: orange above and below, glass between that runs on from the belt; a folding step under them."""
    lo, hi = z - door / 2, z + door / 2
    whole = box(lo - .012, hi + .012, 1.0, 3.34, .05)
    for a, b in ((lo, z - .010), (z + .010, hi)):
        leaf = box(a, b, 1.01, 3.33, .04)
        pane = box(a + .05, b - .05, 1.62, 2.93, .05)
        car.press('orange', inside(leaf, no(pane), r=1e-4), .004, .03, .006)
        car.lay('glass_side', pane, .002, whole=True)
    car.lay('rubber', whole, -.014, whole=True)
    x = H.side(np.array([.86]), np.array([9.]))[0]
    car.heap.both('body', 'orange', block([x - .03, .56, lo + .05], [x + .035, .97, hi - .05], .02))
    car.heap.both('body', 'rubber', block([x - .04, .93, lo + .02], [x + .05, .965, hi - .02], .008))
    car.heap.both('body', 'led_green', placed(turned([(.0005, .006), (.020, .004), (.024, 0)], 16, flip=True), [H.side(np.array([1.5]), np.array([9.]))[0] + .007, 1.50, z + .06], [1, 0, 0]))
    return whole


def flank(car, H, z0, z1, kind, start, extra=()):
    part = inside(lambda P: z0 - P[:, 2], lambda P: P[:, 2] - z1, r=1e-4)
    doors = [leaves(car, H, z) for z in DOORS[kind]]
    rest = [*(no(d) for d in doors), part, *extra]
    long_ = lambda P: np.maximum(start - P[:, 2], P[:, 2] - z1 + .35)
    belt = inside(band(*BELT), long_, r=.03)
    line = inside(band(*LINE), long_, r=1e-4)
    joints = np.arange(start + 1.55, z1 - .8, 1.55)
    gaps = lambda P: np.min([np.abs(P[:, 2] - q) for q in joints], 0) - .028
    car.lay('glass_side', inside(belt, no(gaps), *rest, r=1e-4), -.002, whole=True)
    car.lay('frit', inside(belt, gaps, *rest, r=1e-4), -.0015, whole=True)
    car.lay('purple', inside(line, *rest, r=1e-4), under=.01)
    roof = lambda P: 3.60 - P[:, 1]
    grey = lambda P: np.maximum(P[:, 1] - .985, 0 * P[:, 1] - 1)
    car.lay('graphite', inside(roof, *rest, r=1e-4), under=.012)
    return inside(no(belt), no(line), no(roof), *rest, r=1e-4), grey


def ribs(heap, H, z0, z1, nosed):
    """The long grey crown of the roof: flat ribs on both sides, closed boxes between, a smooth prow at the front."""
    y0, y1, x = 3.66, 4.22, 1.02
    rng = np.random.default_rng(int(z0 * 10) + 3)
    z = z0
    if nosed:
        u = np.linspace(0, 1, 9)
        rows = []
        for k, t in enumerate(u):
            w = x * (.80 + .20 * t ** .5)
            h = y0 + (y1 - y0) * min(1., (t * 1.15) ** .55)
            rows.append([[0, h, z0 + 1.35 * t], [w * .72, h - .01, z0 + 1.35 * t + .05], [w * .95, h - .06, z0 + 1.35 * t + .11], [w * 1.03, y0 - .06, z0 + 1.35 * t + .16]])
        heap.both('body', 'roof_box', sheet(np.array(rows), sharp=45))
        z = z0 + 1.42
    while z < z1 - .4:
        w = min(float(rng.choice([2.3, 2.9, 1.0, 3.4])), z1 - z)
        if w < 1.4:
            heap.add('body', 'roof_box', block([-x, y0, z + .03], [x, y1 - .03, z + w - .03], .05))
            for s in (-1, 1):
                heap.add('body', 'gap', block([s * x - .004, y0 + .14, z + .2], [s * x + .004, y1 - .14, z + w - .2]))
        else:
            heap.add('body', 'under_dark', block([-x + .08, y0, z + .03], [x - .08, y1 - .06, z + w - .03]))
            for k in range(7):
                y = y0 + .05 + (y1 - y0 - .07) * k / 6
                for s in (-1, 1):
                    heap.add('body', 'graphite', block([s * (x - .03) - .035, y - .021, z + .03], [s * (x - .03) + .035, y + .021, z + w - .03], .008))
            heap.add('body', 'graphite', block([-x + .06, y1 - .07, z + .03], [x - .06, y1 - .03, z + w - .03]))
        z += w


def trucks(heap, spots, shared=()):
    for k, b in enumerate(spots):
        heap.part(f'bogie{k}', (0, 0, b))
        bogie(heap, f'bogie{k}', F.WHEEL, F.AXLE, F.GAUGE, 1.10, b not in shared)
        for j, d in enumerate((-F.AXLE, F.AXLE)):
            heap.part(f'wheels{k}{j}', (0, F.WHEEL, b + d))
            wheelset(heap, f'wheels{k}{j}', F.WHEEL, F.GAUGE)


def gangway(heap, H, z, way):
    ring = lambda steps: np.array([np.column_stack([H.outline(9, i, 64, -1.1), np.full(64, z + way * d)]) for d, i in steps])
    heap.both('body', 'rubber', sheet(ring([(0, 0), (.015, .004), (.025, .02), (.01, .045), (-.05, .06)])))
    heap.both('body', 'gap', sheet(ring([(-.05, .05), (-.05, .9)])))
    n = 4
    heap.both('body', 'bellows', sheet(ring([(-.05 + (.05 + F.GAP / 2) * k / (2 * n), .10 + (.045 if k % 2 else 0)) for k in range(2 * n + 1)]), sharp=80))


def saloon(heap, z0, z1, doors):
    top = 3.20
    heap.add('body', 'floor', block([-1.40, FLOOR - .05, z0], [1.40, FLOOR, z1]))
    heap.add('body', 'lining', block([-1.05, top, z0], [1.05, top + .02, z1]))
    for s in (-1, 1):
        heap.add('body', 'lining', block([s * 1.41 - .01, FLOOR, z0], [s * 1.41 + .01, 1.90, z1]))
        heap.add('body', 'strip', block([s * .66 - .08, top - .02, z0 + .2], [s * .66 + .08, top - .005, z1 - .2]))
        for z in doors:
            for d in (-.82, .82):
                heap.add('body', 'chrome', rod([s * .46, FLOOR, z + d], [s * .46, top, z + d], .018))
    z = z0 + .7
    way = 1
    while z < z1 - .4:
        if all(abs(z - d) > 1.15 for d in doors):
            for s in (-1, 1):
                for x in (.66, 1.13):
                    heap.add('body', 'seat_civia', seat(s * x, z, way, FLOOR, .45, 1.12, .13))
            way = -way
            z += .62 if way > 0 else 1.05
        else:
            z += .3


def end_car():
    heap = Heap()
    H = Cheeks(ABOVE, BELOW, FACE, BOW, [(.3, .14), (.8, .18), (1.6, .26), (2.6, .30), (3.4, .30), (3.86, .34)], F.END)
    end = F.END - F.GAP / 2
    skin = H.skin(.05, -.1, end + .1, bend=2.2, off=.0008, least=.012, most=.15)
    car = Shell(H, skin, heap, fit=.0005, least=.005)
    clear, early = face(car, H, heap)
    dusk = seen('side', shape([(2.18, 2.16), (3.42, 2.16), (3.42, 3.34), (2.80, 3.34), (2.66, 3.25)], .05, .006, .05))
    door = box(2.74, 3.40, 1.04, 3.28, .10)
    side_pane = box(2.84, 3.30, 2.20, 3.14, .07)
    peep = seen('side', shape([(2.38, 2.30), (2.64, 2.30), (2.64, 2.82), (2.50, 2.82), (2.38, 2.66)], .04, .005, .05))
    car.seam(door, width=.008)
    foot = lambda P: P[:, 1] - np.interp(P[:, 2], [0, .5, 1.4, 2.3, 3.0, 3.6, 30], [.60, .62, .72, .86, .95, .985, .985])
    white, _ = flank(car, H, -1., end, 'end', 3.95, clear)
    bodywork = inside(white, no(dusk), no(side_pane), no(peep), no(foot), r=1e-4)
    car.lay('pearl', bodywork)
    car.lay('graphite', inside(dusk, no(side_pane), no(peep), *clear, r=1e-4), under=.0)
    car.lay('glass_cab', side_pane, -.004, whole=True)
    car.lay('glass_cab', peep, -.004, whole=True)
    for g in (side_pane, peep):
        car.lay('rubber', lambda P, g=g: np.maximum(g(P) - .022, -g(P)), .002, whole=True)
    under(car, heap, foot, end, [4.75, F.END], clear)
    car.joints()
    for z in (2.60, 3.55):
        for a, b in ((1.15, 2.05),):
            x = H.side(np.array([1.6]), np.array([9.]))[0]
            heap.both('body', 'chrome', rod([x + .035, a, z], [x + .035, b, z], .016), rod([x - .01, a, z], [x + .035, a, z], .012), rod([x - .01, b, z], [x + .035, b, z], .012))
    gangway(heap, H, end, 1)
    ribs(heap, H, 1.85, end - .3, True)
    trucks(heap, (4.75, F.END), (F.END,))
    livery(car, 5.2)
    saloon(heap, 3.8, end - .04, DOORS['end'])
    desk(heap)
    bulkhead(heap, 'body', H, 9, 3.72, FLOOR, .32, 'lining', .07)
    bulkhead(heap, 'body', H, 9, end - .05, FLOOR, .68, 'lining', .07)
    return heap


def desk(heap):
    heap.add('body', 'desk', block([-1.15, 1.75, 1.15], [1.15, 2.20, 1.60], .08), block([-1.05, 1.10, 1.25], [1.05, 1.80, 1.50], .03))
    for x in (-.45, 0, .45):
        heap.add('body', 'screen', block([x - .16, 2.21, 1.44], [x + .16, 2.37, 1.46]))
    heap.add('body', 'seat_dark', seat(.0, 2.45, -1, 1.42, .52, 1.25), block([-.18, 2.52, 2.69], [.18, 2.70, 2.77], .04))
    heap.add('body', 'floor', block([-1.4, 1.05, .9], [1.4, 1.12, 3.7]))


def under(car, heap, foot, end, bogies, clear=()):
    """The grey lower edge that hides what hangs under the floor, open round the bogies."""
    free = lambda P: np.max([1.72 - np.abs(P[:, 2] - b) - .5 * np.maximum(0, P[:, 1] - .6) for b in bogies], 0)
    low = lambda P: .345 - P[:, 1]
    skirts = inside(foot, free, low, lambda P: P[:, 2] - end, *clear, r=1e-4)
    car.lay('graphite', skirts, -.004, under=.0)
    heap.add('body', 'under_dark', block([-1.36, .90, 1.2], [1.36, .99, end]))
    inner = [b for b in bogies if b < end - 1]
    a = (inner[0] if inner else -1.4) + 1.8
    heap.add('body', 'under_dark', block([-1.1, .34, a], [1.1, .40, bogies[-1] - 1.8]))


def livery(car, z):
    """renfe by the cab, the R with the name of the service behind it, number on the side."""
    from marks import DATA, figure
    for side in (False, 'left'):
        flip = side is False
        at = lambda q, w: q + w if flip else q
        shapes = [g for g in DATA['marks']['renfe_ave']['purple'] if np.mean([p[1] for q in g for p in q]) > .30]
        pts = np.array([p for g in shapes for q in g for p in q])
        lo, w0 = pts.min(0), np.ptp(pts[:, 0])
        g = figure([[[((-1 if flip else 1) * (x - lo[0]) / w0 * .42, (y - lo[1]) / w0 * .42) for x, y in q] for q in k] for k in shapes], .0016)
        A = at(1.90, .42)
        V, N, T = car.skin.part(lambda P: g(P[:, 2] - A, P[:, 1] - 1.78), least=.003, fit=.0005).sheet(.001)
        car.heap.add('body', 'purple', (V, N, T) if flip else (V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]))
        s = .36
        patch = lambda P: np.maximum(np.abs(P[:, 2] - z - s / 2) - s / 2, np.abs(P[:, 1] - 1.22 - s / 2) - s / 2)
        V, N, T = car.skin.part(patch, least=.01, fit=.001).sheet(.001)
        car.heap.add('body', 'orange', (V, N, T) if flip else (V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]))
        letter(car, 'R', 'side', (at(z + .07, .22), 1.265), .22, flip, mirror=side, tint='decal_white', lift=.002)
        letter(car, 'rodalies', 'side', (at(z + .45, 1.05), 1.24), 1.05, flip, mirror=side)
        letter(car, 'civia_uic', 'side', (at(3.95, .30), 1.05), .30, flip, mirror=side)


def middle(joint=True, wire=False):
    heap = Heap()
    H = Prow(ABOVE, BELOW, [(0, -9), (5, -9)], [(0, 0), (2, 0)], .01, F.MID)
    a, b = F.GAP / 2, F.MID - F.GAP / 2
    skin = H.skin(.07, -.1, F.MID + .1, bend=2.4, off=.001, least=.02, most=.16)
    car = Shell(H, skin, heap)
    white, _ = flank(car, H, a, b, 'mid', a + .35)
    foot = lambda P: P[:, 1] - .985
    car.lay('pearl', inside(white, no(foot), r=1e-4))
    under(car, heap, inside(foot, lambda P: a - P[:, 2], r=1e-4), b, [0, F.MID])
    gangway(heap, H, a, -1)
    gangway(heap, H, b, 1)
    ribs(heap, H, a + .25, b - (2.6 if wire else .25), False)
    if wire:
        collector(heap, 'body', [0, 3.87, b - 1.35], 5.20, 1.9, 1.9, .20, 1, .95)
        for s in (-.45, .45):
            insulator(heap, 'body', [s, 3.85, b - .45], .22, .06, 4)
        conduit(heap, 'body', [[-.45, 4.09, b - .45], [-.35, 4.15, b - .7], [-.2, 4.10, b - 1.0]], .014)
    if joint:
        trucks(heap, (0,), (0,))
    saloon(heap, a + .04, b - .04, DOORS['mid'])
    for z in (a + .05, b - .05):
        bulkhead(heap, 'body', H, 9, z, FLOOR, .68, 'lining', .07)
    return heap


CARS = {'end': end_car, 'first': lambda: middle(False), 'mid': lambda: middle(True, True)}
PAIR = (0., F.MID)
TRAIN = [('end', F.END, (4.75, F.END), False), ('first', F.MID, PAIR, False), ('mid', F.MID, PAIR, False), ('mid', F.MID, PAIR, False), ('end', F.END, (4.75, F.END), True)]
