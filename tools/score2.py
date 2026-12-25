# The sound of the second film, "Who is riding?", made from nothing: a caper for plucked strings, double bass, brushes and palmas at 100 beats a minute. It hides the Catalan carol "Fum, fum, fum" until the coat falls.
#   uv run --with numpy,scipy,numba,pillow tools/score2.py              -> work/film/score.wav (48 kHz stereo, -14 LUFS, true peak under -1 dB), score.png (spectrogram, loudness)
#   ... tools/score2.py interview=32 out=score-32                       another length for one shot, another file name
#   ... tools/score2.py with=metro out=score-metro                      also a shot that is still `off` in the table
#   ... tools/score2.py video                                           also work/film/<out>-scratch.mp4: a coloured card for each shot, on the beat, under this sound
#   ... tools/score2.py tracks                                          also prints how loud each track is in each shot
#   ... tools/score2.py stems                                           also music, city and voices apart
# The cut and the cues come from tools/score2.cut.json. Players and rooms: score2_band.py; noises: score2_city.py. ffmpeg is needed. Same seed, same sound.
# Voices: the lines and their places go to work/film2/voices.json; put a recording at work/film2/voices/<id>.wav (or .mp3) and run this again.
# The tune: "Segona serie de cançons populars catalanes" (1909), pages 100 and 101, on Catalan Wikisource; free of rights.
import json, os, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from score2_band import *
import score2_city as C
ROOT = C.ROOT; OUT = os.path.join(ROOT, 'work', 'film'); LINES = os.path.join(ROOT, 'work', 'film2'); VOX = os.path.join(LINES, 'voices'); os.makedirs(OUT, exist_ok=True); os.makedirs(VOX, exist_ok=True)
CUT = json.load(open(os.path.join(ROOT, 'tools', 'score2.cut.json'))); ARG = dict(a.split('=') for a in sys.argv[1:] if '=' in a); NAME = ARG.get('out', 'score'); B = CUT['beat']; SHOTS = [s for s in CUT['shots'] if not s.get('off') or s['id'] in ARG.get('with', '').split(',')]; q = 0
for s in SHOTS: s['beats'] = int(ARG.get(s['id'], s['beats'])); s['at'] = q; q += s['beats']
BEATS = q; LEN = BEATS * B; N = int(round(LEN * SR)); SH = {s['id']: s for s in SHOTS}; L = lambda i: SH[i]['beats']
def cue(i, k): c = SH[i]['cues'][k]; return min(c, L(i) - .5) if c >= 0 else max(0, L(i) + c)
def T(i, b=0.0, swing=1): f = (b * 4) % 2; return (SH[i]['at'] + b + (.045 * swing if abs(f - 1) < .02 else 0)) * B  # the second and fourth sixteenth come a little late

class Bus:
    def __init__(s): s.b = np.zeros((2, N + SR * 8))
    def put(s, x, t, g=1.0, pan=0.0):
        i = int(round(t * SR)); x = np.asarray(x); a = (pan + 1) * np.pi / 4; l, r = (x, x) if x.ndim == 1 else x
        if i < 0: l, r, i = l[-i:], r[-i:], 0
        n = min(len(l), s.b.shape[1] - i)
        if n > 0: s.b[0, i:i + n] += l[:n] * g * np.cos(a) * 1.414; s.b[1, i:i + n] += r[:n] * g * np.sin(a) * 1.414
VLN, VLC, PIZ, PZC, BAS, TPT, TPO, HRN, CEL, HRP, BEL, SLB, DRM, PAL, FX = (Bus() for _ in range(15)); AIR, ST, SQ, GL, FAR = (Bus() for _ in range(5))

# ---------- the carol, in A minor: (beat, note, beats)
LINE = [(0, 69, .75), (.75, 68, .25), (1, 69, .5), (1.5, 72, .5), (2, 71, .5), (2.5, 69, .5), (3, 68, .5), (3.5, 64, .5)]      # a vint-i-cinc de desembre
FUM = [(0, 69, .5), (1, 68, .9), (2, 69, 1.5)]                                                                                   # fum, fum, fum
CALL = [(0, 72, .5), (.5, 72, .5), (1, 71, .5), (1.5, 71, .5)]                                                                   # ha nascut un / minyonet / ros i blan-
TURN = [(0, 72, 1.5), (1.5, 71, .25), (1.75, 72, .25), (2, 74, .75), (2.75, 72, .25), (3, 71, .75), (3.75, 69, .25), (4, 68, .5), (4.5, 64, .5), (5, 69, .5), (5.5, 68, .5), (6, 69, .5), (6.5, 72, .5), (7, 71, .5), (7.5, 69, .5), (8, 68, .5), (8.5, 64, .5)]  # -quet; fill de la Verge Maria, n'és nat en una establia
move = lambda notes, b=0, m=0: [(q + b, n + m, d) for q, n, d in notes]

# ---------- who plays: shot, beat, note ...
late = lambda i, b: i != 'flight' and b >= L(i) - .01  # a shot that was cut short: what does not fit is not played (only the end runs on, from 16 into 17)
def bass(i, b, m, d=.5, v=.75): late(i, b) or BAS.put(upright(m, round(d * B, 2), round(v, 1)), T(i, b), .92)
def pz(i, b, m, v=.6, pan=-.15, g=1.0): late(i, b) or (PIZ if m >= 55 else PZC).put(pizz(m, round(v, 1), 5), T(i, b), g, pan)
def sp(i, b, m, v=.6, pan=-.25, g=1.0): late(i, b) or (VLN if m >= 55 else VLC).put(spicc(m, v), T(i, b), g, pan)
def bow(i, b, m, d, v=.6, pan=0.0, g=1.0, **k): late(i, b) or (VLN if m >= 55 else VLC).put(bowed(m, d * B, v, **k), T(i, b, 0), g, pan)
def cel(i, b, m, v=.5, pan=.3): late(i, b) or CEL.put(celesta(m, round(v, 1)), T(i, b), 1, pan)
def hp_(i, b, m, v=.5, pan=.45): late(i, b) or HRP.put(harp(m, round(v, 1)), T(i, b), 1, pan)
def tpt(i, b, notes, g=1.0, mute=1, pan=.22): (TPT if mute else TPO).put(brass(notes, B, edge=.90 if mute else .84), T(i, b), .30 * g, pan)
def horns(i, b, notes, g=1.0): [HRN.put(brass([(q, m, d, v * .9) for q, m, d, v in notes], B, edge=.70, vib=5, breath=.03), T(i, b) + R.uniform(0, .012), .22 * g, p) for p in (-.5, -.3)]
def jingle(i, b0, b1, v0, v1): [SLB.put(sleigh(round(.35 + .3 * (k % 2 == 0), 2)), T(i, b0 + k * .5), (v0 + (v1 - v0) * k * .5 / max(.5, b1 - b0)) * (1 if k % 2 == 0 else .6), .35) for k in range(int((b1 - b0) * 2))]
def hit(i, b, m=33, v=.8): DRM.put(drum(v), T(i, b), 1); BAS.put(upright(m, .5, .9), T(i, b), .9); DRM.put(timpani(m + 12, round(v, 1)), T(i, b), .6, -.2)
def stab(i, b, chord, v=.8): [(pz(i, b, m, v, g=1.1), sp(i, b, m, v, g=.9)) for m in chord]
def beat(i, b0, b1, v=.7, claps=1.0, hats=1):
    """Brushes and palmas. Every shot opens a bar of four."""
    for k in range(int(round((b1 - b0) * 4))):
        b = b0 + k / 4; p = k % 16; s = round(R.uniform(.92, 1.08), 2)
        if p in (0, 7, 10): DRM.put(kick(.8 if p == 0 else .6), T(i, b), v * s * 1.05)
        if p in (4, 12): DRM.put(tap(.7), T(i, b), v * s * .9, -.12)
        if p in (3, 9, 15): DRM.put(tap(.3), T(i, b), v * s * .42, -.12)
        if p % 4 == 0: DRM.put(swish(.5, .4), T(i, b), v * .55, -.3 + .6 * (p % 8 == 0))
        if hats: DRM.put(hat(.4 if p % 4 == 2 else .2), T(i, b), v * s, .3)
        if claps and p in (2, 6, 8, 11, 14): PAL.put(clap(.6, 1), T(i, b) + .004, claps * v * s * .50, .25)
        if claps and p in (4, 12, 15): PAL.put(clap(.7), T(i, b), claps * v * s * .75, -.2)
