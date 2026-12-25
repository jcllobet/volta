// How she moves on foot: poses for solve() of src/hero/acts.js, in her own frame (metres, facing -z, y up from the ground she stands on).
import * as THREE from 'three';
import { REST, RELAX, FIST, mixGrip } from '../hero/body.js'; import { INDEX } from '../hero/rig.js'; import { blink } from '../hero/acts.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, S = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
/** Ankle over a sole whose ball stands at (x, y, z). pitch > 0 lifts the heel, < 0 the toes. */
export function sole(s, x, y, z, pitch = 0, yaw = 0) { const m = s === 'L' ? -1 : 1, q = E(-pitch, yaw - m * .07, 0), pv = pitch < 0 ? V(m * .11, 0, .06) : V(m * .11, 0, -.12), c = V(x, y, z + (pitch < 0 ? .18 : 0)); return { p: c.add(REST[INDEX['foot' + s]].clone().sub(pv).applyQuaternion(q)), q, toe: clamp(pitch, 0, .75) * .9 }; }
/** Metres covered by two steps at this speed. */
export const strideOf = v => lerp(1.15, 2.9, S(.8, 6.2, Math.abs(v)));
/** Standing, walking, jogging, sprinting. far: metres gone so far, v: metres a second (< 0 backwards), turn -1..1, air: seconds off the ground, puff 0..1 out of breath */
export function gait({ t = 0, far = 0, v = 0, turn = 0, air = 0, vy = 0, puff = 0, cycle }) {
  const a = Math.abs(v), k = S(.05, 1.2, a), r = S(2.1, 4, a), fast = S(3.6, 6, a), c = (cycle ?? far / strideOf(v)) % 1, L = strideOf(v), duty = lerp(.62, .3, r), breath = Math.sin(t * (1.5 + puff * 4)), P = {};
  for (const s of ['L', 'R']) {
    const m = s === 'L' ? -1 : 1, u = (((c + (m > 0 ? .5 : 0)) % 1) + 1) % 1, reach = L * duty / 2; let x = m * lerp(.115, .07, r), y = 0, z, pitch;
    if (u < duty) { const w = u / duty; z = lerp(-reach, reach, w) - .02; pitch = w < .2 ? -.3 * (1 - w / .2) * (1 - r) : S(.5, 1, w) * lerp(.55, .8, r); }
    else { const w = (u - duty) / (1 - duty), e = w * w * (3 - 2 * w); z = lerp(reach, -reach, e) - .02; y = Math.sin(w * Math.PI) ** .8 * lerp(.075, .3, r) * (1 + .35 * fast * (1 - w)); pitch = lerp(lerp(.6, 1.15, r), lerp(-.3, .05, r), S(0, .85, w)); }
    P['foot' + s] = { ...sole(s, x * (1 + .15 * (1 - k)), y * k, z * k, pitch * k), pole: V(m * .1, 0, -1) };
  }
  const ph = c * TAU, sw = Math.cos(ph) * k, bob = lerp(.013, .035, r) * k * Math.cos(ph * 2 + lerp(.4, 2.6, r)), lean = (.03 * k + .13 * r + .1 * fast) * Math.sign(v || 1);
  P.hip = V(Math.sin(ph) * .016 * k, .967 - .018 * k - .045 * r + bob, -.01 - lean * .1); P.hips = E(-lean * .55 - .02, -.1 * sw, Math.sin(ph) * .035 * k - turn * .06 * k); P.chest = E(-lean + .012 * breath * (1 + puff) - .16 * puff * (1 - k), (.12 + .1 * r) * sw - turn * .12, -turn * .05 * k); P.head = E(-.03 - lean * .25, -turn * .32, 0);
  P.face = { blink: Math.max(.02, blink(t)), smile: lerp(.24, .05, fast), brow: 0, squint: .12 + .25 * fast, open: clamp(puff + fast * .4, 0, .8), look: [turn * .2, 0] };
  for (const s of ['L', 'R']) { const m = s === 'L' ? -1 : 1, q = sw * m, up = lerp(0, .2, r); // arms go against the legs; running, the elbows are bent
    P['hand' + s] = { p: V(m * lerp(.285, .235, r), .93 + up + Math.abs(q) * .03 + q * -.13 * r, -.03 - .14 * r - q * lerp(.19, .27, r) - lean * .35), q: null, pole: V(m * .35, -.25 * r, 1), grip: r > .01 ? mixGrip(RELAX, FIST, r * .75) : RELAX, lift: 0 }; }
  if (air) { const u = S(0, .1, air), up = clamp(vy / 3, -1, 1); for (const s of ['L', 'R']) { const m = s === 'L' ? -1 : 1, f = P['foot' + s], b = sole(s, m * .1, .1 + .1 * u * (1 - Math.abs(up)), m > 0 ? -.2 : .16, .35); f.p.lerp(b.p, u); f.q.slerp(b.q, u); P['hand' + s].p.lerp(V(m * .42, 1.12 + .1 * up, -.12), u); } P.chest.multiply(E(-.1 * u, 0, 0)); }
  return P;
}
