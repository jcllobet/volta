"""What a train stands on: wheelsets and bogies. Made round the middle of the bogie, rail at y = 0. The wheelsets are parts of their own, so that they can turn."""
import numpy as np

from lathe import block, box_line, drawn, rod, tube, turned


def across(M, x=0., y=0., z=0.):
    """Lays a turned piece with its axis across the track."""
    V, N, T = M
    R = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], float)
    return V @ R.T + [x, y, z], N @ R.T, T


def wheelset(heap, name, r, gauge, discs=2, axle=.085):
    """Two wheels with flanges and brake discs, round the middle of the axle."""
    g = gauge / 2
    tread = [(.09, .135), (.09, -.03), (.16, -.03), (.17, .0), (r - .16, .022), (r - .085, .03), (r - .078, -.012), (r + .028, -.012), (r + .029, .004), (r + .012, .026), (r, .042), (r - .004, .124), (r - .07, .124), (r - .085, .085), (r - .16, .07), (.17, .088), (.16, .135), (.09, .135)]
    for s in (-1, 1):
        w = across(turned([(a, b) for a, b in tread][::-1], 64, sharp=28), 0, 0, 0)
        V, N, T = w
        if s < 0:
            V, N, T = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]
        shine = (np.abs(np.hypot(V[:, 1], V[:, 2]) - r) < .03) & (V[:, 0] * s > .02)
        V = V + [s * g, 0, 0]
        k = shine[T].all(1)
        heap.add(name, 'steel_bright', (V, N, T[k]))
        heap.add(name, 'iron', (V, N, T[~k]))
    heap.add(name, 'iron', rod([-g, 0, 0], [g, 0, 0], axle, 24))
    for x in np.linspace(-.38, .38, discs + 2)[1:-1] if discs else []:
        heap.add(name, 'steel', across(turned([(.12, .05), (.335, .05), (.335, -.05), (.12, -.05)], 40), x))


def bogie(heap, name, wheel, axle, gauge, width=1.02, motor=True, box=.13):
    """A welded frame with axle boxes, coil springs, an air spring, dampers and brakes."""
    for s in (-1, 1):
        x = s * width
        beam = [(-axle - .33, wheel + .10), (-axle + .24, wheel + .12), (-axle + .50, wheel + .01), (axle - .50, wheel + .01), (axle - .24, wheel + .12), (axle + .33, wheel + .10)]
        heap.add(name, 'bogie', drawn([[x, y, z] for z, y in beam], box_line(.15, .17, .03), up=(1, 0, 0)))
        for z in (-axle, axle):
            heap.add(name, 'bogie', block([x - .09, wheel - .15, z - box - .06], [x + .09, wheel + .11, z + box + .06], .03))
            cap = across(turned([(.0005, .06), (.075, .055), (.095, .035), (.105, 0), (.105, -.03)][::-1], 28), 0)
            V, N, T = cap
            if s < 0:
                V, N, T = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1]
            heap.add(name, 'bogie', (V + [x + s * .09, wheel, z], N, T))
            for q in (-.28, .28):
                a = np.linspace(0, 2 * np.pi * 5, 90)
                coil = np.stack([x + .062 * np.cos(a), wheel - .11 + .25 * a / a[-1], z + q + .062 * np.sin(a)], 1)
                heap.add(name, 'iron', tube(coil, .014, 6))
                heap.add(name, 'bogie', block([x - .09, wheel - .145, z + q - .08], [x + .09, wheel - .105, z + q + .08], .01))
        heap.add(name, 'rubber', air_spring(x * .93, wheel + .16))
        heap.add(name, 'damper', rod([x + s * .16, wheel + .30, -.62], [x + s * .16, wheel + .27, -.08], .042, 16), rod([x + s * .16, wheel + .27, -.1], [x + s * .16, wheel + .25, .36], .03, 16))
        lo, hi = sorted((x + s * .01, x + s * .20))
        heap.add(name, 'bogie', block([lo, wheel + .18, -.70], [hi, wheel + .34, -.60], .01))
        heap.add(name, 'cable', tube([[x + s * .09, wheel + .07, axle - .1], [x + s * .13, wheel + .02, axle - .36], [x + s * .11, wheel + .17, axle - .62], [x * .96, wheel + .3, axle - .78]], .014), tube([[x + s * .09, wheel + .07, -axle + .1], [x + s * .13, wheel + .0, -axle + .33], [x + s * .11, wheel + .15, -axle + .52], [x * .96, wheel + .3, -axle + .66]], .014))
        heap.add(name, 'bogie', block([min(x * .78, x * .62), .10, -.62], [max(x * .78, x * .62), .20, .62], .02))
        for z in (-.58, .58):
            heap.add(name, 'iron', rod([x * .7, .18, z], [x * .8, wheel + .05, z * .86], .02))
    for z in (-.38, .38):
        heap.add(name, 'bogie', block([-width, wheel - .03, z - .11], [width, wheel + .15, z + .11], .03))
    if motor:
        for z in (-axle + .52, axle - .52):
            heap.add(name, 'iron', across(turned([(.0005, -.42), (.24, -.42), (.27, -.38), (.27, .38), (.24, .42), (.0005, .42)][::-1], 28), 0, wheel + .02, z))


def air_spring(x, y):
    V, N, T = turned([(.0005, 0), (.24, 0), (.285, .045), (.285, .10), (.235, .15), (.0005, .15)], 32)
    up = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)
    return V @ up + [x, y, 0], N @ up, T