RIFF = [(0, 33, .6), (.75, 40, .2), (1.5, 45, .22), (1.75, 44, .2), (2, 45, .4), (2.5, 48, .4), (3, 47, .22), (3.25, 45, .2), (3.5, 44, .22), (3.75, 40, .2)]  # the carol at double speed, where nobody looks for it
def riff(i, b0, b1, v=.8, up=0): [bass(i, b0 + k * 4 + q, m + up, d, v * (1 if q in (0, 2) else .82)) for k in range(8) for q, m, d in RIFF if b0 + k * 4 + q < b1 - .01]

# ---------- 1. sea: two notes, then four
i = 'sea'; n = L(i); grid = cue(i, 'grid')
hit(i, 0, 33, .6); jingle(i, 0, n - .5, .26, .46)
for m, v in ((45, .55), (52, .45), (57, .4)): bow(i, 0, m, n - .6, v, players=6, attack=1.6, swell=lambda u: .35 + .65 * u ** 1.5)
for m, v in ((69, .32), (76, .34), (81, .28)): bow(i, 3, m, grid - 3, v, attack=1.4, swell=lambda u: .2 + .8 * u)
for m in (69, 72, 77, 81): bow(i, grid, m, 2, .5, attack=.5, swell=lambda u: .7 + .3 * u)
for m in (68, 71, 76, 83): bow(i, grid + 2, m, n - grid - 2.5, .62, attack=.25, tremolo=11, swell=lambda u: .5 + .8 * u)
for q, m in ((1, 81), (2, 80)): cel(i, q, m, .7); hp_(i, q, m - 12, .5)
for q, m, d in move(LINE[:4], 4, 12): cel(i, q, m, .7); hp_(i, q, m - 24, .4)
for k in range(int((n - grid) * 2) - 1): bass(i, grid + k / 2, (33, 33, 41, 41, 40, 40, 40, 44)[k % 8], .35, .5 + .05 * k)
for k in range(int((n - grid - .5) * 4)): sp(i, grid + k / 4, (57, 64, 69, 64)[k % 4] + (0 if k < 8 else -1 if k % 4 in (0, 2) else 0), .3 + .03 * k, g=.8)
for k, m in enumerate((64, 68, 71, 74, 76, 80)): pz(i, n - 2 + k / 4, m, .5 + .07 * k)
DRM.put(roll(1.4 * B, .30), T(i, n - 1.9)); FX.put(plate(.4, .5, swell=2.4 * B), T(i, n - 2.9))
AIR.put(C.sea(n * B + 1.2) * (1 - ease((sec(n * B + 1.2) - n * B) / 1.0)) * (1 - .45 * ease((sec(n * B + 1.2) - grid * B) / 2)), T(i), 1.15); AIR.put(C.wind(n * B, lambda u: .30 + .4 * u, .2), T(i), .55)
for q, k, p, g in ((cue(i, 'gull'), 1, -.6, .8), (3.6, 0, .5, .4), (6.6, 1, .7, .35)): FAR.put(C.gull(k), T(i, q), g, p); AIR.put(C.gull(k), T(i, q), g * .35, p)
for k in range(5): AIR.put(C.flap(.5), T(i, 2.6) + k * .16, .25, .4 - k * .15)

# ---------- 2. straight up the tower
i = 'sagrada'; n = L(i); top = cue(i, 'cross'); hit(i, 0, 33, .8); FX.put(plate(2.2, .5), T(i), .8); beat(i, 0, n, .8, .8); riff(i, 0, n); jingle(i, 0, n, .14, .14)
SCALE = [57, 59, 60, 62, 64, 65, 68, 69, 71, 72, 74, 76, 77, 80, 81, 83, 84, 86, 88, 89, 92, 93]; k1 = int(top * 4)
for k in range(k1): m = SCALE[k + 14 - k1 if k1 < 15 else k % 15]; sp(i, k / 4, m, .55 + .03 * k, -.5 + k / k1); sp(i, k / 4, m - 12, .5, -.5 + k / k1, .8)
for m in (69, 76, 81, 84): bow(i, top, m, n - top, .7, attack=.03, release=.12)
BEL.put(tubular(81, .7), T(i, top), .8, .2); [cel(i, top + k / 4, m, .6) for k, m in enumerate((93, 92, 93, 96))]
AIR.put(C.whoosh(top * B, .5, 1), T(i, .3), .7); FAR.put(tower(57, .5), T(i, top), .5, -.3)

# ---------- 3. the dragon's back: the trumpet says four notes of it
i = 'batllo'; n = L(i); AIR.put(C.whoosh(.32, .8), T(i, -.4), .8); hit(i, 0, 29, .8); stab(i, 0, (65, 69, 72, 75), .8); beat(i, 0, n, .8, 1)
for q, m in ((0, 29), (.75, 36), (1, 41), (1.5, 40), (2, 28), (2.5, 40), (2.75, 44)): bass(i, q, m, .3, .8)
tpt(i, .5, [(0, 71, .5, .8), (.5, 69, .5, .7), (1, 68, .75, .9), (1.75, 64, .5, .7)], 1.0); [pz(i, q, m, .5) for q, m in ((1, 72), (1.25, 69), (1.5, 65), (2.25, 71), (2.5, 68))]

# ---------- 4. glass and scales
i = 'glories'; n = L(i); hit(i, 0, 38, .6); beat(i, 0, n, .7, .5); jingle(i, 0, n, .2, .2); s0 = cue(i, 'scales')
for k in range(int(n * 4)): m = (74, 77, 81, 84, 86, 89, 86, 84, 81, 86, 89, 93)[k % 12]; cel(i, k / 4, m, .5 + .1 * (k % 3 == 0), -.5 + k % 4 * .33); (pz if k % 2 else hp_)(i, k / 4, m - 12, .5)
for m in (62, 65, 69, 74): bow(i, 0, m, n - .1, .45, attack=.12, bend=lambda u: 0 * u, swell=lambda u: .5 + .6 * u)
for q, m in ((0, 38), (1, 45), (1.5, 41), (2, 40), (2.5, 44)): bass(i, q, m, .4, .7)
BEL.put(glock(93, .7), T(i, s0), .7, .4); BEL.put(glock(98, .5), T(i, s0 + .5), .6, -.4); AIR.put(C.whoosh(.8, .5), T(i, s0 - .5), .6)

# ---------- 5. along the bench: the second half of the carol goes by in the plucked strings, too short to be known
i = 'guell'; n = L(i); hit(i, 0, 36, .7); beat(i, 0, n, .8, 1); jingle(i, 0, n, .14, .14)
for k in range(int(n / 2 + .5)):
    for q, m, d in move(CALL, 2 * k): 
        if q < n: pz(i, q, m, .7); pz(i, q, m - 5 if m == 72 else m - 4, .6, .3); sp(i, q + .25, m + 12, .4, .4, .7); sp(i, q + .25, m, .4, -.4, .6)
    [bass(i, 2 * k + q, m, .35, .8) for q, m in ((0, 36), (.75, 43), (1, 43), (1.5, 35), (1.75, 40)) if 2 * k + q < n]
tpt(i, max(0, n - 2), [(0, 76, .5, .6), (.5, 77, .25, .6), (.75, 76, .25, .6), (1, 74, .9, .8)], .75)
AIR.put(C.babble(n * B, 8) * .5, T(i), .5); FAR.put(C.gull(0), T(i, 1.5), .25, -.6)

# ---------- 6. the spire comes up: everything hangs
i = 'spire'; n = L(i); hit(i, 0, 28, .9); BEL.put(tubular(64, .8), T(i), .9); FAR.put(tower(52, .8), T(i), .8, .1)
for m, v in ((40, .7), (52, .6), (59, .5), (64, .5), (69, .5), (74, .45)): bow(i, 0, m, n - .35, v, attack=.06, release=.12, tremolo=10 if m > 60 else 0, swell=lambda u: .45 + .75 * u ** 2)
[cel(i, q, m, .5) for q, m in ((1, 81), (2, 80))]; FX.put(plate(.5, .7, swell=(n - .3) * B), T(i), .9); AIR.put(C.wind(n * B, lambda u: .2 + .8 * u ** 2, 1), T(i), .8); DRM.put(roll((n - 1.3) * B, .3), T(i, 1))

