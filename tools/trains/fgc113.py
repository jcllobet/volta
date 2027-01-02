"""The train of series 113 of the Ferrocarrils de la Generalitat (Alstom and CAF, 2014) on the Vallès line.
Lengths, width, doors and belt: src/transit/stock/facts.js, which takes them from ca.wikipedia.org and trenscat.cat. The face is measured on photographs."""
from types import SimpleNamespace

import numpy as np

from aloft import box as roof_box, collector, conduit, insulator
from hull import Prow, any_of, band, both, inside, no, seen, shape
from lathe import Heap, block, box_line, drawn, placed, rod, tube, turned
from running import bogie, wheelset
from shell import Shell, sheet
from within import bulkhead, cab, seat

F = SimpleNamespace(END=20.44, MID=19.60, GAP=.62, WHEEL=.43, AXLE=1.1)
HALF, FLOOR = 1.38, 1.10
ABOVE = [(1.38, 2.0), (1.38, 2.4), (1.374, 2.8), (1.352, 3.10), (1.31, 3.22), (1.22, 3.33), (1.05, 3.40), (.8, 3.445), (.4, 3.475), (0, 3.485)]
BELOW = [(1.38, 2.0), (1.38, 1.5), (1.378, 1.2), (1.36, 1.03), (1.31, .96), (1.1, .93), (.6, .92), (0, .92)]
FACE = [(.85, .05), (1.1, .035), (1.3, .06), (1.6, .13), (1.95, .25), (2.3, .42), (2.7, .635), (3.1, .86), (3.3, .985), (3.42, 1.09), (3.5, 1.22)]
BOW = [(0, 0), (.5, .018), (.9, .062), (1.15, .115), (1.38, .20)]
BELT, LINE = (1.78, 3.0), (1.655, 1.77)
DOORS = {'cab': (6.56, 11.96, 17.36), 'mid': (3.49, 9.49, 15.49)}
BOGIES = {'cab': (3.55, 16.75), 'mid': (2.95, 16.03)}
WINDOWS = {'cab': ((3.15, 4.55), (4.75, 5.75), (7.45, 9.2), (9.4, 11.1), (12.85, 14.6), (14.8, 16.5), (18.25, 19.6)), 'mid': ((.75, 2.6), (4.4, 6.35), (6.6, 8.6), (10.4, 12.35), (12.6, 14.6), (16.4, 18.3))}


def box(z0, z1, y0, y1, r=.05, h=.006):
    return seen('side', shape([(z0, y0), (z1, y0), (z1, y1), (z0, y1)], r, h, .06))


def front(pts, r=.03, h=.004):
    return seen('front', shape(pts, r, h, .06))


def leaves(car, H, z, door=1.3):
    """A pair of orange leaves, each with a tall pane in a black rim; a step under them."""
    lo, hi = z - door / 2, z + door / 2
    whole = box(lo - .012, hi + .012, .985, 3.14, .07)
    leaf = [box(lo, z - .011, .995, 3.13, .055), box(z + .011, hi, .995, 3.13, .055)]
    rim = [box(c - .205, c + .205, 1.69, 2.94, .15) for c in (z - .33, z + .33)]
    pane = [box(c - .175, c + .175, 1.72, 2.91, .125) for c in (z - .33, z + .33)]
    for a, b, c in zip(leaf, rim, pane):
        car.press('orange', inside(a, no(b), r=1e-4), .004, .03, .010)
        car.lay('rubber', inside(b, no(c), r=1e-4), .012, whole=True)
        car.lay('glass_side', c, .006, whole=True)
    car.lay('rubber', whole, -.012, whole=True)
    x = H.side(np.array([1.02]), np.array([9.]))[0]
    car.heap.both(car.name, 'steel', block([x - .03, .935, lo - .05], [x + .055, .972, hi + .05], .008))
    green = [x + .016, 1.98, z + .055]
    car.heap.both(car.name, 'led_green', placed(turned([(.0005, .006), (.022, .004), (.026, 0)], 16, flip=True), green, [1, 0, 0]))
    return whole


