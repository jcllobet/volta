// Grass round the rider, as it is here in June: short tufts, half of them straw, daisies and fallen leaves within a few metres, an uneven fringe along every edge of every lawn, and dry patches, trodden lines and bare sauló painted into the lawns. Sauló, the yellow-brown crushed granite of every park in town, is painted over the gravel too.
import { hash } from '../data.js';
import { KERB } from '../ground.js'; import { G } from './mat.js';
import { Green, noise, TILE } from './grow.js';
import { WOODS_GROUND, woodUniforms, groundAt, GROUND } from './woods.js';
import { reachFrom } from '../sticky.js';
const STEP = .8, REACH = 15, RIM = 42; // one patch every STEP metres; how far the fringe along the edges reaches
const BLADE = (b, w, dry) => dry ? [.84 * (1 + w), .64 * (1 + w * .6), .52] : [.55 * (1 + w), .49 * (1 + w * .7), .4 * (1 + w * .5)];
// 0: mown; 1: with daisies; 2: with fallen leaves; 3: longer, in tussocks; 4: one metre of edge, x along it, -z over the path
function patch(v) {
  const b = new Green(301 + v);
  if (v === 4) { // the mower never quite reaches the edge: a ragged seam of slightly longer grass, broken by bare stretches. It must never read as a little hedge
    for (let i = 0; i < 72; i++) { const x = b.r(-.6, .6), t = noise(x * 5.3 + 9, 3, 5), in_ = b.r() ** 1.7 * .34, h = b.r(.022, .05) * (.7 + t * .9) * (b.r() < .06 ? 1.9 : 1), a = b.r(0, 6.283); b.card([x, -.008, -.03 + in_], [Math.cos(a) * .5, 1, Math.sin(a) * .35 - .25 * b.r()], [Math.cos(a), .2, Math.sin(a)], h, { tile: TILE.lawn, part: [0, .03, .5, .8], wide: b.r(1.1, 2), n: [Math.cos(a) * .1, 1, Math.sin(a) * .1], tint: BLADE(b, b.r(-.18, .18), b.r() < .5), sky: b.r(.7, 1), sway: .03, flutter: .3 }); }
    return b.done({ h: .12, girth: 0 });
  }
  // short and close: small tufts turned every way, none wide enough to read as a strip, in the colour of the painted lawn below
  const n = v === 3 ? 70 : 84; for (let i = 0; i < n; i++) { const a = b.r(0, 6.283), h = v === 3 ? b.r(.045, .1) : b.r(.022, .05); b.card([b.r(-.5, .5), -.008, b.r(-.5, .5)], [b.r(-.45, .45), 1, b.r(-.45, .45)], [Math.cos(a), .2, Math.sin(a)], h, { tile: TILE.lawn, part: [0, .03, .5, .8], wide: v === 3 ? b.r(.8, 1.3) : b.r(1.2, 2), n: [Math.cos(a) * .12, 1, Math.sin(a) * .12], tint: BLADE(b, b.r(-.2, .2), b.r() < .45), sky: b.r(.6, 1), sway: .03, flutter: .3 }); }
  if (v === 1) for (let i = 0; i < 4; i++) { const x = b.r(-.45, .45), z = b.r(-.45, .45); b.litter(x, .035 + b.r() * .015, z, b.r(.017, .024), 6, [1.05, 1.05, 1]); }
  if (v === 2) for (let i = 0; i < 3; i++) b.litter(b.r(-.45, .45), .03 + b.r() * .012, b.r(-.45, .45), b.r(.06, .11), i * 2, [[.4, .41, .35], [.5, .52, .38], [.36, .36, .32]][i]); // summer: a few dry leaves, not a carpet
  return b.done({ h: .1, girth: 0 });
}
export class Lawn {
  constructor(streets, copies) { this.s = streets; this.kinds = [0, 1, 2, 3, 4].map(v => copies(patch(v), [1100, 500, 300, 500, 420][v], 'lawn' + v)); this.last = null; this.parts = new Map(); this.paint(); }
  /** Every outer edge of every lawn in a cell, from the shapes themselves: one place for a fringe about each metre. */
  *add(c) {
    const { tiles, tile: T } = this.s.g, seen = new Map(), A = [], C = 12, cells = new Map();
    for (const [tx, tz] of c.pack.head.tiles) { yield; const t = tiles.get(tx + ',' + tz), { V, I } = t, [vo, , io, n] = t.layers[2]; if (!n) continue; seen.clear(); for (let i = io; i < io + n; i += 3) for (let k = 0; k < 3; k++) { const p = I[i + k], q = I[i + (k + 1) % 3], key = p < q ? p * 65536 + q : q * 65536 + p; seen.set(key, seen.has(key) ? -1 : (i - io + k)); }
      const X = i => (V[(vo + i) * 2] - 2000) / 100, Z = i => (V[(vo + i) * 2 + 1] - 2000) / 100, rim = v => v < .06 || v > T - .06, ox = t.tx * T, oz = t.tz * T;
      for (const e of seen.values()) { if (e < 0) continue; const k = e % 3, i = io + e - k, p = I[i + k], q = I[i + (k + 1) % 3], r = I[i + (k + 2) % 3], x = X(p), z = Z(p), x2 = X(q), z2 = Z(q); if ((rim(x) && Math.abs(x - x2) < .05) || (rim(z) && Math.abs(z - z2) < .05)) continue; const L = Math.hypot(x2 - x, z2 - z); if (L < .12) continue; const dx = (x2 - x) / L, dz = (z2 - z) / L; let nx = -dz, nz = dx; if ((X(r) - x) * nx + (Z(r) - z) * nz < 0) { nx = -nx; nz = -nz; } const m = Math.max(1, Math.round(L)), yaw = Math.atan2(-nx, nz); for (let j = 0; j < m; j++) { const u = (j + .5) / m * L; A.push(x + dx * u + ox, z + dz * u + oz, yaw, L / m); } } }
    // sorted by square of 12 m, all in one plain list
    yield; if (!A.length) return; const n = A.length / 4, K = new Int32Array(n), P = new Uint16Array(n * 4); for (let i = 0; i < n; i++) { const k = K[i] = (Math.floor(A[i * 4] / C) + 2048) * 4096 + Math.floor(A[i * 4 + 1] / C) + 2048, c = cells.get(k); if (c) c[1]++; else cells.set(k, [0, 1, 0]); } let at = 0; for (const c of cells.values()) { c[0] = at; at += c[1]; } for (let i = 0; i < n; i++) { const c = cells.get(K[i]), q = c[0] + c[2]++; const X = A[i * 4] / C, Z = A[i * 4 + 1] / C; P[q * 4] = (X - Math.floor(X)) * 65535; P[q * 4 + 1] = (Z - Math.floor(Z)) * 65535; P[q * 4 + 2] = ((A[i * 4 + 2] / 6.283185307 + 1) % 1) * 65535; P[q * 4 + 3] = Math.min(65535, A[i * 4 + 3] * 20000); } this.parts.set(c, { P, cells }); this.last = null;
  }
  *remove(c) { this.parts.delete(c); this.last = null; }
  /** The places for a fringe within r metres, nearest first. */
  rim(x, z, r) { const L = [], C = 12; for (const [q, { P, cells }] of this.parts) if (Math.abs(q.x - x) < 330 && Math.abs(q.z - z) < 330) for (let i = Math.floor((x - r) / C); i <= (x + r) / C; i++) for (let j = Math.floor((z - r) / C); j <= (z + r) / C; j++) { const c = cells.get((i + 2048) * 4096 + j + 2048); if (c) for (let q = c[0]; q < c[0] + c[1]; q++) { const X = (i + P[q * 4] / 65535) * C, Z = (j + P[q * 4 + 1] / 65535) * C, d = Math.hypot(X - x, Z - z); if (d < r) { const h = hash(Math.round(X * 9), Math.round(Z * 9)), t = noise(X * .23, 2, Z * .23) * .55 + noise(X * .9, 7, Z * .9) * .45; if (t > .36) L.push({ x: X, z: Z, y: KERB + .012, yaw: P[q * 4 + 2] / 65535 * 6.283185307, sx: P[q * 4 + 3] / 20000, sy: .35 + (t - .36) * 1.9, tint: .3 + noise(X * .3, 4, Z * .3) * .5, phase: h, d }); } } } return L.sort((a, b) => a.d - b.d); }
  update(x, z, rise = 0) {
    const i0 = Math.round(x / 2), j0 = Math.round(z / 2); if (this.last && this.last[0] === i0 && this.last[1] === j0 && Math.abs(this.last[2] - rise) < 1.5) return;
    this.last = [i0, j0, rise]; for (const k of this.kinds) k.begin();
    { const n = Math.ceil(reachFrom(REACH, rise) / STEP), ci = Math.round(x / STEP), cj = Math.round(z / STEP), o = { y: KERB + .015, sx: 1, sy: 1 }; if (n) for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) { if (Math.hypot(i - ci, j - cj) > n) continue; const a = hash(i, j), b = hash(j + 7, i), px = (i + a - .5) * STEP, pz = (j + b - .5) * STEP; if (this.s.surface(px, pz) !== 2 || this.s.surface(px + .7, pz + .7) !== 2 || this.s.surface(px - .7, pz + .7) !== 2 || this.s.surface(px - .7, pz - .7) !== 2 || this.s.surface(px + .7, pz - .7) !== 2) continue; const g = noise(px * .16, 1, pz * .16), v = g > .68 ? 1 : g < .27 ? 2 : a > .3 && noise(px * .5, 6, pz * .5) > .62 ? 3 : 0;
      o.x = px; o.z = pz; o.yaw = b * 6.283; o.tint = .3 + noise(px * .3, 4, pz * .3) * .5; o.phase = a; o.sx = 1 + a * .25; this.kinds[v].add(o, 0, REACH - .5); }
      const R = G.uFull.value ? RIM : RIM * .35; if (rise < R) for (const o of this.rim(x, z, R)) if (!this.kinds[4].add(o, 0, R)) break; }
    for (const k of this.kinds) k.end();
  }
  /** Adds dry patches, trodden lines and bare sauló to the lawn material that ground.js made, and turns its gravel into sauló, without touching ground.js. */
  paint() {
    const [, , grass, gravel] = this.s.g.mats, by = { grass, gravel };
    const add = (m, name, code) => { if (!m || m.userData.lawn) return; m.userData.lawn = 1; const was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (s, r) => { was.call(m, s, r); if (!/tNoise/.test(s.fragmentShader) || !/varying vec2 vW/.test(s.fragmentShader)) return; Object.assign(s.uniforms, woodUniforms); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + WOODS_GROUND).replace('#include <color_fragment>', `#include <color_fragment>
      { float far = length(vViewPosition), g1 = texture2D(tNoise, vW / 37.).r, g2 = texture2D(tNoise, vW / 9.1).g, g3 = texture2D(tNoise, vW / 2.3).r, g4 = texture2D(tNoise, vW / 171.).g, g5 = texture2D(tNoise, vW.yx / .77).r, g6 = texture2D(tNoise, vW.yx / 113.).r; vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)); vec3 saulo = vec3(.485, .36, .205) * (.72 + g5 * .28 + g3 * .22 + (g2 - .5) * .16);
        vec4 wood = groundOf(vW + (vec2(g3, g5) - .5) * 5.); float woods = min(1., dot(wood, vec4(1.))); vec3 litter = mix(vec3(.105, .07, .038), vec3(.2, .135, .07), g5 * .6 + g3 * .4) * (.7 + .6 * g2), dry = mix(vec3(.17, .14, .072), vec3(.105, .105, .05), smoothstep(.35, .7, g2 * .6 + g3 * .4)) * (.7 + .6 * g5); // pine needles and dead leaves; straw and thyme
        litter *= mix(.62, .4, smoothstep(40., 90., far)); /* there the crowns throw no shadow any more */ float steep = 1. - normalize((vec4(normalize(vNormal), 0.) * viewMatrix).xyz).y; vec3 rock = mix(vec3(.082, .078, .072), vec3(.17, .16, .145), g3 * .6 + g5 * .4) * (.75 + .5 * g2), soil = mix(mix(vec3(.085, .058, .036), vec3(.15, .108, .07), g3 * .5 + g5 * .5), rock, smoothstep(.10, .24, steep + (g2 - .5) * .22)); dry = mix(dry * .5, soil, smoothstep(.42, .62, g3 * .55 + g2 * .45)); // brown earth, and grey rock where it is steep
        ${code}
        diffuseColor.rgb = c; }`).replace('#include <metalnessmap_fragment>', 'roughnessFactor = max(roughnessFactor, .92); // wet grass goes darker, it never turns into a grey mirror\n#include <metalnessmap_fragment>'); }; m.customProgramCacheKey = () => key() + name; m.needsUpdate = true; };
    const GREENED = `{ vec3 green = mix(vec3(.085, .11, .038), vec3(.175, .17, .075), smoothstep(.3, .7, g1 * .5 + g2 * .3 + g3 * .2)) * (.75 + .5 * g5); c = mix(c, green, wood.z * .9); c = mix(c, litter * 1.15, wood.x * .94); c = mix(c, dry, wood.y * .94); c = mix(c, mix(soil, dry, g2 * .4), wood.w); }`; // the map calls much of Montjuic gravel; from the air it is lawn and garden
    add(by.grass, 'dry5', `c = mix(vec3(l), c, .8) * vec3(1.26, 1.1, .72) * 1.34; vec3 lawn0 = c; c *= (.62 + .76 * g3) * mix(1., .55 + .9 * g5, smoothstep(2., 9., far)); // tufts and hollows: without them a lawn is a carpet
        c = mix(c, c * vec3(.68, .9, .8), smoothstep(.56, .68, g2) * .6); // where a sprinkler reaches
        c = mix(c, l * vec3(2.25, 1.72, .84), smoothstep(.36, .68, g1 * .45 + (1. - g2) * .35 + g3 * .2) * .68); // dry
        float track = 1. - smoothstep(.008, .026 + g3 * .016, abs(g6 - .5)), worn = max(smoothstep(.56, .66, g1 * .5 + g2 * .28 + g3 * .14 + g5 * .08), track * smoothstep(.3, .6, g2 * .5 + g5 * .3 + g3 * .3)); // where people cut the corner
        c = mix(c, saulo * .92, worn * .85 * (.6 + .6 * g5)); c = mix(c, lawn0 * vec3(.62, .72, .62) * (.8 + .4 * g3), wood.z * .7); c = mix(c, litter, wood.x); c = mix(c, dry, wood.y); c = mix(c, mix(soil, dry, g2 * .4), wood.w); c *= mix(1., 1.38, uWet);`);
    add(by.gravel, 'saulo5', `float grain = clamp(l * 3.2, .55, 1.4); c = saulo * mix(grain, 1., smoothstep(4., 30., far)) * (.9 + .2 * g1);
        c = mix(c, c * vec3(.8, .77, .74), smoothstep(.58, .7, g2 * .6 + g3 * .4) * .5); // raked, damp, or trodden hard
        ${GREENED}`);
  }
}
