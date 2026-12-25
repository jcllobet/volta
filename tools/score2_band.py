# The players and the rooms of the second film's score (tools/score2.py): strings, brass, bells and skins worked out from how they move, and halls from how sound walks in them.
# Every instrument returns a dry sound (mono, or stereo for a section). Wooden bodies, mutes and rooms are added once per track by the mixer.
import numpy as np
from numba import njit
from scipy.signal import fftconvolve

SR = 48000
R = np.random.default_rng(25)  # the 25th of December
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
sec = lambda d: np.arange(max(48, int(round(d * SR)))) / SR
db = lambda g: 10 ** (g / 20)
hiss = lambda n: R.standard_normal(int(round(n)))
def ease(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

# ---------- filters
def shape(x, f):
    """Filter by a curve over frequency, with no delay."""
    n = x.shape[-1]; m = 1 << int(np.ceil(np.log2(n + 4096))); w = np.fft.rfftfreq(m, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, m) * f(np.maximum(w, 1.0)), m)[..., :n]
lp = lambda c, o=2: (lambda w: 1 / np.sqrt(1 + (w / c) ** (2 * o)))
hp = lambda c, o=2: (lambda w: 1 / np.sqrt(1 + (c / w) ** (2 * o)))
bp = lambda c, q: (lambda w: 1 / np.sqrt(1 + (q * (w / c - c / w)) ** 2))
bump = lambda c, octaves, gain: (lambda w: 1 + (db(gain) - 1) * np.exp(-(np.log2(w / c) / octaves) ** 2))
both = lambda *f: (lambda w: np.prod([g(w) for g in f], axis=0))

@njit(cache=True)
def sweep(x, fc, q, kind):
    """A filter whose corner moves from sample to sample (kind 0: low pass, 1: band pass)."""
    a = b = 0.0; y = np.empty(len(x))
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], 21000.0) / 48000); k = 1 / q; h = 1 / (1 + g * (g + k))
        v3 = x[i] - b; v1 = h * a + g * h * v3; v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; y[i] = v1 * k if kind else v2
    return y

# ---------- strings: a wave running up and down a real length of string
@njit(cache=True)
def _string(n, period, g, a, exc):
    """One travelling wave: delay line, losses (g for all, a for the high ones), an all-pass for the exact pitch."""
    want = period - a / (1 - a); d = int(want - .3); fr = want - d; c = (1 - fr) / (1 + fr); line = np.zeros(d); y = np.empty(n); i = 0; low = ax = ay = 0.0
    for k in range(n):
        v = line[i]; low = (1 - a) * v + a * low; w = g * low; ap = c * w + ax - c * ay; ax = w; ay = ap
        o = ap + (exc[k] if k < len(exc) else 0.0); line[i] = o; y[k] = o; i += 1
        if i == d: i = 0
    return y

def string(f, d, low, high, at=.18, width=.0006, noise=.05, corner=3000):
    """A plucked string: rings `low` seconds at its note and `high` seconds at `corner` Hz; plucked at the part `at` of its length by something `width` seconds wide."""
    period = SR / f; g = 10 ** (-3 / (f * low)); want = 10 ** (-3 / (f * min(high, low * .98))) / g; w = 2 * np.pi * max(corner, f * 2.5) / SR; lo, hi = 0.0, .995
    for _ in range(40):
        a = (lo + hi) / 2; h = (1 - a) / np.sqrt(1 - 2 * a * np.cos(w) + a * a); lo, hi = (a, hi) if h > want else (lo, a)
    a = min((lo + hi) / 2, 1 - 1 / (period * .5)); k = max(4, int(width * SR)); p = np.hanning(k + 2)[1:-1]; p = p / p.sum() ** .5; p += noise * hiss(k) * p; lag = max(1, int(at * period)); e = np.zeros(k + lag + 1); e[:k] += p; e[lag:lag + k] -= p
    n = int(round(d * SR)); y = _string(n, period, g, a, e); m = min(n, 480); y[-m:] *= np.linspace(1, 0, m); return y / np.sqrt(np.mean(y[:7200] ** 2)) * .25  # equally strong at every pitch

