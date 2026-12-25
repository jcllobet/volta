// How she moves on foot: poses for solve() of src/hero/acts.js, in her own frame (metres, facing -z, y up from the ground she stands on).
import * as THREE from 'three';
import { REST, RELAX, FIST, mixGrip } from '../hero/body.js'; import { INDEX } from '../hero/rig.js'; import { ACTS, blink, carry, mix } from '../hero/acts.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, S = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
/** Ankle over a sole whose ball stands at (x, y, z). pitch > 0 lifts the heel, < 0 the toes. */
export function sole(s, x, y, z, pitch = 0, yaw = 0) { const m = s === 'L' ? -1 : 1, q = E(-pitch, yaw - m * .07, 0), pv = pitch < 0 ? V(m * .11, 0, .06) : V(m * .11, 0, -.12), c = V(x, y, z + (pitch < 0 ? .18 : 0)); return { p: c.add(REST[INDEX['foot' + s]].clone().sub(pv).applyQuaternion(q)), q, toe: clamp(pitch, 0, .75) * .9 }; }
/** Metres covered by two steps at this speed. */
export const strideOf = v => lerp(1.15, 2.9, S(.8, 6.2, Math.abs(v)));
/** Standing, walking, jogging, sprinting. far: metres gone so far, v: metres a second (< 0 backwards), turn -1..1, slow: 0..1 how hard she pulls up, air: seconds off the ground, puff 0..1 out of breath */
export function gait({ t = 0, far = 0, v = 0, turn = 0, air = 0, vy = 0, puff = 0, slow = 0, cycle }) {
  const a = Math.abs(v), k = S(.05, 1.2, a), r = S(2.1, 4, a), fast = S(3.6, 6, a), c = (cycle ?? far / strideOf(v)) % 1, L = strideOf(v), duty = lerp(.62, .3, r), breath = Math.sin(t * (1.5 + puff * 4)), P = {};
  for (const s of ['L', 'R']) {
    const m = s === 'L' ? -1 : 1, u = (((c + (m > 0 ? .5 : 0)) % 1) + 1) % 1, reach = L * duty / 2; let x = m * lerp(.115, .07, r), y = 0, z, pitch;
    if (u < duty) { const w = u / duty; z = lerp(-reach, reach, w); pitch = w < .2 ? -.3 * (1 - w / .2) * (1 - r) : S(.5, 1, w) * lerp(.55, .8, r); }
    else { const w = (u - duty) / (1 - duty), e = w * w * (3 - 2 * w); z = lerp(reach, -reach, e); y = Math.sin(w * Math.PI) ** .8 * lerp(.075, .3, r) * (1 + .35 * fast * (1 - w)); pitch = lerp(lerp(.6, 1.15, r), lerp(-.3, .05, r), S(0, .85, w)); }
    P['foot' + s] = { ...sole(s, x * (1 + .15 * (1 - k)), y * k, z * k - .12 /* the ball of the foot stands ahead of the ankle */, pitch * k), pole: V(m * .1, 0, -1) };
  }
  if (k < .3 && Math.abs(turn) > .15) for (const [s, m] of [['L', 0], ['R', Math.PI]]) { const w = Math.max(0, Math.sin(t * 9 + m)) * Math.min(1, Math.abs(turn)) * (1 - k / .3); P['foot' + s].p.y += .06 * w; P['foot' + s].p.z -= .03 * w; } // small steps on the spot
  const ph = c * TAU, sw = Math.cos(ph) * k, bob = lerp(.013, .035, r) * k * Math.cos(ph * 2 + lerp(.4, 2.6, r)), lean = (.03 * k + .13 * r + .1 * fast) * Math.sign(v || 1) - .22 * slow;
  P.hip = V(Math.sin(ph) * .016 * k, .967 - .018 * k - .045 * r + bob, -.01 - lean * .1); P.hips = E(-lean * .55 - .02, -.1 * sw, Math.sin(ph) * .035 * k - turn * .06 * k); P.chest = E(-lean + .012 * breath * (1 + puff) - .16 * puff * (1 - k), (.12 + .1 * r) * sw - turn * .12, -turn * .05 * k); P.head = E(-.03 - lean * .25, -turn * .32, 0);
  P.face = { blink: Math.max(.02, blink(t)), smile: lerp(.24, .05, fast), brow: 0, squint: .12 + .25 * fast, open: clamp(puff + fast * .4, 0, .8), look: [turn * .2, 0] };
  for (const s of ['L', 'R']) { const m = s === 'L' ? -1 : 1, q = sw * m, up = lerp(0, .2, r); // arms go against the legs; running, the elbows are bent
    P['hand' + s] = { p: V(m * lerp(.285, .235, r), .93 + up + Math.abs(q) * .03 + q * .13 * r, -.03 - .14 * r - q * lerp(.19, .27, r) - lean * .35), q: null, pole: V(m * .35, -.25 * r, 1), grip: r > .01 ? mixGrip(RELAX, FIST, r * .75) : RELAX, lift: 0 }; }
  if (air) { const u = S(0, .1, air), up = clamp(vy / 3, -1, 1); for (const s of ['L', 'R']) { const m = s === 'L' ? -1 : 1, f = P['foot' + s], b = sole(s, m * .1, .1 + .1 * u * (1 - Math.abs(up)), m > 0 ? -.2 : .16, .35); f.p.lerp(b.p, u); f.q.slerp(b.q, u); P['hand' + s].p.lerp(V(m * .42, 1.12 + .1 * up, -.12), u); } P.chest.multiply(E(-.1 * u, 0, 0)); }
  return P;
}

