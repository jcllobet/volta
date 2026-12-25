# The noises of the second film (tools/score2.py): sea, birds, wind, bike, street, office. Each is made from what happens: a bolt that falls, a ball that rolls, many hands.
import json, os, subprocess
import numpy as np
from scipy.signal import fftconvolve
from score2_band import SR, R, db, sec, hiss, ease, shape, lp, hp, bp, bump, both, sweep, modal, _bow, _partials

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); STREET = os.path.join(ROOT, 'public', 'data', 'voices')
samples = lambda d: max(2400, int(round(d * SR)))  # no sound is shorter than a twentieth of a second
def wander(n, rate, lo, hi):
    """A value that strolls between lo and hi, `rate` new aims a second."""
    k = max(4, int(n / SR * rate) + 4); return np.interp(np.arange(n) / SR * rate, np.arange(k), R.uniform(lo, hi, k))
def stereo(x, pan=0.0): a = (np.clip(pan, -1, 1) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.2
def wide(n): n = int(round(n)); a, b, c = hiss(n), hiss(n), hiss(n); return np.stack([a * .8 + c * .6, b * .8 + c * .6])
def add(y, x, t, g=1.0):
    i = int(t * SR); n = min(x.shape[-1], y.shape[-1] - i)
    if n > 0 and i >= 0: y[..., i:i + n] += x[..., :n] * g
def clip(name):
    """A recording as one clean channel: no rumble, no silence at the ends, even loudness."""
    p = name if os.path.isabs(name) else os.path.join(STREET, name + '.mp3')
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
    x = shape(x, hp(90, 3)); k = 480; e = np.sqrt(np.mean(x[:len(x) // k * k].reshape(-1, k) ** 2, axis=1)); on = np.nonzero(e > e.max() * .04)[0]; x = x[max(0, on[0] * k - 480):(on[-1] + 1) * k + 1200].copy()
    x /= np.sqrt(np.mean(e[e > e.max() * .15] ** 2)); x = np.tanh(x * .5) * 2 * .13; f = min(len(x) // 4, 200); x[:f] *= ease(np.arange(f) / f); x[-f:] *= ease(np.arange(f) / f)[::-1]; return x

# ---------- sea and air
def sea(d, near=1.0):
    """Swell, breaking crests one after the other, and foam that fizzes out."""
    n = samples(d); t = np.arange(n) / SR; y = shape(wide(n), both(hp(45), lp(260))) * (.5 + .5 * wander(n, .5, 0, 1)) * .32; at = -1.6
    while at < d:
        T = R.uniform(2.6, 4.0); u = (t - at) / T; e = np.where(u > 0, ease(u / .38) * np.exp(-np.maximum(u - .38, 0) * 3.4), 0); p = R.uniform(-.7, .7); x = wide(n)
        crest = shape(x, both(hp(260), lp(1500))) * e ** 1.5 * .30; foam = shape(x, both(hp(1700), lp(8500))) * np.where(u > .2, ease((u - .2) / .3) * np.exp(-np.maximum(u - .45, 0) * 2.4), 0) * .16; y += (crest + foam) * np.array([[1 - p * .5], [1 + p * .5]]) * near * R.uniform(.7, 1); at += R.uniform(1.5, 2.5)
    return y
def gull(kind=0):
    """The long call: a few cries, each breaks upwards and slides down, hoarse."""
    cries = [(0, .34, 1.0), (.42, .30, 1.03), (.78, .26, .99), (1.08, .22, .96), (1.34, .2, .92)][:5 if kind else 2]; y = np.zeros(int(1.9 * SR))
    for at, d, q in cries:
        t = sec(d); u = t / d; f = 780 * q * (1 + .62 * np.exp(-((u - .26) / .2) ** 2) - .12 * u) * (1 + .012 * np.sin(2 * np.pi * 31 * t)); p = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(p * k + k) * a for k, a in ((1, .5), (2, 1), (3, .8), (4, .42), (5, .25), (6, .12))) * (1 + .4 * np.sin(2 * np.pi * 58 * t + 2 * np.sin(p * .5)))
        add(y, (x + hiss(len(t)) * .12) * ease(u / .12) * (1 - ease((u - .6) / .4)), at + R.uniform(0, .02), .13)
    return shape(y, both(hp(600), bump(2300, .6, 5), lp(6500)))
def wind(d, force, whistle=.5):
    """Air past the ears. force: a curve over 0..1; more force is louder, higher and sings in the spokes."""
    n = samples(d); u = np.linspace(0, 1, n); w = np.clip(force(u), 0, 1.4) if callable(force) else np.full(n, float(force)); out = []
    for c in (0, 1): g = w * wander(n, 5, .72, 1.1); x = hiss(n); y = sweep(x, 130 + 900 * g ** 1.6, .75, 0) * .55 + sweep(x, 420 + 2100 * g ** 1.4, 1.6, 1) * .26 + sweep(hiss(n), (900 + 1500 * w) * wander(n, 3, .96, 1.04), 16, 1) * .10 * whistle * w; out.append(y * w ** 1.3)
    return np.stack(out) * .62
def whoosh(d=.5, v=.6, up=0):
    """Something passes close by, from one side to the other."""
    t = sec(d); u = t / d; e = np.exp(-((u - .52) / .17) ** 2); x = sweep(hiss(len(t)), 500 + 2600 * e + (1500 * u if up else 0), .9, 1) * e; a = u * np.pi / 2; return np.stack([x * np.cos(a), x * np.sin(a)]) * v * .9

# ---------- the bike
def lock():
    """The dock lets go: the latch jumps, the bolt drops, the frame rings."""
    y = np.zeros(int(.7 * SR)); add(y, modal(1, ((2150, .5, .05), (3720, .5, .04), (5900, .3, .03), (8300, .2, .02)), .12, .8, 4200), 0, .30)
    add(y, modal(1, ((142, .9, .10), (318, .7, .12), (910, .6, .16), (1630, .55, .20), (2480, .4, .22), (3910, .3, .16), (6240, .2, .09)), .55, 1.2, 1700), .038, .42); add(y, modal(1, ((1240, .4, .06), (2890, .4, .05), (5200, .2, .03)), .1, .5, 3500), .105, .16); return y
def beep(): t = sec(.34); return sum(np.where((t > a) & (t < a + .1), np.sin(2 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t), 0) * ease((t - a) / .004) * ease((a + .1 - t) / .01) for a, f in ((0, 1319), (.15, 1760))) * .07
def freewheel(d, rate, v=.5):
    """Pawls over a ratchet: rate clicks a second (a number or a curve over 0..1)."""
    n = samples(d); y = np.zeros(n); q = 0.0; i = 0; tick = [modal(1, ((f, 1, .010), (f * 1.62, .7, .008), (f * 2.4, .4, .006)), .03, .5, 5200) for f in (2300, 2380, 2250)]
    while q < d: add(y, tick[i % 3], q, R.uniform(.7, 1)); r = rate(q / d) if callable(rate) else rate; q += 1 / max(4, r) * R.uniform(.97, 1.03); i += 1
    return y * v * .16
def tyres(d, v=.5, rough=.5): n = samples(d); x = wide(n); return (shape(x, both(hp(90), lp(750))) * .30 + shape(x, both(hp(1200), lp(5000))) * .10 * rough) * wander(n, 14, 1 - rough * .6, 1.1) * v
def bell(v=.5): return modal(2489, ((1, 1, .9), (1.006, .7, .8), (2.71, .5, .5), (4.9, .25, .25)), .9, .2, 5200) * v * .16
def thud(v=.7, f=74): t = sec(.4); return (np.sin(2 * np.pi * (f * t + 1.2 * (1 - np.exp(-30 * t)))) * np.exp(-t * 14) + shape(hiss(len(t)), both(hp(140), lp(1500))) * np.exp(-t * 32) * .8) * ease(t / .001) * v * .5
def plank(v=.6, f=210): return (modal(1, ((f, 1, .10), (f * 2.3, .7, .07), (f * 3.9, .4, .05), (f * 6.1, .3, .03)), .22, 1.4, 1300)) * v * .3
def cloth(d=.9, v=.6):
    """A coat in the wind: it cracks like a flag, then is gone."""
    n = samples(d); y = np.zeros(n); q = 0.0; g = 1.0
    while q < d - .08: m = int(R.uniform(.05, .09) * SR); t = np.arange(m) / m; add(y, shape(hiss(m), both(hp(180), lp(2600 + 2600 * g))) * np.sin(np.pi * t ** .4) ** 2, q, g); q += R.uniform(.055, .10); g *= .90
    return y * v * .34

# ---------- the street
def babble(d, size=20, seedpool=None, bright=2600):
    """A street full of talk: our own street voices, shuffled, far away, none to be understood."""
    pool = seedpool or [c['id'] for c in json.load(open(os.path.join(STREET, 'index.json')))['clips'] if c['when'] in ('walk', 'thanks', 'near', 'trick')]; n = samples(d); y = np.zeros((2, n))
    for _ in range(int(size * max(1, d / 2.2))): x = clip(pool[int(R.integers(len(pool)))]); k = R.uniform(.86, 1.12); x = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x); p = R.uniform(-1, 1); add(y, stereo(x, p), max(0, R.uniform(-.5, d)), R.uniform(.3, 1))
    return shape(y, both(hp(220), lp(bright))) / size ** .5
def roar(d, v=.6, people=36):
    """A cheer: many throats on an open vowel, going up together, not quite."""
    n = samples(d); t = np.arange(n) / SR; y = np.zeros((2, n))
    for _ in range(people):
        f0 = R.choice([R.uniform(150, 240), R.uniform(260, 420)]); a = abs(R.normal(0, .16)); T = R.uniform(.55, 1) * d; u = np.clip((t - a) / T, 0, 1); f = f0 * (1 + .35 * np.sin(np.pi * u ** .6) + .02 * np.sin(2 * np.pi * R.uniform(5, 7) * t)) * (1 + .01 * wander(n, 25, -1, 1)); e = ease((t - a) / .12) * (1 - ease((u - .5) / .5)); p = R.uniform(-1, 1) * .9; y += np.stack([np.sqrt((1 - p) / 2), np.sqrt((1 + p) / 2)])[:, None] * _bow(f, hiss(n) * .5) * e * R.uniform(.5, 1)
    form = lambda w: .08 + np.exp(-(np.log2(w / 720) / .33) ** 2) + .8 * np.exp(-(np.log2(w / 1350) / .28) ** 2) + .35 * np.exp(-(np.log2(w / 2800) / .3) ** 2); return shape(y, both(form, hp(260), lp(5200))) * v * .30 / people ** .5
def applause(d, v=.6, people=70, curve=None):
    n = samples(d); w = np.zeros((2, n + SR)); out = np.zeros((2, n))
    for f in (900, 1300, 1750, 2300):
        w[:] = 0
        for _ in range(people // 4):
            q = R.uniform(0, .4); r = R.uniform(3.4, 5.4); p = R.uniform(-1, 1); g = R.uniform(.3, 1)
            while q < d: i = int(q * SR); w[0, i] += g * np.sqrt((1 - p) / 2); w[1, i] += g * np.sqrt((1 + p) / 2); q += R.normal(1 / r, .012)
        t = sec(.05); x = hiss(len(t)); hit = shape(x, bp(f, 1.6)) * np.exp(-t * 105) * 2 + shape(x, hp(2600)) * np.exp(-t * 380) * .8; out += np.stack([fftconvolve(w[c, :n], hit)[:n] for c in (0, 1)])
    u = np.linspace(0, 1, n); return out * (curve(u) if curve else ease(u / .12) * (1 - ease((u - .55) / .45))) * v * .10
def whistle(v=.5):
    """Two fingers in the mouth."""
    t = sec(.62); f = np.interp(t, (0, .10, .24, .30, .48, .62), (1500, 2350, 2300, 1750, 2900, 2500)); p = 2 * np.pi * np.cumsum(f * (1 + .004 * wander(len(t), 40, -1, 1))) / SR; e = ease(t / .03) * (1 - ease((t - .5) / .12)) * (1 - .7 * np.exp(-((t - .28) / .03) ** 2)); return (np.sin(p) + .12 * np.sin(2 * p) + sweep(hiss(len(t)), f, 12, 1) * .6) * e * v * .16
def horn(d=.24, v=.6):
    """A black and yellow taxi: two discs, a third apart."""
    t = sec(d + .06); e = ease(t / .012) * (1 - ease((t - d) / .05)); y = sum(np.tanh(2.2 * np.sin(2 * np.pi * f * t + .5 * np.sin(2 * np.pi * f * t))) for f in (415, 415.9, 522, 523.2)); return shape(y * e, both(hp(330), bump(2300, .7, 9), lp(5200))) * v * .13
def scooter(d=1.6, v=.5):
    """A small engine goes by; its note falls as it passes."""
    n = samples(d); t = np.arange(n) / SR - d * .5; x = 11 * t; r = np.sqrt(x * x + 9); f = 92 / (1 + 11 * x / r / 343) * (1 + .015 * wander(n, 18, -1, 1)); p = np.cumsum(f) / SR; s = np.exp(-(p % 1) * 9) - .11; y = shape(s + hiss(n) * .10 * np.exp(-(p % 1) * 4), both(hp(110), bump(420, .5, 8), bump(1500, .6, 6), lp(4200))) * 3 / r; y *= ease(np.arange(n) / 9600) * ease((n - np.arange(n)) / 9600); return stereo(y, np.clip(x / 9, -.85, .85)) * v * .55
def steps(d, rate=5.2, v=.5):
    """Somebody runs: soles on flagstones."""
    y = np.zeros(samples(d)); q = 0.0
    while q < d - .1: t = sec(.08); add(y, shape(hiss(len(t)), both(bp(900, .8), lp(4200))) * np.exp(-t * 70) + np.sin(2 * np.pi * 105 * t) * np.exp(-t * 55) * .5, q, (.6 + .4 * q / d) * R.uniform(.8, 1)); q += R.normal(1 / rate, .006)
    return y * v * .55
def tumble(v=.7):
    """He goes down: shin against wheel, elbows, a rucksack, small change."""
    y = np.zeros(int(1.0 * SR)); add(y, thud(.9, 88), 0); add(y, plank(.8, 340), .008, .6); add(y, thud(.8, 66), .13); add(y, thud(.5, 95), .27); add(y, shape(hiss(9600), both(hp(400), lp(3200))) * np.hanning(9600), .10, .10)
    for q in (.30, .37, .41, .49, .60, .63): add(y, modal(R.uniform(4200, 6800), ((1, 1, .12), (1.7, .6, .08)), .16, .2, 7000), q, .05)
    return y * v
def coin(v=.5): y = np.zeros(int(1.1 * SR)); add(y, modal(1, ((1900, .4, .02), (3300, .4, .02)), .05, 1, 3000), 0, .2); add(y, modal(1976, ((1, .5, .10), (2.01, .2, .06)), .2, 0), .02, .24); add(y, modal(2637, ((1, 1, .8), (2.003, .3, .4), (3.01, .12, .2)), .9, .06), .095, .24); return y * v
def board():
    """A skateboard let fall: tail, nose, wheels, and it rolls away over the joints."""
    y = np.zeros(int(1.5 * SR)); [add(y, plank(g, f) * 1.5, q) for q, g, f in ((0, 1.0, 430), (.047, .7, 520), (.115, .85, 390), (.165, .5, 560), (.23, .32, 470))]; [add(y, modal(1, ((3100, .4, .04), (4700, .5, .05), (7400, .3, .03)), .08, .4, 6000), q, .12) for q in (.004, .05, .12, .17)]
    n = int(1.2 * SR); u = np.linspace(0, 1, n); add(y, shape(hiss(n), both(hp(180), bump(700, .6, 6), lp(3300))) * (1 - u) ** 1.6 * ease(u / .05), .2, .09); [add(y, plank(.34, 600), .26 + k * .115 + d, (1 - k / 8)) for k in range(7) for d in (0, .026)]; return y

# ---------- the pigeon
def coo(v=.5, ask=0):
    """Oo-roo-coo: a soft reed in the throat, the beak shut. ask: it ends as a question."""
    y = np.zeros(int(.95 * SR))
    for at, d, f in ((0, .16, 300), (.19, .38, 345), (.62, .26, 390 if ask else 285)): t = sec(d); u = t / d; g = f * (1 + .10 * np.sin(np.pi * u) + (.12 * u if ask else 0)); p = 2 * np.pi * np.cumsum(g) / SR; add(y, (np.sin(p) + .22 * np.sin(2 * p + .3) + .06 * np.sin(3 * p)) * (1 + .55 * np.sin(2 * np.pi * 27 * t) * (d > .3)) * np.sin(np.pi * u) ** .7, at)
    return y * v * .22
def flap(v=.5):
    """One beat of the wings: air pushed down, feathers that whistle, the tips that clap."""
    t = sec(.13); u = t / .13; x = hiss(len(t)); return (shape(x, both(hp(130), lp(1300))) * np.sin(np.pi * u ** .6) ** 2 * .8 + shape(x, both(bp(1900, 3), hp(900))) * np.sin(np.pi * u) ** 3 * .5 + shape(hiss(len(t)), both(hp(900), lp(5200))) * np.exp(-t * 170) * .45) * v * .40
def wings(d, rate, v=.5):
    y = np.zeros(int((d + .15) * SR)); q = 0.0
    while q < d: u = q / d; add(y, flap(1), q, (v(u) if callable(v) else v) * R.uniform(.85, 1)); q += 1 / (rate(u) if callable(rate) else rate)
    return y
def snatch(v=.6):
    """Paper cone, sugar, gone."""
    y = np.zeros(int(.6 * SR)); add(y, whoosh(.3, .9)[0], 0, .7); add(y, rustle(.34, 1.0, 30), .10, 1.0); add(y, crunch(.5), .13); return y * v
def fall_whistle(d=.7, v=.4): t = sec(d); u = t / d; f = 1900 * (1 - .62 * u ** 1.3); return np.sin(2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 7 * t))) / SR) * ease(u / .06) * (1 - ease((u - .92) / .08)) * v * (.3 + .7 * u) * .14
def splat(v=.7):
    """Small, soft, on skin."""
    y = np.zeros(int(.4 * SR)); t = sec(.12); add(y, sweep(hiss(len(t)), 3400 * np.exp(-t * 26) + 380, .9, 0) * np.exp(-t * 38) * ease(t / .0015), 0, .85); add(y, np.sin(2 * np.pi * (190 * t + 2.4 * (1 - np.exp(-50 * t)))) * np.exp(-t * 46), 0, .7)
    for q in (.045, .07, .11, .15): s = sec(.03); f = R.uniform(700, 1500); add(y, np.sin(2 * np.pi * (f * s + 9000 * s * s)) * np.exp(-s * 160) * ease(s / .001), q, .22)
    return y * v

# ---------- the office
def tick(tock=0): f = 1.0 if not tock else .84; return modal(f, ((2350, .5, .022), (3480, .6, .018), (5100, .4, .012), (860, .35, .03)), .06, 1.0, 3000) * .10
def rustle(d=.5, v=.5, grains=60):
    """Paper: a sheet buckles in many small snaps."""
    n = samples(d); y = np.zeros(n); w = np.sort(R.beta(1.6, 2.2, grains)) * (d - .03)
    for q in w: m = int(R.uniform(.002, .012) * SR); add(y, hiss(m) * np.exp(-np.arange(m) / m * 4), q, R.pareto(2.2) * .25 + .15)
    u = np.linspace(0, 1, n); return shape(y + hiss(n) * .06 * np.sin(np.pi * u) ** 2, both(hp(900), bump(3400, .9, 5), lp(9500))) * v * .30
def crunch(v=.6):
    """A dry biscuit between teeth: it breaks once, then in crumbs."""
    y = np.zeros(int(.34 * SR)); t = sec(.05); add(y, shape(hiss(len(t)), both(hp(380), bump(1500, .8, 6), lp(8500))) * np.exp(-t * 90), 0, 1.1)
    for q, g in zip(np.sort(R.exponential(.06, 46)), R.pareto(1.8, 46) * .22 + .1):
        if q < .3: m = int(R.uniform(.001, .006) * SR); add(y, hiss(m) * np.exp(-np.arange(m) / m * 3), q, min(g, .9))
    return shape(y, both(hp(260), bump(1900, 1, 5), lp(9000))) * v * .5
def coffee(d):
    """The machine in the next room: pump, steam, a cup; the glass lets little of it through."""
    n = samples(d); t = np.arange(n) / SR; pump = sum(np.sin(2 * np.pi * 50 * k * t + k) / k ** .7 for k in (2, 3, 4, 6, 8, 10, 13, 16)) * .022 * (1 + .1 * wander(n, 9, -1, 1)); on = ease((t - .6) / .25) * (1 - ease((t - d * .42) / .3)); steam = ease((t - d * .5) / .3) * (1 - ease((t - d * .74) / .5)); x = pump * on + shape(hiss(n), bp(1500, .8)) * (.30 * on + .8 * steam * wander(n, 12, .7, 1.1))
    for q in (d * .46, d * .465, d * .80, d * .86): add(x, modal(2100 * R.uniform(.95, 1.1), ((1, 1, .25), (2.6, .5, .15)), .4, .3, 5000), q, .25)
    return shape(x, both(hp(70), lp(900, 1), lp(2600, 2)))
def stamp(v=.9):
    """HIRED. Rubber on paper on wood."""
    y = np.zeros(int(.7 * SR)); add(y, modal(1, ((1450, .5, .02), (2600, .3, .02)), .05, .8, 2600), 0, .22); add(y, thud(1.0, 92), .045); add(y, plank(1.0, 165), .045, 1.5); t = sec(.05); add(y, shape(hiss(len(t)), both(hp(700), lp(4500))) * np.exp(-t * 130), .045, .9); add(y, modal(1, ((820, .4, .05), (1900, .3, .04)), .1, .3, 2000), .23, .16); return y * v

# ---------- fire in the sky
def sparks(d, v=.4, rate=26):
    """Light that runs along a pen: tiny, high, dry."""
    n = samples(d); y = np.zeros((2, n)); q = 0.0
    while q < d - .1: u = q / d; x = modal(R.choice([3520, 4186, 4435, 5274, 6645, 7040]) * R.uniform(.995, 1.005), ((1, 1, .22), (2.7, .3, .08)), .25, .3, 8000); add(y, stereo(x, np.clip(-.8 + 1.6 * u + R.normal(0, .15), -1, 1)), q, R.uniform(.2, 1) * .05); q += R.exponential(1 / rate)
    return y * v