def body(f0, seed, n=9000):
    """The answer of a wooden box: a few known low modes, then many close ones, with the broad hill near the bridge. Left and right stand a little apart."""
    r = np.random.default_rng(seed); t = np.arange(n) / SR; out = []
    for c in (0, 1):
        ir = np.zeros(n)
        for q, g, T in ((1, .9, .10), (1.66, 1, .09), (2.0, .95, .08), (2.6, .5, .06), (3.6, .55, .05)): f = f0 * q * (1 + r.normal(0, .008)); ir += g * np.sin(2 * np.pi * f * t) * np.exp(-6.9 * t / T) * f / f0 * .026
        for f in np.exp(r.uniform(np.log(f0 * 4), np.log(9500), 90)): ir += r.normal(0, 1) * (.30 + 1.5 * np.exp(-(np.log2(f / 2700) / .85) ** 2)) * np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-6.9 * t / (.012 + 14 / f)) * .06
        ir[0] += .55; out.append(ir)
    return np.stack(out)
def through(x, ir): return np.stack([fftconvolve(x[c], ir[c])[:x.shape[1]] for c in (0, 1)])

DONE = {}
def once(f):
    """A sound that several places ask for is worked out once for each of four takes, so that repeated notes are never the same twice."""
    def g(*a, **k):
        take = int(R.integers(4)); key = (f.__name__, a, tuple(sorted(k.items())), take)
        if key not in DONE: DONE[key] = f(*a, **k)
        return DONE[key]
    return g

@once
def pizz(m, v=.6, players=5, ring=1.0):
    """A section plucking: every finger a little early or late, a little sharp or flat."""
    d = min(1.6, .55 + 28 / hz(m) * ring); n = int((d + .06) * SR); y = np.zeros((2, n))
    for p in range(players):
        f = hz(m) * 2 ** (R.normal(0, 4) / 1200); x = string(f, d, (.34 + 60 / f) * ring, .07 + .09 * v, at=R.uniform(.12, .24), width=max(.00022, .0008 - .0005 * v + .00004 * (76 - min(76, m))), noise=.12)
        i = int(abs(R.normal(0, .007)) * SR); a = ((p + .5) / players * 1.2 - .6 + 1) * np.pi / 4; y[0, i:i + len(x)] += x * np.cos(a); y[1, i:i + len(x)] += x * np.sin(a)
    return y * v ** 1.3 * .55 / players ** .6

@once
def upright(m, d=.55, v=.7):
    """Double bass, plucked with the side of the finger near the end of the fingerboard."""
    f = hz(m); n = d + .16; x = string(f, n, 2.4, .10 + .10 * v, at=.21, width=.0022 - .0010 * v, noise=.1, corner=1500); t = np.arange(len(x)) / SR
    x = x * (1 - ease((t - d) / .13)); x = np.tanh(x * (1.4 + 1.6 * v)) * .6; thump = shape(hiss(len(x)), both(hp(90), lp(900))) * np.exp(-t * 85) * .22; slap = shape(hiss(len(x)), bp(1900, 1.2)) * np.exp(-t * 260) * .10 * v
    return (x + thump + slap) * v ** .8 * .8

@once
def harp(m, v=.5, d=2.6):
    f = hz(m); return string(f, d, 1.2 + 260 / f, .22, at=.34, width=.0007, noise=.03) * v * .42

@njit(cache=True)
def _bow(f, breath):
    """Stick and slip: a saw with its corner rounded, and the scrape of the hair in the slipping part of each turn."""
    p = .0; y = np.empty(len(f))
    for i in range(len(f)):
        s = f[i] / 48000; p += s
        if p >= 1: p -= 1
        v = 2 * p - 1
        if p < s: q = p / s; v -= q + q - q * q - 1
        elif p > 1 - s: q = (p - 1) / s; v -= q * q + q + q + 1
        y[i] = -v + breath[i] * (.35 + p)
    return y