def flank(car, H, z0, z1, kind, more=None):
    """White side, dark belt with rounded windows, an orange line under it."""
    part = inside(lambda P: z0 - P[:, 2], lambda P: P[:, 2] - z1, r=1e-4)
    doors = [leaves(car, H, z) for z in DOORS[kind]]
    rest = [no(d) for d in doors]
    frames = [box(a, b, 1.90, 2.92, .15) for a, b in WINDOWS[kind]]
    panes = [box(a + .035, b - .035, 1.935, 2.885, .12) for a, b in WINDOWS[kind]]
    belt, line = band(*BELT), band(*LINE)
    if more:
        belt, line = more
    roof = lambda P: 3.30 - P[:, 1]
    rest.append(part)
    car.lay('black_gloss', inside(belt, *(no(f) for f in frames), *rest, r=1e-4))
    for f, p in zip(frames, panes):
        car.lay('steel', inside(f, no(p), r=1e-4), .004, whole=True)
        car.lay('glass_side', p, -.002, whole=True)
    car.lay('orange', inside(line, no(belt), *rest, r=1e-4), under=.012)
    car.lay('roof_box', inside(roof, part, r=1e-4), whole=True, under=.012)
    return inside(no(belt), no(line), no(roof), *rest, r=1e-4)


def under(heap, H, z0, z1, bogies, seed=0):
    """Boxes, tanks and pipes between the bogies."""
    heap.add('body', 'under_dark', block([-1.3, .86, z0], [1.3, .95, z1]))
    rng = np.random.default_rng(seed + 3)
    free = [(bogies[0] + 1.75, bogies[1] - 1.75)]
    for a, b in free:
        z = a
        while z < b - .5:
            w = float(rng.uniform(.6, 1.7))
            w = min(w, b - z)
            for s in (-1, 1):
                h = float(rng.uniform(.38, .56))
                lo, hi = sorted((s * .45, s * float(rng.uniform(1.22, 1.32))))
                kind = rng.random()
                if kind < .72:
                    heap.add('body', 'graphite' if kind > .3 else 'under', block([lo, .90 - h, z + .04], [hi, .90, z + w - .04], .02))
                    for q in np.arange(z + .16, z + w - .16, .11):
                        if kind < .25:
                            x = s * (abs(hi if s > 0 else lo) + .001)
                            heap.add('body', 'gap', block([min(x, x + s * .003), .95 - h, q - .03], [max(x, x + s * .003), .84, q + .03]))
                else:
                    heap.add('body', 'damper', rod([s * 1.08, .66, z + .08], [s * 1.08, .66, z + w - .08], .19, 20))
            z += w
    for s in (-1, 1):
        heap.add('body', 'cable', tube([[s * 1.30, .87, z0 + .3], [s * 1.30, .87, z1 - .3]], .022))


def trucks(heap, spots, motor=True):
    for k, b in enumerate(spots):
        heap.part(f'bogie{k}', (0, 0, b))
        bogie(heap, f'bogie{k}', F.WHEEL, F.AXLE, 1.435, .98, motor)
        for j, d in enumerate((-F.AXLE, F.AXLE)):
            heap.part(f'wheels{k}{j}', (0, F.WHEEL, b + d))
            wheelset(heap, f'wheels{k}{j}', F.WHEEL, 1.435)


def gangway(heap, H, z, way):
    """A frame of rubber and grey folds almost as wide as the car."""
    ring = lambda steps: np.array([np.column_stack([H.outline(9, i, 64, -1.25), np.full(64, z + way * d)]) for d, i in steps])
    heap.both('body', 'rubber', sheet(ring([(0, 0), (.02, .004), (.03, .02), (.02, .05), (-.02, .07)])))
    heap.both('body', 'gap', sheet(ring([(-.02, .05), (-.02, .9)])))
    n = 7
    heap.both('body', 'bellows', sheet(ring([(-.02 + (.02 + F.GAP / 2) * k / (2 * n), .085 + (.05 if k % 2 else 0)) for k in range(2 * n + 1)]), sharp=80))


