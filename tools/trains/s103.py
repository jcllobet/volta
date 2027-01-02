"""The cars of the AVE of series 103. Every car stands with its front at z = 0 and its middle line on x = 0; the rail is at y = 0."""
import numpy as np

import s103_form as F
from hull import any_of, band, both, inside, line, no, seen, shape
from aloft import box as roof_box, collector, conduit, insulator
from marks import DATA, figure, letter
from lathe import Heap, block, box_line, drawn, grid, placed, rod, tube, turned
from running import bogie, wheelset
from shell import Shell, sheet, stripes
from within import bulkhead, cab, saloon

END_EDGE = F.END - F.GAP / 2
PANE, PILLAR = 1.53, .51


def before(z):
    return lambda P: P[:, 2] - z


def under(y):
    return lambda P: P[:, 1] - y


def box(z0, z1, y0, y1, r=.05, h=.006):
    return seen('side', shape([(z0, y0), (z1, y0), (z1, y1), (z0, y1)], r, h, .06))


def curve(f):
    """Above a line in the side view: negative there."""
    return lambda P: f(P[:, 2]) - P[:, 1]


def paint_lines():
    bow = lambda q: q if callable(q) else line([(0, q), (9, q)])
    return [('purple', band(*map(bow, F.purple))), ('grey', band(*map(bow, F.grey)))]


def lamps(car, H, fine):
    """A head lamp: a clear pane flush with the skin, two lights in a deep housing and a row of louvres beside them."""
    lens = seen('front', shape(F.LENS, .012, .003, .05))
    whole = seen('front', shape(F.LAMP, .012, .003, .05))
    front = before(1.7)
    lens, whole = inside(lens, front), inside(whole, front)
    grille = inside(whole, lambda P: .012 - lens(P), r=1e-4)
    car.well(grille, .09, 'gap', 'gap')
    car.well(inside(lens, r=1e-4), .15, 'lamp_house', 'lamp_house')
    car.heap.both(car.name, 'glass_lamp', car.cut(lens, True).sheet(-.003))
    rim = lambda P: np.maximum(whole(P) - .009, -whole(P))
    car.lay('grey', rim, .0006, whole=True)
    a = lambda t, p, q: np.array(p) + (np.array(q) - p) * t
    n = 12
    for i in range(n):
        t = (i + .55) / n
        p, q = a(t, F.LAMP[0], F.LAMP[3]), a(t, F.LENS[0], F.LENS[3])
        xs, ys = np.linspace(p[0] - .004, q[0] + .004, 5), np.linspace(p[1], q[1], 5)
        L = H.ahead(xs, ys)
        N = car.skin.normal(L)
        L = L - N * .018
        car.heap.both(car.name, 'white', drawn(L, box_line(.010, .034, .003), up=N))
    for name, x, y, r, deep in (('lamp_main', .553, 1.507, .088, .075), ('lamp_side', .655, 1.708, .056, .06)):
        c = H.ahead(x, y)
        m = car.skin.normal(c)[0]
        axis = np.array([.10, .10, -1.])
        axis /= np.linalg.norm(axis)
        o = c[0] - m * .055
        bowl = [(r * s, -deep * (1 - s ** 2) ** .5 * 1.0) for s in np.linspace(.02, 1, 12)]
        dish = placed(turned([(q, d) for q, d in bowl], 36, flip=True), o, axis)
        ring = placed(turned([(r, -.012), (r + .009, -.004), (r + .012, .012), (r + .004, .016), (r, .006)], 36), o, axis)
        bulb = placed(turned([(.0005, .012), (.35 * r, .006), (.42 * r, -.01), (.30 * r, -.035)], 24, flip=True), o, axis)
        face = placed(turned([(.0005, .004), (r * .5, .003), (r, 0)], 36, flip=True), o, axis)
        car.heap.both(car.name, 'lamp_bowl', dish)
        car.heap.both(car.name, 'chrome', ring)
        car.heap.both(car.name, name, bulb)
        car.heap.both(car.name, name + '_glow', face)


