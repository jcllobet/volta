"""Has every street the incline of the real one? Holds the game's ground against the ICGC's raw 5 m heights, street by street.
   python land_check.py tiles/ streets.json [public/data/land.json]      (tiles/: the folder of tools/land.py)
Prints: how the pieces of some 30 m compare, the level across, the 20 worst places with the reason, and a table of streets known for their hills. Ends with code 1 if a goal is missed.
Goals: mean slope of a street within 0.5 points, a piece within 1.5, at most 3 in 100 from kerb to kerb."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import land as A
from scipy.spatial import cKDTree
KNOWN = ['Passeig de Gràcia', 'Carrer de Balmes', 'Carrer Gran de Gràcia', 'Avinguda del Tibidabo', 'Carrer de Mühlberg', 'Baixada de la Glòria', 'Carrer del Portell', 'Carretera de Vallvidrera al Tibidabo', 'Carretera de Vallvidrera', 'Avinguda de Miramar', 'Passeig de Montjuïc', 'Carrer de la Marina', 'Rambla del Carmel', 'Passeig de Sant Joan', 'Carrer de Verdi', 'Carrer de Margarit']


def main(tiles, streets, path):
    raw = A.terrain(tiles); ground = A.even(raw); d, down = A.shore(raw); S = A.Streets(streets); G = A.load(path); H = lambda x, z: A.heights(G, x, z); R = []; full = []
    for e in range(len(S.E)):
        q = S.line(e, 30)
        if q is None or S.line(e, 30)[2][-1] < 15: continue
        x, z, t, dx, dz = q; w = min(max(1.5, S.width[e] / 2) * .7, 5); r = np.median([A.read(raw, x - dz * o, z + dx * o) for o in (-w, -w / 2, 0, w / 2, w)], 0); u = A.read(ground, x, z); h = H(x, z); L = np.diff(t); hw = max(1.5, S.width[e] / 2); mx, mz = (x[1:] + x[:-1]) / 2, (z[1:] + z[:-1]) / 2; ex, ez = (dx[1:] + dx[:-1]) / 2, (dz[1:] + dz[:-1]) / 2
        cross = np.abs(H(mx - ez * hw, mz + ex * hw) - H(mx + ez * hw, mz - ex * hw)) / (2 * hw); turn = np.hypot(np.diff(dx), np.diff(dz)); real = np.abs(A.read(raw, mx - ez * hw, mz + ex * hw) - A.read(raw, mx + ez * hw, mz - ex * hw)) / (2 * hw)
        dig = np.maximum(np.abs(u - r)[1:], np.abs(u - r)[:-1]); sea = np.maximum(A.read(down, x, z)[1:], A.read(down, x, z)[:-1]); why = np.where(S.layer[e] != 0, 1, np.where(S.nobike[e], 2, np.where(dig > 2.2, 3, np.where(sea > .02, 4, np.where(real > .35, 5, 0)))))
        for i in range(len(L)): full.append((e, L[i], r[i + 1] - r[i], h[i + 1] - h[i], cross[i], turn[i], why[i], mx[i], mz[i], S.rank[e], real[i]))
    F = np.array(full); s0, s1 = F[:, 2] / F[:, 1], F[:, 3] / F[:, 1]; off = np.abs(s1 - s0) * 100; ok = F[:, 6] == 0; WHY = ['', 'bridge', 'motorway, not for bikes', 'cutting or dam in the raw data', 'let down to the quay', 'a wall across the road in the raw data']
    print('pieces', len(F), 'to be judged', ok.sum(), '| excused:', ', '.join('%s %d' % (WHY[k], (F[:, 6] == k).sum()) for k in range(1, 6))); wide = ok & (F[:, 9] <= 7)
    for n, m in (('all', ok), ('streets', wide), ('woods, paths', ok & ~wide)): print('%-13s %6d pieces: off by median %.2f, 90%% %.2f, 95%% %.2f, 99%% %.2f points; over 1.5: %.1f%%' % (n, m.sum(), *np.percentile(off[m], [50, 90, 95, 99]), 100 * (off[m] > 1.5).mean()))
    c = F[:, 4] * 100; flat = ok & (F[:, 5] < .35); print('across: median %.2f, 95%% %.2f, 99%% %.2f in 100; over 3: %.1f%% of streets, %.1f%% of woods' % (*np.percentile(c[flat], [50, 95, 99]), 100 * (c[flat & wide] > 3).mean(), 100 * (c[flat & ~wide] > 3).mean()))
    # whole streets: rises are added up piece by piece without their signs, so that a street that goes up and down does not come out level
    name = S.E[F[:, 0].astype(int), 2]; T = {}; bad = 0; n = 0
    for k in np.unique(name[ok & (name > 0)]):
        m = ok & (name == k); L = F[m, 1].sum()
        if L < 60: continue
        E = np.unique(F[m, 0]); a = sum(abs(F[m & (F[:, 0] == e), 2].sum()) for e in E) / L; b = sum(abs(F[m & (F[:, 0] == e), 3].sum()) for e in E) / L; n += 1; T[k] = (L, a, b); bad += abs(a - b) > .005
    print('named streets', n, 'mean slope off by more than 0.5 points:', bad, '(%.1f%%)' % (100 * bad / n)); print('worst streets:', '; '.join('%s %.1f real %.1f game, %d m' % (S.names[k - 1], 100 * v[1], 100 * v[2], v[0]) for k, v in sorted(T.items(), key=lambda q: -abs(q[1][1] - q[1][2]))[:12]))
    print('\nthe 20 worst pieces'); seen = set(); near = np.concatenate([np.column_stack([q[0], q[1], np.full(len(q[0]), e)]) for e in range(len(S.E)) if (q := S.line(e, 8)) is not None]); tree = cKDTree(near[:, :2])

    def reason(i):
        e, x, z = int(F[i, 0]), F[i, 7], F[i, 8]; a = S.E[e][:2]; h = A.read(raw, [x], [z])[0]; L = [k for k in tree.query_ball_point([x, z], 22) if not set(a) & set(S.E[int(near[k, 2])][:2])]
        if L:
            q = near[L]; d = A.read(raw, q[:, 0], q[:, 1]) - h; k = np.argmax(np.abs(d))
            if abs(d[k]) > 1.5: return 'another street %d m beside it lies %.1f m %s' % (np.hypot(q[k, 0] - x, q[k, 1] - z), abs(d[k]), 'higher' if d[k] > 0 else 'lower')
        return 'a steep bank beside it: the 5 m model blurs road and bank' if F[i, 10] > .18 else 'a turn or junction on a slope' if F[i, 5] > .3 or F[i, 1] < 26 else 'the slope changes within a few metres'
    for i in np.argsort(-np.where(ok, off, 0)):
        e = int(F[i, 0]); nm = S.names[S.E[e][2] - 1] if S.E[e][2] else '(rank %d)' % S.rank[e]
        if nm in seen: continue
        seen.add(nm); print('  %-42s %6d,%6d  real %5.1f game %5.1f  %2d m wide, raw across %3.0f%%: %s' % (nm, F[i, 7], F[i, 8], 100 * s0[i], 100 * s1[i], S.width[e], 100 * F[i, 10], reason(i)))
        if len(seen) == 20: break
    print('\n%-38s %6s | %21s | %19s | %s' % ('street', 'length', 'lowest-highest m', 'mean slope', 'steepest 30 m')); print('%-38s %6s | %10s %10s | %9s %9s | %6s %6s' % ('', 'm', 'real', 'game', 'real', 'game', 'real', 'game'))
    for w in KNOWN:
        k = [i + 1 for i, q in enumerate(S.names) if q == w]
        if not k: print('%-38s not in this map' % w); continue
        m = (name == k[0]) & (F[:, 6] != 1); E = np.unique(F[m, 0]).astype(int); q = [S.line(e, 10) for e in E]; x = np.concatenate([p[0] for p in q]); z = np.concatenate([p[1] for p in q]); r = A.read(raw, x, z); h = H(x, z); L = F[m, 1].sum(); a, b = [100 * sum(abs(F[m & (F[:, 0] == e), c].sum()) for e in E) / L for c in (2, 3)]; print('%-38s %6d | %4.0f-%5.0f %4.0f-%5.0f | %8.1f%% %8.1f%% | %5.1f%% %5.1f%%' % (w, L, r.min(), r.max(), h.min(), h.max(), a, b, 100 * np.abs(s0[m]).max(), 100 * np.abs(s1[m]).max()))
    return bad / n > .02 or (off[wide] > 1.5).mean() > .02 or (c[flat & wide] > 3).mean() > .02


if __name__ == '__main__': sys.exit(int(main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/data/land.json'))))