def saloon(heap, name, z0, z1, kind):
    """Groups of four shells, poles and a row of lamps."""
    top = 3.16
    heap.add(name, 'floor', block([-1.32, FLOOR - .05, z0], [1.32, FLOOR, z1]))
    heap.add(name, 'lining', block([-1.0, top, z0], [1.0, top + .02, z1]))
    for s in (-1, 1):
        heap.add(name, 'lining', block([s * 1.325 - .01, FLOOR, z0], [s * 1.325 + .01, 1.86, z1]))
        heap.add(name, 'strip', block([s * .62 - .07, top - .02, z0 + .2], [s * .62 + .07, top - .005, z1 - .2]))
    for a, b in WINDOWS[kind]:
        if b - a < 1.2 or a < z0 or b > z1:
            continue
        for s in (-1, 1):
            for way, z in ((1, a + .05), (-1, b - .05)):
                for x in (.62, 1.08):
                    heap.add(name, 'seat_fgc', seat(s * x, z, way, FLOOR, .44, 1.12, .12))
    for z in DOORS[kind]:
        for s in (-1, 1):
            for d in (-.78, .78):
                if z0 < z + d < z1:
                    heap.add(name, 'chrome', rod([s * .42, FLOOR, z + d], [s * .42, top, z + d], .018))


def nose(heap, lettering=True):
    H = Prow(ABOVE, BELOW, FACE, BOW, [(.8, .16), (1.4, .20), (2.4, .22), (3.1, .20), (3.5, .24)], F.END)
    far = 3.0
    skin = H.skin(.05, -.1, F.END - F.GAP / 2 + .1, bend=2.2, off=.0008, least=.012, most=.15)
    car = Shell(H, skin, heap, fit=.0005, least=.005)
    early = lambda P: P[:, 2] - 1.72 - .12 * (P[:, 1] - 2)
    mask = inside(front([(-.4, 1.02), (1.045, 1.02), (1.085, 1.5), (1.10, 2.0), (1.07, 2.9), (1.03, 3.40), (-.4, 3.40)], .05), early)
    screen = inside(front([(-.4, 2.0), (1.005, 2.0), (.99, 2.935), (-.4, 2.935)], .05), early)
    rim = inside(front([(-.4, 1.965), (1.04, 1.965), (1.025, 2.97), (-.4, 2.97)], .06), early)
    hatch = inside(front([(-.4, 1.10), (.58, 1.10), (.70, 1.18), (.745, 1.42), (.74, 1.90), (-.4, 1.90)], .05), early)
    lamp = [lambda P, y=y: np.maximum(np.hypot(P[:, 0] - .885, P[:, 1] - y) - .076, early(P)) for y in (1.56, 1.325)]
    head = inside(front([(.035, 3.145), (.235, 3.145), (.235, 3.285), (.035, 3.285)], .045, .003), early)
    tail = inside(front([(.72, 3.15), (.98, 3.15), (.975, 3.285), (.72, 3.285)], .04, .003), early)
    led = inside(front([(-.4, 2.995), (.46, 2.995), (.42, 3.105), (-.4, 3.105)], .012, .003), early)
    car.seam(hatch, width=.006)
    car.seam(lambda P: P[:, 1] - 2.985, where=mask, width=.005)
    holes = [no(g) for g in (rim, head, tail, led, *lamp)]
    car.lay('black_gloss', inside(mask, *holes, r=1e-4), under=.012)
    car.lay('glass_cab', screen, -.004, whole=True)
    car.lay('rubber', inside(rim, no(screen), r=1e-4), .004, whole=True)
    for g, name, y in zip(lamp, ('lamp_white', 'lamp_white'), (1.56, 1.325)):
        car.well(g, .09, 'lamp_house', 'lamp_house')
        car.heap.both('body', 'glass_lamp', car.cut(g, True).sheet(-.003))
        c = H.ahead(.885, y)[0]
        o = c + [0, 0, .05]
        heap.both('body', 'lamp_bowl', placed(turned([(.066 * s, -.045 * (1 - s * s) ** .5) for s in np.linspace(.02, 1, 9)], 28, flip=True), o, [0, 0, -1]))
        heap.both('body', name + '_glow', placed(turned([(.0005, .002), (.05, 0)], 24, flip=True), o, [0, 0, -1]))
        heap.both('body', 'chrome', placed(turned([(.066, 0), (.076, .01), (.08, .035)], 28), o, [0, 0, -1]))
    for g, mats in ((head, ('lamp_white_glow',)), (tail, ('lamp_house',))):
        car.well(g, .05, mats[0], 'lamp_house')
        car.heap.both('body', 'glass_lamp', car.cut(g, True).sheet(-.002))
    for x, mat in ((.785, 'lens_red'), (.905, 'screen')):
        o = H.ahead(x, 3.217)[0]
        heap.both('body', mat, placed(turned([(.0005, .02), (.034, .014), (.042, 0)], 20, flip=True), o + [0, 0, .03], [0, .5, -1]))
    car.lay('gap', led, -.004, whole=True)
    if lettering:
        from marks import sign
        m = H.ahead(0, 3.05)[0]
        up = H.ahead(0, 3.10)[0] - H.ahead(0, 3.0)[0]
        up /= np.linalg.norm(up)
        sign(heap, 'body', 'fgc', m - [0, -.004, .012], [-1, 0, 0], up, .072)
        for q in (1, -1):
            face_mark(car, 'mint', lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - .175, np.abs(P[:, 1] - 1.67) - .175), early(P)), q, .0012)
        fgc_mark(car, .35, (-.175, 1.495), early)
        number_mark(car, 'fgc_113', .36, 1.335, early)
    slant = [(.60, 1.60), (.70, 1.57), (1.04, 1.565), (1.13, 1.60), (1.42, 1.765), (1.55, 1.78), (9, 1.78), (9, 3.0), (1.20, 3.0), (1.10, 2.94)]
    belt = seen('side', shape(slant, .03, .008, .06))
    line_ = seen('side', shape([(1.02, 1.44), (1.16, 1.475), (1.47, 1.645), (1.56, 1.655), (9, 1.655), (9, 1.79), (1.40, 1.79), (1.12, 1.63), (.98, 1.565)], .01, .008, .06))
    off = lambda P: .012 + mask(P) * 0 - mask(P)
    belt_all = inside(any_of(belt, inside(band(*BELT), lambda P: 8 - P[:, 2])), lambda P: .02 - mask(P), r=1e-4)
    line_all = inside(any_of(line_, inside(band(*LINE), lambda P: 8 - P[:, 2])), lambda P: .02 - mask(P), r=1e-4)
    white = flank(car, H, -1., F.END - F.GAP / 2, 'cab', (belt_all, line_all))
    car.lay('pearl', inside(white, lambda P: .0 - mask(P), r=1e-4))
    window = seen('side', shape([(.80, 1.72), (1.12, 1.72), (1.34, 1.90), (1.34, 2.86), (1.26, 2.86)], .04, .005, .05))
    car.lay('glass_cab', window, .002, whole=True)
    for z in (1.62, 2.28):
        car.heap.both('body', 'gap', car.skin.part(lambda P, z=z: np.maximum(np.abs(P[:, 2] - z) - .004, np.maximum(1.02 - P[:, 1], P[:, 1] - 3.12)), least=.01, fit=.001).sheet(.0012))
    car.joints(where=mask)
    skirt(heap)
    mirror(heap, H)
    return H, car