def crown(car, H):
    """The third lamp under the windscreen and its little panel."""
    c = H.above_at(0, 1.13)[0]
    m = car.skin.normal(c[None])[0]
    g = lambda P: np.hypot(P[:, 0], np.linalg.norm((P - c) - ((P - c) @ m)[:, None] * m, axis=1) * 0 + np.hypot(P[:, 2] - c[2], P[:, 1] - c[1]) * .86) - .088
    car.well(g, .12, 'lamp_house', 'lamp_house')
    car.heap.both(car.name, 'glass_lamp', car.cut(g, True).sheet(-.002))
    axis = np.array([0, .12, -1.])
    axis /= np.linalg.norm(axis)
    o = c - m * .05
    car.heap.add(car.name, 'lamp_bowl', placed(turned([(.07 * s, -.05 * (1 - s * s) ** .5) for s in np.linspace(.02, 1, 10)], 32, flip=True), o, axis))
    car.heap.add(car.name, 'lamp_top', placed(turned([(.0005, .012), (.028, .006), (.03, -.02)], 20, flip=True), o, axis))
    car.heap.add(car.name, 'lamp_top_glow', placed(turned([(.0005, .003), (.07, 0)], 32, flip=True), o, axis))
    return g


def plow(heap):
    """The skirt under the coupler that clears the track, flared out at its foot."""
    P = np.array(F.PLOW)
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    t = np.linspace(0, s[-1], 60)
    x, z = np.interp(t, s, P[:, 0]), np.interp(t, s, P[:, 1])
    for _ in range(6):
        x[1:-1], z[1:-1] = (x[:-2] + 2 * x[1:-1] + x[2:]) / 4, (z[:-2] + 2 * z[1:-1] + z[2:]) / 4
    d = np.stack([np.gradient(x), np.gradient(z)], 1)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    o = np.stack([d[:, 1], -d[:, 0]], 1)
    o[0] = (0, -1)
    profile = [(-.20, .60), (-.165, .55), (-.125, .505), (-.085, .465), (-.045, .43), (-.015, .40), (0, .375), (0, .30), (-.012, .29), (-.03, .30), (-.03, .36)]
    rows = [np.stack([x + o[:, 0] * a, np.full(len(t), y), z + o[:, 1] * a], 1) for a, y in profile]
    heap.both('body', 'white', grid(np.array(rows), sharp=50))
    for k in (8, 20, 33, 45, 56):
        p = np.array([x[k], .335, z[k]])
        n = np.array([o[k, 0], 0, o[k, 1]])
        heap.both('body', 'gap', placed(turned([(.0005, .002), (.011, .002), (.011, -.004)], 12, flip=True), p, n))


def wiper(car, H):
    on = lambda x, z, lift: (lambda Q: Q + car.skin.normal(Q) * lift)(H.above_at(np.abs(x), z)) * np.where(np.atleast_1d(x) < 0, -1, 1)[:, None] ** [1, 0, 0]
    add = lambda mat, *m: car.heap.add(car.name, mat, *m)
    base = on(np.array([-.05, .05]), np.array([1.36, 1.36]), .03)
    for b in base:
        add('black', rod(b - [0, .07, .0], b + [0, .035, 0], .024))
    tip = on(np.array([-.40, -.33]), np.array([2.10, 2.16]), .06)
    for b, t in zip(base, tip):
        add('black', tube(np.linspace(b + [0, .02, 0], t, 9) + np.sin(np.linspace(0, np.pi, 9))[:, None] * [0, .05, 0], .011))
    u = np.linspace(0, 1, 14)
    blade = on(-.10 - .58 * u, 1.66 + .86 * u, .030)
    add('black', drawn(blade, box_line(.012, .034, .004)))
    add('rubber', drawn(blade - [0, .018, 0], box_line(.006, .02)))
    add('black', drawn(on(-.17 - .42 * u, 1.77 + .62 * u, .058), box_line(.03, .012, .004)))


