import * as THREE from 'three';
import { U } from './data.js';
import { materials, contact } from './kit.js'; import { HERO } from './hero.js';
import { based } from './land.js'; import { STIR, DYE, texture, handSkin, OCCLUDE } from './hero/skin.js'; import { image, relief, buf } from './hero/clothes.js'; import { DROPS } from './hero/wet.js';
import { onBar, palm, wrist, wristFrame, brakePose } from './hero/grasp.js';
import { reach, bendArm } from './hero/reach.js';
const attr = (a, n, norm = false) => new THREE.BufferAttribute(a, n, norm);
const V3 = (...a) => new THREE.Vector3(...a), UP = V3(0, 1, 0), ease = t => THREE.MathUtils.smoothstep(t, 0, 1);
const origin = V3(.3285, 1.1465, -.0475), fore = V3(.374, 1.22, .186).sub(origin).normalize();
const lateral = V3(1, 0, 0).projectOnPlane(fore).normalize();
const fitted = wristFrame.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lateral, fore.clone().cross(lateral), fore)).invert());
/** The sleeve and the knitted cuff: at the wrist they go with the hand, towards the shoulder they come back to where they were. */
function relay(f, sleeve) {
  const { mu, mv } = f, w = mu + 1;
  const P = Float32Array.from(new Int16Array(buf(f.pos))), N = Float32Array.from(new Int8Array(buf(f.nrm)));
  const B = f.by && Float32Array.from(new Int8Array(buf(f.by)));
  const K = Float32Array.from(new Int16Array(buf(f.knit))), v = V3(), R = new THREE.Quaternion(), identity = new THREE.Quaternion();
  const target = V3(), cuff = V3(), up = fore.clone().cross(lateral), centre = V3();
  for (let i = 0; i <= mv; i++) {
    const t = i / mv, free = ease((t - .08) / .58), fold = ease((t - .065) / .18);
    const band = K.length ? 1 - ease((i - 3) / 9) : 0;
    R.copy(fitted).slerp(identity, free);
    target.lerpVectors(wrist, origin, free);
    const under = sleeve ? ease((t - .43) / .19) : 0;
    centre.setScalar(0);
    if (K.length || under) {
      for (let j = 0; j < mu; j++) centre.add(v.fromArray(sleeve ?? B, (i * w + j) * 3));
      centre.multiplyScalar(1 / mu);
    }
    for (let j = i * w * 3; j < (i + 1) * w * 3; j += 3) {
      v.fromArray(P, j).multiplyScalar(1 / 2e4).sub(origin);
      if (band) {
        const a = (j / 3 % w) * Math.PI * 2 / mu, fullness = ease((i - 1) / 6);
        const width = .035 + .004 * fullness, depth = .029 + .009 * fullness;
        cuff.copy(lateral).multiplyScalar(width * Math.cos(a)).addScaledVector(up, depth * Math.sin(a));
        v.lerp(cuff.addScaledVector(fore, v.dot(fore)), band * .93);
        cuff.copy(lateral).multiplyScalar(Math.cos(a) / width).addScaledVector(up, Math.sin(a) / depth).setLength(127);
      }
      v.applyQuaternion(R).add(target).multiplyScalar(2e4);
      if (under) v.lerp(cuff.fromArray(sleeve, j).lerp(centre, .21), under);
      v.toArray(P, j);
      v.fromArray(N, j).lerp(cuff, band * .8).applyQuaternion(R).toArray(N, j);
      if (K.length) v.fromArray(B, j).sub(centre).applyQuaternion(R).multiplyScalar(fold * .65).toArray(B, j);
    }
  }
  for (let i = 0; i < K.length; i += 3) v.fromArray(K, i).applyQuaternion(wristFrame).addScaledVector(wrist, 2e4).toArray(K, i);
  return { P, N, B, K };
}
/** Both hands, in the frame of the handlebars. Empty until load() */
export const hands = () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), materials().flesh); m.castShadow = m.receiveShadow = true; m.visible = true; return m; };
const CLOTHS = { jacket: 0, jumper: 1, stripes: 2, raincoat: 3, tee: 4 }, uCloth = { value: 0 };
/** Two sleeves in the frame of the bike. The mesh has `turn`, the matrix of the bars, and `fold` (left, right: -1 arm stretched .. 1 drawn in), to be set every frame. wear(top) shows the sleeves of a top; what it needs has to be there already: fetch(top) brings it and gives back the new meshes, for whoever makes them ready. leftOut(true) draws the right arm only. */
export function sleeves() {
  const q = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial()); q.turn = new THREE.Matrix4(); q.fold = new THREE.Vector2(); q.reach = reach(); q.castShadow = false; q.receiveShadow = true; q.frustumCulled = false; q.top = 'jacket';
  q.wear = top => { q.top = top; const bare = top === 'tee'; uCloth.value = CLOTHS[top] ?? 0; STIR.uBare.value = bare && q.bare ? 1 : 0; for (const m of q.bare || []) m.visible = bare; if (q.shapes) for (const [m, S] of q.shapes) m.geometry = S[+(top === 'jumper' || top === 'stripes')]; };
  q.fetch = async top => top !== 'tee' || q.bare ? [] : (q.arm ??= bareArms(q).catch(e => { q.arm = null; throw e; }));
  q.leftOut = on => { for (const m of [q, ...q.children]) { const g = m.geometry, n = g.index?.count / 2; g.setDrawRange(on && n ? n : 0, on && n ? n : Infinity); } }; return q;
}
const get = async n => { const r = await fetch(`./data/hero-${n}.json`); if (!r.ok) throw new Error('hero-' + n + ' ' + r.status); return r.json(); };
/** Fills both meshes. top: what the rider wears at first. */
export async function load(H, S, top = 'jacket') {
  const rude = Promise.all([get('rude'), image('./data/hero-rude.webp'), relief('./data/hero-rude-n.webp')]); rude.catch(() => {});
  const [g, gc, gn, s, sc, sn] = await Promise.all([get('grip'), image('./data/hero-grip.webp'), relief('./data/hero-grip-n.webp'), get('sleeve'), image('./data/hero-sleeve.webp'), relief('./data/hero-sleeve-n.webp')]); H.geometry = handGeo(g); H.updateMorphTargets(); H.material = handSkin(texture(gc, true), gn); const t = texture(sc, true), y = sn; t.wrapS = y.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; const laid = relay(s); S.shirt = laid.P; S.shapes = [[S, [false, true].map(t => sleeveGeo(s, [-1, 1], laid, t))]]; S.material = wool(t, y, S); S.hands = H;
  H.rude = await rude.then(([f, c, n]) => rudeArm(f, handSkin(texture(c, true), n), s, t, y, S)).catch(e => { console.error('rude', e); return null; });
  await S.fetch(top); S.wear(top);
}
/** Arms without sleeves: over the bars, and the raised one. They come only when somebody puts on a T-shirt. */
async function bareArms(S) {
  const [f, c, n] = await Promise.all([get('arm'), image('./data/hero-arm.webp'), relief('./data/hero-arm-n.webp')]), map = texture(c, true); map.wrapS = n.wrapS = THREE.RepeatWrapping; const put = (to, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; m.layers = S.layers; to.add(m); return m; };
  S.bare = [put(S, armGeo(f, [-1, 1], relay(f, S.shirt)), handSkin(map, n, S))]; const R = S.hands.rude; if (R) { const m = put(R, armGeo(f, [-1], upright(f, '')).rotateX(Math.PI / 2), based(handSkin(map, n, { turn: new THREE.Matrix4(), fold: new THREE.Vector2() }))); m.geometry.translate(0, STREET, 0); m.position.y = -STREET; S.bare.push(m); } S.shirt = null; S.wear(S.top); return S.bare;
}
/** The middle of her left fist on the grip, in the frame of the handlebars. */
export const GRASP = palm.clone().setX(-palm.x);
const STREET = 1.55; // src/land.js takes the middle of a lifted thing for the height of the street
/** Her left arm by itself with the middle finger up, for src/play/salute.js: metres from the knuckles, x to the right, y up, z towards her eyes. The hand is tools/hero/rude.mjs, the sleeve the same cloth as on the bar. */
function rudeArm(f, skin, s, map, normalMap, on) {
  const g = new THREE.BufferGeometry(), S = { turn: new THREE.Matrix4(), fold: new THREE.Vector2() }; g.setAttribute('position', attr(Float32Array.from(new Int16Array(buf(f.pos)), v => v * 1e-5), 3)); g.setAttribute('normal', attr(new Int8Array(buf(f.nrm)), 3, true)); g.setAttribute('uv', attr(new Uint16Array(buf(f.uv)), 2, true)); g.setAttribute('thin', attr(new Uint8Array(buf(f.thin)), 1, true)); g.setIndex(attr(new Uint16Array(buf(f.ix)), 1));
  const o = new THREE.Group(), laid = upright(s, f.cuff), two = [false, true].map(t => sleeveGeo(s, [-1], laid, t).rotateX(Math.PI / 2).translate(0, STREET, 0)), sleeve = new THREE.Mesh(two[0], based(wool(map, normalMap, S))); g.translate(0, STREET, 0); on.shapes.push([sleeve, two]); o.add(new THREE.Mesh(g, based(skin)), sleeve); for (const m of o.children) { m.position.y = -STREET; m.frustumCulled = false; m.receiveShadow = true; } return o;
}
/** Sleeve and cuff off the bar and along a forearm that hangs from the raised wrist: away from the hand, then outwards and towards her. Every ring of the cloth keeps its folds. */
const OLD_WRIST = [.3285, 1.1443], BELOW = .164 /* how much farther from the knuckles than from the middle of the bar */, ELBOW = [.34, .3], SLIM = .87 /* this wrist to the one on the bar */;
function upright(f, cuff) {
  const { mu, mv } = f, w = mu + 1, P = Float32Array.from(new Int16Array(buf(f.pos))), N = Float32Array.from(new Int8Array(buf(f.nrm))), K = Float32Array.from(new Int16Array(buf(cuff))), v = V3(), C = [], S = [], put = (A, i, k) => A.set([v.x * k, v.y * k, v.z * k], i * 3), frame = d => { const x = V3().crossVectors(UP, d).normalize(); return new THREE.Matrix4().makeBasis(x, V3().crossVectors(d, x), d); };
  for (let i = 0; i <= mv; i++) { const c = V3(); for (let j = 0; j < mu; j++) c.add(v.fromArray(P, (i * w + j) * 3)); C.push(c.multiplyScalar(1 / mu / 2e4)); }
  for (let i = 0; i <= mv; i++) { const n = Math.min(12, i, mv - i), c = V3(); for (let j = i - n; j <= i + n; j++) c.add(C[j]); S.push(c.multiplyScalar(1 / (2 * n + 1))); }
  const at = V3(S[0].x - OLD_WRIST[0], S[0].y - OLD_WRIST[1], S[0].z + BELOW); let gone = 0;
  for (let i = 0; i <= mv; i++) { const from = S[Math.min(mv, i + 4)].clone().sub(S[Math.max(0, i - 4)]).normalize(), b = ease((gone - .02) / .16), to = V3(ELBOW[0] * b, ELBOW[1] * b, 1).normalize(); if (i) { const l = S[i].distanceTo(S[i - 1]); gone += l; at.addScaledVector(to, l); } const R = frame(to).multiply(frame(from.lerp(V3(0, 0, 1), 1 - ease(i / 10)).normalize()).transpose()); for (let j = i * w; j < (i + 1) * w; j++) { v.fromArray(P, j * 3).multiplyScalar(1 / 2e4).sub(S[i]).multiplyScalar(SLIM + (1 - SLIM) * ease(i / mv * 2)).applyMatrix4(R).add(at); put(P, j, 2e4); v.fromArray(N, j * 3).applyMatrix4(R); put(N, j, 1); } }
  for (let i = 0; i < K.length; i += 3) { const [x, y, z] = K.subarray(i, i + 3); K.set([-x, z, -y], i); } return { P, N, B: new Float32Array(P.length), K };
}
function handGeo(f) {
  const n = f.v, p = new Int16Array(buf(f.pos)), m = new Int8Array(buf(f.nrm)), u = new Uint16Array(buf(f.uv)), t = new Uint8Array(buf(f.thin)), ix = new Uint16Array(buf(f.ix)), P = new Float32Array(n * 6), N = new Int8Array(n * 6), a = V3(), d = V3(), W = new Uint16Array(n * 4), T = new Uint8Array(n * 2), C = new Uint8Array(n * 2), I = new Uint16Array(ix.length * 2);
  const pull = new Float32Array(P.length), flex = new Int8Array(N.length), local = V3(), axis = V3(0, 0, 1).applyQuaternion(wristFrame);
  const pair = (v, array, i) => {
    v.toArray(array, i * 3);
    v.toArray(array, (i + n) * 3);
    array[(i + n) * 3] *= -1;
  };
  for (let i = 0; i < n; i++) {
    local.fromArray(p, i * 3).multiplyScalar(1e-5);
    a.copy(local).applyQuaternion(onBar).add(palm);
    d.fromArray(m, i * 3).applyQuaternion(onBar).normalize();
    C[i] = C[n + i] = 255 * ease((a.dot(axis) - wrist.dot(axis) + .022) / .035);
    pair(a, P, i);
    pair(d.multiplyScalar(127).round(), N, i);
    brakePose(a, d.normalize(), local);
    pair(a, pull, i);
    pair(d.multiplyScalar(127).round(), flex, i);
  }
  W.set(u); W.set(u, n * 2); T.set(t); T.set(t, n); I.set(ix);
  for (let i = 0; i < ix.length; i += 3) {
    const q = ix.length + i;
    I[q] = ix[i] + n; I[q + 1] = ix[i + 2] + n; I[q + 2] = ix[i + 1] + n;
  }
  const g = new THREE.BufferGeometry();
  g.morphAttributes.position = [attr(pull, 3)];
  g.morphAttributes.normal = [attr(flex, 3, true)];
  g.setAttribute('position', attr(P, 3)); g.setAttribute('normal', attr(N, 3, true)); g.setAttribute('uv', attr(W, 2, true)); g.setAttribute('thin', attr(T, 1, true)); g.setAttribute('cuff', attr(C, 1, true)); g.setIndex(attr(I, 1)); return g;
}
/** The bare arm: rings from inside the hand to the shoulder, where the T-shirt begins. */
function armGeo(f, arms, { P: p, N: m }) {
  const { mu, mv } = f, w = mu + 1, n = p.length / 3, k = arms.length, P = new Float32Array(n * 3 * k), N = new Float32Array(n * 3 * k), T = new Float32Array(n * 2 * k), H = new Float32Array(n * k), W = new Float32Array(n * 2 * k), I = [];
  arms.forEach((s, e) => { const o = e * n; for (let q = 0; q < n; q++) { const v = Math.floor(q / w) / mv; for (let c = 0; c < 3; c++) { const x = c ? 1 : s, at = (o + q) * 3 + c; P[at] = p[q * 3 + c] / 2e4 * x - (c === 1 ? low(v) : 0); N[at] = m[q * 3 + c] / 127 * x; } T.set([q % w / mu, v], (o + q) * 2); H[o + q] = 1 - ease((v - .026) / .19); W[(o + q) * 2 + 1] = s; } for (let i = 0; i < mv; i++) for (let j = 0; j < mu; j++) { const q = o + i * w + j, r = q + w; s < 0 ? I.push(q, r, q + 1, q + 1, r, r + 1) : I.push(q, q + 1, r, q + 1, r + 1, r); } });
  const g = new THREE.BufferGeometry(); for (const [name, a, c] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['what', W, 2], ['aH', H, 1]]) g.setAttribute(name, attr(a, c)); g.setAttribute('thin', attr(new Uint8Array(n * k), 1, true)); g.setIndex(I); return g;
}
/** aH: how far a point follows the bars. by: where it goes when the arm is drawn in. what: x 0 cloth, 1 lining, 2 the knitted cuff under it; y which arm */
const OVER = 12, low = t => .1 * Math.max(0, (t - .42) / .58) ** 1.6;
/** tight: the last centimetres close round the wrist, for a knitted sleeve that ends in its cuff. */
function sleeveGeo(f, arms, laid, tight) {
  const { mu, mv } = f, { P: p, N: m, B: b, K: knit } = laid, P = [], N = [], T = [], H = [], B = [], K = [], I = [], w = mu + 1, V = new THREE.Vector3();
  for (const s of arms) {
    const grid = (rows, a) => { for (let i = 0; i < rows - 1; i++) for (let j = 0; j < a - 1; j++) { const q = base + i * a + j, r = q + a; s < 0 ? I.push(q, r, q + 1, q + 1, r, r + 1) : I.push(q, q + 1, r, q + 1, r + 1, r); } }; let base = P.length / 3;
    const c = [0, 0, 0]; for (let j = 0; j < mu; j++) for (let k = 0; k < 3; k++) c[k] += p[j * 3 + k] / 2e4 / mu; const mids = []; if (tight) for (let i = 0; i < 12; i++) mids.push([0, 1, 2].map(k => { let a = 0; for (let j = 0; j < mu; j++) a += p[(i * w + j) * 3 + k] / 2e4 / mu; return a; })); const put = (i, j, sh, dz, what) => { const q = (i * w + j) * 3, h = mids[i] ? .2 * (1 - ease(i / 11)) : 0; for (let k = 0; k < 3; k++) { let v = p[q + k] / 2e4; if (h) v += (mids[i][k] - v) * h; const x = v + (c[k] - v) * sh + (k === 2 ? dz : k === 1 ? dz * .3 : 0); P.push(k ? x : x * s); N.push(m[q + k] / 127 * (k ? 1 : s) * (what ? -1 : 1)); B.push(b[q + k] / 2500 * (k ? 1 : s)); } T.push(j / mu, i / mv); H.push(1 - ease((i / mv - .04) / .18)); K.push(what, s); };
    for (const [sh, dz] of [[.31, .018], [.16, .002]]) for (let j = 0; j < w; j++) put(0, j, sh, dz, 1); for (let j = 0; j < w; j++) put(0, j, .05, -.0012, 0); for (let i = 0; i <= mv; i++) for (let j = 0; j < w; j++) put(i, j, 0, 0, 0);
    // her own eye sits just over the shoulder: that end is let down a little, and the cloth goes on over the shoulder and down her back, or the sleeve would be an open tube
    for (let i = 0; i <= mv; i++) for (let j = 0; j < w; j++) P[(base + (i + 3) * w + j) * 3 + 1] -= low(i / mv);
    { const e = new THREE.Vector3(), d = new THREE.Vector3(), q = (mv - 6) * w, v = new THREE.Vector3(), at = r => [0, 1, 2].map(k => { let a = 0; for (let i = 0; i < mu; i++) a += p[(r + i) * 3 + k] / 2e4 / mu; return a; }); e.fromArray(at(mv * w)); d.fromArray(at(q)); e.y -= low(1); d.y -= low(1 - 6 / mv); d.subVectors(e, d).normalize();
      const path = new THREE.CubicBezierCurve3(e, e.clone().addScaledVector(d, .06), new THREE.Vector3(-.05, -.015, .13).add(e), new THREE.Vector3(-.1, -.16, .17).add(e)), R = new THREE.Quaternion(), tan = new THREE.Vector3();
      for (let n = 1; n <= OVER; n++) { const u = n / OVER, c = path.getPoint(u); path.getTangent(u, tan); R.setFromUnitVectors(d, tan); const wide = (1 + .16 * Math.sin(Math.min(1, u * 1.5) * Math.PI)) * (n === OVER ? .05 : 1); for (let j = 0; j < w; j++) { const o = P.length, r = (mv * w + j) * 3; put(mv, j, 0, 0, 0); v.set(p[r] / 2e4 - e.x, p[r + 1] / 2e4 - low(1) - e.y, p[r + 2] / 2e4 - e.z).applyQuaternion(R).multiplyScalar(wide).add(c); P[o] = v.x * s; P[o + 1] = v.y; P[o + 2] = v.z; v.set(m[r], m[r + 1], m[r + 2]).normalize().applyQuaternion(R); N[o] = v.x * s; N[o + 1] = v.y; N[o + 2] = v.z; T[T.length - 1] = 1 - u * .42; } } } grid(mv + 4 + OVER, w);
    // the ribbed cuff of her jumper, close round the wrist
    base = P.length / 3;
    const ka = 48, nr = knit.length / 3 / ka + 1, na = ka * 4 + 1;
    const frame = arms.length === 2 ? wristFrame : new THREE.Quaternion();
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) {
      const row = Math.max(0, i - 1) * ka, col = Math.floor(j / 4) % ka, t = j / 4 % 1;
      const g = k => (knit[(row + col) * 3 + k] * (1 - t) + knit[(row + (col + 1) % ka) * 3 + k] * t) / 2e4;
      const a = j / (na - 1) * Math.PI * 2, w = (i ? .0005 * Math.cos(a * ka) : -.0022) - Math.max(0, i - 6) * .0011;
      const c = Math.cos(a), d = Math.sin(a), e = Math.sin(a * ka) * .55;
      V.set(c, d, 0).applyQuaternion(frame).multiplyScalar(w);
      P.push((g(0) + V.x) * s, g(1) + V.y, g(2) + V.z);
      V.set(c - d * e, d + c * e, i > 1 ? 0 : -.9).normalize().applyQuaternion(frame);
      N.push(V.x * s, V.y, V.z); B.push(0, 0, 0); T.push(j / 4, (i - 1) * 1.25); H.push(1); K.push(2, s);
    }
    grid(nr, na);
  }
  const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); F('position', P, 3); F('normal', N, 3); F('uv', T, 2); F('aH', H, 1); F('by', B, 3); F('what', K, 2); g.setIndex(I); return g;
}
/** The cloth of the sleeves, close to: waxed cotton as it is painted, knitted wool, plain or striped, rubber, or the short sleeve of a T-shirt, of which only the end at the shoulder is left (uCloth, as in CLOTHS). The relief holds both poses, x y and x y. */
function wool(map, normalMap, S) {
  const m = new THREE.MeshStandardMaterial({ map, normalMap, roughness: .8 }); m.name = 'sleeve'; const cuff = new THREE.Color(HERO.cuff), uFold = { value: S.fold }; m.onBeforeCompile = s => { Object.assign(s.uniforms, { uFold, uCloth, uCuff: { value: cuff }, uTop: DYE.uTop, uStir: STIR.uStir, uFlap: STIR.uFlap, uWet: U.uWet });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 by; uniform vec2 uFold; uniform float uStir, uFlap; varying float vWhat, vFold; varying vec3 vP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvWhat = what.x; vP = position; vFold = what.y > 0. ? uFold.y : uFold.x; transformed += by * vFold; if (what.x < 1.5) { float f = smoothstep(.03, .25, uv.y) * uStir, a = uv.y * 21. + what.y; transformed += objectNormal * f * .0032 * (sin(a * 1.9 - uFlap * 1.3 + uv.x * 9.) * (.6 + .4 * sin(uFlap * .21)) + .5 * sin(a * 4.3 - uFlap * 2.1 - uv.x * 14.)); }`); // at speed the wind runs up the sleeve
    bendArm(s, S);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vWhat, vFold; varying vec3 vP; uniform vec3 uCuff, uTop; uniform float uWet, uCloth; float gOcc, gDrop = 0.; vec4 hN; vec2 gKnit = vec2(0.);
      const vec3 CREAM = vec3(.80, .745, .65);
      vec3 ribbed(vec3 c, vec2 uv, float to) { vec2 k = fract(uv); float fade = 1. - smoothstep(.2, .6, fwidth(uv.x)); gOcc = mix(.3, 1., smoothstep(6.5, to, uv.y)); return c * (1. + fade * (.55 * cos(k.x * 6.2832) - .3 * abs(abs(k.x - .5) * 1.2 - fract(k.y * 2.) + .2))); }
      vec3 knitted(vec3 c, vec2 uv, float cm) { float rib = smoothstep(3.6, 3.2, cm); vec2 q = vec2(uv.x * 66., cm * 3.6), k = fract(q); float side = abs(k.x - .5) * 2., v = fract(q.y + side * .55), fade = 1. - smoothstep(.25, .7, max(fwidth(q.x), fwidth(q.y))); float r = cos(uv.x * 6.2832 * 48.), rf = 1. - smoothstep(.2, .6, fwidth(uv.x * 48.)); gKnit = mix(vec2((k.x - .5) * (1. - side) * 1.3, (v - .5) * .5) * fade, vec2(-sin(uv.x * 6.2832 * 48.) * .55 * rf, 0.), rib); return c * mix(1. - fade * (.34 * side * side + .16 * smoothstep(.7, 1., v)), 1. + .3 * r * rf, rib); }\n` + DROPS)
      .replace('#include <map_fragment>', `vec4 cl = texture2D(map, vMapUv); gOcc = cl.a; hN = texture2D(normalMap, vNormalMapUv); float cm = vMapUv.y * 65.; int cloth = int(uCloth + .5); if (cloth == 4 && (vWhat > .5 || vMapUv.y < .62) || cloth == 3 && vWhat > 1.5) discard;
        if (vWhat > 1.5) diffuseColor.rgb = ribbed(cloth == 0 ? uCuff : cloth == 2 ? CREAM * .8 : uTop * .8, vMapUv, 3.); else if (vWhat > .5) { diffuseColor.rgb = cloth == 0 ? vec3(.012, .011, .012) : uTop * .12; gOcc = .25; }
        else if (cloth == 0) { diffuseColor.rgb = mix(cl.rgb, uTop * cl.r / .694, smoothstep(.45, .75, (cl.r - cl.b) / max(cl.r, .001))); }
        else if (cloth == 3) { float q = cm - 2.7; diffuseColor.rgb = uTop * (1. - .3 * exp(-q * q / .006)) * mix(1., cl.r / .694, .2); }
        else if (cloth == 4) { float q = (vMapUv.y - .62) * 65. - 1.9; diffuseColor.rgb = uTop * (1. - .22 * exp(-q * q / .008)); }
        else { float t = fract(cm / 3.3) - .5; diffuseColor.rgb = knitted(cloth == 2 ? mix(CREAM, uTop, smoothstep(.012, -.012, abs(t) - .21) * step(3.6, cm)) : uTop, vMapUv, cm); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .06); { float e = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.rgb += (diffuseColor.rgb * .5 + .03) * e * e * e; } diffuseColor.rgb *= 1. - .38 * uWet * (cloth == 3 ? .15 : 1.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vWhat > .5 ? .95 : cloth == 3 ? .4 : cloth == 0 ? mix(.8 - .12 * hN.x, .5, uWet * .8) : mix(.93, .7, uWet); if (uWet > .1 && vWhat < .5) { vec3 d = dropsOn(vec2(vMapUv.x * .33, vMapUv.y * .64) , uWet * .45); gDrop = d.z; hN -= vec4(d.xy, d.xy) * .16 * d.z; roughnessFactor = mix(roughnessFactor, .08, d.z); diffuseColor.rgb *= 1. + .12 * d.z; }')
      .replace('#include <normal_fragment_maps>', 'if (vWhat < .5) { vec2 t = mix(hN.xy, hN.zw, clamp(vFold, 0., 1.)) * 2. - 1.; t *= 1. + min(0., vFold) * .5; t += gKnit; normal = normalize(tbn * vec3(t, sqrt(max(.02, 1. - dot(t, t))))); }')
      .replace('#include <aomap_fragment>', OCCLUDE('gOcc')); }; m.customProgramCacheKey = () => 'sleeve4'; return m;
}
/** The soft shade the rider and bike cast straight down. */
export const shade = () => { const m = new THREE.Mesh(contact(.05, .72, .3, .55, .02), materials().clear); m.renderOrder = -1; return m; };