def bowed(m, d, v=.6, players=8, attack=.08, release=.22, swell=None, bend=None, wide=1.0, tremolo=0.0):
    """A section with the bow. attack .008 is spiccato, .4 a cloud. swell and bend: curves over 0..1 of the note (loudness, semitones)."""
    d = max(d, .04); n = int((d + release + .05) * SR); t = np.arange(n) / SR; u = np.clip(t / d, 0, 1); y = np.zeros((2, n)); grid = np.arange(0, d + release + .5, .09)
    for p in range(players):
        lag = abs(R.normal(0, .012 if attack > .02 else .005)); rate = R.normal(5.6, .45); phase = R.uniform(0, 6.28); depth = R.uniform(9, 17) * ease((t - .16) / .3) * (1 if d > .3 else 0)
        cents = R.normal(0, 5) + depth * np.sin(2 * np.pi * rate * t + phase) + np.interp(t, grid, R.normal(0, 3.2, len(grid))) - 22 * np.exp(-t / .018)
        f = hz(m + (bend(u) if bend else 0)) * 2 ** (cents / 1200); e = ease((t - lag) / attack) * (1 - ease((t - d - lag * .5) / release)); e = e * (1 + .10 * np.interp(t, grid, R.normal(0, 1, len(grid))))
        if attack < .02: e = e * (.25 + .75 * np.exp(-t / .07))
        if tremolo: e = e * (.45 + .55 * np.abs(np.sin(np.pi * (tremolo + R.normal(0, .5)) * t + phase)))
        x = _bow(np.broadcast_to(f, n).astype(np.float64), hiss(n) * (.10 + .10 * (attack < .02))) * e; a = ((p + .5) / players * 1.3 * wide - .65 * wide + 1) * np.pi / 4; y[0] += x * np.cos(a); y[1] += x * np.sin(a)
    if swell is not None: y *= swell(u)
    f0 = hz(m); return shape(y, both(hp(f0 * .8, 1), lp(2200 + 6500 * v + f0, 1), lp(9000, 1))) * v * .20 / players ** .55
bowed_once = once(lambda m, v, players: bowed(m, .11, v, players, attack=.007, release=.10))
def spicc(m, v=.6, players=7): return bowed_once(m, round(v, 1), players)

# ---------- brass: lips drive a pipe; the louder, the more of the high partials wake up
@njit(cache=True)
def _brass(f, a, edge, top):
    y = np.zeros(len(f)); p = 0.0
    for i in range(len(f)):
        p += 2 * np.pi * f[i] / 48000
        if a[i] < 1e-4: continue
        s = 0.0; q = 1.0; r = min(.93, edge * (.35 + .65 * a[i]))
        for k in range(1, top + 1):
            if f[i] * k > 12000: break
            s += q * np.sin(p * k); q *= r
        y[i] = s * a[i] * (1 - r * .6)
    return y
def brass(notes, beat, edge=.86, vib=16, breath=.05, scoop=.7):
    """One breath, one line. notes: [beat, midi, beats, loudness]; the pitch slides from note to note, each note is tongued."""
    d = max(b + l for b, m, l, g in notes) * beat + .35; t = sec(d); f = np.zeros(len(t)); a = np.zeros(len(t)); prev = notes[0][1] - scoop
    for b, m, l, g in notes:
        k = t >= b * beat - .004; u = t[k] - b * beat; f[k] = m + (prev - m) * np.exp(-np.maximum(u, 0) / .014) - .35 * np.exp(-np.maximum(u, 0) / .03) + vib / 100 * np.sin(2 * np.pi * 5.4 * u) * ease((u - .2) / .35)
        e = ease((u + .004) / .022) * (1 + .35 * np.exp(-np.maximum(u, 0) / .05)) * (.86 - .12 * ease(u / (l * beat))) * (1 - ease((u - l * beat * .9) / .055)) * g; a[k] = np.maximum(np.where(u < .02, a[k] * (1 - ease(u / .02)), 0), e); prev = m
    j = np.interp(t, np.arange(0, d + .1, .05), R.normal(0, .035, len(np.arange(0, d + .1, .05)))); y = _brass(hz(f + j), np.clip(a, 0, 1.2), edge, 26); return y + shape(hiss(len(t)), bp(2100, .7)) * a * breath
