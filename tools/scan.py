# The laser scan (ICGC, LiDAR Territorial, 2021 to 2023, CC BY 4.0) of a place against our model: outline and heights at the same scale.
#   uv run --no-project --with "laspy[lazrs]" --with numpy --with pillow python -I tools/scan.py <id> [--turn DEG] [--radius M] [--level 0|1|2] [--at LAT,LON] [--nomodel] [--shift E,N] [--classes 1,6,12,17,26] [--base M]
# --turn: the front looks this compass way (default: from what the model returns as the turn of its `site`, else 180 = south). Four views: front, right side, back, left side.
# Classes: 6 is buildings, but monuments that are no houses (arches, columns, statues) lie in 1 and 12 (which also hold trees and lamps): these are all taken; use --classes 6 where trees stand close.
# Writes work/scan/<id>-scan.png (points, near ones bright), <id>-overlay.png (points grey, our outline red), <id>-plan.png (heights from above, scan | model | difference) and prints the numbers.
# At steep edges (domes, crowns, pinnacles) a small step sideways is a big step in height: the second pair of numbers lets each column look 25 cm to either side.
# Tiles are taken from $LAZ or /Users/jans-agent/Code/bicing-bcn/work/monuments/laz (330 MB each, fetched once if missing, in the background: run again when it is there). The cut-out is kept in work/scan/<id>.npz.
import sys, os, re, math, json, subprocess, pathlib
import numpy as np
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'work/scan'; OUT.mkdir(parents=True, exist_ok=True); LAZ = pathlib.Path(os.environ.get('LAZ', '/Users/jans-agent/Code/bicing-bcn/work/monuments/laz'))
args = sys.argv[1:]; ID = args[0]
def opt(n, d=None): return args[args.index(n) + 1] if n in args else d
R = float(opt('--radius', 0)); level = int(opt('--level', 0))
def utm(lat, lon):
    a, f, k = 6378137.0, 1 / 298.257222101, .9996; n = f / (2 - f); A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64); p, l = math.radians(lat), math.radians(lon - 3); e = 2 * math.sqrt(n) / (1 + n)
    t = math.sinh(math.atanh(math.sin(p)) - e * math.atanh(e * math.sin(p))); x, y = math.atan2(t, math.cos(l)), math.atanh(math.sin(l) / math.sqrt(1 + t * t)); al = [n / 2 - 2 * n * n / 3 + 5 * n ** 3 / 16, 13 * n * n / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240]
    return 500000 + k * A * (y + sum(al[j] * math.cos(2 * (j + 1) * x) * math.sinh(2 * (j + 1) * y) for j in range(3))), k * A * (x + sum(al[j] * math.sin(2 * (j + 1) * x) * math.cosh(2 * (j + 1) * y) for j in range(3)))
src = ROOT / f'src/models/{ID}.js'; mesh = None
if opt('--at'): lat, lon = map(float, opt('--at').split(','))
else: lat, lon = map(float, re.search(r'at:\s*\[\s*([\d.-]+)\s*,\s*([\d.-]+)', src.read_text()).groups())
if '--nomodel' not in args and src.exists():
    subprocess.run(['node', str(ROOT / 'tools/monument-mesh.mjs'), ID, str(level), str(OUT / f'{ID}.mesh')], check=True, timeout=200); raw = (OUT / f'{ID}.mesh').read_bytes(); h = np.frombuffer(raw, np.uint32, 1)[0]; head = json.loads(raw[4:4 + h]); mesh = np.frombuffer(raw, np.float32, head['n'] * 9, 4 + h).reshape(-1, 3, 3).astype(float)
