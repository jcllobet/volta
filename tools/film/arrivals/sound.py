"""The sound of the arrivals, worked out from where train and camera are in every frame: each bogie is a source that passes, with its delay, its Doppler shift and its place from left to right. Birds come from the game, the halls and a few soft chords from the players of the other films. There is no recording in it.
node tools/film/game_sounds.mjs work/arrivals/game blackbird0 blackbird1 blackbird2 blackbird3 sparrow gull0 gull1
uv run --no-project --with numpy,scipy,numba,pillow python tools/film/arrivals/sound.py <folder with a folder of places per shot> work/arrivals/sound.wav
LOOK, by train: roll: wheel on rail, low: the ground, hiss: air and spray of small stones, body: where the wheels are heard most, whine: turns of the motor per metre, strength and partials. HAND: seconds that two shots overlap on each side of a cut."""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, resample_poly

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tools/trains')]
from score2_band import R, SR, both, celesta, ease, hall, harp, hp, lp, ring, shape  # noqa: E402
from score2_city import wander, wide, wind  # noqa: E402
from score3_band import pad, rhodes  # noqa: E402
from score3_desk import master  # noqa: E402

AIR = 343.
LOOK = {
    's103': dict(roll=1.5, hiss=1.1, body=(480, 3600), low=.34, whine=None),
    'fgc113': dict(roll=1.0, hiss=.30, body=(300, 2300), low=.30, whine=(31., .050, (1, 2, 3.02))),
    'civia': dict(roll=.9, hiss=.28, body=(260, 2100), low=.34, whine=(24., .060, (1, 1.51, 3)))}
HAND = .22


def noise(n):
    return R.normal(0, 1, n)


