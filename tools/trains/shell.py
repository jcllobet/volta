"""Cutting the skin of a car into paint, glass and seams. A seam is a thin strip that lies a little deeper than the panels beside it, so that it takes its own shade."""
import numpy as np

from body_make import grid, join
from hull import both, inside, no

SEAM = .0035


class Shell:
    """hull: the formula; skin: its mesh; heap: where the pieces go; part: the part of the car they belong to."""

    def __init__(self, hull, skin, heap, part='body', fit=.0004, least=.004):
        self.hull, self.skin, self.heap, self.name, self.fit, self.least = hull, skin, heap, part, fit, least
        self.seams = []

    def seam(self, *lines, width=SEAM, where=None):
        """Lines along which the skin is parted. Each is a distance that changes sign there; where: only inside this region."""
        for g in lines:
            self.seams.append((lambda P, g=g: np.abs(g(P)) - width) if where is None else (lambda P, g=g: np.maximum(np.abs(g(P)) - width, where(P))))

    def parted(self, P):
        return np.min([s(P) for s in self.seams], 0) if self.seams else np.full(len(P), 1.)

    def cut(self, g, whole=False, w=0.):
        return self.skin.part(g if whole else inside(g, no(self.parted), r=1e-4), w=w, least=self.least, fit=self.fit)

    def lay(self, mat, g, lift=0., whole=False, w=0., under=0.):
        """under: the colour also runs on so many metres below its neighbours, a hair deeper, so that no light comes through where two pieces meet."""
        p = self.cut(g, whole, w)
        self.heap.both(self.name, mat, p.sheet(lift))
        if under:
            self.heap.both(self.name, mat, self.cut(lambda P: g(P) - under, whole).sheet(lift - .0016))
        return p

    def press(self, mat, g, edge=.005, deep=.03, lift=0., whole=True, steps=2):
        """A panel with a rounded edge of its own."""
        p = self.cut(g, whole)
        self.heap.both(self.name, mat, p.solid(edge, deep, steps=steps, lift=lift))
        return p

    def joints(self, mat='gap', lift=-.011, where=None):
        g = self.parted if where is None else inside(self.parted, where, r=1e-4)
        self.heap.both(self.name, mat, self.skin.part(g, least=self.least, fit=self.fit).sheet(lift))

    def well(self, g, deep, floor='gap', wall='gap'):
        """The hole behind a cut piece: its bottom and its walls."""
        p = self.cut(g, True)
        bottom = p.V - p.N * deep
        self.heap.both(self.name, floor, (bottom, p.N, p.T))
        a, b = p.edge.T
        V = np.vstack([p.V[a], p.V[b], bottom[a], bottom[b]])
        n = len(a)
        i = np.arange(n)
        N = np.vstack([-p.out[a], -p.out[b]] * 2)
        T = np.vstack([np.stack([i, i + n, i + 2 * n], 1), np.stack([i + n, i + 3 * n, i + 2 * n], 1)])
        c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        bad = (c * N[T].sum(1)).sum(1) < 0
        T[bad] = T[bad][:, ::-1]
        self.heap.both(self.name, wall, (V, N, T))
        return p

    def mark(self, mat, g, lift=.0007, mirror=True):
        """Lettering and signs, a hair above the paint."""
        p = self.skin.part(g, least=.0025, fit=.0003)
        (self.heap.both if mirror else self.heap.add)(self.name, mat, p.sheet(lift))


def stripes(shell, panel, colours, base='white', lift=0.):
    """Paints one panel with bands of colour and the rest with the base."""
    for mat, g in colours:
        shell.lay(mat, inside(panel, g, r=1e-4), lift, under=.014)
    shell.lay(base, inside(panel, *(no(g) for _, g in colours), r=1e-4), lift)


def sheet(rows, flip=False, sharp=40):
    """A bent plate through rows of points, seen from both sides."""
    M = grid(np.asarray(rows, float), flip=flip, sharp=sharp)
    return join(M, (M[0], -M[1], M[2][:, ::-1]))
