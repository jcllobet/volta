"""The body of a train as a formula (negative inside): one cross-section that grows out of the tip of the nose and stays the same along the car.
Half a car, x >= 0; y up from the rail; z back from the foremost point. Metres. The cutting into panels is that of tools/cars/own/body_skin.py."""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'cars' / 'own'))
from body_skin import Curve, Skin, both, either, shape, ss  # noqa: E402

__all__ = ['Hull', 'Prow', 'Skin', 'any_of', 'band', 'both', 'either', 'inside', 'line', 'no', 'seen', 'shape', 'ss']

QUARTER = np.pi / 2


def line(points, reach=.12):
    """A smooth number along z, given as (z, value)."""
    return Curve(points, reach)


def no(g):
    return lambda P: -g(P)


def inside(*regions, r=.003):
    return lambda P: both(*(g(P) for g in regions), r=r)


def any_of(*regions, r=1e-4):
    return lambda P: either(*(g(P) for g in regions), r=r)


def seen(axes, f):
    """A flat drawing looked at from the 'side' (z, y), the 'front' (x, y) or the 'top' (x, z)."""
    a, b = {'side': (2, 1), 'front': (0, 1), 'top': (0, 2)}[axes]
    return lambda P: f(P[:, a], P[:, b])


def band(low, high):
    """Between two heights, each a number or a function of z."""
    at = [q if callable(q) else (lambda z, q=q: np.full(len(z), float(q))) for q in (low, high)]
    return lambda P: np.maximum(at[0](P[:, 2]) - P[:, 1], P[:, 1] - at[1](P[:, 2]))


def fullness(points, waist, half):
    """How far the section of the plain car reaches beyond an ellipse, over the angle seen from its widest height. points: (x, y) from that height to the middle line."""
    P = np.array(points, float)
    a, b = P[:, 0] / half, np.abs(P[:, 1] - waist) / abs(P[-1, 1] - waist)
    angle, radius = np.arctan2(b, a), np.hypot(a, b)
    mirror = np.r_[-angle[1:][::-1], angle, 2 * QUARTER - angle[:-1][::-1]], np.r_[radius[1:][::-1], radius, radius[:-1][::-1]]
    return Curve(np.stack(mirror, 1), .05, 900)


class Hull:
    """top, bottom, waist (widest height), half (width there) and square (0 an ellipse, 1 the plain section) are lists of (z, value). above, below: the plain section as (x, y)."""

    def __init__(self, top, bottom, waist, half, square, above, below, length):
        root = lambda pts: [(np.sqrt(z), v) for z, v in pts]
        self.length, self.full = length, max(p[-1][0] for p in (top, bottom, waist, half, square))
        self.tip = waist[0][1]
        self.waist, self.square = Curve(root(waist), .10), Curve(root(square), .14)
        self.top, self.bottom, self.half = (Curve(root(p), .07, 700) for p in (top, bottom, half))
        self.start = self.top(np.zeros(1))[0], self.bottom(np.zeros(1))[0], self.half(np.zeros(1))[0]
        middle, wide = waist[-1][1], half[-1][1]
        self.above, self.below = fullness(above, middle, wide), fullness(below, middle, wide)

    def sizes(self, z):
        u = np.sqrt(np.clip(z, 1e-4, None))
        rise, waist = np.exp(-(u / .12) ** 2), self.waist(u)
        up = self.top(u) - waist - rise * (self.start[0] - self.waist(np.zeros(1))[0])
        down = waist - self.bottom(u) - rise * (self.waist(np.zeros(1))[0] - self.start[1])
        half = self.half(u) - rise * self.start[2]
        return waist, np.maximum(up, 1e-4), np.maximum(down, 1e-4), np.maximum(half, 1e-4), self.square(u)

    def __call__(self, P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
        waist, up, down, half, square = self.sizes(z)
        h = np.where(y > waist, up, down)
        a, b = x / half, (y - waist) / h
        angle = np.arctan2(np.abs(b), a)
        r = 1 + np.clip(square, 0, 2) * (np.where(y > waist, self.above(angle), self.below(angle)) - 1)
        f = half * half * (a * a + b * b - r * r)
        ahead = z < 1e-4
        if ahead.any():
            f[ahead] += -z[ahead] * 1.6 + 1e-4
        return f / (2 * np.maximum(half, .25))

    def side(self, y, z):
        """Half the width at a height."""
        waist, up, down, half, square = self.sizes(z)
        b = np.abs(y - waist) / np.where(y > waist, up, down)
        a = np.sqrt(np.clip(1 - b * b, 0, 1))
        for _ in range(12):
            angle = np.arctan2(b, a)
            r = 1 + np.clip(square, 0, 2) * (np.where(y > waist, self.above(angle), self.below(angle)) - 1)
            a = np.sqrt(np.clip(r * r - b * b, 0, None))
        return a * half

    def outline(self, z, inset=0., n=90, low=-QUARTER):
        """Half the section at z from its lowest point (or the angle `low`) up to the middle of the roof, as (x, y); inset: metres inside the skin."""
        a = np.linspace(low, QUARTER, n)
        waist, up, down, half, square = (q[0] for q in self.sizes(np.array([float(z)])))
        r = 1 + np.clip(square, 0, 2) * (np.where(a > 0, self.above(np.abs(a)), self.below(np.abs(a))) - 1)
        L = np.stack([half * r * np.cos(a), waist + np.where(a > 0, up, down) * r * np.sin(a)], 1)
        if inset:
            d = np.gradient(L, axis=0)
            d /= np.linalg.norm(d, axis=1, keepdims=True)
            L = L - np.stack([d[:, 1], -d[:, 0]], 1) * inset
        L[:, 0] = np.maximum(L[:, 0], 0)
        L[-1, 0] = 0
        return L

    def _root(self, P, axis, low, high):
        for _ in range(40):
            mid = (low + high) / 2
            P[:, axis] = mid
            out = self(P) > 0
            low, high = (np.where(out, mid, low), np.where(out, high, mid)) if axis == 2 else (np.where(out, low, mid), np.where(out, mid, high))
        P[:, axis] = (low + high) / 2
        return P

    def ahead(self, x, y):
        """The points of the nose seen from the front at (x, y)."""
        x, y = np.broadcast_arrays(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)))
        return self._root(np.stack([x, y, 0 * x], 1), 2, np.full(len(x), -.01), np.full(len(x), self.full))

    def above_at(self, x, z):
        """The points of the roof or nose seen from above at (x, z)."""
        x, z = np.broadcast_arrays(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)))
        P = np.stack([x, 0 * x, z], 1)
        return self._root(P, 1, self.sizes(z)[0], np.full(len(x), 6.))

    def skin(self, h, z0=-.05, z1=None, **fine):
        s = Skin(self).net((-.1, .2, z0), (1.6, 4.6, self.length if z1 is None else z1), h)
        return s.refine(**fine) if fine else s


