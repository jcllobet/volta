# Shows what tools/score2.py made: a spectrogram with the cuts, the loudness curve, and a scratch video of coloured cards on the beat.
import os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import stft, sosfilt, butter

FONT = next((f for f in ('/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if os.path.exists(f)), None)
font = lambda n: ImageFont.truetype(FONT, n) if FONT else ImageFont.load_default(n)
COLOURS = ['#1d4e6b', '#b5722a', '#7a2f5c', '#2b6f77', '#b0492c', '#4a4f8c', '#23395b', '#b8431f', '#c77f1b', '#5b3f8f', '#4d6a3a', '#2f7fae', '#6b5437', '#22306b', '#7c1f2b', '#101a3c', '#0e1430']
def read(p):
    with wave.open(p, 'rb') as f: n, c, sr = f.getnframes(), f.getnchannels(), f.getframerate(); b = np.frombuffer(f.readframes(n), 'u1').reshape(-1, 3)
    return ((b[:, 0].astype(np.int32) | b[:, 1].astype(np.int32) << 8 | b[:, 2].astype(np.int8).astype(np.int32) << 16) / 8388608).reshape(-1, c).T, sr
def weigh(x, sr):  # the ear's weighting of ITU-R BS.1770, at 48 kHz
    a = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585], [1, -2, 1, 1, -1.99004745483398, .99007225036621]]); return sosfilt(a, x, axis=1)
def loudness(x, sr, w=.4, hop=.1):
    p = np.cumsum(np.concatenate([[0], np.sum(weigh(x, sr) ** 2, 0)])); n, h = int(w * sr), int(hop * sr); i = np.arange(0, x.shape[1] - n, h); return (i + n / 2) / sr, -.691 + 10 * np.log10((p[i + n] - p[i]) / n + 1e-12)
def chart(p, name, out, shots, B, rows):
    x, sr = read(p); W, H1, H2 = 1800, 560, 300; X0 = 60; img = Image.new('RGB', (W + X0 + 20, H1 + H2 + 110), '#111'); d = ImageDraw.Draw(img); LEN = x.shape[1] / sr; px = lambda t: X0 + t / LEN * W
    f, t, s = stft(x.mean(0), sr, nperseg=8192, noverlap=8192 - 1500); s = 20 * np.log10(np.abs(s) + 1e-7); fy = np.exp(np.linspace(np.log(16000), np.log(40), H1)); g = s[np.clip(np.searchsorted(f, fy), 0, len(f) - 1)][:, np.clip((np.arange(W) / W * s.shape[1]).astype(int), 0, s.shape[1] - 1)]; v = np.clip((g + 95) / 75, 0, 1); rgb = np.stack([np.clip(v * 1.9, 0, 1), np.clip(v * 1.8 - .55, 0, 1), np.clip(.5 * np.sin(v * 5) + .1, 0, 1) * (v < .8) + (v >= .8) * v], -1); img.paste(Image.fromarray((rgb * 255).astype('u1')), (X0, 40))
    for hz in (50, 100, 200, 440, 1000, 2000, 5000, 10000): y = 40 + int(H1 * np.log(16000 / hz) / np.log(400)); d.line((X0 - 6, y, X0, y), fill='#ccc'); d.text((4, y - 8), str(hz), font=font(14), fill='#ccc')
    top = 60 + H1; yy = lambda q: top + H2 * (np.clip(-q, 5, 65) - 5) / 60
    for q in (-10, -14, -20, -30, -40, -50, -60): d.line((X0, yy(q), X0 + W, yy(q)), fill='#6a6' if q == -14 else '#333'); d.text((14, yy(q) - 8), str(q), font=font(14), fill='#ccc')
    for w, c in ((.4, '#5aa9e6'), (3, '#ffd166')): t, l = loudness(x, sr, w); d.line([(px(a), yy(b)) for a, b in zip(t, l)], fill=c, width=2)
    for k, s in enumerate(shots): a = px(s['at'] * B); d.line((a, 34, a, top + H2), fill='#fff'); d.text((a + 3, 6 + 14 * (k % 2)), '%d %s' % (k + 1, s['id']), font=font(13), fill='#fff')
    for r in rows: d.rectangle((px(r['at']), top + H2 + 6, px(r['at'] + r['most']) - 1, top + H2 + 16), fill='#ef476f')
    d.text((X0, top + H2 + 20), 'loudness in LUFS: blue 0.4 s, yellow 3 s, green line -14; red: places for voices', font=font(14), fill='#ccc'); img.save(os.path.join(out, name + '.png')); return x, sr
def table(x, sr, shots, B):
    out = []
    for s in shots: a, b = int(s['at'] * B * sr), int((s['at'] + s['beats']) * B * sr); y = weigh(x[:, a:b], sr); out.append('%s %.1f' % (s['id'], -.691 + 10 * np.log10(np.mean(np.sum(y ** 2, 0)) + 1e-12)))
    return 'loudness of each shot: ' + ', '.join(out)
def video(p, name, out, shots, B, rows):
    W, H, FPS = 1280, 720, 30; total = int(round(sum(s['beats'] for s in shots) * B * FPS)); q = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-i', p, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', os.path.join(out, name + '-scratch.mp4')], stdin=subprocess.PIPE); old = None; raw = b''
    for f in range(total):
        t = (f + .5) / FPS; k = max(j for j, s in enumerate(shots) if s['at'] * B <= t); s = shots[k]; b = t / B - s['at']; n = int(b); flash = b - n < .22; cues = [(c, v if v >= 0 else s['beats'] + v) for c, v in s['cues'].items()]; hot = tuple(c for c, v in cues if 0 <= b - v < .6); line = next((r for r in rows if r['at'] <= t < r['at'] + r['most']), None); key = (k, n, flash, hot, line and line['id'])
        if key != old:
            old = key; img = Image.new('RGB', (W, H), COLOURS[k % len(COLOURS)]); d = ImageDraw.Draw(img); d.text((60, 50), 'Shot %d' % (k + 1), font=font(40), fill='#ffffffaa'); d.text((60, 100), s['title'], font=font(72), fill='#fff'); step = min(56, (W - 120) / s['beats'])
            for j in range(s['beats']): c = '#fff' if j == n and flash else '#ddd' if j <= n else '#0004'; r = 20 if j == n and flash else 13; cx = 60 + step * (j + .5); d.ellipse((cx - r, 300 - r, cx + r, 300 + r), fill=c if j <= n else None, outline='#fff', width=2)
            for c, v in cues: cx = 60 + step * (v + .5); d.text((cx - 10, 330 + 22 * (len(c) % 2)), c, font=font(17), fill='#ffe08a')
            d.text((60, 410), '   '.join(c.upper() for c in hot), font=font(54), fill='#ffe08a')
            if line: d.text((60, 520), '%s%s' % (line['who'], '' if line['recorded'] else '  (place kept free)'), font=font(26), fill='#fff'); d.text((60, 556), line['words'], font=font(40), fill='#fff')
            d.text((60, 670), 'scratch: sound only.  %s  beat %d' % (name, s['at'] + n + 1), font=font(20), fill='#ddd'); raw = img.tobytes()
        q.stdin.write(raw)
    q.stdin.close(); return q.wait()
def make(p, name, out, shots, B, rows, film):
    x, sr = chart(p, name, out, shots, B, rows); print(table(x, sr, shots, B))
    if film: print('scratch video', 'made' if video(p, name, out, shots, B, rows) == 0 else 'FAILED')