HARMON = both(hp(420, 2), bump(1450, .35, 9), bump(3100, .5, 8), bump(700, .4, -7), lp(7500, 2))  # a metal mute pushed right in: thin, close, a little sour
OPEN = both(hp(160, 1), bump(1250, .8, 4), lp(6500, 1)); HORN = both(hp(80, 1), bump(420, .7, 5), lp(2300, 1), lp(5200, 1))

# ---------- things that are struck
def modal(f, modes, d, knock=0.0, knock_hz=2500, soft=.0006):
    """A struck body: its modes (ratio, loudness, seconds to die away), and the knock of the stick."""
    t = sec(d); y = sum(a * np.sin(2 * np.pi * f * r * t + r * 2.1) * np.exp(-6.9 * t / T) for r, a, T in modes if f * r < 20000) * ease(t / soft)
    if knock: y = y + shape(hiss(len(t)), bp(knock_hz, .8)) * np.exp(-t * 420) * knock
    return y * (1 - ease((t - d + .06) / .06))
@once
def celesta(m, v=.5): f = hz(m); b = 1 - .35 * (m - 60) / 40; return modal(f, ((.9995, .6, 2.6 * b), (1.0008, .6, 2.2 * b), (2.0, .10, 1.1), (3.98, .10 * v + .05, .5), (6.6, .06 * v, .22), (10.3, .05 * v, .1)), 2.6, .10 + .10 * v, 1500, .0012) * v * .30
@once
def glock(m, v=.5): return modal(hz(m), ((1, 1, 2.4), (2.756, .32, 1.1), (5.404, .20 * v + .05, .5), (8.93, .10 * v, .22)), 2.4, .12, 6000) * v * .20
@once
def tubular(m, v=.6, d=5.0):
    """A bell of the orchestra: one hears a note that is not there, from the partials 2 : 3 : 4."""
    f = hz(m) / 2; return modal(f, ((.98, .10, 3), (1.99, .85, 6), (2.0, .3, 5), (3.01, .75, 4.4), (4.05, .7, 3.2), (5.2, .34, 2.0), (6.5, .24, 1.3), (7.9, .16, .8), (9.5, .1, .5)), d, .2, 3200) * v * .20
@once
def tower(m, v=.6, d=6.0):
    """A bronze bell in a steeple: hum, prime, minor third, fifth, nominal; the pairs beat slowly."""
    f = hz(m); return sum(modal(f * s, ((.5, .45, 9), (1, .7, 6), (1.19, .5, 4), (1.5, .25, 3), (2, .9, 3.4), (2.52, .3, 1.8), (3.01, .28, 1.5), (4.1, .2, 1), (5.4, .12, .7)), d, .12, 2400) for s in (.9992, 1.0008)) * v * .11
@once
def timpani(m, v=.6): t = sec(1.9); f = hz(m) * (1 + .012 * np.exp(-t * 22)); p = 2 * np.pi * np.cumsum(f) / SR; return (sum(a * np.sin(p * r) * np.exp(-6.9 * t / T) for r, a, T in ((1, 1, 1.7), (1.504, .6, 1.3), (1.99, .35, .9), (2.44, .22, .6), (2.89, .14, .4), (.62, .25, .16))) + shape(hiss(len(t)), lp(700)) * np.exp(-t * 60) * .9) * ease(t / .0015) * (1 - ease((t - 1.75) / .15)) * v * .42
@once
def drum(v=.7, f=54): t = sec(1.1); p = 2 * np.pi * (f * t + f * .045 * (1 - np.exp(-34 * t)) * 1.6); return (np.sin(p) * np.exp(-t * 6.5) + .5 * np.sin(p * 1.59 + .4) * np.exp(-t * 11) + .32 * np.sin(p * 2.3) * np.exp(-t * 15) + shape(hiss(len(t)), both(hp(120), lp(1800))) * np.exp(-t * 75) * .8) * ease(t / .0012) * v * .62
@once
def kick(v=.7): t = sec(.36); return (np.sin(2 * np.pi * (50 * t + 1.5 * (1 - np.exp(-40 * t)))) * np.exp(-t * 11) + shape(hiss(len(t)), bp(1500, .7)) * np.exp(-t * 190) * .35 + .35 * np.sin(2 * np.pi * 112 * t) * np.exp(-t * 30)) * ease(t / .001) * v * .72
@once
def tap(v=.5):
    """A brush laid on the snare drum: many wires, none of them together."""
    t = sec(.22); x = np.zeros(len(t))
    for q in np.abs(R.normal(0, .006, 26)): i = int(q * SR); k = len(t) - i; x[i:] += hiss(k) * np.exp(-t[:k] * R.uniform(130, 420)) * .28
    x = shape(x, both(hp(900), bump(3800, 1, 4), lp(9500))); return (x + np.sin(2 * np.pi * 196 * t) * np.exp(-t * 42) * .30 + shape(hiss(len(t)), both(hp(2400), lp(7500))) * np.exp(-t * 26) * .16) * v * .60