// ---------- things she does. Each is a function of its own time; LONG says how many seconds it takes.
export const LONG = { off: 1.35, on: 1.35, lay: .8, lean: .9, lift: .6, knock: 1.7, tackle: 2.5, fall: 2.7, sit: .8, rise: .7 };
const M4 = (x, y, z, q) => new THREE.Matrix4().compose(V(x, y, z), q, V(1, 1, 1)), ease = t => S(0, 1, t);
/** Getting off (u from 0 to 1), in the frame of the upright bike: the hire film of acts.js, run backwards. lean: how far the bike tips meanwhile. */
export function dismount(u) { const { pose, bike } = ACTS.hire(lerp(10.3, 7.8, clamp(u, 0, 1))); return { pose: carry(pose, M4(bike.x, 0, bike.z, E(0, bike.yaw, 0)).invert()), lean: bike.lean, steer: bike.steer }; }
/** Where she stands at the end of it, beside the bike: metres to its right (negative: left) and behind its middle. */
export const BESIDE = [-.55, .24];
/** Bent over, the left hand on the bar and the right one on the saddle. l, r: where those are now in her frame, or null once she lets go */
export function handling(t, k, l, r) { const P = gait({ t }); P.hip.y -= .13 * k; P.hip.z += .1 * k; P.hips = E(-.35 * k, 0, 0); P.chest = E(-.75 * k, -.25 * k, 0); P.head = E(-.45 * k, -.3 * k, 0); for (const [s, at] of [['L', l], ['R', r]]) if (at) { P['hand' + s].p = V(...at); P['hand' + s].grip = mixGrip(RELAX, FIST, .5); } return P; }
/** Three raps at a door an arm's length ahead. */
export function knock(t) { const P = gait({ t }), k = S(.05, .4, t) * (1 - S(1.25, 1.65, t)), rap = [.5, .74, .98].reduce((a, b) => Math.max(a, 1 - Math.abs(t - b) / .1), 0); P.handR.p.lerp(V(.13, 1.43, -.36 - .09 * Math.max(0, rap)), k); P.handR.grip = mixGrip(RELAX, FIST, k); P.handR.pole = V(.7, -.8, .1); P.chest.multiply(E(-.05 * k, .1 * k, 0)); return P; }
/** On the ground on hands and knees, then up again. u: 0 flat, 1 standing */
function getUp(t, u) { const flat = prone(t), low = gait({ t }); low.hip = V(0, .5, .06); low.hips = E(-.5, 0, 0); low.chest = E(-.85, 0, 0); low.head = E(-.2, 0, 0); low.footL = { ...sole('L', -.13, 0, -.22), pole: V(-.15, .2, -1) }; low.footR = { ...sole('R', .12, 0, .32, .9), pole: V(.15, -.2, -1) }; low.handL.p = V(-.24, .16, -.42); low.handR.p = V(.2, .52, -.3); return u < .55 ? mix(flat, low, ease(u / .55)) : mix(low, gait({ t }), ease((u - .55) / .45)); }
function prone(t) { const P = gait({ t }); P.handL.p = V(-.25, 1.9, -.03); P.handR.p = V(.25, 1.93, -.03); P.handL.pole = V(-1, 0, .2); P.handR.pole = V(1, 0, .2); P.head = E(.55, 0, 0); P.footL.toe = P.footR.toe = 0; for (const s of ['L', 'R']) { P['foot' + s].p.y += .02; P['foot' + s].q = E(-.9, 0, 0); } const Q = carry(P, M4(0, .11, .75, E(-1.54, 0, 0))); for (const [s, m] of [['L', -1], ['R', 1]]) Q['foot' + s] = { p: V(m * .13, .1, .63), q: E(-1.3, m * -.2, 0), toe: .3, pole: V(m * .2, -1, 0) }; return Q; }
/** Through the air with open arms, a slide on the front, and up. trip: only a stumble, lower and slower */
export function tackle(t, { trip } = {}) { const P = gait({ t, far: trip ? 1.1 : 1.6, v: trip ? 2.5 : 5.5 }), a = S(0, trip ? .55 : .42, t); if (t > (trip ? 1.35 : 1.15)) return getUp(t, (t - (trip ? 1.35 : 1.15)) / 1.3); const up = trip ? .08 : .34, fly = Math.sin(Math.min(1, t / .55) * Math.PI) * up; P.handL.p.lerp(V(-.24, 1.72, -.46), a); P.handR.p.lerp(V(.24, 1.76, -.46), a); P.face.open = .8 * a; const Q = mix(P, prone(t), a); Q.hip.y += fly; for (const s of ['handL', 'handR', 'footL', 'footR']) Q[s].p.y += fly; return Q; }
export const fall = t => tackle(t, { trip: true });
/** Sitting on something `high` metres up (a kerb .14, a bench .42, a chair .46). k: 0 standing, 1 seated */
export function sit(t, k, high = .42) { const P = gait({ t }), low = S(.4, .15, high), Q = gait({ t }); Q.hip = V(0, high + .11, .2); Q.hips = E(.12 + .2 * low, 0, 0); Q.chest = E(-.12 - .25 * low, .05 * Math.sin(t * .4), 0); Q.head = E(-.02, .25 * Math.sin(t * .31), 0); for (const [s, m] of [['L', -1], ['R', 1]]) { Q['foot' + s] = { ...sole(s, m * .13, 0, -.38 - .16 * low), pole: V(m * .12, .5, -1) }; Q['hand' + s].p = V(m * .14, high + .23 + .3 * low, -.12 - .02 * low); Q['hand' + s].pole = V(m * .8, -.5, .5); } const e = ease(k), R = mix(P, Q, e); R.chest.multiply(E(-.45 * Math.sin(e * Math.PI), 0, 0)); return R; }