def nose(heap, fine=True):
    """The first 8.9 m of an end car, up to and with its door."""
    H = F.hull()
    far = 9.35
    skin = H.skin(.05 if fine else .1, -.05, far, bend=1.9 if fine else 6, off=.0006 if fine else .004, least=.008 if fine else .03, most=.10 if fine else .25)
    skin.refine(most=.045 if fine else .12, where=lambda P: (P[:, 1] > .8) & (P[:, 1] < 1.72))
    car = Shell(H, skin, heap, fit=.0004 if fine else .002, least=.004 if fine else .02)
    hatch = seen('side', shape(F.HATCH, .03, .004, .05, even=.04))
    hatch = inside(hatch, before(1.2))
    visor = seen('side', shape(F.VISOR, .05, .008, .06, even=.10))
    pane = seen('side', shape(F.GLASS, .05, .008, .06, even=.08))
    window = seen('side', shape(F.CAB_WINDOW, .02, .006, .05))
    silver = curve(F.mask)
    z0, z1, y0, y1 = F.DOOR
    frame, leaf = box(z0 - .065, z1 + .03, y0 - .012, y1 + .03, .07), box(z0, z1, y0, y1, .05)
    low = line([(0, .1), (2.05, .1), (2.3, .3), (2.55, .43), (2.8, .56), (2.98, .67), (3.1, .76), (9.5, .76)], .05)
    belly = lambda P: P[:, 1] - low(P[:, 2])
    sill = inside(band(*F.SILL), lambda P: F.RING - P[:, 2], r=1e-4)
    light = inside(seen('front', shape(F.LAMP, .012, .003, .05)), before(1.7))
    star = crown(car, H)
    car.seam(before(F.RING), where=silver and (lambda P: -silver(P)))
    car.seam(hatch, width=.0045)
    car.seam(lambda P: P[:, 0], where=inside(hatch), width=.004)
    car.seam(lambda P: (P[:, 2] - 1.93) - .9 * (P[:, 1] - 2.335), where=inside(silver, no(visor)))
    car.seam(lambda P: np.abs(P[:, 0]) - (.155 - .04 * (P[:, 2] - .98)), where=inside(silver, no(visor), before(1.5)), width=.003)
    car.seam(under(F.SILL[1]), where=lambda P: F.RING - P[:, 2])
    hole = lambda P: np.hypot(P[:, 0] / 1.45, P[:, 1] - .735) - .07
    hole = inside(hole, before(.4))
    solid = [no(visor), no(frame), no(belly)]
    white = inside(no(silver), no(hatch), no(window), no(light), no(sill), *solid, lambda P: P[:, 2] - far + .02, r=1e-4)
    stripes(car, white, paint_lines())
    stripes(car, inside(hatch, no(hole), r=1e-4), paint_lines())
    car.lay('silver', inside(silver, no(star), *solid, lambda P: P[:, 2] - far + .02, r=1e-4), under=.014)
    car.well(hole, .22, 'gap', 'gap')
    heap.add('body', 'black', rod([0, .76, .15], [0, .56, -.02], .019), rod([0, .56, -.02], [0, .535, -.04], .023))
    clear = inside(visor, pane, r=1e-4)
    car.lay('glass_cab', clear, -.001, whole=True)
    car.lay('frit', inside(visor, no(pane), r=1e-4), 0, whole=True)
    p = car.lay('glass_side', window, -.003, whole=True)
    bar = lambda P: np.abs((P[:, 2] - 2.84) + .62 * (P[:, 1] - 2.38)) * .85 - .045
    car.lay('frit', inside(window, any_of(bar, lambda P: -.03 - window(P)), r=1e-4), -.0022, whole=True)
    for z in (3.9, 4.5, 5.35, 5.95, 6.8, 7.25):
        car.lay('frit', inside(window, lambda P, z=z: np.abs(P[:, 2] - z) - .006, r=1e-4), -.0018, whole=True)
    car.press('white', inside(sill, lambda P: F.RING + .004 - P[:, 2], lambda P: P[:, 2] - 2.62, no(belly)), .009, .045, .012)
    for a, b in ((2.63, 4.55), (4.56, 6.5), (6.51, 9.33)):
        car.press('white', inside(sill, lambda P, a=a: a - P[:, 2], before(b)), .009, .045, .012)
    lamps(car, H, fine)
    door(car, leaf, frame, z0, z1)
    car.joints(where=inside(no(visor), no(belly), no(frame)))
    lettering(car)
    plow(heap)
    wiper(car, H)
    return H, car


def lettering(car):
    """renfe AVE on the nose and behind the ring seam, the number of the set, the vehicle number."""
    face = inside(before(1.2), lambda P: 1.37 - P[:, 1])
    for side in (False, 'left'):
        flank = lambda z, w: dict(at=(z + w, 1.80) if side is False else (z, 1.80), width=w, flip=side is False)
        letter(car, 'renfe_ave', 'side', **(flank(1.36, .58) | {'at': (flank(1.36, .58)['at'][0], 1.60)}), mirror=side, slant=0.)
        letter(car, 'ave_05', 'side', **(flank(2.02, .13) | {'at': (flank(2.02, .13)['at'][0], 1.80)}), mirror=side)
        letter(car, 'ave_uic', 'side', **(flank(5.9, .86) | {'at': (flank(5.9, .86)['at'][0], 1.065)}), mirror=side)
    nose_mark(car, face)


