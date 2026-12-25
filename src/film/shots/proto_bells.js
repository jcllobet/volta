// PROTOTYPES for the client's choice (proposal 4): single pictures, not in the cut. `node tools/film.mjs still bell_a --final --size 1920x1080 --subs 160`
const still = (id, set, play, cam, look, more = {}) => ({ id, file: 'proto_bells', beats: 2, set, time: [[0, 'blue']], ev: 0, grain: .5, play, look, cam: { hand: 0, ...cam, keys: [{ t: 0, ...cam.key }] }, ...more });
export const PROTO = [
  still('bell_a', 'panel', { at: [-.90, .40], yaw: 62, gap: [-.0105, .0045, .027], finger: [.82, .05, -.55], palm: [.05, -.93, -.36], elbow: [-.2, -1, .3], bird: { at: [.17, .035], yaw: -112, sits: 1, watch: [-.25, -.6], bow: 1, size: .70 } },
    { f: 1.8, close: .03, key: { p: [.0, 1.56, 1.0], look: [.02, 1.525, 0], mm: 35, focus: .96 } }, { con: 1.5, sat: 1.1, cool: 1.15, warm: .5, bloom: .10, key: .3 }),
  still('bell_b', 'well', { step: 18, r: 1.84, light: [[-.95, .9, .95], 110], door: 43, fall: 190, dust: .016, landing: 4.2, wind: .8, cage: [.90, -.44], cabin: 7.4, air: .55, windows: [[3.62, .55, 1.5], [5.2, 5.1, 1.5], [2.6, 7.4, 1.5]], lamps: [[.1, 2.2, .6, 3, 0xffd2a0]], on: [[[.5, 2.3, 1.2], 46, 0xffe2c0, .22], [[-1.4, 5.4, .3], 60, 0xffc98a, .25]], nod: .26 },
    { f: 0, close: .05, key: { p: [.10, 1.95, .86], look: [-.60, 4.72, -.86], mm: 16.5 } }, { con: 1.5, sat: 1.1, cool: 1.1, warm: .5, bloom: .14, key: .3 }),
  still('bell_c', 'phone', { arm: { at: [.45, .37], yaw: -60, p: [-.100, .010, .332], n: [.87, -.25, .5], e: [1, -.62, -.2], f: [-.1, .1, 1], g: [.02, .14] }, lens: { p: [.07, 1.655, -.43], at: [.045, 1.605, 0], fov: 106 }, bend: .92, nod: -.17, gain: 1.35, bird: { at: [.185, -.07], up: 1.478, yaw: -17, size: 1, sits: 1, watch: [0, -.35], bow: .6 } },
    { f: 3.2, close: .03, key: { p: [.055, 1.535, .68], look: [.055, 1.522, 0], mm: 41, focus: .65 } }, { con: 1.45, sat: 1.08, cool: 1.05, warm: .4, bloom: .08, key: .3 }),
];
