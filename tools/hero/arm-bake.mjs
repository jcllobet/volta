import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { clamp, lerp, sstep, gau, noise, fbm } from './sdf.mjs'; import { V3 } from '../../src/hero/rig.js'; import { WRIST_RADII } from '../../src/hire/grip.js'; import { armSkin } from './wardrobe.mjs'; import { WR, EL, SH, path3, frame } from './reach.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), dir = path.join(ROOT, 'public/data'), sharp = (await import('sharp')).default, MU = 40, MV = 84, S = 512, TAU = Math.PI * 2;
const [width, depth] = WRIST_RADII.map(r => r * 100);
const UPPER = 29, LOWER = 25, FORE = Math.hypot(...V3.sub(EL, WR)), INSIDE = 1.9, FROM = .52;
/** From the hand's own section to that of an arm: a ring at s centimetres from the wrist, a round it. */
function ring(C, s, a) {
  const { p, X, Y } = frame(C, s), cos = Math.cos(a), sin = Math.sin(a);
  const r = 1 / Math.hypot(cos / width, sin / depth) + .032 * Math.tanh((s - 1.16) * 2);
  const far = clamp(s < FORE ? UPPER + LOWER - s / FORE * LOWER : UPPER * (1 - (s - FORE) / (C.len - FORE)), 3, UPPER + LOWER);
  const own = armSkin(far, a - INSIDE) * (far > UPPER ? 1 : lerp(1, 1.06, (UPPER - far) / UPPER));
  return V3.add(p, V3.add(X.map(x => x * cos), Y, sin), lerp(r, own, sstep(2.2, 12, s)));
}
const C = path3(WR, EL, SH), at = (P, u, v) => ring(P, lerp(FROM, P.len, v), u * TAU), normal = (P, u, v) => { const e = .004, du = V3.sub(at(P, u + e * 3, v), at(P, u - e * 3, v)), dv = V3.sub(at(P, u, Math.min(1, v + e)), at(P, u, Math.max(0, v - e))); const n = V3.norm(V3.cross(du, dv)), t = frame(P, 1).T; return V3.norm(V3.add(n, t, -V3.dot(n, t) * sstep(.061, .016, v))); };
const pos = [], nrm = [];
for (let i = 0; i <= MV; i++) for (let j = 0; j <= MU; j++) {
  const u = j / MU, v = i / MV;
  pos.push(...at(C, u, v)); nrm.push(...normal(C, u, v));
}
const LEN = C.len - FROM, cm = v => FROM + v * LEN, elbow = (u, v) => gau(cm(v) - FORE, 3.2) * sstep(1.7, 2.9, Math.abs(Math.atan2(Math.sin(u * TAU - INSIDE), Math.cos(u * TAU - INSIDE))));
const relief = (u, v) => { const s = cm(v), a = u * TAU, X = Math.cos(a) * 3.4, Y = Math.sin(a) * 3.4, f = Math.atan2(Math.sin(a - INSIDE), Math.cos(a - INSIDE)); return .02 * fbm(X * .8, Y * .8, s * .5, 3) + .0035 * noise(X * 6, Y * 6, s * 6) - .03 * gau(s - FORE + .6 + .1 * Math.sin(f * 3), .1) * sstep(1.1, .5, Math.abs(f)) - .02 * gau(s - FORE - .7, .1) * sstep(.9, .4, Math.abs(f)) + .03 * elbow(u, v) * noise(X * 1.2, Y * 1.2, s * 3.4); };
const col = Buffer.alloc(S * S * 3), aux = Buffer.alloc(S * S * 4 * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
  const u = (x + .5) / S, v = (y + .5) / S, s = cm(v), a = u * TAU, X = Math.cos(a) * 3.4, Y = Math.sin(a) * 3.4, r = 3.6, f = fbm(X * .45, Y * .45, s * .45, 4), g = noise(X * 2.6, Y * 2.6, s * 2.6), e = elbow(u, v), freckle = sstep(.62, .8, noise(X * 4.2, Y * 4.2, s * 4.2)); let c = [215, 162, 138].map((k, i) => k * (1 + .035 * f + .014 * g) * (1 - [.05, .16, .19][i] * e - [.03, .07, .09][i] * freckle)); c.forEach((k, i) => { col[(y * S + x) * 3 + i] = clamp(k, 0, 255); });
  const du = (relief(u + 1 / S, v) - relief(u - 1 / S, v)) / (2 / S * TAU * r), dv = (relief(u, v + 1 / S) - relief(u, v - 1 / S)) / (2 / S * LEN), l = Math.hypot(du, dv, 1), sheets = [-du / l * .5 + .5, -dv / l * .5 + .5, .9 - .1 * e, .5 + .06 * e]; sheets.forEach((k, i) => { aux[(y + (i >> 1) * S) * S * 2 + x + (i & 1) * S] = clamp(k, 0, 1) * 255; }); }
await sharp(col, { raw: { width: S, height: S, channels: 3 } }).webp({ quality: 86, effort: 6, smartSubsample: true }).toFile(dir + '/hero-arm.webp'); await sharp(aux, { raw: { width: S * 2, height: S * 2, channels: 1 } }).webp({ quality: 84, effort: 6 }).toFile(dir + '/hero-arm-n.webp');
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'); fs.writeFileSync(dir + '/hero-arm.json', JSON.stringify({ mu: MU, mv: MV, knit: '', pos: b64(new Int16Array(pos.map(v => Math.round(v * 200)))), nrm: b64(new Int8Array(nrm.map(v => Math.round(v * 127)))) }));
for (const n of fs.readdirSync(dir).filter(n => /^hero-arm/.test(n))) console.log(n, (fs.statSync(path.join(dir, n)).size / 1024).toFixed(0), 'KB');