def nose_mark(car, face):
    """The mark across the middle of the nose. The skin is only half a car, so it is cut in two and each half laid on its own side."""
    width = .56
    for side in (1, -1):
        for mat, shapes in DATA['marks']['renfe_ave'].items():
            placed_ = [[[((x - .5) * width * -side, y * width) for x, y in q] for q in loops] for loops in shapes]
            g = figure(placed_, .0016)
            piece = car.skin.part(lambda P: np.maximum(g(P[:, 0], P[:, 1] - 1.50), face(P)), least=.003, fit=.0004)
            V, N, T = piece.sheet(.0008)
            car.heap.add(car.name, mat, (V, N, T) if side > 0 else (V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]))


def door(car, leaf, frame, z0, z1):
    """A door that swings out: a wide dark joint, an oval window in a rubber ring."""
    mid = (z0 + z1) / 2
    oval = lambda P: both(np.abs(P[:, 2] - mid) - .285, np.abs(P[:, 1] - 2.47) - .52, r=.27)
    car.lay('rubber', inside(frame, no(leaf), r=1e-4), -.03, whole=True)
    panel = inside(leaf, no(oval), r=1e-4)
    for mat, g in paint_lines():
        car.lay(mat, inside(panel, g, r=1e-4), -.006, whole=True)
    car.lay('white', inside(panel, *(no(g) for _, g in paint_lines()), r=1e-4), -.006, whole=True)
    car.lay('rubber', inside(oval, lambda P: -.028 - oval(P), r=1e-4), -.003, whole=True)
    car.lay('glass_side', lambda P: oval(P) + .028, -.008, whole=True)


def band_of_windows(car, z0, z1, first=0.):
    """One dark belt, flush with the side; the panes sit between blind pieces."""
    belt = box(z0, z1, 1.98, 2.86, .05)
    edges, z = [], z0 + first
    while z < z1 - .3:
        edges.append((z, min(z + PANE, z1)))
        z += PANE + PILLAR
    pane = any_of(*(box(a + .012, b - .012, 2.015, 2.825, .035) for a, b in edges))
    car.lay('glass_side', inside(belt, pane), -.003, whole=True)
    car.lay('frit', inside(belt, no(pane)), -.0024, whole=True)
    return belt


def gangway(heap, H, z, way, lower=-1.02):
    """The end of a car: a black frame set into the skin and half of the bellows. way: 1 at the back end, -1 at the front."""
    ring = lambda steps: np.array([np.column_stack([H.outline(H.length / 2, i, 70, lower), np.full(70, z + way * d)]) for d, i in steps])
    heap.both('body', 'rubber', sheet(ring([(0, 0), (.012, .003), (.02, .012), (.018, .03), (-.05, .045), (-.26, .07)])))
    heap.both('body', 'gap', sheet(ring([(-.24, .05), (-.24, .22), (-.24, .9)])))
    n = 9
    fold = [(-.24 + (.24 + F.GAP / 2) * k / (2 * n), .235 + (.034 if k % 2 else 0)) for k in range(2 * n + 1)]
    heap.both('body', 'bellows', sheet(ring(fold), sharp=80))


def sills(car, H, z0, z1, step=1.95):
    """The thick white edge under the floor, in pieces, with its screws and flaps."""
    n = max(1, round((z1 - z0) / step))
    at = np.linspace(z0, z1, n + 1)
    for i, (a, b) in enumerate(zip(at, at[1:])):
        car.press('white', inside(band(*F.SILL), lambda P, a=a: a + .004 - P[:, 2], before(b - .004), r=1e-4), .009, .045, .012)
        for z in np.arange(a + .3, b - .1, .62):
            p = np.array([H.side(np.array([.86]), np.array([F.RING + 9]))[0] + .0125, .86, z])
            car.heap.both(car.name, 'gap', placed(turned([(.0005, .001), (.012, .001), (.012, -.004)], 10, flip=True), p, [1, 0, 0]))