turn = float(opt('--turn', (180 - math.degrees(head['rot'])) % 360 if mesh is not None else 180)); 
if not R: R = max(20, float(np.abs(mesh[:, :, [0, 2]]).max()) + 8) if mesh is not None else 45
E0, N0 = utm(lat, lon); dE, dN = map(float, opt('--shift', '0,0').split(','))
# the game lays metres east and south of a point; the grid of the scan is turned against true north by a little (convergence) and shrunk by .9996
G = math.radians(lon - 3) * math.sin(math.radians(lat)); cache = OUT / f'{ID}.npz'
def cut():
    import laspy
    got = []; need = {(int((E0 + sx * R) // 1000), int((N0 + sy * R) // 1000)) for sx in (-1, 1) for sy in (-1, 1)}
    for e, n in sorted(need):
        name = f'{e}{n - 4000:03d}'; f = LAZ / f'{name}.laz'
        if not f.exists():
            lock = LAZ / f'{name}.lock'; busy = lock.exists() or (LAZ / f'{name}.part').exists() or (LAZ / f'{name}.laz.part').exists()
            if not busy:
                lock.write_text(f'scan.py {ID}\n'); url = f'https://datacloud.icgc.cat/datacloud/lidar-territorial/vigent/laz_unzip/full10km{e // 10}{(n // 10)}/lidar-territorial-full1km{name}.laz'; P = LAZ / f'{name}.part'
                subprocess.Popen(['sh', '-c', 'curl -sSf --retry 5 -o "$1" "$2" && mv "$1" "$3"; rm -f "$4"', 'sh', str(P), url, str(f), str(lock)], start_new_session=True, stdout=subprocess.DEVNULL, stderr=open(LAZ / f'{name}.log', 'w'))
            sys.exit(f'tile {name} is being fetched ({"by someone else" if busy else "started now"}); run again in a few minutes')
        with laspy.open(f) as F:
            for c in F.chunk_iterator(4_000_000):
                x, y = np.asarray(c.x), np.asarray(c.y); m = (abs(x - E0) < R + 3) & (abs(y - N0) < R + 3)
                if m.any(): got.append(np.stack([x[m] - E0, y[m] - N0, np.asarray(c.z)[m], np.asarray(c.classification)[m].astype(float)], 1))
    return np.concatenate(got)
if cache.exists() and np.load(cache)['r'] >= R and tuple(np.load(cache)['at']) == (lat, lon): P = np.load(cache)['p']
else: P = cut(); np.savez_compressed(cache, p=P, r=R, at=np.array([lat, lon]))
e, n = P[:, 0] / .9996, P[:, 1] / .9996; X = e * math.cos(G) - n * math.sin(G) + dE; Zs = -(e * math.sin(G) + n * math.cos(G)) - dN; K = P[:, 3]  # game metres: x east, z south
base = float(opt('--base', np.percentile(P[K == 2, 2], 40) if (K == 2).any() else P[:, 2].min())); Y = P[:, 2] - base; keep = (abs(X) < R) & (abs(Zs) < R); X, Y, Zs, K = X[keep], Y[keep], Zs[keep], K[keep]; B = np.isin(K, [int(c) for c in opt('--classes', '1,6,12,17,26').split(',')])
print(f'{ID}: {len(X)} points, {len(X) / (2 * R) ** 2:.0f} a m2; ground {base:.2f} m above the sea; buildings top {np.percentile(Y[B], 99.95) if B.any() else 0:.2f} m; front looks {turn:.0f} degrees')
near = np.ones(len(X), bool)
if mesh is not None:  # only what stands over the model's own plan counts
    s = .5; w = int(2 * R / s) + 4; mask = Image.new('L', (w, w)); d = ImageDraw.Draw(mask)
    for t in mesh: d.polygon([((v[0] + R) / s, (v[2] + R) / s) for v in t], fill=255, outline=255)
    from PIL import ImageFilter
    A = np.asarray(mask.filter(ImageFilter.MaxFilter(3))) > 0; near = A[np.clip(((Zs + R) / s).astype(int), 0, w - 1), np.clip(((X + R) / s).astype(int), 0, w - 1)]
S = float(opt('--scale', 14 if R < 50 else 8)); top = max(float(np.percentile(Y[B & near], 99.99)) if (B & near).any() else 10, float(mesh[:, :, 1].max()) if mesh is not None else 0) + 3; W, H = int(2 * R * S), int((top + 1) * S); rows = []; nums = {}
def view(k):
    a = math.radians(turn + [0, 90, 180, 270][k]); f = np.array([math.sin(a), -math.cos(a)]); r = np.array([-f[1], f[0]]) * -1; r = np.array([math.cos(a + math.pi), math.sin(a + math.pi)]); return f, r  # f: from the building towards the eye (x, z), r: to the right as seen
shots, over = [], []
for k, name in enumerate(['front', 'right side', 'back', 'left side']):
    f, r = view(k); u = X * r[0] + Zs * r[1]; dep = X * f[0] + Zs * f[1]; im = np.full((H, W, 3), 14, np.uint8); m = B & (Y > -.5) & (Y < top); i = ((u[m] + R) * S).astype(int); j = ((top - Y[m]) * S).astype(int); v = np.clip((dep[m] + R) / (2 * R), 0, 1); o = np.argsort(v); ok = (i[o] >= 0) & (i[o] < W - 1) & (j[o] >= 0) & (j[o] < H - 1); c = np.stack([60 + 195 * v, 70 + 170 * v, 90 + 110 * v], 1).astype(np.uint8)
    for a1 in (0, 1):
        for b1 in (0, 1): im[j[o][ok] + a1, i[o][ok] + b1] = c[o][ok]
    pic = Image.fromarray(im); d = ImageDraw.Draw(pic)
    for q in range(0, int(top), 5): y = (top - q) * S; d.line([(0, y), (10 if q % 10 else 22, y)], fill=(255, 220, 0)); d.text((26, y - 6), str(q), fill=(255, 220, 0)) if q % 10 == 0 else None
    d.text((60, 4), f'{name}: seen from {(turn + [0, 90, 180, 270][k]) % 360:.0f} degrees', fill=(255, 255, 255)); shots.append(pic)
    if mesh is None: continue
    sil = Image.new('L', (W, H)); d2 = ImageDraw.Draw(sil); U = mesh[:, :, 0] * r[0] + mesh[:, :, 2] * r[1]
    for a1, b1 in zip(U, mesh[:, :, 1]): d2.polygon([((p + R) * S, (top - q) * S) for p, q in zip(a1, b1)], fill=255, outline=255)
    M = np.asarray(sil) > 0; edge = M & ~(np.roll(M, 1, 0) & np.roll(M, -1, 0) & np.roll(M, 1, 1) & np.roll(M, -1, 1)); ov = (np.asarray(pic) * .75).astype(np.uint8); thick = edge | np.roll(edge, 1, 0) | np.roll(edge, 1, 1); ov[thick] = (255, 60, 40)
    # skylines in columns of 25 cm: highest point of the scan over our plan, against the top of our outline
    step = .25; n2 = int(2 * R / step); ours = np.full(n2, np.nan); theirs = np.full(n2, np.nan); mm = B & near; ci = ((u[mm] + R) / step).astype(int); yy = Y[mm]
    for q in range(n2):
        col = M[:, int(q * step * S):max(int(q * step * S) + 1, int((q + 1) * step * S))]; t = np.where(col.any(1))[0]
        if len(t): ours[q] = top - t[0] / S
        z = yy[ci == q]
        if len(z) >= 3: theirs[q] = np.sort(z)[-2]
    g = ~np.isnan(ours) & ~np.isnan(theirs) & (theirs > 1); D = np.where(g, ours - theirs, np.nan); pic2 = Image.fromarray(ov); d3 = ImageDraw.Draw(pic2)
    for q in np.where(g)[0]:
        y = (top - theirs[q]) * S; d3.line([(q * step * S, y), ((q + 1) * step * S, y)], fill=(80, 255, 120), width=2)
    if g.any():
        A = np.abs(D[g]); near3 = np.nanmin(np.abs(np.stack([np.roll(ours, k0) for k0 in (-1, 0, 1)]) - theirs)[:, g], axis=0); w1 = int(np.nanargmax(np.abs(D))); nums[name] = dict(mean=round(float(A.mean()), 2), median=round(float(np.median(A)), 2), within_half_metre=f'{100 * float((A < .5).mean()):.0f}%', within_half_metre_if_25cm_sideways=f'{100 * float((near3 < .5).mean()):.0f}%', largest_then=round(float(near3.max()), 2), largest=round(float(D[w1]), 2), at_metres_from_middle=round((w1 + .5) * step - R, 1), width_ours=round(float(np.ptp(np.where(~np.isnan(ours))[0]) * step), 1), width_scan=round(float(np.ptp(np.where(g)[0]) * step), 1)); d3.rectangle([50, 0, 760, 20], fill=(14, 14, 14)); d3.text((60, 4), f'{name}: skyline off by {A.mean():.2f} m on average, most {D[w1]:+.1f} m; green = scan, red = ours', fill=(255, 255, 255))
    over.append(pic2)
def sheet(L, p): o = Image.new('RGB', (W * 2 + 6, H * 2 + 6)); [o.paste(q, ((i % 2) * (W + 6), (i // 2) * (H + 6))) for i, q in enumerate(L)]; o.thumbnail((2400, 2400)); o.save(p); print('  ', p.relative_to(ROOT))
sheet(shots, OUT / f'{ID}-scan.png')
# heights from above, half-metre cells
s = .5; w = int(2 * R / s); hs = np.full((w, w), np.nan); m = B if mesh is None else B & near; ix = np.clip(((X[m] + R) / s).astype(int), 0, w - 1); iz = np.clip(((Zs[m] + R) / s).astype(int), 0, w - 1); tmp = np.full((w, w), -99.); np.maximum.at(tmp, (iz, ix), Y[m]); hs = np.where(tmp > -50, tmp, np.nan)
def paint(h, lo, hi, diverge=False):
    t = np.clip((h - lo) / (hi - lo), 0, 1); c = np.stack([255 * np.clip(2 * t, 0, 1), 255 * (1 - np.abs(2 * t - 1)), 255 * np.clip(2 - 2 * t, 0, 1)], 2) if diverge else np.stack([255 * t, 60 + 180 * t, 120 + 60 * t], 2); c = np.where(np.isnan(h)[:, :, None], 20, c); return Image.fromarray(np.nan_to_num(c).astype(np.uint8)).resize((w * 5, w * 5), 0)
tiles = [paint(hs, 0, top)]
if mesh is not None:
    sheet(over, OUT / f'{ID}-overlay.png'); hm = np.full((w, w), np.nan); T = mesh.copy(); T[:, :, [0, 2]] = (T[:, :, [0, 2]] + R) / s; buf = np.full((w, w), -99.)
    for t in T:  # drop every triangle on the grid of cells
        x0, x1 = max(0, int(t[:, 0].min() - .5)), min(w - 1, int(t[:, 0].max() + .5)); z0, z1 = max(0, int(t[:, 2].min() - .5)), min(w - 1, int(t[:, 2].max() + .5)); den = (t[1, 2] - t[2, 2]) * (t[0, 0] - t[2, 0]) + (t[2, 0] - t[1, 0]) * (t[0, 2] - t[2, 2])
        if x1 < x0 or z1 < z0: continue
        if abs(den) < 1e-3:
            for v in t: a1, b1 = int(np.clip(v[0], 0, w - 1)), int(np.clip(v[2], 0, w - 1)); buf[b1, a1] = max(buf[b1, a1], v[1])
            continue
        gx, gz = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(z0, z1 + 1) + .5); a1 = ((t[1, 2] - t[2, 2]) * (gx - t[2, 0]) + (t[2, 0] - t[1, 0]) * (gz - t[2, 2])) / den; b1 = ((t[2, 2] - t[0, 2]) * (gx - t[2, 0]) + (t[0, 0] - t[2, 0]) * (gz - t[2, 2])) / den; c1 = 1 - a1 - b1; inn = (a1 >= -.01) & (b1 >= -.01) & (c1 >= -.01); hh = a1 * t[0, 1] + b1 * t[1, 1] + c1 * t[2, 1]; sub = buf[z0:z1 + 1, x0:x1 + 1]; sub[inn] = np.maximum(sub[inn], hh[inn])
    hm = np.where(buf > -50, buf, np.nan); df = hm - hs; ok = ~np.isnan(df) & (hs > 1); tiles += [paint(hm, 0, top), paint(np.where(ok, df, np.nan), -3, 3, True)]; a = np.abs(df[ok]); print('   skyline:'); [print('    ', k, v) for k, v in nums.items()]
    if len(a): print(f'   heights from above: off by {a.mean():.2f} m on average, median {np.median(a):.2f}, 90% within {np.percentile(a, 90):.2f}, largest {df[ok][np.argmax(a)]:+.1f} m; ours {np.nanmax(hm):.2f} high, scan {np.nanmax(hs):.2f}; plan covers {np.isfinite(hm).sum() * s * s:.0f} m2, scan over it {np.isfinite(hs).sum() * s * s:.0f} m2')
o = Image.new('RGB', (len(tiles) * (w * 5 + 6), w * 5)); [o.paste(t, (i * (w * 5 + 6), 0)) for i, t in enumerate(tiles)]; o.save(OUT / f'{ID}-plan.png'); print('  ', (OUT / f'{ID}-plan.png').relative_to(ROOT))