def face_mark(car, mat, g, side, lift):
    V, N, T = car.skin.part(g, least=.004, fit=.0005).sheet(lift)
    car.heap.add(car.name, mat, (V, N, T) if side > 0 else (V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]))


def fgc_mark(car, width, at, where):
    from marks import DATA, figure
    for side in (1, -1):
        for mat, shapes in DATA['marks']['fgc'].items():
            g = figure([[[(-side * (at[0] + x * width), at[1] + y * width) for x, y in q] for q in loops] for loops in shapes], .0012)
            face_mark(car, mat, lambda P: np.maximum(g(P[:, 0], P[:, 1]), where(P)), side, .0022)


def number_mark(car, name, width, y, where):
    from marks import DATA, figure
    loops = DATA['marks'][name]['ink']
    size = width / max(p[0] for l in loops for q in l for p in q)
    for side in (1, -1):
        g = figure([[[(-side * (x * size - width / 2), y + v * size) for x, v in q] for q in l] for l in loops], .0012)
        face_mark(car, 'decal_white', lambda P: np.maximum(g(P[:, 0], P[:, 1]), where(P)), side, .0014)


def skirt(heap):
    """The black jaw under the face with the coupler in its mouth."""
    x = np.array([0, .45, .80, 1.05, 1.22, 1.33, 1.375, 1.38])
    zs = np.array([.02, .03, .065, .13, .24, .42, .72, 2.25])
    low = np.array([.30, .30, .31, .33, .36, .40, .46, .84])
    rows = []
    for k, (top, back) in enumerate(((1.02, 0), (.94, -.01), (.80, .02), (.5, .07), (0, .13))):
        y = low + (np.full(8, 1.0) - low) * (top if k else 1.02) if k < 4 else low
        rows.append(np.column_stack([x - (.03 * k if k else 0) * (x > .4), y, zs + back]))
    M = np.array(rows)
    mouth = M.copy()
    heap.both('body', 'black_gloss', sheet(M[:, 2:], sharp=50))
    top, foot = M[:2], M[3:]
    heap.both('body', 'black_gloss', sheet(top[:, :3], sharp=50), sheet(foot[:, :3], sharp=50))
    heap.add('body', 'gap', block([-.85, .34, .42], [.85, .97, .50]))
    heap.add('body', 'steel', rod([0, .72, .42], [0, .72, -.16], .085, 20), block([-.17, .60, -.30], [.17, .84, -.14], .03), rod([-.10, .72, -.30], [-.10, .72, -.38], .05, 16, .02))
    for s in (-1, 1):
        heap.add('body', 'damper', rod([s * .26, .60, .40], [s * .20, .62, -.10], .045, 14), rod([s * .30, .50, .38], [s * .30, .50, .05], .03))
        heap.add('body', 'cable', tube([[s * .42, .86, .40], [s * .40, .62, .14], [s * .28, .56, -.02], [s * .18, .66, -.1]], .018))


