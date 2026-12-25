// He goes to the interview by the yellow line: Urquinaona, as it stands. Down the steps, a tap of the card, the platform of 1926 and the train, a step over the edge; then a small girl opposite looks up and sees who sits there. We do not.
// Places are those of the station (src/transit/special/urquinaona/plan.js): x across, + the side of track 1, y above the platform, z along it, + towards the sea. The cues come from tools/score2.cut.json.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(s => s.id === 'metro'), sec = k => me.cues[k] * cut.beat, TAP = sec('tap'), TRAIN = sec('train'), DOORS = sec('doors'), RIDE = sec('ride'), CLOSE = sec('close');
const key = (t, p, look, mm, more) => ({ t, p, look, mm, ...more }), GATE = TAP - .4, HALL = TAP + .6, NEAR = RIDE + .9;
const STOP = -39.5, CAR = [1.595, STOP + 42.45]; // where the front stands, and the middle of the third car
const car = (x, y, z) => [CAR[0] + x, y, CAR[1] + z]; // in the car: x across (- the girl's side), y above the platform, z along it
export default {
  id: 'metro', file: '12b_metro', beats: me.beats, set: 'metro', time: [[0, 'gold']], warmth: .25, ev: [[0, .5], [GATE - .01, .5], [GATE, .15], [HALL - .01, .15], [HALL, -.05], [DOORS - .01, -.05], [DOORS, .15], [RIDE - .01, .15], [RIDE, .35], [CLOSE + .6, .35]],
  look: { con: 1.5, sat: 1.02, cool: .3, warm: .15, bloom: .06, key: .36 },
  play: {
    parts: [[0, 'steps'], [GATE, 'gate'], [HALL, 'platform'], [DOORS, 'doors'], [RIDE, 'ride'], [CLOSE, 'leave']], tap: TAP, open: DOORS - .10, shut: CLOSE + .04, wind: TRAIN + .55,
    steps: { n: 7, T: .3 }, gate: { at: 1, x: 29.50, z: -82.50, hand: [.43, 1.20, -.46], from: [.34, 1.34, -.22], fingers: [.12, -.42, -.9], palm: [0, -1, .30], reader: [29.04, 10.845, -81.90] },
    train: { in: TRAIN, v: 14.2, stop: STOP, lamps: 130 }, wait: [4.12, 0, 27.05, -Math.PI / 2], enter: { at: DOORS + .1, from: .2, v: 1.35, T: .46, x: 3.5, z: CAR[1] + 2.1 }, speed: 16.67, seat: [1.0, .30], off: [CAR[0] + 1.95, 0, CAR[1] + 2.1, Math.PI / 2],
    spots: { lap: car(-.55, .55, .05), him: car(.95, 1.28, .30), door: car(1.9, 1.35, 2.2) },
    neta: { at: [-.93, 0], yaw: 90, look: [[0, 'lap'], [RIDE + .30, 'him'], [CLOSE + .02, 'door']], brow: [[0, 0], [RIDE + .5, .1], [RIDE + .95, .95]], jaw: [[0, 0], [RIDE + .7, 0], [RIDE + 1.15, .5], [CLOSE, .42]], smile: [[0, 0], [RIDE + 1.2, .1], [CLOSE, .55], [CLOSE + .5, .8]], lean: [[0, .06], [RIDE + .5, 0], [RIDE + 1.1, .10]], L: [[0, 'lap']], R: [[0, 'lap']], blink: [RIDE + .34, RIDE + .74] },
    iaia: { at: [-.93, -.46], yaw: 90, look: [[0, car(-.2, .45, -.40)]], nod: -.20, tilt: -.16, lean: -.02, jaw: .10, blink: [], asleep: 1, L: [[0, 'lap']], R: [[0, 'lap']] },
  },
  cam: { f: 4, close: .05, hand: .25, keys: [key(0, [27.45, 10.75, -88.75], [28.12, 11.05, -91.3], 40), key(GATE, [27.50, 10.55, -88.65], [28.14, 10.62, -90.6], 40)] },
  cuts: [
    { t: GATE, cam: { f: 2.8, fine: 2, close: .03, hand: .12, keys: [key(0, [28.62, 11.24, -82.42], [29.07, 10.93, -81.80], 38), key(1, [28.66, 11.20, -82.38], [29.08, 10.93, -81.78], 38)] } },
    { t: HALL, cam: { f: 0, close: .03, hand: 0, keys: [key(0, [3.40, .30, 26.0], [2.2, 1.35, 46], 19), key(2.4, [3.40, .30, 26.4], [2.2, 1.35, 46], 19)] } },
    { t: DOORS, cam: { f: 4, close: .03, hand: .1, keys: [key(0, [3.55, .16, CAR[1] + 3.6], [2.7, .30, CAR[1] + 2.0], 30), key(.6, [3.50, .16, CAR[1] + 3.5], [2.6, .32, CAR[1] + 2.0], 30)] } },
    { t: RIDE, cam: { f: 2, fine: 3, close: .03, hand: .25, keys: [key(0, car(1.10, 1.30, .94), car(-.93, 1.0, -.16), 34), key(.9, car(1.06, 1.29, .90), car(-.93, 1.0, -.14), 36)] } },
    { t: NEAR, cam: { f: 2, fine: 3, close: .03, hand: .2, alone: 1, keys: [key(0, car(.42, 1.15, .12), car(-.93, 1.10, -.17), 52), key(.9, car(.32, 1.14, .10), car(-.93, 1.09, -.14), 56)] } },
    { t: CLOSE, cam: { f: 2.8, fine: 2, close: .03, hand: .15, keys: [key(0, car(2.75, 1.30, 3.35), car(-.93, 1.0, .0), 42), key(.6, car(2.75, 1.30, 3.35), car(-.93, 1.0, .0), 43)] } },
  ],
};