def below(car, heap, z0, z1, bogies, vents=()):
    """Smooth covers between the bogies, grey and dusty, with slats; a floor above the bogies."""
    low = lambda P: np.maximum(P[:, 1] - .752, .36 - P[:, 1])
    free = [low, lambda P: z0 - P[:, 2], before(z1)]
    for b in bogies:
        free.append(lambda P, b=b: 2.0 - np.abs(P[:, 2] - b) + .55 * np.maximum(0, .76 - P[:, 1]) * 0)
    slats = [box(a, b, .40, .70, .03) for a, b in vents]
    cover = inside(*free, r=1e-4)
    car.lay('under', inside(cover, *(no(v) for v in slats), r=1e-4), -.03, whole=True)
    for v, (a, b) in zip(slats, vents):
        car.lay('gap', inside(cover, v, r=1e-4), -.06, whole=True)
        for y in np.arange(.43, .70, .045):
            x = car.hull.side(np.array([y]), np.array([9.]))[0] - .035
            heap.both('body', 'under', block([x - .03, y - .004, a + .02], [x, y + .004, b - .02]))
    heap.add('body', 'under_dark', block([-1.36, .70, z0 + .1], [1.36, .80, z1 - .1]))
    heap.add('body', 'under_dark', block([-1.16, .33, z0 + .2], [1.16, .36, min(bogies) - 2.02]) if min(bogies) - 2.02 > z0 + .3 else block([-1.16, .33, min(bogies) + 2.02], [1.16, .36, max(bogies) - 2.02]))
    heap.add('body', 'under_dark', block([-1.16, .33, min(bogies) + 2.02], [1.16, .36, max(bogies) - 2.02]))


def chiller(car, z0, z1):
    """An air conditioner let into the roof, with its grilles."""
    lid_ = lambda P: both(np.abs(P[:, 0]) - .80, z0 - P[:, 2], P[:, 2] - z1, 3 - P[:, 1], r=.16)
    car.press('silver', lid_, .05, .16, .13, steps=3)
    for a in np.arange(z0 + .45, z1 - .6, .62):
        g = lambda P, a=a: both(np.abs(np.abs(P[:, 0]) - .60) - .10, a - P[:, 2], P[:, 2] - a - .5, 3 - P[:, 1], r=.02)
        car.lay('mesh', g, .1325, whole=True)


def trucks(heap, bogies, motor=True):
    for k, b in enumerate(bogies):
        heap.part(f'bogie{k}', (0, 0, b))
        bogie(heap, f'bogie{k}', F.WHEEL, F.AXLE, 1.435, .98, motor)
        for j, d in enumerate((-F.AXLE, F.AXLE)):
            heap.part(f'wheels{k}{j}', (0, F.WHEEL, b + d))
            wheelset(heap, f'wheels{k}{j}', F.WHEEL, 1.435)


def button(car, H, z):
    """The box beside a door with the lamp and the opener."""
    x = H.side(np.array([1.66]), np.array([9.]))[0]
    car.heap.both(car.name, 'white', block([x - .01, 1.50, z - .045], [x + .012, 1.80, z + .045], .012))
    for y, mat in ((1.745, 'led_green'), (1.69, 'led_red')):
        car.heap.both(car.name, mat, placed(turned([(.0005, .004), (.014, .003), (.016, 0)], 14, flip=True), [x + .012, y, z], [1, 0, 0]))


def end_car(fine=True):
    """Car 1 or 8: the nose, the club lounge, then an open saloon."""
    heap = Heap()
    H, car = nose(heap, fine)
    far = 9.33
    skin = H.skin(.07, far - .25, F.END + .3, bend=2.4, off=.001, least=.02, most=.16)
    rest = Shell(H, skin, heap)
    part = inside(lambda P: far - P[:, 2], before(END_EDGE), r=1e-4)
    belt = band_of_windows(rest, 10.85, 20.55)
    top = curve(F.mask)
    stripes(rest, inside(part, no(top), no(belt), lambda P: F.SILL[1] - P[:, 1], r=1e-4), paint_lines())
    rest.lay('silver', inside(part, top, r=1e-4), whole=True, under=.014)
    chiller(rest, 20.9, 24.2)
    sills(rest, H, far, END_EDGE)
    below(rest, heap, 6.78, END_EDGE, F.BOGIES, [(9.3, 10.5), (12.4, 13.5), (13.8, 14.9), (17.2, 18.3)])
    gangway(heap, H, END_EDGE, 1)
    button(rest, H, 9.16)
    trucks(heap, F.BOGIES)
    cab(heap, 'body', H, 2.75, 1.5, 2.72)
    saloon(heap, 'body', 5.3, 7.7, top=3.18, half=1.30, cloth='seat_club', pitch=1.1, racks=False)
    saloon(heap, 'body', 10.4, 20.9, cloth='seat_club', pitch=1.1)
    for z in (7.75, 10.35, 20.95):
        bulkhead(heap, 'body', H, 15, z)
    return heap