def mirror(heap, H):
    """The box with the cameras beside the cab, the horns on the roof and the wiper."""
    x = HALF
    heap.both('body', 'chrome', block([x + .03, 2.50, 1.30], [x + .20, 2.92, 1.56], .035))
    heap.both('body', 'black', block([x - .04, 2.66, 1.38], [x + .05, 2.76, 1.50], .01))
    for q in (-1, 1):
        for d in (.36, .60):
            o = np.array([q * d, 3.56, 1.55])
            heap.add('body', 'black', placed(turned([(.0005, .02), (.052, .0), (.062, .01), (.062, .0), (.03, -.10), (.022, -.20), (.0005, -.21)], 24), o, [0, .04, -1]))
            heap.add('body', 'black', rod(o + [0, -.12, .1], o + [0, 0, .1], .012))
    a, b = H.ahead(.80, 2.02)[0], H.ahead(.30, 2.16)[0]
    out = np.array([0, .03, -.045])
    heap.add('body', 'black', tube([a * [-1, 1, 1] + out, b * [1, 1, 1] + out * .9], .013), drawn([H.ahead(.45, 2.12)[0] * [-1, 1, 1] + out * .6, H.ahead(.62, 2.20)[0] + out * .6], box_line(.012, .03)), rod(a * [-1, 1, 1], a * [-1, 1, 1] + out * 1.3, .03))


def aloft(heap, kind, wire):
    """Air conditioners, boxes, cable ducts and, on the cab cars, the collector."""
    L = F.END if kind == 'cab' else F.MID
    for z in ((4.3, 13.2) if kind == 'cab' else (2.6, 13.4)):
        roof_box(heap, 'body', [-.86, 3.42, z], [.86, 3.76, z + 2.5], 'roof_box', .05, 0)
        for q in np.arange(z + .25, z + 2.3, .16):
            for s in (-1, 1):
                heap.add('body', 'gap', block([s * .861 - .003, 3.50, q - .045], [s * .861 + .003, 3.70, q + .045]))
        for q in (z + .7, z + 1.8):
            heap.add('body', 'gap', placed(turned([(.0005, .002), (.30, .002)], 32, flip=True), [0, 3.761, q], [0, 1, 0], (0, 0, 1)))
            heap.add('body', 'mesh', placed(turned([(.30, .012), (.34, .012), (.34, -.01)], 32, flip=True), [0, 3.765, q], [0, 1, 0], (0, 0, 1)))
    for s in (-1, 1):
        heap.add('body', 'roof_box', block([s * 1.0 - .07, 3.40, .9 + (1 if kind == 'cab' else 0)], [s * 1.0 + .07, 3.50, L - .8], .015))
    if wire:
        z = 9.6
        collector(heap, 'body', [0, 3.52, z], 4.62, 1.55, 1.75, .18, 1, .82)
        roof_box(heap, 'body', [-.55, 3.46, z + 1.3], [.55, 3.66, z + 2.1], 'roof_box')
        for s in (-.4, .4):
            insulator(heap, 'body', [s, 3.48, z + 2.4], .18, .05, 4)
        conduit(heap, 'body', [[-.4, 3.68, z + 2.4], [-.3, 3.74, z + 2.0], [-.2, 3.70, z + 1.5]], .014)


