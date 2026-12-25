// Liceu: the walls are glass lit from behind and printed with thousands of plane leaves, the Rambla brought underground (2008). Everything else is black or midnight blue.
import { leaf, SANS } from '../kit/signs.js';
const TAU = Math.PI * 2, dice = s => { let a = s * 4421 + 7; return () => (a = (a * 16807 + 5) % 2147483647) / 2147483647; }, COLOURS = ['#6f8c2a', '#7c9a2e', '#5f7d27', '#8fa63a', '#a3ac3f', '#6b8a30', '#b3a03c', '#93a53a', '#c0a040', '#54721f', '#b98a35', '#a9702d', '#9c3529'];

export function facts(f) { for (const p of f.parts) for (const w of p.wall) if (w.kind === 'glass') w.pic = 'leaves'; f.parts[0].bare = true; f.parts[0].wall[0].color = '#1d1e20'; }
export const pictures = {
  /** Three panels of leaves, 3.3 m long, thick at the top and thinning out to white below; n tells one stretch from another. */
  leaves: (sh, n) => sh.put('leaves' + n, 1020, 510, (g, w, h) => {
    const r = dice(n + 3), k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#eef2da'); k.addColorStop(1, '#fbfcf4'); g.fillStyle = k; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1050; i++) { const y = h * r() ** (1.25 + n * .1), thin = y / h; if (r() < thin * .78) continue; g.globalAlpha = .62 + r() * .38; g.fillStyle = COLOURS[Math.min(COLOURS.length - 1, Math.floor(r() ** (n === 2 ? .8 : 1.5) * COLOURS.length))]; leaf(g, r() * w, y, 12 + r() * 14, r() * TAU); } g.globalAlpha = 1;
    g.fillStyle = '#20241f'; for (let i = 0; i <= 3; i++) g.fillRect(i * w / 3 - 3, 0, 6, h); g.fillRect(0, 0, w, 5); g.fillRect(0, h - 6, w, 6); }),
};
/** The giant name that runs over the leaves near both ends. */
export function add(k, S) {
  const P = S.parts[0], c = document.createElement('canvas'); c.width = 1024; c.height = 320; const g = c.getContext('2d'); g.font = `500 330px ${SANS}`; g.fillStyle = 'rgba(38,36,58,1)'; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillText('Liceu', 512, 285); const map = new k.THREE.CanvasTexture(c); map.colorSpace = k.THREE.NoColorSpace; map.anisotropy = 8; map.userData.own = true;
  S.floors.in(P.zone); S.room({ ...P.light, map }, s => s.along(P.way, () => { for (const q of P.strips) { if (!q.wall) continue; const x = (q.wall > 0 ? q.x1 : q.x0) - q.wall * .06; for (const z of [-P.half * .62, P.half * .74]) { const w = 4.6, h = 1.44, [p0, p1] = q.wall > 0 ? [[x, P.y + .52, z - w / 2], [x, P.y + .52, z + w / 2]] : [[x, P.y + .52, z + w / 2], [x, P.y + .52, z - w / 2]]; s.quad(p0, p1, [p1[0], p1[1] + h, p1[2]], [p0[0], p0[1] + h, p0[2]], 0, { k: 0, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); } } })); S.floors.in(null);
}