# ---------- 7. the fall, the hand, the lock
i = 'fall'; n = L(i); stop, click = cue(i, 'stop'), cue(i, 'lock')
for k, m in enumerate((88, 85, 81, 76, 71)): bow(i, 0, m, stop - .06, .72, -.4 + .2 * k, players=5, attack=.02, release=.03, bend=lambda u, k=k: -(17 + 3 * k) * u ** 1.4, swell=lambda u: .6 + .6 * u)
AIR.put(C.wind(stop * B, lambda u: .55 + .8 * u, 1.3) * (1 - ease((sec(stop * B) - stop * B + .05) / .045)), T(i), 1.25); [AIR.put(C.whoosh(.36, .9, 1)[::(-1) ** k], T(i, stop * q), .9) for k, q in enumerate((.30, .55, .74, .88))]
for k in range(int(stop * 4)): DRM.put(drum(.5, 60 - k), T(i, k / 4), .25 + .5 * k / (stop * 4))
AIR.put(C.thud(.5, 60), T(i, stop), .5); AIR.put(C.shape(C.hiss(7200), both(hp(500), lp(4200))) * np.hanning(7200), T(i, stop + .12), .035); AIR.put(C.bell(.4), T(i, stop + .45), .28, .3)  # a glove closes; a small bell nobody notices
ST.put(C.lock(), T(i, click) - .038, 1.5); AIR.put(C.lock(), T(i, click) - .038, 1.5); AIR.put(C.beep(), T(i, click) + .22, .9, .1); BAS.put(upright(40, .2, .7), T(i, n - .5)); BAS.put(upright(44, .16, .8), T(i, n - .25)); PAL.put(clap(.8), T(i, n - .5), .5); DRM.put(tap(.7), T(i, n - .25), .6)

# ---------- 8. La Rambla
i = 'rambla'; n = L(i); shout, honk, thief, down, meter = (cue(i, k) for k in ('shout', 'horn', 'thief', 'down', 'meter')); hit(i, 0, 33, 1); FX.put(plate(2.2, .6), T(i), .9)
beat(i, 0, down, .95, 1); riff(i, 0, down, .9); jingle(i, 0, down, .10, .10)
for k in range(int(down * 2)): b = k / 2 + .25; [pz(i, b, m, .5 + .2 * (k % 4 == 1), .3) for m in ((69, 72, 76) if k % 8 < 4 else (68, 71, 76) if k % 8 > 5 else (69, 74, 77))]
tpt(i, honk + .0, [(.5, 76, .25, .7), (.75, 77, .25, .7), (1, 76, .5, .9), (1.5, 74, .25, .7), (1.75, 72, .25, .7), (2, 71, .45, .9)], .8)
for k in range(8): sp(i, down - 2 + k / 4, (69, 68, 69, 72, 71, 69, 68, 64)[k] + 12, .5 + .05 * k); sp(i, down - 2 + k / 4, (69, 68, 69, 72, 71, 69, 68, 64)[k], .5 + .05 * k, .3, .8)
hit(i, down, 33, 1); stab(i, down, (57, 64, 69, 72, 76), .9); stab(i, down + .5, (56, 64, 68, 71), .7); hit(i, meter, 33, .8); stab(i, meter, (57, 69, 76, 81), .8)
for q, m in ((.25, 93), (.5, 96), (.75, 100)): cel(i, meter + q, m, .6)
[bass(i, meter + q, m, .2, .8) for q, m in ((.5, 40), (.75, 44))]; DRM.put(roll(.45 * B, .5), T(i, meter + .5))
bed = C.babble(n * B, 24); bed *= 1 - .35 * ease((sec(n * B)[:bed.shape[1]] - down * B) / .1); ST.put(bed, T(i), .8); AIR.put(bed, T(i), .55); AIR.put(C.tyres(n * B, .8, .7), T(i), .55); AIR.put(C.freewheel(down * B, lambda u: 17 + 5 * np.sin(6 * u), .5), T(i), .5, .1); ST.put(C.scooter(1.5, .7), T(i, 1.7), .8)
for q, d in ((0, .13), (.5, .30)): ST.put(C.horn(d, .8), T(i, honk + q, 0), .9, .45); AIR.put(C.horn(d, .8), T(i, honk + q, 0), .5, .45)
ST.put(C.clip('robbed-ca-01'), T(i, thief - .1), .55, -.55); ST.put(C.steps((down - thief) * B, 5.6, .9), T(i, thief), .9, -.35); AIR.put(C.steps((down - thief) * B, 5.6, .9), T(i, thief), .5, -.2); AIR.put(C.tumble(1), T(i, down), 1.1, -.05); ST.put(C.tumble(1), T(i, down), .7); AIR.put(C.coin(.9), T(i, meter), .9, .1)

