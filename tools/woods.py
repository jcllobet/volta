"""The woods and parks on the hills, tree by tree: public/data/woods.json, for src/green/woods.js and the shaders.
   python tools/woods_scan.py laz/ scan/                                  # crowns from the laser scan
   python tools/woods.py pictures work/woods/wms                          # land cover and orthophoto, once, some 150 MB
   python tools/woods.py pack scan/ work/woods/wms [public/data]          # two minutes
   python tools/woods.py check scan/ [public/data]                        # the crowns of the game against those of the scan
Sources, all Institut Cartografic i Geologic de Catalunya, CC BY 4.0: LiDAR Territorial, Cobertes del sol 2023, orthophoto 25 cm 2023 (only to tell dark oaks from light pines, and lawn from sand).
The file: { x0, z0, step, nx, nz, data }: base64 of a deflated stack of four planes of nx * nz bytes, west to east and then north to south, one byte for each square of `step` metres:
   0  height of its tree in 1/8 m, 0 for none          1  bits 0-2 kind (KINDS), 3-4 and 5-6 where in the square the trunk stands, east and south, in quarters
   2  the ground (GROUND); 0: not ours, the city's own trees stand there          3  undergrowth: bits 0-3 height in 1/4 m, 4-7 how thick, 15 = closed"""
import sys, os, io, json, base64, zlib, math, glob, urllib.request
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from scipy.ndimage import uniform_filter, binary_dilation, gaussian_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city import LAT0, LON0, KX, KZ
Image.MAX_IMAGE_PIXELS = None

X0, Z0, X1, Z1, STEP = -10240, -9472, 2600, 3808, 5
KINDS = ['', 'pine', 'oak', 'broadleaf', 'cypress', 'olive', 'arbutus']
GROUND = ['not ours', 'litter', 'scrub', 'meadow', 'lawn', 'bare']
E0, N0, E1, N1 = 420000, 4573000, 437000, 4592000                          # the box of the pictures
COVER = [(255, 255, 0), (204, 255, 51), (175, 91, 21), (128, 128, 0), (205, 205, 0), (255, 255, 204), (51, 204, 51), (102, 255, 51), (104, 144, 24), (150, 125, 95), (25, 230, 30), (180, 255, 155), (170, 165, 0), (195, 195, 160), (0, 255, 155), (255, 150, 50), (38, 38, 38), (121, 121, 122), (245, 223, 120), (50, 150, 255),
         (255, 0, 125), (255, 83, 205), (255, 164, 226), (255, 200, 226), (255, 180, 180), (15, 55, 0), (115, 0, 85), (98, 0, 196), (74, 149, 149), (255, 0, 240), (173, 170, 202), (255, 230, 230), (103, 98, 154), (74, 70, 110), (47, 45, 70), (111, 111, 255), (0, 0, 220), (0, 0, 100), (24, 95, 148), (18, 70, 109), (0, 0, 128)]   # the legend, 1 to 41
OURS = [3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 24, 25, 26, 28]  # woods, scrub, meadows, olives, houses in gardens, parks, sports grounds


def pictures(folder):
    os.makedirs(folder, exist_ok=True)
    for svc, layer, m, name, fmt in (('cobertes-sol', 'cobertes_2023', 4, 'cover.png', 'image/png'), ('orto-territorial', 'ortofoto_25cm_color_2023', 2, 'orto.png', 'image/jpeg')):
        W, H, S = (E1 - E0) // m, (N1 - N0) // m, 2000; im = Image.new('RGB', (W, H))
        def one(ij):
            i, j = ij; w, h = min(S, W - i), min(S, H - j)
            u = f'https://geoserveis.icgc.cat/servei/catalunya/{svc}/wms?service=WMS&version=1.1.1&request=GetMap&layers={layer}&styles=&srs=EPSG:25831&bbox={E0 + i * m},{N1 - (j + h) * m},{E0 + (i + w) * m},{N1 - j * m}&width={w}&height={h}&format={fmt}'
            return ij, Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=120).read())).convert('RGB')
        with ThreadPoolExecutor(4) as ex:
            for ij, t in ex.map(one, [(i, j) for i in range(0, W, S) for j in range(0, H, S)]): im.paste(t, ij)
        im.save(os.path.join(folder, name)); print(name, im.size)


def cell(f):
    b = b''.join(base64.b64decode(s) for s in json.load(open(f))); n = int.from_bytes(b[4:8], 'little'); h = json.loads(b[8:8 + n]); T = dict(float32='<f4', uint32='<u4', int32='<i4', uint16='<u2', int16='<i2', uint8='u1')
    return h, lambda k: np.frombuffer(b, T[h['sections'][k][0]], h['sections'][k][2], 8 + n + h['sections'][k][1])