def coach(kind='plain', fine=True):
    """A car between the ends. kind: 'plain' with a door at one end, 'doors' with one at both, 'wire' with a door at both and the collector."""
    heap = Heap()
    H = F.plain()
    a, b = F.GAP / 2, F.MID - F.GAP / 2
    skin = H.skin(.07, -.1, F.MID + .1, bend=2.4, off=.001, least=.02, most=.16)
    car = Shell(H, skin, heap)
    doors = [(.75, 1.83)] + ([(F.MID - 1.83, F.MID - .75)] if kind != 'plain' else [])
    windows = (2.95, F.MID - 2.95) if kind != 'plain' else (2.95, F.MID - 1.6)
    belt = band_of_windows(car, *windows, .66)
    solid = []
    for z0, z1 in doors:
        frame, leaf = box(z0 - .055, z1 + .03, F.DOOR[2] - .012, F.DOOR[3] + .03, .07), box(z0, z1, *F.DOOR[2:], .05)
        door(car, leaf, frame, z0, z1)
        solid.append(no(frame))
        button(car, H, z0 - .22 if z0 < 5 else z1 + .22)
    part = inside(lambda P: a - P[:, 2], before(b), *solid, r=1e-4)
    top = lambda P: 3.4 - P[:, 1]
    stripes(car, inside(part, no(top), no(belt), lambda P: F.SILL[1] - P[:, 1], r=1e-4), paint_lines())
    car.lay('silver', inside(part, top, r=1e-4), whole=True, under=.014)
    bogies = (F.MID / 2 - 8.6875, F.MID / 2 + 8.6875)
    if kind == 'wire':
        hood(car, heap, 1)
        chiller(car, 18.3, 21.6)
    else:
        chiller(car, 2.3, 5.6)
        chiller(car, F.MID - 5.6, F.MID - 2.3)
    sills(car, H, a, b)
    below(car, heap, a, b, bogies, [(7.2, 8.3), (9.6, 10.7), (13.1, 14.2), (15.4, 16.5)])
    gangway(heap, H, a, -1)
    gangway(heap, H, b, 1)
    trucks(heap, bogies, kind != 'plain')
    saloon(heap, 'body', 2.75, F.MID - (2.75 if kind != 'plain' else 1.4))
    for z in (2.7, F.MID - 2.7 if kind != 'plain' else F.MID - 1.35):
        bulkhead(heap, 'body', H, 12, z)
    for x in (-.55, .55):
        for z, w in ((a + .25, 1), (b - .25, -1)):
            insulator(heap, 'body', [x, 3.86, z], .2, .06, 4)
            conduit(heap, 'body', [[x, 4.06, z], [x, 4.14, z - w * .2], [x, 4.10, z - w * .47]], .016)
    return heap


def hood(car, heap, way):
    """Side walls that hide the folded collector, and the collector raised between them."""
    wall = lambda lo, hi: lambda P: both(np.abs(np.abs(P[:, 0]) - .87) - .20, lo - P[:, 2], P[:, 2] - hi, 3 - P[:, 1], r=.07)
    for lo, hi, h in ((.35, 2.95, .32), (3.75, 5.45, .32), (5.47, 7.3, .40)):
        car.press('silver', wall(lo, hi), .06, .42, h, steps=3)
    for lo, hi in ((.4, 2.9), (3.8, 5.4)):
        roof_box(heap, 'body', [-.5, 3.86, lo], [.5, 3.90, hi], 'roof_box')
    collector(heap, 'body', [0, 3.90, 4.1], 5.30, 1.6, 2.2, .30, way)
    for z in (1.0, 1.9):
        insulator(heap, 'body', [0, 3.90, z], .36, .10, 7)
    conduit(heap, 'body', [[0, 4.26, 1.0], [0, 4.34, 1.5], [0, 4.26, 1.9], [0, 4.30, 2.8], [0, 4.24, 3.4]], .02)
    roof_box(heap, 'body', [-.34, 3.88, .45], [.34, 4.10, .85], 'roof_box')


CARS = {'end': end_car, 'doors': lambda: coach('doors'), 'plain': lambda: coach('plain'), 'wire': lambda: coach('wire')}
SIDE = (F.MID / 2 - 8.6875, F.MID / 2 + 8.6875)
TRAIN = [('end', F.END, F.BOGIES, False), ('wire', F.MID, SIDE, True), ('plain', F.MID, SIDE, False), ('plain', F.MID, SIDE, True), ('plain', F.MID, SIDE, False), ('doors', F.MID, SIDE, False), ('wire', F.MID, SIDE, False), ('end', F.END, F.BOGIES, True)]
