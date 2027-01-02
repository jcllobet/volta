"""What is seen through the windows: floor, ceiling lights, racks, seats and the driver's place."""
import numpy as np

from lathe import block, grid, lid, rod


def seat(x, z, way, floor, wide=.50, high=1.18, lean=.20):
    """One seat as a bent shell. way: 1 looks back along the train (+z), -1 to its front."""
    side = [(.02, .40), (.10, .36), (.42, .40), (.46, .44), (.42, .475), (.14, .455), (.06, .50), (-.02 - lean * .55, .85), (-.05 - lean, high), (-.09 - lean, high + .01), (-.12 - lean, high - .03), (-.10 - lean * .5, .78), (-.06, .46)]
    L = np.array([(0, floor + y, z + way * d) for d, y in side])
    rows = [np.column_stack([np.full(len(L), x + u * wide / 2), L[:, 1], L[:, 2]]) for u in (-1, -.9, .9, 1)]
    mid = L.mean(0)
    for k in (0, 3):
        rows[k][:, 1:] = mid[1:] + (rows[k][:, 1:] - mid[1:]) * .93
    body = grid(np.array(rows), around=True, sharp=50, flip=way > 0)
    return body


def saloon(heap, name, z0, z1, floor=1.26, top=3.32, half=1.36, pitch=1.0, pairs=((-1.08, -.56), (.56, 1.08)), cloth='seat', racks=True, glow='strip'):
    """Rows of seats between two walls."""
    heap.add(name, 'floor', block([-half, floor - .06, z0], [half, floor, z1]))
    heap.add(name, 'lining', block([-half + .30, top, z0], [half - .30, top + .02, z1]))
    for s in (-1, 1):
        heap.add(name, 'lining', block([s * (half - .01) - .012, floor, z0], [s * (half - .01) + .012, 1.93, z1]))
        eave = np.array([[s * (half - .05), 2.90], [s * (half - .30), top]])
        rows = [np.array([[x, y, z] for z in (z0, z1)]) for x, y in eave]
        heap.add(name, 'lining', grid(np.array(rows), flip=s < 0), grid(np.array(rows), flip=s > 0))
        heap.add(name, glow, block([s * .42 - .05, top - .02, z0 + .2], [s * .42 + .05, top - .005, z1 - .2]))
        if racks:
            lo, hi = sorted((s * .70, s * 1.16))
            heap.add(name, 'rack', block([lo, 2.86, z0 + .3], [hi, 2.89, z1 - .3], .01))
    n = int((z1 - z0 - .7) / pitch)
    middle = (z0 + z1) / 2
    for i in range(n):
        z = z0 + .6 + i * pitch
        way = 1 if z < middle else -1
        for a, b in pairs:
            for x in {a, b}:
                heap.add(name, cloth, seat(x, z, way, floor))
                heap.add(name, 'headrest', block([x - .17, floor + 1.02, z - way * .245 - .03], [x + .17, floor + 1.20, z - way * .225 + .03], .02))


def bulkhead(heap, name, H, at, z, floor=1.26, door=.40, mat='lining', inset=.07):
    """A wall across the car that follows its section, with a way through. at: where along the formula the section is taken; z: where the wall stands."""
    L = H.outline(at, inset, 60)
    L = L[L[:, 1] > floor]
    top = L[-1, 1]
    for s in (-1, 1):
        P = np.vstack([[door, floor], [L[0, 0], floor], L[L[:, 0] > door], [door, np.interp(-door, -L[:, 0], L[:, 1])]])
        V = np.column_stack([P[:, 0] * s, P[:, 1], np.full(len(P), z)])
        for n in (-1, 1):
            heap.add(name, mat, lid(V + [0, 0, n * .015], (0, 0, n)))
    lintel = L[L[:, 0] <= door]
    if len(lintel) and top > 3.1:
        P = np.vstack([[door, 3.06], lintel, lintel[::-1] * [-1, 1], [-door, 3.06]])
        V = np.column_stack([P, np.full(len(P), z)])
        for n in (-1, 1):
            heap.add(name, mat, lid(V + [0, 0, n * .015], (0, 0, n)))


def cab(heap, name, H, z=2.35, floor=1.42, eye=2.55, wide=.98):
    """The driver's desk, chair and the wall behind."""
    u = np.linspace(-1, 1, 21)
    bow = z - .62 - .30 * (1 - u * u)
    desk = [np.stack([u * wide, np.full(21, y), bow + d], 1) for y, d in ((eye - .55, -.35), (eye - .42, -.16), (eye - .40, .0), (eye - .50, .36), (eye - .56, .40), (eye - .62, .38), (eye - 1.0, .22))]
    heap.add(name, 'desk', grid(np.array(desk), sharp=40), grid(np.array(desk), flip=True, sharp=40))
    for x in (-.46, -.12, .22):
        heap.add(name, 'screen', block([x, eye - .43, z - .78], [x + .28, eye - .24, z - .755], .006))
        heap.add(name, 'desk', block([x - .02, eye - .45, z - .80], [x + .30, eye - .22, z - .775], .006))
    heap.add(name, 'seat_dark', seat(0, z + .22, -1, eye - 1.30, .56, 1.28))
    heap.add(name, 'seat_dark', block([-.16, eye - .12, z + .40], [.16, eye + .10, z + .50], .03))
    for s in (-1, 1):
        heap.add(name, 'seat_dark', block([s * .31 - .04, eye - .66, z - .12], [s * .31 + .04, eye - .60, z + .25], .02))
    bulkhead(heap, name, H, z + 1.08, z + 1.08, floor - .2, .30, 'cab_wall', .10)
    heap.add(name, 'floor', block([-1.2, floor - .42, z - .9], [1.2, floor - .36, z + 1.1]))


def rail_line(heap, name, pts, r=.015, mat='chrome'):
    heap.add(name, mat, rod(pts[0], pts[1], r))