def taken(out):
    """Metre by metre: 1 where no trunk may stand: carriageways, pavements, tracks, paths, water, houses and a metre round them."""
    im = Image.new('L', (X1 - X0, Z1 - Z0)); d = ImageDraw.Draw(im); water = []
    for f in glob.glob(os.path.join(out, 'cells', '*.json')):
        if f.endswith('.street.json'): continue
        cx, cz = map(int, os.path.basename(f)[:-5].split('_'))
        if cx * 512 > X1 or cz * 512 > Z1: continue
        h, g = cell(f); V, I = g('v').astype(np.float32), g('i')
        for t in h['tiles']:
            for k in (2, 6):
                vo, vn, io_, n = t[k:k + 4]; p = (V[vo * 2:(vo + vn) * 2].reshape(-1, 2) - 2000) / 100 + (t[0] * 256 - X0, t[1] * 256 - Z0)
                for a, b, c in I[io_:io_ + n].reshape(-1, 3): d.polygon([tuple(p[a]), tuple(p[b]), tuple(p[c])], fill=255)
        at, xy = g('ring.at'), g('ring.xy').reshape(-1, 2) - (X0, Z0)
        for i in range(len(at) - 1):
            if at[i + 1] - at[i] > 2: d.polygon([tuple(q) for q in xy[at[i]:at[i + 1]]], fill=128)
        v, i = g('pond.v').reshape(-1, 2) - (X0, Z0), g('pond.i').reshape(-1, 3)
        for t in i: d.polygon([tuple(v[q]) for q in t], fill=255)
    h, g = cell(os.path.join(out, 'streets.json')); E = g('edges').reshape(-1, 8)     # tracks and footpaths lie on gravel or grass, which are no outlines of their own
    for at, xy, wide in ((g('edge.at'), g('edge.xy').reshape(-1, 2) - (X0, Z0), lambda i: E[i, 5] / 10), (g('walk.at'), g('walk.xy').reshape(-1, 2) - (X0, Z0), lambda i: 2.5)):
        for i in range(len(at) - 1): d.line([tuple(q) for q in xy[at[i]:at[i + 1]]], fill=255, width=max(3, math.ceil(wide(i))))
    a = np.array(im) > 0; return binary_dilation(a, iterations=1)