class Prow:
    """A car of one section all along whose end is a leaning face: face(y) tells how far back it lies at a height, bow(x) how much farther towards the sides; edge: radius of the corners between face and sides, a number or (y, radius) pairs."""

    def __init__(self, above, below, face, bow, edge, length):
        top, low, waist, half = above[-1][1], below[-1][1], above[0][1], above[0][0]
        flat = lambda v: [(0, v), (9, v)]
        self.tube = Hull(flat(top), flat(low), flat(waist), flat(half), flat(1), above, below, length)
        self.length, self.half, self.top = length, half, top
        self.face, self.bow = Curve(face, .05), Curve(bow, .08)
        self.edge = Curve([(0, edge), (5, edge)] if isinstance(edge, (int, float)) else edge, .08)
        self.full = max(p[1] for p in face) + max(p[1] for p in bow) + .6

    def front(self, x, y):
        return self.face(y) + self.bow(np.abs(x))

    def __call__(self, P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
        a = self.tube(np.stack([x, y, np.full(len(x), 20.)], 1))
        slope = (self.face(y + .01) - self.face(y - .01)) / .02
        b = (self.front(x, y) - z) / np.sqrt(1 + slope ** 2)
        r = self.edge(y)
        p, q = np.maximum(a + r, 0), np.maximum(b + r, 0)
        return np.minimum(-r, np.maximum(a, b)) + np.sqrt(p * p + q * q + 1e-18)

    def side(self, y, z):
        return self.tube.side(y, np.full(len(np.atleast_1d(y)), 20.))

    def outline(self, z, inset=0., n=90, low=-QUARTER):
        return self.tube.outline(20., inset, n, low)

    def ahead(self, x, y):
        x, y = np.broadcast_arrays(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)))
        P = np.stack([x, y, 0 * x], 1)
        low, high = np.full(len(x), -.05), np.full(len(x), self.full + 1.5)
        for _ in range(40):
            mid = (low + high) / 2
            P[:, 2] = mid
            out = self(P) > 0
            low, high = np.where(out, mid, low), np.where(out, high, mid)
        return P

    def above_at(self, x, z):
        x, z = np.broadcast_arrays(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)))
        P = np.stack([x, 0 * x, z], 1)
        low, high = np.full(len(x), 2.), np.full(len(x), 6.)
        for _ in range(40):
            mid = (low + high) / 2
            P[:, 1] = mid
            out = self(P) > 0
            low, high = np.where(out, low, mid), np.where(out, mid, high)
        return P

    def skin(self, h, z0=-.1, z1=None, **fine):
        s = Skin(self).net((-.1, self.tube.start[1] - .1, z0), (self.half + .12, self.top + .12, self.length if z1 is None else z1), h)
        return s.refine(**fine) if fine else s
