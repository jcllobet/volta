"""Draws the height of each line along its way: ground, rails, stations and the lines it crosses. One sheet, to look at.
   uv run --no-project --with numpy,pillow python -I tools/transit_profile.py work/transit/tracks.pkl sheet.png [L3 L5 ...]"""
import sys, math, pickle
from PIL import Image, ImageDraw, ImageFont
d = pickle.load(open(sys.argv[1], 'rb')); pc, S = d['R']['pieces'], d['stops']; colour = {l['id']: l['color'] for l in d['lines']}; want = sys.argv[3:]
F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 17); f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 12)
kind = {'tube': '#555', 'open': '#3a9a3a', 'viaduct': '#2060d0', 'cutting': '#b08020', 'box': '#555'}
cross = {}
for (a, b), (la, lb, up) in d['cross'].items(): cross.setdefault(a, []).append((lb, up)); cross.setdefault(b, []).append((la, not up))
trs = [t for t in d['tr'] if t['dir'] == 0 and (not want or set(want) & set(t['lines']))]; W, H = 2000, 300; img = Image.new('RGB', (W, H * len(trs)), 'white'); D = ImageDraw.Draw(img)
def run(t):
    X, m = [], pc[t['tail']]['at'][-1]
    for i in t['pieces']:
        p = pc[i]
        for k, a in enumerate(p['at']): X.append((m + a, p['y'][k], p['ground'][k], p['about'][k][0], p['n'][k]))
        m += p['at'][-1]
    return X
for n, t in enumerate(trs):
    X = run(t); o = next((q for q in d['tr'] if q['dir'] == 1 and set(q['lines']) & set(t['lines'])), None); lo = min(min(q[1], q[2]) for q in X) - 6; hi = max(max(q[1], q[2]) for q in X) + 10; y0 = n * H; end = X[-1][0]; x = lambda m: 60 + (W - 80) * m / end; y = lambda v: y0 + H - 34 - (H - 84) * (v - lo) / (hi - lo)
    D.line([(x(q[0]), y(q[2])) for q in X], fill='#b8a888', width=2)
    if o:
        Y = run(o); e2 = Y[-1][0] + pc[t['tail']]['at'][-1]; D.line([(x(e2 - q[0]), y(q[1])) for q in Y], fill='#cccccc', width=2)
    for a, b in zip(X, X[1:]): D.line([(x(a[0]), y(a[1])), (x(b[0]), y(b[1]))], fill=colour.get(t['lines'][0], '#000') if a[3] == 'tube' else kind[a[3]], width=3)
    steep = max((abs(b[1] - a[1]) / (b[0] - a[0]) for a, b in zip(X, X[1:]) if b[0] - a[0] > 4), default=0); D.text((8, y0 + 4), f"{'/'.join(t['lines'])}   {end / 1000:.1f} km   steepest {steep * 1000:.0f} in 1000   {lo + 6:.0f} to {hi - 10:.0f} m", fill='#000', font=F)
    for j, q in sorted(t['stop'].items()):
        c = t['mid'][j]; k = min(range(len(X)), key=lambda i: abs(X[i][0] - c)); v = X[k]; D.line([(x(c - t['length'] / 2), y(v[1])), (x(c + t['length'] / 2), y(v[1]))], fill='#000', width=6); D.text((x(c) - 20, y0 + (H - 30 if j % 2 else H - 16)), f"{S[q]['name'][:15]} {v[2] - v[1] - 1.05:.0f}", fill='#333', font=f)
    for q in X:
        for l, up in cross.get(q[4], []): D.ellipse([x(q[0]) - 4, y(q[1]) - 4, x(q[0]) + 4, y(q[1]) + 4], outline=colour.get(l, '#000'), width=2); D.text((x(q[0]) - 6, y(q[1]) + (6 if up else -20)), l, fill=colour.get(l, '#000'), font=f)
    D.line([(0, y0), (W, y0)], fill='#999')
img.save(sys.argv[2]); print(len(trs), 'lines')
