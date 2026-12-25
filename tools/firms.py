# Brings the open jobs of public/data/interviews/*.json into public/data/companies.json (what the map and the doors know), and gives every firm the colour of its logo.
# uv run --with 'pillow>=12' python -I tools/firms.py [looks]          run after a file of a firm has changed; looks: folder with one <id>.json per office that somebody has seen on pictures (docs/INTERVIEW-KIT.md)
import json, glob, os, sys, colorsys
from PIL import Image
D = 'public/data/'; C = json.load(open(D + 'companies.json')); HAND = {os.path.basename(f)[:-3] for f in glob.glob('src/play/interview/scripts/*.js')}


def colour(logo):
    """The strongest colour of a logo, dark enough for white letters on it; None for a grey one."""
    im = Image.open(D + 'logos/' + logo).convert('RGBA').resize((64, 64)); n = {}
    for r, g, b, a in im.get_flattened_data():
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if a > 128 and s > .35 and v > .25: k = round(h * 24) % 24; q = n.setdefault(k, [0, 0, 0, 0]); q[0] += s * v; q[1] += r * s * v; q[2] += g * s * v; q[3] += b * s * v
    if not n or max(q[0] for q in n.values()) < 40: return None
    w, r, g, b = max(n.values(), key=lambda q: q[0]); r, g, b = r / w, g / w, b / w
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); s = max(s, .7); r, g, b = (255 * q for q in colorsys.hsv_to_rgb(h, s, v))
    while .2126 * r + .7152 * g + .0722 * b > 118: r, g, b = r * .95, g * .95, b * .95
    return '#%02x%02x%02x' % (round(r), round(g), round(b))


jobs = 0
for c in C:
    f = f"{D}interviews/{c['id']}.json"
    if not os.path.exists(f): continue
    q = json.load(open(f)); own = next((r for r in c['roles'] if r.get('long')), c['roles'][0] if c['id'] in HAND and c['roles'] else None); new = colour(c['logo']) if c.get('logo') else None
    if (new or '#24364f') != q.get('color'): q['color'] = new or '#24364f'; json.dump(q, open(f, 'w'), ensure_ascii=False, indent=1)
    R = [{k: j[k] for k in ('title', 'url', 'seen', 'team', 'family') if j.get(k)} for j in q['jobs']]
    if own: twin = next((r for r in R if r['title'].lower() == own['title'].lower()), None); R = [{**(twin or {}), **own, 'long': True}] + [r for r in R if r is not twin]
    f2 = len(sys.argv) > 1 and f"{sys.argv[1]}/{c['id']}.json"; seen = json.load(open(f2)) if f2 and os.path.exists(f2) else {}
    if f2: c.pop('look', None); len(seen.get('look') or {}) > 2 and seen.get('photos') and c.update(look=seen['look'])
    c['color'] = q['color']
    c['room'] = (c.get('look') or {}).get('base') or q['room']
    c['roles'] = R; jobs += len(R); c.pop('open', None)
    if q.get('open'): c['open'] = q['open']
open(D + 'companies.json', 'w').write('[\n' + ',\n'.join(json.dumps(c, ensure_ascii=False, separators=(',', ':')) for c in C) + '\n]\n'); print(len(C), 'companies,', sum(bool(c['roles']) for c in C), 'hiring,', jobs, 'jobs')