def places(folder, first, count, fps, series):
    """Times, camera, its right hand and the bogies of a shot. Before the first and after the last known frame all goes on as it went."""
    import importlib
    T = importlib.import_module(series)
    t, eye, right, spots = [], [], [], []
    for p in sorted(Path(folder).glob('*.json')):
        d = json.loads(p.read_text())
        m = np.array(d['seen'][len(d['seen']) // 2][0])
        t.append((int(p.stem) - first) / fps); eye.append(m[:3, 3]); right.append(m[:3, 0])
        spots.append([np.array(o) - np.array(y) * q for (o, y), (_, length, pivots, back) in zip(d['cars'], T.TRAIN) for q in pivots])
    t, A = np.array(t), [np.array(q) for q in (eye, right, spots)]
    more = lambda q: np.concatenate([q[:1] - (q[1:2] - q[:1]) * fps, q, q[-1:] + (q[-1:] - q[-2:-1]) * fps])
    return np.r_[t[0] - 1, t, t[-1] + 1], *map(more, A)


def passing(folder, shot, fps):
    """The train of one shot as it reaches the camera, two channels, with HAND seconds more at each end; and its speed."""
    L = LOOK[shot['train']]
    t, eye, right, spots = places(folder, shot['from'], shot['frames'], fps, shot['train'])
    d = shot['frames'] / fps
    n = int((d + 2 * HAND) * SR)
    q = np.arange(n) / SR - HAND
    lay = lambda A: np.stack([np.interp(q, t, A[:, i]) for i in range(3)])
    E, side = lay(eye), lay(right)
    y = np.zeros((2, n))
    lead = 1.8
    long_ = n + int(SR * (lead + .2))
    clock = np.arange(long_) / SR - HAND - lead
    band = lambda lo, hi, k=1: (lambda x: x / x.std())(shape(noise(long_), both(hp(lo, k), lp(hi, k))))
    first = None
    for k in range(spots.shape[1]):
        P = lay(spots[:, k])
        speed = np.linalg.norm(np.gradient(P, 1 / SR, axis=1), axis=0)
        speed = np.convolve(np.pad(speed, 2400, 'edge'), np.ones(4801) / 4801, 'valid')
        first = speed if first is None else first
        D = P - E
        r = np.linalg.norm(D, axis=0)
        near = np.maximum(r, 2.4)
        when = np.clip((q + HAND + lead - r / AIR) * SR, 0, long_ - 2)
        read = lambda x: np.interp(when, np.arange(long_), x)
        pulse = 1 + .30 * np.sin(clock * 2 * np.pi * R.uniform(7, 11) + R.uniform(0, 6))
        wheel = band(*L['body']) * pulse + .55 * band(150, 620)
        force = (speed / 25) ** 1.35
        x = L['roll'] * read(wheel) * force / near * np.exp(-r / 700) + L['low'] * read(band(42, 150, 2)) * force / near ** .8 + L['hiss'] * .5 * read(band(2800, 9500)) * force ** 1.3 / near * np.exp(-r / 130)
        if L['whine'] and k % 4 in (0, 1):
            turn, much, parts = L['whine']
            turns = np.cumsum(np.interp(clock, q, speed) * turn) / SR
            tone = sum(np.sin(2 * np.pi * turns * p + k) / (1 + i) for i, p in enumerate(parts)) * (1 + .15 * wander(long_, 9, -1, 1))
            x = x + much * 3.2 * read(tone) * np.clip(speed / 6, .2, 1) / near ** .9
        pan = np.clip((D * side).sum(0) / near, -1, 1) * .85
        a = (pan + 1) * np.pi / 4
        y += np.stack([x * np.cos(a), x * np.sin(a)])
    return y, first


def loud(x):
    """Loudness in LUFS of a piece without pauses (ITU-R BS.1770)."""
    for b, a in (([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), ([1, -2, 1], [1, -1.99004745483398, .99007225036621])):
        x = lfilter(b, a, x, axis=1)
    return -.691 + 10 * np.log10((x ** 2).mean(1).sum() + 1e-12)


def squeal(speed, v=.4):
    """Brakes that sing for a moment as the train slows."""
    n = len(speed)
    t = np.arange(n) / SR
    y = 0
    for f, a in ((2870, 1), (3410, .6), (5210, .25)):
        w = f * (1 + .004 * np.sin(2 * np.pi * 3.1 * t) + .002 * wander(n, 11, -1, 1))
        y = y + a * np.sin(2 * np.pi * np.cumsum(w) / SR)
    e = np.clip((5.5 - speed) / 4, 0, 1) * np.clip(wander(n, 7, -.2, 1.1), 0, 1)
    return y * e * v


def game(name):
    f = ROOT / 'work/arrivals/game' / f'{name}.wav'
    sr, a = wavfile.read(f)
    a = np.atleast_2d(a.T.astype(float))
    a = resample_poly(a, SR // 100, sr // 100, axis=1) if sr != SR else a
    return np.vstack([a, a]) if len(a) == 1 else a


def birds(n, names, every, v, width=.8):
    y = np.zeros((2, n + SR * 6))
    t = R.uniform(0, every * .6)
    while t * SR < n:
        x = game(names[R.integers(len(names))])
        a = (R.uniform(-width, width) + 1) * np.pi / 4
        g = v * R.uniform(.45, 1) / max(np.abs(x).max(), 1e-6)
        i = int(t * SR)
        x = x[:, :y.shape[1] - i]
        y[:, i:i + x.shape[1]] += np.stack([x.mean(0) * np.cos(a), x.mean(0) * np.sin(a)]) * g
        t += every * R.uniform(.5, 1.5)
    return y[:, :n]


def city(n, v):
    """The far hum of a town that wakes."""
    return shape(wide(n), both(hp(45, 1), lp(260, 1))) * v * (1 + .2 * wander(n, .6, -1, 1))


def steps(n, v, every=.54, hard=1.):
    y = np.zeros((2, n + SR))
    for _ in range(3):
        t, a = R.uniform(0, .5), (R.uniform(-.8, .8) + 1) * np.pi / 4
        pace = every * R.uniform(.92, 1.1)
        while t * SR < n:
            m = int(.07 * SR)
            k = np.arange(m) / SR
            x = shape(noise(m), both(hp(900 * hard), lp(5200))) * np.exp(-k * 95) + .6 * np.sin(2 * np.pi * 150 * k) * np.exp(-k * 70)
            i = int(t * SR)
            y[:, i:i + m] += np.stack([x * np.cos(a), x * np.sin(a)]) * v * R.uniform(.6, 1)
            t += pace
    return y[:, :n]


def chime(v):
    """Three soft notes from the loudspeakers of a station."""
    y = np.zeros((2, int(2.6 * SR)))
    for i, m in enumerate((76, 72, 79)):
        x = celesta(m, .5)
        a = int(i * .34 * SR)
        k = min(len(x), y.shape[1] - a)
        y[:, a:a + k] += x[:k] * v
    return y


def lay(mix, x, at, g=1.):
    i = int(at * SR)
    n = min(x.shape[1], mix.shape[1] - i)
    if n > 0:
        mix[:, i:i + n] += x[:, :n] * g


def level(x, lufs):
    return x * 10 ** ((lufs - loud(x)) / 20)


def main(folder, out):
    cut = json.loads((HERE / 'cut.json').read_text())
    fps = cut['fps']
    total = sum(s['frames'] for s in cut['shots']) / fps
    size = int((total + 2 * HAND) * SR)
    mix, bed = np.zeros((2, size)), np.zeros((2, size + 4 * SR))
    iron = hall((195, 88, 28), (5.2, 4.2, 2.6, 1.1), wall=.82, src=(-4, 30), seed=4)
    arch = hall((70, 18, 7.5), (1.7, 1.5, 1.1, .6), wall=.74, src=(-2, 14), seed=6)
    at, song = 0., ['blackbird0', 'blackbird1', 'blackbird2', 'blackbird3']
    for i, s in enumerate(cut['shots']):
        name = s['name']
        train, speed = passing(Path(folder) / name, s, fps)
        train = level(train, s['loud'])
        n = train.shape[1]
        blow = lambda v: wind(n / SR, v)[:, :n]
        far = lambda x, room: ring(shape(x, hp(170, 2)), room)[:, :n]
        if name == 'bank':
            x = train + level(birds(n, song, .9, 1), -31) + level(city(n, 1), -36) + level(blow(.22), -36)
        elif name == 'flight':
            x = train + level(blow(lambda u: .42 + .12 * np.sin(u * 5)), -27) + level(city(n, 1), -32) + level(birds(n, song, 1.6, 1), -36)
        elif name == 'station':
            x = train + level(far(train, arch), s['loud'] - 3) + level(birds(n, ['sparrow'], 1.1, 1), -36) + level(steps(n, 1, .60), -33) + level(city(n, 1), -38)
        elif name == 'hillside':
            x = train + level(blow(.34), -29) + level(city(n, 1), -28) + level(birds(n, song, 1.1, 1), -32) + level(birds(n, ['gull0', 'gull1'], 2.2, 1), -35)
        else:
            brake = np.stack([squeal(speed, 1)] * 2)
            dry = train + (level(brake, -33 if name == 'arrive' else -29) if np.abs(brake).max() > 1e-3 else 0) + level(steps(n, 1, .55), -34 if name == 'beside' else -38)
            x = dry + level(far(dry, iron), s['loud'] - 2) + level(city(n, 1), -37) + level(far(birds(n, ['sparrow'], 1.3, 1), iron), -35)
            if name == 'arrive':
                c = np.zeros((2, n))
                lay(c, chime(1), .6)
                x = x + level(far(c, iron) + c * .3, -30)
        q = np.arange(n) / SR
        rise, fall = np.clip(q / (2 * HAND), 0, 1), np.clip((n / SR - q) / (2 * HAND), 0, 1)
        lay(mix, x * np.sin(rise * np.pi / 2) * np.sin(fall * np.pi / 2), at)
        print(name, round(at, 2), 'loudness', round(loud(x), 1), 'peak', round(float(np.abs(x).max()), 3), flush=True)
        at += s['frames'] / fps
    marks = np.r_[0, np.cumsum([s['frames'] / fps for s in cut['shots']])] + HAND
    chords = [((50, 57, 62, 66, 69), 0, 2), ((43, 55, 59, 62, 66), 2, 3), ((47, 54, 59, 62, 66), 3, 4), ((45, 57, 61, 64, 71), 4, 5), ((50, 57, 62, 66, 74), 5, 6)]
    for notes, a, b in chords:
        lay(bed, pad(notes, marks[b] - marks[a] + .3, .5, dark=760, rise=1.1, fall=1.8), marks[a] - HAND * (a == 0), .30)
    tune = [(.9, 78), (2.4, 76), (4.4, 74), (6.0, 69), (7.6, 74), (9.0, 71), (10.6, 74), (12.2, 78), (13.8, 76), (15.3, 73), (16.9, 76), (18.6, 81), (20.3, 78), (21.5, 74)]
    for t, m in tune:
        x = harp(m, .42)
        lay(bed, np.stack([x, x]) * np.array([[.9], [1.1]]), t + HAND, .34)
        y = rhodes(m - 12, 1.3, .25)
        lay(bed, np.stack([y, y]), t + HAND + .01, .10)
    bed = (bed + ring(bed, hall((34, 22, 14), (2.4, 2.1, 1.6, .9), seed=9)) * .5)[:, :size]
    bed *= 10 ** ((cut['music'] - loud(bed)) / 20)
    mix = shape(mix - .5 * shape(mix, lp(170, 2)), hp(46, 2))
    full = (mix + bed)[:, int(HAND * SR):int((HAND + total) * SR)]
    t = np.arange(full.shape[1]) / SR
    print('loudness, peak, range and gain', master(full * ease(t / .2) * ease((total - t) / .9), out, -16.0))


if __name__ == '__main__':
    main(*sys.argv[1:3])