def cab_car(wire=True):
    heap = Heap()
    H, car = nose(heap)
    end = F.END - F.GAP / 2
    side_marks(car)
    gangway(heap, H, end, 1)
    under(heap, H, 2.3, end, BOGIES['cab'], 1)
    trucks(heap, BOGIES['cab'])
    aloft(heap, 'cab', wire)
    saloon(heap, 'body', 2.45, end - .05, 'cab')
    driver(heap)
    bulkhead(heap, 'body', H, 9, 2.4, FLOOR, .32, 'lining', .06)
    bulkhead(heap, 'body', H, 9, end - .06, FLOOR, .62, 'lining', .06)
    return heap


def driver(heap):
    """Desk and chair, seen through the large pane."""
    heap.add('body', 'desk', block([-1.0, 1.55, .62], [1.0, 1.95, 1.02], .08))
    heap.add('body', 'desk', block([-.95, 1.10, .70], [.95, 1.60, .95], .03))
    for x in (-.40, 0, .40):
        heap.add('body', 'screen', block([x - .15, 1.96, .88], [x + .15, 2.12, .90]))
    heap.add('body', 'orange', seat(.0, 1.70, -1, 1.28, .52, 1.25), block([-.20, 2.40, 1.95], [.20, 2.58, 2.03], .04))
    heap.add('body', 'floor', block([-1.3, 1.05, .5], [1.3, 1.12, 2.4]))
    heap.add('body', 'lining', block([-1.0, 3.12, 1.05], [1.0, 3.15, 2.4]))


def side_marks(car):
    from marks import letter
    for side in (False, 'left'):
        flip = side is False
        at = lambda z, w: (z + w if flip else z, 0)
        z, w = .84, .40
        letter(car, 'fgc_113', 'side', (at(z, w)[0], 1.27), w, flip, mirror=side)
        z, w = 5.18, .30
        g = lambda P: np.maximum(np.abs(P[:, 2] - z - w / 2) - w / 2, np.abs(P[:, 1] - 1.24 - w / 2) - w / 2)
        V, N, T = car.skin.part(g, least=.01, fit=.001).sheet(.0010)
        car.heap.add('body', 'mint', (V, N, T) if flip else (V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]))
        letter(car, 'fgc', 'side', (at(z, w)[0], 1.24), w, flip, mirror=side, lift=.0020)


def middle():
    heap = Heap()
    H = Prow(ABOVE, BELOW, [(0, -9), (5, -9)], [(0, 0), (2, 0)], .01, F.MID)
    a, b = F.GAP / 2, F.MID - F.GAP / 2
    skin = H.skin(.07, -.1, F.MID + .1, bend=2.4, off=.001, least=.02, most=.16)
    car = Shell(H, skin, heap)
    car.lay('pearl', flank(car, H, a, b, 'mid'))
    gangway(heap, H, a, -1)
    gangway(heap, H, b, 1)
    under(heap, H, a, b, BOGIES['mid'], 2)
    trucks(heap, BOGIES['mid'])
    aloft(heap, 'mid', False)
    saloon(heap, 'body', a + .05, b - .05, 'mid')
    for z in (a + .06, b - .06):
        bulkhead(heap, 'body', H, 9, z, FLOOR, .62, 'lining', .06)
    return heap


CARS = {'cab': cab_car, 'mid': middle}
TRAIN = [('cab', F.END, BOGIES['cab'], False), ('mid', F.MID, BOGIES['mid'], False), ('mid', F.MID, BOGIES['mid'], True), ('cab', F.END, BOGIES['cab'], True)]