def pack(scan, wms, out):
    from pyproj import Transformer
    W, H = X1 - X0, Z1 - Z0; T = np.zeros((H, W), np.uint8); L = T.copy(); known = np.zeros((H, W), bool)
    for f in sorted(glob.glob(os.path.join(scan, '*.npz'))):
        q = np.load(f); a, b = q['tree'], q['low']; x, z = int(q['x0']) - X0, int(q['z0']) - Z0; i0, j0, i1, j1 = max(0, -x), max(0, -z), min(a.shape[1], W - x), min(a.shape[0], H - z)
        if i1 <= i0 or j1 <= j0: continue
        s = np.s_[z + j0:z + j1, x + i0:x + i1]; c = np.s_[j0:j1, i0:i1]; T[s] = np.maximum(T[s], np.minimum(a[c] * .4, 255)); L[s] = np.maximum(L[s], np.minimum(b[c] * .4, 255)); known[s] |= True     # quarter metres
    print('scan', round(known.sum() / 1e6, 1), 'km2'); no = taken(out); print('streets and houses', round(no.sum() / 1e6, 1), 'km2')
    T[no & (T > 140)] = 0
    nx, nz = W // STEP, H // STEP; blocks = lambda a: a[:nz * STEP, :nx * STEP].reshape(nz, STEP, nx, STEP).swapaxes(1, 2).reshape(nz, nx, -1)
    # what the pictures say in the middle of each square
    gx, gz = np.meshgrid(X0 + (np.arange(nx) + .5) * STEP, Z0 + (np.arange(nz) + .5) * STEP); e, n = Transformer.from_crs(4326, 25831, always_xy=True).transform(LON0 + gx / KX, LAT0 - gz / KZ)
    cov = np.array(Image.open(os.path.join(wms, 'cover.png'))).astype(int); key = lambda a: a[..., 0] << 16 | a[..., 1] << 8 | a[..., 2]; code = np.zeros(cov.shape[:2], np.uint8)
    for i, c in enumerate(COVER): code[key(cov) == key(np.array(c))] = i + 1
    code = code[((N1 - n) / 4).astype(int), ((e - E0) / 4).astype(int)]
    o = np.array(Image.open(os.path.join(wms, 'orto.png')), np.float32); o = np.stack([uniform_filter(o[..., k], 3) for k in range(3)], -1)[((N1 - n) / 2).astype(int), ((e - E0) / 2).astype(int)]; lum = o @ np.array([.3, .59, .11], np.float32); green = (2 * o[..., 1] - o[..., 0] - o[..., 2]) / (lum + 8)
    B, N = blocks(T), blocks(no); cover = (B > 10).mean(-1); near = uniform_filter(cover, 9); kn = blocks(known).any(-1); forest = np.isin(code, [7, 8, 9, 11, 12, 13, 15]); ours = kn & (np.isin(code, OURS) | (binary_dilation(forest, iterations=8) & np.isin(code, [23, 27, 31, 32, 30, 0])))
    free = np.where(N, 0, B); top = free.max(-1); at = free.argmax(-1); has = ours & (top >= 12) & (cover >= .3); h = np.minimum(np.maximum(top.astype(np.uint16), 14) * 2, 255).astype(np.uint8)     # 1/8 m
    rnd = np.random.default_rng(7); r1 = rnd.random(cover.shape); patch = gaussian_filter(rnd.standard_normal(cover.shape), 5); patch = patch / patch.std(); dark = lum - uniform_filter(np.where(cover > .4, lum, 0), 15) / np.maximum(uniform_filter((cover > .4).astype(np.float32), 15), .05)
    park = ~forest & ~np.isin(code, [10, 14]); kind = np.ones(cover.shape, np.uint8)
    oaks = np.isin(code, [9, 13]); kind[forest & (dark + patch * 3 < np.where(oaks, 4, -5))] = 2; kind[np.isin(code, [8, 12, 15]) & (r1 < .75)] = 3; kind[(top < 18) & forest & (r1 < .7)] = 6; kind[(code == 10) & (r1 < .55)] = 6
    kind[park & (green > .16)] = 3; kind[park & (green <= .16) & (lum < 62)] = 2; kind[park & (cover < .6) & (top > 28) & (r1 < .12)] = 4; kind[park & (top < 22) & (patch > .8)] = 5; kind[park & (top < 16) & (patch <= .8)] = 6; kind[code == 4] = 5
    ground = np.full(cover.shape, 1, np.uint8); ground[(code == 10) | (near < .45) & forest] = 2; ground[np.isin(code, [14, 1, 2, 3, 5]) & (near < .5)] = 3; g = park & np.isin(code, [23, 24, 25, 26, 27, 28, 30, 31, 32, 0, 4]) & (near < .8); ground[g] = np.where(green[g] > .1, 4, np.where(lum[g] > 135, 5, 3)); ground[np.isin(code, [16, 18]) & (near < .4)] = 5; ground[~ours] = 0
    lo = blocks(L); thick = (lo > 1).mean(-1); lh = np.where(thick > 0, np.where(lo > 1, lo, 0).sum(-1) / np.maximum((lo > 1).sum(-1), 1), 0); under = (np.clip(np.round(lh / 2) * 2, 0, 14).astype(np.uint8) | (np.round(thick * 5).astype(np.uint8) * 3 << 4)); under[~ours] = 0
    town = {tuple(map(int, os.path.basename(f)[:-5].split('_'))) for f in glob.glob(os.path.join(out, 'cells', '*.json')) if f.count('.street') == 0}; a = np.array([[(int(x // 512), int(z // 512)) in town for x in gx[0, ::20]] for z in gz[::20, 0]]); far = ~np.kron(binary_dilation(a, iterations=2), np.ones((20, 20), bool))[:nz, :nx]; under[far] = np.where(ground[far] == 2, 0x64, 0); at[far] = 12; h[far] = np.maximum(h[far] & 0xF0, 32)     # farther than 200 m outside the city nobody rides
    P = np.stack([np.where(has, h, 0).astype(np.uint8) & 0xFC, np.where(has, kind | ((at % STEP * 4 // STEP) << 3) | ((at // STEP * 4 // STEP) << 5), 0).astype(np.uint8), ground, under])
    f = os.path.join(out, 'woods.json'); json.dump(dict(x0=X0, z0=Z0, step=STEP, nx=nx, nz=nz, data=base64.b64encode(zlib.compress(P.tobytes(), 9)).decode()), open(f, 'w'), separators=(',', ':'))
    print('woods.json', round(os.path.getsize(f) / 1e6, 2), 'MB;', int(has.sum()), 'trees on', round(ours.sum() * 25 / 1e6, 1), 'km2;', {k: int(((P[1] & 7) == i)[has].sum()) for i, k in enumerate(KINDS) if i}, {k: round(float((ground == i).sum()) * 25 / 1e6, 2) for i, k in enumerate(GROUND)})
    for i in (7, 8, 9, 10, 11, 13, 14, 26): m = ours & (code == i); print('land cover', i, 'cover in the scan %.2f' % cover[m].mean(), 'squares with a tree %.2f' % has[m].mean(), 'height %.1f m' % (h[m & has].mean() / 8 if (m & has).any() else 0), 'brightness %.0f' % lum[m].mean())
    np.savez_compressed(os.path.join(scan, '..', 'cover.npz'), T=T, ours=ours, code=code)


PLACES = dict(vallvidrera_road=(-4969, -2296, 250), collserola_150=(-5140, -2750, 350), aigues=(-3718, -3180, 300), tibidabo_north=(-4300, -4800, 500), montjuic_cliff=(150, 2500, 250), montjuic_gardens=(-900, 1900, 350), park_guell=(-1450, -3050, 250), rovira=(-700, -3500, 250), laberint=(-2100, -5700, 250), oreneta=(-4250, -2050, 250))   # x, z, half the side
CROWN = [(0, 0, 0), (1.6, .17, 4.1), (1.7, .2, 4.2), (1.7, .2, 4.4), (.75, .03, 1.2), (1.6, .14, 2.8), (1.7, .16, 3)]              # as in src/green/woods.js


def check(scan, out):
    """The canopy as the game draws it against the scan, place by place, in squares of 8 m: crown cover (higher than 2.5 m) and the height of the crowns. Ends with 1 if a place is more than 12 in 100 off."""
    j = json.load(open(os.path.join(out, 'woods.json'))); P = np.frombuffer(zlib.decompress(base64.b64decode(j['data'])), np.uint8).reshape(4, j['nz'], j['nx']); q = np.load(os.path.join(scan, '..', 'cover.npz')); T, ours = q['T'], q['ours']; bad = 0
    print('%-18s %6s %6s %6s | %6s %6s | %s' % ('place', 'scan', 'game', 'apart', 'scan m', 'game m', 'squares of 8 m: mean difference, correlation'))
    for name, (x, z, r) in PLACES.items():
        i0, k0 = int(x - r - X0), int(z - r - Z0); n = 2 * r // 40 * 40; M = np.zeros((n, n), np.float32); g = np.arange(n) + .5
        for b in range(k0 // STEP - 2, (k0 + n) // STEP + 3):
            for a in range(i0 // STEP - 2, (i0 + n) // STEP + 3):
                h = P[0, b, a] / 8
                if not h: continue
                v = int(P[1, b, a]); c = CROWN[v & 7]; R = min(c[2], c[0] + c[1] * h); u, w = (a + ((v >> 3 & 3) + .5) / 4) * STEP - i0, (b + ((v >> 5 & 3) + .5) / 4) * STEP - k0
                s = np.s_[max(0, int(w - R)):max(0, int(w + R) + 1), max(0, int(u - R)):max(0, int(u + R) + 1)]; d = ((g[s[0]] - w)[:, None] ** 2 + (g[s[1]] - u)[None] ** 2) / R ** 2; M[s] = np.maximum(M[s], np.where(d < 1, h * (1 - .5 * d), 0))
        S = T[k0:k0 + n, i0:i0 + n] / 4; O = np.kron(ours, np.ones((STEP, STEP), bool))[k0:k0 + n, i0:i0 + n]; sq = lambda a: a.reshape(n // 8, 8, n // 8, 8).mean((1, 3)); on = sq(O.astype(float)) > .99; A, B = sq((S > 2.5).astype(float))[on], sq((M > 2.5).astype(float))[on]; off = B.mean() - A.mean(); bad |= abs(off) > .12
        print('%-18s %6.2f %6.2f %+6.2f | %6.1f %6.1f | %.2f %.2f' % (name, A.mean(), B.mean(), off, S[(S > 2.5) & O].mean(), M[(M > 2.5) & O].mean(), abs(A - B).mean(), np.corrcoef(A, B)[0, 1]))
    sys.exit(int(bad))


if __name__ == '__main__':
    if sys.argv[1] == 'check': check(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'public/data')
    elif sys.argv[1] == 'pictures': pictures(sys.argv[2])
    else: pack(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else 'public/data')