# ---------- 9. on one wheel
i = 'arc'; n = L(i); hit(i, 0, 38, 1); FX.put(plate(2.4, .7), T(i), .9); beat(i, 0, n, 1, 1); jingle(i, 0, n, .14, .14)
for q, m in ((0, 38), (.75, 45), (1, 41), (1.5, 45), (2, 40), (2.5, 44), (2.75, 47), (3, 40), (3.5, 44), (3.75, 47)): bass(i, q, m, .35, .9)
tpt(i, 0, [(0, 74, .75, .9), (.75, 72, .25, .7), (1, 74, .5, .8), (1.5, 77, .5, 1), (2, 76, .5, .9), (2.5, 74, .5, .8), (3, 71, .9, 1)], .95); tpt(i, 0, [(0, 65, .75, .8), (.75, 64, .25, .6), (1, 65, .5, .7), (1.5, 69, .5, .8), (2, 68, .5, .8), (2.5, 68, .5, .7), (3, 64, .9, .8)], .5, pan=-.3)
for k in range(int(n * 4)): m = ((74, 69, 65, 69), (76, 71, 68, 71))[k // 8 % 2][k % 4]; sp(i, k / 4, m, .6); sp(i, k / 4, m + 12, .5, .3, .8)
AIR.put(C.roar(n * B + .7, .9), T(i, -.2), .75); SQ.put(C.roar(n * B + .7, .9), T(i, -.2), .8); SQ.put(C.applause(n * B + .8, .9), T(i, 0), .8); AIR.put(C.applause(n * B + .5, .8), T(i, .3), .5); [SQ.put(C.whistle(.7), T(i, q), .7, p) for q, p in ((.8, -.6), (2.4, .7))]; SQ.put(C.clip('trick-ca-01'), T(i, 1.4), .8, .5); AIR.put(C.freewheel(n * B, 30, .6), T(i), .6)

# ---------- 10. once round; for one beat the world runs slow; three steps, three hits
i = 'macba'; n = L(i); slow, land = cue(i, 'slow'), cue(i, 'board'); hit(i, 0, 41, .9); stab(i, 0, (65, 69, 72, 77), .8); beat(i, 0, slow, .9, 1, 1); [bass(i, q, m, .2, .8) for q, m in ((.5, 41), (.75, 40))]
for m in (52, 64, 68, 71, 77): bow(i, slow, m, land - slow - .08, .6, attack=.10, release=.05, bend=lambda u: -1.0 * np.sin(np.pi * u), swell=lambda u: .5 + .7 * u)
AIR.put(C.whoosh((land - slow) * B * 1.1, 1.0), T(i, slow - .05), 1.1); DRM.put(drum(.8, 44), T(i, slow), .8); [cel(i, slow + q, m, .4) for q, m in ((.33, 88), (.66, 83))]; FX.put(plate(.25, .7, swell=(land - slow) * B * .92), T(i, slow), .7)
for k, (m, c) in enumerate(((33, (57, 64, 69, 76)), (32, (56, 64, 68, 76)), (33, (57, 69, 76, 81)))):
    b = land + k * .5
    if b < n: hit(i, b, m, .9); stab(i, b, c, .85); AIR.put(C.tyres(.10, 1), T(i, b), .9); AIR.put(C.thud(.8, 90), T(i, b), .7); BEL.put(glock(c[-1] + 12, .6), T(i, b), .5, .3)
AIR.put(C.board(), T(i, land + .25), 1.25, .5); SQ.put(C.board(), T(i, land + .25), 1.0, .5); SQ.put(C.clip('trick-es-02'), T(i, land + .8), .8, -.5); SQ.put(C.applause(1.0, .7, 30), T(i, land + .9), .6); SQ.put(C.babble(n * B, 8), T(i), .4)

# ---------- 11. the pigeon sees the face
i = 'look'; n = L(i); fz, wink, off = (cue(i, k) for k in ('freeze', 'blink', 'off')); [pz(i, q, m - o, .7) for q, m in ((0, 57), (.25, 60), (.5, 64), (.75, 68)) for o in (0, 12)]; bass(i, 0, 33, .3, .7); AIR.put(C.coo(.9, 1), T(i, .12), 1.1, .1); [DRM.put(tap(.4), T(i, q), .4) for q in (0, .5)]
AIR.put(C.bell(.3), T(i, fz + .02), .22, .25); [cel(i, wink + q, m, .7, .1) for q, m in ((0, 81), (.25, 80))]
AIR.put(C.wings((n - off) * B + .5, lambda u: 11 - 3 * u, .9), T(i, off - .05), 1.5, .1); [hp_(i, off + k / 12, m, .5) for k, m in enumerate((60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79))]; FX.put(plate(.3, .6, swell=(n - off) * B * .9), T(i, off), .7); [sp(i, off + k / 4, m, .5 + .1 * k) for k, m in enumerate((69, 72, 76, 81))]

# ---------- 12. pigeon: long strings over a running floor
i = 'pigeon'; n = L(i); towers, eyes, churro, drop, plop, land = (cue(i, k) for k in ('towers', 'eyes', 'churro', 'drop', 'splat', 'land')); hit(i, 0, 41, .9); FX.put(plate(2.4, .6), T(i), .9); jingle(i, 0, drop, .14, .14)
ROOTS = [(29, 65, 69, 72), (29, 65, 69, 72), (31, 67, 71, 74), (31, 67, 71, 74), (36, 64, 67, 72), (28, 64, 68, 71), (33, 64, 69, 72)]
for k in range(int(drop * 4)):
    c = ROOTS[min(len(ROOTS) - 1, k // 4)]; inside = eyes <= k / 4 < eyes + 2
    sp(i, k / 4, (c[1], c[2], c[3], c[2])[k % 4] - 12 * (not inside), .5, -.35); 
    if not inside: sp(i, k / 4, (c[3], c[2], c[1], c[2])[k % 4], .45, .35, .8)
    if k % 4 in (0, 3): bass(i, k / 4, c[0] + (12 if c[0] < 33 else 0), .4 if k % 4 == 0 else .2, .8)
for q, m, d, v in ((0, 81, 1.4, .8), (1.5, 79, .25, .7), (1.75, 81, .25, .7), (2, 83, .9, .85), (3, 79, .9, .6), (4, 84, .75, .85), (4.75, 83, .25, .7), (5, 80, .9, .8)):
    if q + d <= drop + .1: bow(i, q, m, d, v, -.2, attack=.05, release=.16); bow(i, q, m - 12, d, v * .8, .2, .8, attack=.05, release=.16)
horns(i, 0, [(0, 60, 1.9, .7), (2, 62, 1.9, .8), (4, 64, .9, .7), (5, 64, .9, .7)], .8); beat(i, 0, eyes, .8, .7); beat(i, eyes, eyes + 2, .55, 0, 0); beat(i, eyes + 2, drop, .8, .7) if drop > eyes + 2 else None
stab(i, drop, (69, 72, 76), .5); [pz(i, drop + .5 + q, m, .5) for q, m in ((0, 68), (.25, 64))]; AIR.put(C.fall_whistle((plop - drop - .02) * B * .72, .8), T(i, plop) - (plop - drop - .02) * B * .72 - .03, 1.1, .1); AIR.put(C.splat(1), T(i, plop, 0), 1.6, .05); ST.put(C.splat(1), T(i, plop, 0), .5)
[cel(i, plop + .45 + q, m, .8, 0) for q, m in ((0, 88), (.125, 93), (.25, 100))]; AIR.put(C.coin(.5), T(i, plop + .45), .5)
for q, m in ((plop + 1, 40), (plop + 1.25, 40), (plop + 1.5, 44), (plop + 1.75, 47)): bass(i, q, m, .2, .8); DRM.put(tap(.6), T(i, q), .6)
tpt(i, land - .5, [(0, 76, .22, .9), (.25, 80, .22, .9), (.5, 81, .8, 1)], 1.0); hit(i, land, 33, 1); stab(i, land, (57, 64, 69, 73, 76, 81), .9); [BEL.put(glock(m, .6), T(i, land), .5) for m in (93, 100)]; FX.put(plate(.7, .5), T(i, land), .8)
AIR.put(C.wind(n * B, lambda u: .34 + .25 * np.sin(6.3 * u) ** 2, .3), T(i), .75); [AIR.put(C.wings(d, 7, .7), T(i, q), 1.0, p) for q, d, p in ((.1, .5, 0), (1.3, .4, -.2), (2.9, 1.1, 0), (4.6, .4, .1), (5.6, .6, .1), (8.2, .5, 0))]; [AIR.put(C.whoosh(.42, .9)[::s], T(i, towers + q), 1.0) for q, s in ((-.1, 1), (.45, -1))]; FAR.put(tower(64, .5), T(i, towers), .5, -.5)
AIR.put(C.babble(2 * B, 10, bright=1500), T(i, eyes + 1), .35); AIR.put(C.snatch(1), T(i, churro), 1.4, .15); ST.put(C.clip('near-ca-02')[:int(.42 * SR)] * (1 - ease((sec(.42) - .36) / .06)), T(i, churro + .35), .9, -.3); AIR.put(C.modal(1, ((1180, 1, .5), (2290, .6, .4), (3870, .4, .25)), .7, .4, 3000), T(i, land), .06); AIR.put(C.coo(.8), T(i, land + .3), .7)

# ---------- 12b. the metro: the beat goes down the steps and under the ground; rails take over; then the doors shut it off
if 'metro' in SH:
    i = 'metro'; n = L(i); tap_, train, doors, ride, beeps, close = (cue(i, k) for k in ('tap', 'train', 'doors', 'ride', 'beeps', 'close')); d = lambda a, b: (b - a) * B
    under = lambda x, f=420: shape(x, both(hp(30), lp(f)))  # what the ceiling lets through
    hit(i, 0, 45, .9); [bass(i, k * .5, m, .4, .85) for k, m in enumerate((45, 43, 41, 40))]; [pz(i, k * .5 + .25, m, .6) for k, m in enumerate((69, 67, 65, 64))]; beat(i, 0, tap_, .6, .5); ST.put(C.steps(d(0, tap_), 1 / .3, .9), T(i, 0), 1.2)
    for k in range(int((close - tap_) * 2)):  # the same drum, one storey up: dull, and slowly farther
        b = tap_ + k / 2; FAR.put(under(np.stack([kick(.7)] * 2) if kick(.7).ndim == 1 else kick(.7), 260), T(i, b), (.9 if k % 2 == 0 else .5) * (1 - .5 * k / 18)); k % 2 and FAR.put(under(np.stack([tap(.6)] * 2) if tap(.6).ndim == 1 else tap(.6), 700), T(i, b), .5)
    AIR.put(C.beep(), T(i, tap_, 0), 1.4, .15); ST.put(C.whoosh(.35, .5), T(i, tap_ + .5), .9); ST.put(C.plank(.5, 150), T(i, tap_ + 1), .6); AIR.put(C.babble(d(tap_, ride), 9, bright=1200), T(i, tap_), .30)
    [bow(i, train, m, 3, .5, attack=1.1, release=.25, tremolo=9.0) for m in (45, 52, 57, 60)]; [pz(i, train + q, m, .7) for q, m in ((0, 57), (.5, 60), (1, 64), (1.5, 68), (2, 69), (2.5, 72))]
    x = np.arange(C.samples(d(train, n))) / SR; near = np.where(x < d(train, doors), ease(x / d(train, doors)) ** 2 * (1 - .75 * ease((x - d(train, doors) + .5) / .5)), .25 + .75 * ease((x - d(train, ride)) / .5)); near *= 1 - ease((x - d(train, close)) / d(close, n)) * .6
    AIR.put(shape(C.wide(len(x)), both(hp(30), lp(170))) * near, T(i, train), 1.5); AIR.put(shape(C.wide(len(x)), both(hp(500), lp(2600))) * near ** 2 * (x < d(train, doors) + .3), T(i, train), .22)
    AIR.put(C.whoosh(1.1, 1), T(i, doors - 2), 1.1); AIR.put(C.whoosh(.4, .8)[::-1] if C.whoosh(.4, .8).ndim == 1 else C.whoosh(.4, .8)[:, ::-1], T(i, doors, 0), 1); ST.put(C.plank(.7, 120), T(i, doors, 0), .8); hit(i, doors, 33, .7); ST.put(C.steps(.5, 4, .7), T(i, doors + .4), .8)
    for b in np.arange(ride, close + .01, 1):  # the joints of the rails, two axles at a time
        for q, v in ((0, .9), (.25, .7), (.5, .35), (.75, .3)): AIR.put(C.thud(v, 62), T(i, b + q), .55 * v); DRM.put(tap(.3), T(i, b + q), .4 * v)
        bass(i, b, 33, .4, .7); bass(i, b + .5, 36 if b % 2 else 40, .3, .5)
    [pz(i, ride + q, m, .5) for q, m in ((.5, 69), (1, 72), (1.5, 71))]; cel(i, ride + 1.5, 81, .4)  # she looks up at his face
    [AIR.put(C.beep(), T(i, beeps + k / 3, 0), 1.1, -.1) for k in range(3)]; AIR.put(C.whoosh(.35, .7), T(i, close, 0), .9); ST.put(C.plank(.9, 100), T(i, n - .25, 0), 1.2)

# ---------- 13. the interview: no music. A clock, a machine behind glass, paper, a biscuit
i = 'interview'; n = L(i); stp = cue(i, 'stamp'); bite = cue(i, 'bite')
for k in range(n): GL.put(C.tick(k % 2), T(i, k, 0), 7 if k < stp else 3, -.45); AIR.put(C.tick(k % 2), T(i, k, 0), 6 if k < stp else 2.5, -.45)
AIR.put(C.coffee(n * B), T(i), .8, .5); AIR.put(shape(wide_air := C.wide(n * B * SR), both(hp(60), lp(300))) * ease(sec(n * B) / .2) * ease((n * B - sec(n * B)) / .2), T(i), .15)

# ---------- 14. blue hour: the lamps, and the first line of it, far away and alone
i = 'carmel'; n = L(i); jingle(i, 0, n, .16, .36)
for m, v in ((45, .6), (52, .5), (60, .45), (64, .45), (69, .4)): bow(i, 0, m, n - 1, v, attack=.7, release=.3, swell=lambda u: .5 + .5 * u)
for m, v in ((40, .7), (52, .5), (59, .5), (62, .5), (68, .5)): bow(i, n - 1, m, .9, v, attack=.1, release=.12, tremolo=11 if m > 55 else 0, swell=lambda u: .8 + .5 * u)
for k in range(int(n * 4)): cel(i, cue(i, 'lamps') + k / 4, (81, 84, 88, 93, 88, 84)[k % 6] - (1 if k >= n * 4 - 4 and k % 6 in (0, 3) else 0), .22 + .008 * k, -.8 + 1.6 * k / (n * 4))
tpt(i, n - 4, [(q, m, d * .96, .6 + .03 * q) for q, m, d in LINE], 1.35); [bass(i, q, m, .8, .6) for q, m in ((0, 33), (n - 4, 33), (n - 3, 36), (n - 2, 38), (n - 1, 40))]
for k in range(8): DRM.put(drum(.4, 50), T(i, n - 4 + k / 2), .3 + .06 * k)
DRM.put(roll(.95 * B, .45), T(i, n - 1)); AIR.put(C.wind(n * B, lambda u: .28 + .22 * u, .6), T(i), .8); AIR.put(C.freewheel(n * B, lambda u: 12 + 6 * u, .35), T(i), .4); AIR.put(C.tyres(n * B, .5), T(i), .4); FAR.put(C.babble(n * B, 8, bright=900), T(i), .3)

# ---------- 15. the coat. The line of shot 14 stays without its answer: wind, cloth, half a beat of nothing. When the coat leaves his shoulders the carol comes, whole for the first time, warm and unhurried; he winks on the third "fum"
i = 'coat'; n = L(i); opens = cue(i, 'open'); coat = cue(i, 'coat'); fling = cue(i, 'fling'); lid = cue(i, 'lid'); hush = coat - .5
for m, v in ((33, .5), (45, .5), (52, .4)): bow(i, 0, m, hush, v, attack=.3, release=.2, swell=lambda u: .8 - .3 * u)
[bow(i, 1, m, hush - 1, .34, attack=.8, release=.12, tremolo=10, swell=lambda u: .4 + .8 * u) for m in (64, 69, 76)]; [cel(i, q, m, .3, p) for q, m, p in ((.5, 88, -.3), (1.5, 84, .4), (2.5, 83, -.2))]; jingle(i, 1, hush, .10, .24)
for q, m, d in LINE:
    bow(i, coat + q, m, d * .97, .66, -.2, 1.1, attack=.045, release=.14); bow(i, coat + q, m - 12, d * .97, .55, .25, .9, attack=.05, release=.14); cel(i, coat + q, m + 12, .55)
horns(i, coat, [(q, m - 12, d * .97, .55) for q, m, d in LINE], .8)
for q, c in enumerate(((33, 57, 60, 64), (36, 57, 60, 64), (40, 56, 59, 64), (40, 56, 62, 64))):
    bass(i, coat + q, c[0], .9, .65); [hp_(i, coat + q + k / 4, m, .55, -.4 + .2 * k) for k, m in enumerate((c[1], c[2], c[3], c[2] + 12))]; [bow(i, coat + q, m, .97, .40, .35, attack=.09, release=.16) for m in c[1:]]
jingle(i, coat, n, .42, .75); BEL.put(tubular(57, .7), T(i, coat), .5, .1); FX.put(plate(2.2, .5), T(i, coat), .5)
for q, m, d in FUM:
    b = coat + 4 + q; c = (40, 56, 59, 64, 68) if m == 68 else (33, 57, 60, 64, 69); DRM.put(timpani(c[0] + 12 if c[0] < 40 else 40, .7), T(i, b), .7, -.2); DRM.put(drum(.6), T(i, b), .55); bass(i, b, c[0], .8, .85); [pz(i, b, k, .7) for k in c[1:]]; [bow(i, b, k, d * .9, .6, attack=.015, release=.14) for k in c]; horns(i, b, [(0, m - 12, d * .9, .7)], .9); cel(i, b, m + 12, .7); BEL.put(tubular(m, .7), T(i, b), .6, .1)
wink = coat + 6; [BEL.put(glock(m, .7), T(i, wink + q), .8, .3) for q, m in ((0, 93), (.25, 100))]
[hp_(i, wink + 1 + k / 8, m, .5, -.5 + k * .1) for k, m in enumerate((57, 60, 64, 69, 72, 76, 81, 84)) if wink + 1 + k / 8 < n]
AIR.put(C.freewheel(1.6 * B, lambda u: 14 - 11 * u, .5), T(i), .5); AIR.put(C.tyres(1.7 * B, .5), T(i), .5); AIR.put(C.wind(n * B, lambda u: .40 - .14 * u, .7), T(i), .8)
AIR.put(C.cloth(.35, .5), T(i, opens - .5), .8, .1); AIR.put(C.cloth((coat - opens) * B, .7), T(i, opens), 1.0, .1); AIR.put(C.cloth(.6, 1), T(i, coat - .1), 1.6, 0); AIR.put(C.whoosh(.7, 1), T(i, fling) - .25, 1.3, .6); AIR.put(C.cloth(.5, 1), T(i, fling), 1.3, .7); AIR.put(C.whoosh(.4, .6), T(i, lid) - .1, .7, .1); AIR.put(C.bell(.4), T(i, lid + .3), .3, -.2)

# ---------- 16, to the lip of the hill: everything runs, and on `lift` the wheels leave the ground
i = 'flight'; lift = cue(i, 'lift')
for k in range(int(lift * 4)): sp(i, k / 4, 52 + (0, 5, 4, 5)[k % 4] if k < 8 else SCALE[min(20, k - 1)], .6, .2); sp(i, k / 4, 64 + (0, 5, 4, 5)[k % 4] if k < 8 else SCALE[min(21, k + 5)], .6, -.2)
[bass(i, q, m, .8, .7 + .06 * q) for q, m in enumerate((33, 36, 38, 40)) if q < lift]; DRM.put(roll(lift * B - .03, .75), T(i)); FX.put(plate(.1, .9, swell=(lift - 1) * B), T(i, 1), .9); [hp_(i, lift - 1 + k / 12, m, .6) for k, m in enumerate((57, 59, 60, 62, 64, 65, 68, 69, 71, 72, 74, 76))]; jingle(i, 0, lift, .6, 1)
[bow(i, 1, m, lift - 1.04, .85, p, 1.1, attack=.9, release=.05, tremolo=11, swell=lambda u: .25 + 1.3 * u * u) for m, p in ((40, .2), (52, .2), (59, .1), (62, -.1), (68, -.2), (76, -.3))]; horns(i, lift - 2, [(0, 52, .95, .7), (1, 56, .5, .85), (1.5, 59, .45, 1)], 1.0)
q = .8
while q < lift - .02: AIR.put(C.plank(.6, R.uniform(150, 200)), T(i, 0) + q * B, .3 + .12 * q, R.uniform(-.2, .2)); q += .34 * .84 ** q
AIR.put(C.freewheel(lift * B, lambda u: 6 + 50 * u, .8), T(i), .7); AIR.put(C.tyres(lift * B, .8), T(i), .6); AIR.put(C.wind(lift * B, lambda u: .3 + .8 * u, 1), T(i), .9)

# ---------- 16 and 17. in the air: the second half, in C, everybody. Beats count from the start of the flight. If the end is too short for both "ros i blanquet", one is left out; if it is long enough, "n'és nat en una establia" is sung twice
AGAIN = [(q, m, d) for q, m, d in TURN if q >= 5]; END = L(i) + L('bonnadal'); calls = 3 if END - lift >= 20 else 2; turn = lift + calls * 2; more = 4 if END - lift >= 26 else 0; fum3 = turn + 9 + more; TUNE = [x for k in range(calls) for x in move(CALL, lift + 2 * k)] + move(TURN, turn) + (move(AGAIN, turn + 4) if more else []); G = lambda b: T('flight', b); early = lambda b: b < L('flight')
HARM = [(lift + 2 * k + q, c) for k in range(calls) for q, c in ((0, (36, 60, 64, 67)), (1, (35, 59, 62, 67)))] + [(turn + q, c) for q, c in ((0, (33, 57, 60, 64)), (1, (36, 60, 64, 67)), (2, (38, 57, 62, 65)), (3, (35, 59, 62, 68)), (4, (40, 56, 59, 64)), (5, (33, 57, 60, 64)), (6, (41, 57, 60, 65)), (7, (38, 57, 59, 65)), (8, (40, 56, 62, 64)))]
HARM += [(b + 4, c) for b, c in HARM if more and b >= turn + 5]; FX.put(plate(4.0, 1.0), G(lift), 1.0); DRM.put(drum(1, 48), G(lift), 1.0)
for q, m, d in TUNE:
    e = early(q); v = .92 if e else .62 + .03 * max(0, q - turn - 4); s = d * (.93 if d > .3 else .85)
    bow(i, q, m + 12, s, v, -.25, 1.15, attack=.022, release=.10); bow(i, q, m, s, v, -.1, 1.0, attack=.022, release=.10); cel(i, q, m + 12, .8 if e else .7, .25)
    if e: BEL.put(glock(m + 24, .6), G(q), .55, .35); bow(i, q, m - 12, s, .8, .4, .9, attack=.022, release=.10)
horns(i, 0, [(q, m - 12, d * .95, .9) for q, m, d in TUNE if early(q)], 1.1); tpt(i, 0, [(q, m, d * .92, .85) for q, m, d in TUNE if early(q)], .85, 0)
if L(i) < fum3: horns(i, L(i), [(q - L(i), m - 12, d * .95, .55) for q, m, d in TUNE if q >= L(i)], .8)
for q, c in HARM:
    e = early(q); g = 1 if e else .75; bass(i, q, c[0], .45, .9 * g + .1); bass(i, q + .5, c[0] + (7 if c[0] < 38 else -5), .35, .7 * g); [hp_(i, q + k / 4, m + 12 * (k > 1), .7 if e else .5, -.4) for k, m in enumerate((c[1], c[2], c[3], c[1]))]; [bow(i, q, m, .95, .52 * g, .35, attack=.04, release=.12) for m in c[1:]]; bow(i, q, c[0] + 12, .95, .6 * g, .3, attack=.04, release=.12)
    if e: DRM.put(timpani(c[0] + 12 if c[0] < 38 else c[0], .8), G(q), .8, -.2); [sp(i, q + k / 4, m + 12, .5, .5, .8) for k, m in enumerate((c[3], c[2], c[3], c[1]))]
    if q % 2 == 0: BEL.put(tubular(c[1] + 12 if c[1] < 62 else c[1], .7 * g), G(q), .55, .1)
for k in range(int(lift * 2), int(fum3 * 2)): q = k / 2; e = early(q); SLB.put(sleigh(.8 if k % 2 == 0 else .5), G(q), .95 if e else .6, .35); (PAL.put(clap(.8), G(q), .5, -.2) if e and k % 2 else None)
beat(i, lift, L(i), .75, .6)
if L(i) + 1 < fum3: FX.put(plate(.5, .5, swell=2.6 * B), G(fum3 - 2.8), .8)
# fum, fum, fum: and that is him laughing
for q, m, d in FUM:
    c = (40, 56, 59, 64, 68) if m == 68 else (33, 57, 60, 64, 69) if q < 2 else (33, 57, 61, 64, 69, 73, 76, 81); b = fum3 + q; last = q == 2; hold = END - b - .3 if last else .5
    DRM.put(timpani(c[0] + 12 if c[0] < 40 else 40, .9), G(b), .9, -.2); DRM.put(drum(.9), G(b), .8); bass(i, b, c[0], min(hold, 2), .9); [pz(i, b, k, .8) for k in c[1:] + (c[1] - 12, c[3] - 12)]; BEL.put(tubular(m, .9), G(b), .8, .1); SLB.put(sleigh(.9), G(b), 1.0, .3); cel(i, b, m + 12, .8)
    [bow(i, b, k, hold, .72, attack=.015 if not last else .03, release=.10 if not last else .5, swell=(lambda u: 1 - .72 * ease(u * 1.15)) if last else None) for k in c]; horns(i, b, [(0, m - 12, min(hold, 2.4), .8)], .9)
last = fum3 + 2; FX.put(plate(3.6, .6), G(last), .8); [hp_(i, last + .5 + k / 6, m, .5, -.6 + k * .1) for k, m in enumerate((57, 61, 64, 69, 73, 76, 81, 85, 88, 93))]; [BEL.put(glock(m, .5), G(last + q), .5, p) for q, m, p in ((1, 93, .5), (1.5, 97, -.4), (2, 100, .3))]
for k in range(int(max(0, END - last - 1.5) * 2)): SLB.put(sleigh(.5), G(last + 1 + k / 2), .5 * .88 ** k, .35)
if END - last >= 4.4: [cel(i, END - 2 + q, m, .5, .2) for q, m in ((0, 81), (.5, 80), (1, 81))]
AIR.put(C.whoosh(1.1, .9), G(lift - .25) + .16, .9); AIR.put(C.wind((L(i) - lift) * B + 1, lambda u: .42 - .12 * u, .4), G(lift), .6); [AIR.put(C.wings(.5, 7, .6), G(q), .5, .3) for q in (lift + 1.4, cue(i, 'wave') + .5)]; AIR.put(C.sparks((L(i) - lift) * B, .6), G(lift), .5); AIR.put(C.bell(.7), G(cue(i, 'wave')), .6, .2); AIR.put(C.bell(.7), G(cue(i, 'wave') + .25), .5, .2)
i = 'bonnadal'; n = L(i); wr = cue(i, 'write'); AIR.put(C.sparks(min(n, 7) * B, .9), T(i, wr), 1.0); AIR.put(C.wind(n * B, lambda u: .22 * (1 - .5 * u), .2), T(i), .6); AIR.put(C.whoosh(1.0, .7, 1), G(last) - .8, .8)
for k, (m, p) in enumerate(((57, -.7), (64, .6), (61, -.2), (69, .8), (57, -.5), (64, .4), (52, 0))):  # the towers of the town answer, near and far
    b = last + .5 + k * .62
    if b < END - 1: FAR.put(tower(m, .7), G(b) + R.uniform(-.03, .03), .62 - .03 * k, p)

# ---------- places for voices. words: (id, who, words, how, seconds it needs)
SAID = next(s for s in CUT['shots'] if s['id'] == 'interview')['lines']  # who says what and when: one table for sound, lips (tools/film/mouths.py) and subtitles
found = lambda id: next((f for f in (os.path.join(VOX, id + e) for e in ('.wav', '.mp3', '.stand-in.wav')) if os.path.exists(f)), None)
PLACE = [dict(id=l['id'], who=l['who'], words=l['words'], how=l['how'], shot='interview', at=T('interview') + l['at'], most=l['most'], needs=len(C.clip(found(l['id']))) / SR if found(l['id']) else l['most']) for l in SAID]
AT = {p['id']: p['at'] for p in PLACE}
def says(id, who, words, how, shot, at, most, **k): PLACE.append(dict(id=id, who=who, words=words, how=how, shot=shot, at=at, most=most, needs=most, **k)); AT[id] = at
says('r1', 'Old man on La Rambla', 'Però on vas, animal?', 'Recorded: public/data/voices/walk-ca-04.mp3', 'rambla', T('rambla', cue('rambla', 'shout'), 0), 1.4, clip='walk-ca-04', pan=-.45)
says('p1', 'Bald man', 'Ecs!', 'One short cry, looking up. Up to 0.9 s.', 'pigeon', T('pigeon', cue('pigeon', 'splat'), 0) + .42, .9, pan=.1, gain=4)
says('z1', 'Voice', 'Ho, ho, ho.', 'The deep voice of the interview, now laughing out loud over the town. Exactly one "ho" every 0.6 seconds: it sings the "fum, fum, fum" of the band.', 'bonnadal', G(fum3), 1.75, gain=4, duck=4.5)
says('z2', 'Voice', 'Bon Nadal!', 'Same breath, big and warm, Catalan (bon nə-DAL).', 'bonnadal', G(fum3 + 3.35), 1.2, gain=4, duck=3.5)
PLACE.sort(key=lambda p: p['at'])
# the hands of the interview follow the words
i = 'interview'; GLS = lambda x, t, g=1.0, p=0.0: (AIR.put(x, t, g, p), GL.put(x, t, g * .8, p)); GLS(C.rustle(.5, .8), T(i) + .02, .8, -.3); GLS(C.rustle(.28, .6, 30), AT['i1'] + 1.9, .7, .1); GLS(C.rustle(.42, .9), AT['i3'] - .30, .8, -.3); GLS(C.modal(2900, ((1, 1, .02), (1.8, .5, .015)), .05, .5, 4000), AT['i5'] - .3, .05, .35)
ck = cue(i, 'cookie'); GLS(shape(hiss(14400), both(hp(500), lp(3600))) * np.hanning(14400) ** 2, T(i, ck), .035, -.1); GLS(C.modal(3150, ((1, 1, .5), (1.52, .5, .35), (2.7, .4, .2)), .6, .3, 5000), T(i, ck + .45), .035, 0); AIR.put(C.bell(.3), T(i, ck + .3), .16, -.1); GLS(C.crunch(1), T(i, bite), 1.5, .1); [GLS(C.crunch(.6), T(i, bite) + q, .7 - .2 * k, .1) for k, q in enumerate((.42, .74))]
GLS(C.stamp(1), T(i, stp) - .045, 1.7); DRM.put(drum(.9, 46), T(i, stp), .7); hit(i, stp + .5, 33, .6) if stp + .5 < L(i) else None; [(hp_(i, stp + .5 + q, m, .7), cel(i, stp + .5 + q, m + 12, .7)) for q, m in ((0, 69), (.25, 73), (.5, 76), (.75, 81)) if stp + .5 + q < L(i)]; [bow(i, stp + .5, m, max(.4, L(i) - stp - .5), .5, attack=.25, release=.3, swell=lambda u: .5 + .5 * u) for m in (45, 57, 64, 69, 73)]

# ---------- rooms and mix
clock = np.arange(N + SR * 8) / SR; gate = lambda a, b, i, o: ease((clock - a + i) / i) * ease((b + o - clock) / o)
HALL = hall((22, 34, 13), (2.0, 1.8, 1.5, .7), seed=3, tail=.9); STAGE = hall((22, 34, 13), (1.6, 1.4, 1.1, .6), src=(-3.5, 9), seed=4, tail=1.0); STREETS = hall((14, 60, 22), (1.0, 1.1, .9, .4), wall=.72, src=(-3, 9), seed=5, tail=.6); SQUARE = hall((60, 70, 30), (1.5, 1.6, 1.3, .5), wall=.75, src=(-6, 14), seed=6, tail=.7); GLASS = hall((6.2, 8.5, 2.9), (.5, .55, .5, .35), wall=.86, src=(-1.1, 1.7), seed=7, tail=.6); SKY = hall((60, 90, 40), (3.4, 3.4, 2.4, .9), src=(-8, 20), seed=8, first=False)
wood = lambda bus, f, seed: through(bus.b, body(f, seed))
def power(x): y = shape(x, both(hp(60, 2), lambda w: 1 + .585 / (1 + (1600 / w) ** 4))) ** 2; e = np.cumsum(np.concatenate([[0], y.sum(0)])); k = np.arange(0, x.shape[1] - 19200, 4800); return (e[k + 19200] - e[k]) / 19200
def level(x, lufs):
    if not x.any(): return x
    e = power(x); e = e[e > e.max() * 1e-5]; e = e[e > e.mean() * .1]; return x * db(lufs + .69 - 10 * np.log10(e.mean() + 1e-15))  # each track is set by how loud it sounds while it plays
TRACK = {'violins': level(wood(VLN, 275, 11), -17.5), 'cellos': level(wood(VLC, 105, 12), -22), 'pizz': level(shape(wood(PIZ, 280, 13), both(hp(170), bump(2600, 1, 1))), -18), 'pizzlow': level(wood(PZC, 110, 14), -25),
    'bass': level(shape(wood(BAS, 62, 15), both(hp(36, 2), bump(110, .8, -2), bump(900, 1, 8), lp(6000, 1))), -19.5), 'trumpet': level(np.stack([shape(x, HARMON) for x in TPT.b]), -18), 'open': level(shape(TPO.b, OPEN), -19), 'horns': level(shape(HRN.b, HORN), -20), 'celesta': level(shape(CEL.b, bump(3500, 1.2, 5)), -23.5), 'harp': level(shape(HRP.b, bump(2500, 1.2, 4)), -25),
    'bells': level(BEL.b, -23), 'drums': level(np.tanh(shape(DRM.b, both(hp(38), bump(3500, 1.6, 4), bump(75, .8, -2))) * .8), -17), 'palmas': level(PAL.b, -24), 'sleigh': level(SLB.b, -25), 'cymbals': level(FX.b, -23)}
if any(np.isnan(x).any() for x in TRACK.values()): sys.exit('not a number in: ' + ', '.join(k for k, x in TRACK.items() if np.isnan(x).any()))
if 'only' in ARG: TRACK = {k: x if k in ARG['only'].split(',') else x * 0 for k, x in TRACK.items()}
if 'tracks' in sys.argv:  # how loud each track is in each shot, and which part of it lies above 2 kHz
    for k, x in TRACK.items(): print('%-9s' % k, ' '.join('%s %.0f' % (s['id'][:4], -.69 + 10 * np.log10(power(x[:, int(s['at'] * B * SR):int((s['at'] + s['beats']) * B * SR)]).mean() + 1e-7)) for s in SHOTS), ' bright %.0f' % (10 * np.log10(np.mean(shape(x, hp(2000, 8)) ** 2) / np.mean(x ** 2) + 1e-9)))
send = lambda **g: sum(TRACK[k] * v for k, v in g.items()); dry = sum(TRACK.values())
near = send(violins=.34, cellos=.3, pizz=.26, pizzlow=.2, bass=.05, trumpet=.24, open=.2, celesta=.3, harp=.3, palmas=.28, drums=.11, sleigh=.2); back = send(violins=.10, horns=.55, open=.3, bells=.4, cymbals=.2)
up = T('flight', lift, 0); big = ease((clock - up + .05) / .05); music = dry + ring(near, HALL) + ring(back, STAGE) + ring(send(violins=.15, horns=.2, bells=.35, celesta=.2, sleigh=.12) * big, SKY)
city = AIR.b + ring(ST.b, STREETS) * .8 + ring(SQ.b, SQUARE) * .8 + ring(GL.b, GLASS) * .5 + ring(FAR.b, SKY) * .9 + FAR.b * .25
TOWN = {'sea': -20, 'sagrada': -26, 'batllo': -25, 'glories': -27, 'guell': -26, 'spire': -23, 'fall': -15.5, 'rambla': -19.5, 'arc': -19, 'macba': -20, 'look': -22, 'pigeon': -20, 'metro': -19.5, 'interview': -31, 'carmel': -27, 'coat': -25, 'flight': -23, 'bonnadal': -23}; k, g = [], []  # how loud the city is in each shot
for s in SHOTS: e = power(city[:, int(s['at'] * B * SR):int((s['at'] + s['beats']) * B * SR)]); v = TOWN[s['id']] + .69 - 10 * np.log10((np.median(e) if s['id'] == 'interview' else e.mean()) + 1e-12); k += [s['at'] * B + .01, (s['at'] + s['beats']) * B - .01]; g += [v, v]
city *= db(np.interp(clock, k, g))
i0, i1 = T('interview'), T('interview') + L('interview') * B; shut = 1 - gate(i0 + .10, T('interview', stp) - .06, .10, .05); music *= shut  # the band stops dead at the office door
music *= 1 - .9992 * gate(T('coat', hush, 0) + .035, T('coat', coat, 0) - .004, .035, .004)  # half a beat without music: only the cloth
s0, s1 = T('fall', stop, 0), T('fall', click, 0); music *= 1 - .97 * gate(s0 + .04, s1 + .5 * B - .02, .04, .02); f0, f1 = T('look', fz, 0), T('look', wink, 0); quiet = 1 - .96 * gate(f0 + .05, f1 - .01, .05, .01); music *= quiet; city *= 1 - .8 * (1 - quiet) / .96
if 'metro' in SH: k = gate(T('metro', tap_, 0), T('metro', train, 0) + .1, .5, .3) * .8; music = music * (1 - k) + shape(music, lp(420, 1)) * 1.3 * k  # heard from below the street
p0 = T('pigeon', plop, 0); music *= 1 - .92 * gate(p0 - .16, p0 + .2, .06, .05)
a0, a1 = T('macba', slow, 0), T('macba', land, 0); k = gate(a0 + .03, a1 - .02, .03, .02); music = music * (1 - k) + shape(music, lp(900, 1)) * 1.25 * k; e0 = T('pigeon', eyes, 0); k = gate(e0 + .02, e0 + 2 * B - .02, .02, .02) * .75; music = music * (1 - k) + shape(music, both(hp(220), lp(1500))) * 1.2 * k

dip, deep, talk, said = np.zeros(len(clock)), np.zeros(len(clock)), np.zeros((2, len(clock))), []; echo = Bus(); inside = Bus()
for p in PLACE:
    f = found(p['id']) or p.get('clip'); a, m = p['at'], p['most']; dip = np.maximum(dip, gate(a, a + m, .10, .22)); deep = np.maximum(deep, gate(a, a + m, .12, .30) * p.get('duck', 0))
    if not f: continue
    x = C.clip(f); said.append(p['id']); long = len(x) / SR; dip = np.maximum(dip, gate(a, a + long, .10, .22)); z = C.stereo(x, p.get('pan', {'Marta': -.35, 'Oriol': .35}.get(p['who'], 0))) * 1.5 * db(p.get('gain', 0)); k = int(a * SR); m_ = min(z.shape[1], len(clock) - k); talk[:, k:k + m_] += z[:, :m_]; (inside if p['shot'] == 'interview' else echo).put(x, a, 1.4 * db(p.get('gain', 0)), p.get('pan', 0) * .6)
    if long > m + .1: print('%s lasts %.2f s; its place is %.2f s' % (p['id'], long, m))
talk = talk + ring(echo.b, STREETS) * .35 + ring(inside.b, GLASS) * .22
speech = lambda w: np.exp(-np.clip(np.abs(np.log2(w / 1500)) - 1.2, 0, 9) ** 2 / .4); room_for = lambda x, wide_, mid: (x - shape(x, speech) * (1 - db(mid * dip))) * db(wide_ * dip); music = room_for(music, -4.0, -6); city = room_for(city, -2.0, -4) * db(-deep); music = music * db(-deep)
ARC = {'sea': 0, 'sagrada': 1, 'batllo': 1.5, 'glories': 1.5, 'guell': 1.8, 'spire': 1.3, 'fall': .5, 'rambla': 1.2, 'arc': 0, 'macba': .8, 'look': 0, 'pigeon': 1.5, 'metro': 1.2, 'interview': 0, 'carmel': 1.2, 'coat': -1.2, 'flight': -1.8, 'bonnadal': 1}; k = [q for s in SHOTS for q in (s['at'] * B + .02, (s['at'] + s['beats']) * B - .05)]; arc = db(np.interp(clock, k, [ARC[s['id']] for s in SHOTS for _ in (0, 1)]))
tone = lambda w: (1 + .12 / (1 + (5000 / w) ** 2)) * (1 - .14 * np.exp(-(np.log2(w / 300) / .8) ** 2)); t = np.arange(N) / SR; last_ = (1 - ease((t - (LEN - 1.1)) / 1.05)) * ease(t / .012)
stems = {'music': shape(shape(music * arc, hp(30, 2))[:, :N], tone) * last_, 'city': shape(shape(city, hp(38, 2))[:, :N], tone) * last_, 'voices': talk[:, :N] * last_}
def save(x, p):
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(3); f.setframerate(SR); q = np.clip(np.round(x.T.reshape(-1) * 8388607), -8388608, 8388607).astype('<i4'); f.writeframes(q.view('u1').reshape(-1, 4)[:, :3].tobytes())
def loud(p): j = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'loudnorm=I=-14:TP=-1:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(re.findall(r'\{[^{}]*\}', j)[-1]); return float(j['input_i']), float(j['input_tp']), float(j['input_lra'])
def limit(x, top):
    """Looks 5 ms ahead, lets go over 120 ms; peaks are measured between samples too."""
    m = x.shape[1]; X = np.fft.rfft(x, axis=1); up = np.fft.irfft(np.pad(X, ((0, 0), (0, m * 2 + 1 - X.shape[1]))), m * 4, axis=1) * 4; pk = np.abs(up).max(0).reshape(m, 4).max(1); q = 1 - np.minimum(1, top / np.maximum(pk, 1e-9)); k = 256; blocks = np.append(q[:m // k * k].reshape(-1, k).max(1), q[m // k * k:].max(initial=0)); e = 0; out = np.zeros(len(blocks) + 2); rel = np.exp(-k / SR / .12)
    for i, v in enumerate(blocks): e = max(v, e * rel); out[i] = e
    hold = np.maximum(np.maximum(out[:-1], np.roll(out[:-1], -1)), np.roll(out[:-1], 1)); return x * (1 - np.interp(np.arange(m), np.arange(len(hold)) * k + k / 2, hold))
p = os.path.join(OUT, NAME + '.wav'); mix = sum(stems.values()); one = np.sort(np.abs(mix).max(0))[int(N * .9995)]; knee = lambda x: np.tanh(x * 1.1) / np.tanh(1.1); mix = knee(mix / one); g = .6
for _ in range(9):
    y = limit(mix * g, db(-1.6)); save(y, p); info = loud(p)
    if abs(info[0] + 14) < .1: break
    g *= db(-14 - info[0])
if 'stems' in sys.argv: [save(np.clip(x / one, -1, 1), os.path.join(OUT, NAME + '-' + k + '.wav')) for k, x in stems.items()]
rows = [{k: (round(v, 2) if isinstance(v, float) else v) for k, v in dict(id=p_['id'], who=p_['who'], words=p_['words'], how=p_['how'], shot=p_['shot'], at=p_['at'], most=p_['most'], needs=p_['needs'], recorded=p_['id'] in said).items()} for p_ in PLACE]
json.dump({'about': 'Lines of the film. at: seconds from the start of the film; most: seconds free in this cut; needs: seconds the words take when spoken naturally. Put recordings at work/film2/voices/<id>.wav', 'length': round(LEN, 2), 'lines': rows}, open(os.path.join(LINES, 'voices.json' if NAME == 'score' else 'voices-%s.json' % NAME), 'w'), ensure_ascii=False, indent=1)
print('%s.wav  %.1f s, %.2f LUFS, true peak %.2f dB, range %.1f LU, limiter %.1f dB at most; voices %d of %d%s' % (NAME, N / SR, *info, -20 * np.log10(np.min(np.abs(y).max(0)[np.abs(mix * g).max(0) > .5] / np.abs(mix * g).max(0)[np.abs(mix * g).max(0) > .5])), len(said), len(PLACE), ''.join('; %s is %.1f s too long for its place' % (q['id'], q['needs'] - q['most']) for q in PLACE if q['needs'] > q['most'] + .05)))
if 'video' in sys.argv or 'proof' in sys.argv: import score2_proof; score2_proof.make(p, NAME, OUT, SHOTS, B, rows, 'video' in sys.argv)