@once
def swish(d=.55, v=.4): t = sec(d); u = t / d; return sweep(hiss(len(t)), 2300 + 2600 * np.sin(np.pi * u) ** 2, .7, 1) * np.sin(np.pi * np.clip(u, 0, 1)) ** 1.4 * v * .30
@once
def hat(v=.3): t = sec(.09); return shape(hiss(len(t)), both(hp(6500), lp(14000))) * np.exp(-t * 62) * v * .22
@once
def clap(v=.6, low=0):
    """Palmas: four people, flat hands (bright) or cupped (low). Never quite together."""
    n = int(.24 * SR); t = np.arange(n) / SR; y = np.zeros((2, n))
    for p in range(4):
        f = R.uniform(620, 900) if low else R.uniform(1250, 2100); i = int(abs(R.normal(0, .006)) * SR); u = t[:n - i]; x = hiss(n - i); x = shape(x, both(bp(f, 1.5), hp(350))) * np.exp(-u * R.uniform(70, 110)) * 2.0 + shape(x, both(hp(2500), lp(9000))) * np.exp(-u * 330) * (.35 if low else .9); a = (p / 3 * 1.4 - .7 + 1) * np.pi / 4; y[0, i:] += x * np.cos(a); y[1, i:] += x * np.sin(a)
    return y * v * .30
@njit(cache=True)
def _partials(n, f, a, k):
    y = np.zeros(n)
    for j in range(len(f)):
        w = 2 * np.pi * f[j] / 48000; c = 2 * np.cos(w); p = a[j]; s1 = np.sin(-w + j); s2 = np.sin(-2 * w + j); e = 1.0; r = np.exp(-k[j] / 48000)
        for i in range(n): s = c * s1 - s2; s2 = s1; s1 = s; y[i] += s * p * e; e *= r
    return y
JINGLE = [(np.sort(R.uniform(2600, 11500, 5)), R.uniform(.4, 1, 5), R.uniform(22, 70, 5)) for _ in range(30)]
@once
def sleigh(v=.4, d=.34):
    """One shake of a strap of small bells: inside each a loose ball that hits the shell a few times and comes to rest."""
    n = int((d + .25) * SR); y = np.zeros((2, n))
    for b in range(len(JINGLE)):
        f, a, k = JINGLE[b]; w = np.zeros(n); q = abs(R.normal(0, .012)); g = 1.0
        while q < d and g > .06:
            i = int(q * SR); w[i] += g; q += R.exponential(.028) + .006; g *= R.uniform(.4, .85)
        ring = _partials(6000, f, a, k); x = fftconvolve(w, ring)[:n]; s = (b / 29 * 1.2 - .6 + 1) * np.pi / 4; y[0] += x * np.cos(s); y[1] += x * np.sin(s)
    return y * v * .028
