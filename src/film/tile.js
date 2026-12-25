// PROTOTYPE: the panot of the logo (after src/cover/cover.js), its letters, and how both are laid in stone or on the screen.
import { clamp, lerp, hash } from '../data.js';
/** The letters of VOLTA in a box 100 high: [x, path]; the O, a tile of 100, stands at OAT. */
export const LETTERS = [[0, 'M0 0H33L53 61 73 0H106L74 90 64 100H42L32 90Z', 106], [219.2, 'M0 0H32V70H76V100H10L0 90Z', 76], [296.1, 'M0 0H88V30H60V100H28V30H0Z', 88], [368.1, 'M42 0H64L74 10 106 100H73L68 83H38L33 100H0L32 10ZM45.500 58H60.500L53 32Z', 106]], OAT = 112.6, WIDE = 474.1;
const cap = v => clamp(v, 0, 1), groove = (x, y) => { const r = Math.hypot(x, y), c = Math.abs(r - 32.4); return r > 32.4 ? Math.min(c, Math.abs(Math.hypot(Math.abs(x) - 32.5, Math.abs(y) - 32.5) - 29.3)) : c; };
export const petal = (x, y) => Math.hypot(x, y) < 32.4 ? 1 : cap((37.3 - Math.hypot(Math.abs(x) - 32.5, Math.abs(y) - 32.5)) / 2);
/** How deep the groove is (0 to 1) and how high the stone stands at a place of the tile, millimetres from its middle. */
export function relief(x, y, seed = 0) { const k = cap(1 - groove(x * .86, y * .86) / 8.3), e = 100 - Math.max(Math.abs(x), Math.abs(y)); return [k, -(k * .72 + k * k * .28) * 4.6 - 3.4 * cap(1 - (e - .7) / 5) ** 1.6 + (hash(Math.round(x * 2) + 400, Math.round(y * 2) + seed * 91) - .5) * .16]; }
/** The red tile as it stands in the logo, lit from above left. */
export function badge(n) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), I = g.createImageData(n, n), H = new Float32Array((n + 1) ** 2), G = new Float32Array((n + 1) ** 2); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) [G[j * (n + 1) + i], H[j * (n + 1) + i]] = relief((i + .5) / n * 200 - 100, (j + .5) / n * 200 - 100);
  const s = n / 200 * 1.2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const z = j * (n + 1) + i, dx = (H[z + 1] - H[z]) * s, dy = (H[z + n + 1] - H[z]) * s, lit = cap((dx * .6 + dy * .52 + .6) / Math.hypot(dx, dy, 1)), b = (.4 + lit * 1.08) * (1 - .22 * G[z]), on = petal(((i + .5) / n * 200 - 100) * .86, ((j + .5) / n * 200 - 100) * .86), t = (j * n + i) * 4; I.data[t] = lerp(205 * b, 241 * b, on); I.data[t + 1] = lerp(204 * b, 40 * b, on); I.data[t + 2] = lerp(197 * b, 38 * b, on); I.data[t + 3] = 255; } g.putImageData(I, 0, 0); return c;
}
/** Draws the logo, h pixels high, its middle at x, its top at y. */
export function logo(g, x, y, h) { const k = h / 100; g.save(); g.translate(x - WIDE * k / 2, y); g.shadowColor = 'rgba(4, 7, 20, .55)'; g.shadowBlur = h * .10; g.shadowOffsetY = h * .03; for (const [a, d] of LETTERS) { const p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix([k, 0, 0, k, a * k, 0])); g.fillStyle = '#fff'; g.fill(p, 'evenodd'); } g.drawImage(badge(Math.round(h * 1.0)), OAT * k, 0, h, h); g.restore(); }