def plate(d, v, low=350, swell=0.0, dark=1.0):
    """A cymbal: hundreds of partials with no order, the high ones gone first. swell: seconds a soft roll takes to open it."""
    swell = max(0, swell); n = int((d + swell) * SR); t = np.arange(n) / SR; y = []
    for c in (0, 1): f = np.exp(R.uniform(np.log(low), np.log(14500), 420)); x = _partials(n, f, R.normal(0, 1, 420) * (f / 3000) ** .25 * np.exp(-f / (9000 * dark)), (1.1 + f / 5200) * (.25 if swell else 1)); y.append(x)
    y = np.stack(y); e = (np.clip(t / swell, 0, 1) ** 2.6 * np.exp(-np.maximum(t - swell, 0) * 3.2)) if swell else ease(t / .0015) * (1 - ease((t - d + .3) / .3)); return y * e * v * .013
def roll(d, v, rise=2.0):
    """Snare drum roll, growing."""
    d = max(d, .05); n = int((d + .15) * SR); y = np.zeros(n); q = 0.0; i = 0
    while q < d: k = int(q * SR); u = q / d; x = tap(.6) * (.25 + .75 * u ** rise) * (1 if i % 2 else .86); m = min(len(x), n - k); y[k:k + m] += x[:m]; q += .043 + R.normal(0, .002); i += 1
    return y * v

# ---------- rooms
def hall(size, T, wall=.8, src=(-2.2, 4.0), mic=.32, tail=1.0, seed=1, first=True):
    """The echo of a box: every first, second and third reflection where geometry puts it, then a tail that dies by bands. T: seconds at 125, 500, 2000 and 8000 Hz. Returns [source left / right][ear left / right]."""
    r = np.random.default_rng(seed); L, W, H = size; n = int(max(T) * 1.15 * SR); ears = [(-mic, 0), (mic, 0)]; out = []
    for side in (1, -1):
        s = np.array([W / 2 + src[0] * side, L * .35 + src[1], H * .33]); pair = []
        for e, (ex, _) in enumerate(ears):
            m = np.array([W / 2 + ex, L * .35, H * .4]); groups = [np.zeros(n) for _ in range(4)]
            for i in range(-3, 4):
                for j in range(-3, 4):
                    for k in range(-3, 4):
                        o = abs(i) + abs(j) + abs(k)
                        if o == 0 or o > 3: continue
                        p = np.array([i * W + (s[0] if i % 2 == 0 else W - s[0]), j * L + (s[1] if j % 2 == 0 else L - s[1]), k * H + (s[2] if k % 2 == 0 else H - s[2])]); v = p - m; q = np.sqrt(v @ v); shade = 1 + .35 * np.sign(ex) * v[0] / q; at = q / 343 * SR
                        if at < n - 2: a = int(at); fr = at - a; g = wall ** o / q * shade; groups[o][a] += g * (1 - fr); groups[o][a + 1] += g * fr
            early = sum(shape(groups[o], lp(9000 / o, 1)) for o in (1, 2, 3)) * 3.2; pair.append(early if first else early * 0)
        out.append(pair)
    t = np.arange(n) / SR; mix = .0015 * np.sqrt(L * W * H) + .012; tails = []
    for c in (0, 1):
        x = np.zeros(n); q = r.standard_normal(n)
        for f, T1 in zip((125, 500, 2000, 8000), T): x += shape(q, lambda w: np.exp(-(np.log2(w / f) / 1.25) ** 2 * 1.4)) * np.exp(-6.9 * t / T1)
        tails.append(x * ease((t - mix * .4) / mix))
    g = np.sqrt(sum((np.array(out[0][0]) ** 2).ravel())) if first else 1; k = tail * (g if g > 0 else 1) / np.sqrt(np.sum(tails[0] ** 2)); low = lp(220)
    for s in (0, 1):
        for e in (0, 1): z = tails[e] * k; mid = (tails[0] + tails[1]) * k * .7071; out[s][e] = out[s][e] + z - shape(z, low) + shape(mid, low)
    e = np.sqrt(sum(np.sum(out[0][c] ** 2) for c in (0, 1)) / 2); return [[out[s][c] / e for c in (0, 1)] for s in (0, 1)]
def ring(x, ir):
    n = x.shape[1]; return np.stack([sum(fftconvolve(x[s], ir[s][c])[:n] for s in (0, 1)) for c in (0, 1)])
