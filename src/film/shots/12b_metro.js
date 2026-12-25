// He goes to the interview by the yellow line: Urquinaona, as it stands. Down the steps, a tap of the card, the platform of 1926 and the train, a step over the edge; then a small girl opposite looks up and sees who sits there. We do not.
// Places are those of the station (src/transit/special/urquinaona/plan.js): x across, + the side of track 1, y above the platform, z along it, + towards the sea. The cues come from tools/score2.cut.json.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(s => s.id === 'metro'), sec = k => me.cues[k] * cut.beat, TAP = sec('tap'), TRAIN = sec('train'), DOORS = sec('doors'), RIDE = sec('ride'), CLOSE = sec('close');
const key = (t, p, look, mm, more) => ({ t, p, look, mm, ...more }), GATE = TAP - .4, HALL = TAP + .6, NEAR = RIDE + .9;
const STOP = -39.5, CAR = [1.595, STOP + 42.12]; // where the front stands, and the middle of the third car
const car = (x, y, z) => [CAR[0] + x, y, CAR[1] + z]; // in the car: x across (- the girl's side), y above the platform, z along it
export default {
  id: 'metro', file: '12b_metro', beats: me.beats, set: 'metro', time: [[0, 'gold']], warmth: .25, ev: [[0, .15], [GATE - .01, .15], [GATE, .25], [CLOSE + .6, .25]],
  look: { con: 1.5, sat: 1.02, cool: .3, warm: .15, bloom: .06, key: .36 },
  play: {
    parts: [[0, 'steps'], [GATE, 'gate'], [HALL, 'platform'], [DOORS, 'doors'], [RIDE, 'ride'], [CLOSE, 'leave']], tap: TAP, open: DOORS - .10, shut: CLOSE + .04, wind: TRAIN + .55,
    steps: { n: 8, T: .3 }, gate: { at: 1, x: 29.46, z: -82.42, hand: [.33, 1.22, -.43], from: [.27, 1.33, -.20], fingers: [.05, -.45, -.9], palm: [0, -1, .35], reader: [29.04, 10.84, -81.88] },
    train: { in: TRAIN, v: 14.2, stop: STOP }, wait: [3.62, 0, 27.2, -Math.PI / 2], enter: { at: DOORS + .1, from: .2, v: 1.35, T: .46, x: 3.5, z: CAR[1] + 2.1 }, speed: 16.67, seat: [.97, .46], off: [CAR[0] + 1.7, 0, CAR[1] + 2.0, Math.PI / 2],
    spots: { lap: car(-.55, .55, .05), him: car(.95, 1.26, .46), door: car(1.9, 1.35, 2.2) },
    neta: { at: [-.93, 0], yaw: 90, look: [[0, 'lap'], [RIDE + .30, 'him'], [CLOSE + .02, 'door']], brow: [[0, 0], [RIDE + .5, .1], [RIDE + .95, .95]], jaw: [[0, 0], [RIDE + .7, 0], [RIDE + 1.15, .5], [CLOSE, .42]], smile: [[0, 0], [RIDE + 1.2, .1], [CLOSE, .55], [CLOSE + .5, .8]], lean: [[0, .06], [RIDE + .5, 0], [RIDE + 1.1, .10]], L: [[0, 'lap']], R: [[0, 'lap']], blink: [RIDE + .34, RIDE + .74] },
    iaia: { at: [-.93, -.46], yaw: 90, look: [[0, car(-.2, .45, -.40)]], nod: -.20, tilt: -.16, lean: -.02, jaw: .10, blink: [], asleep: 1, L: [[0, 'lap']], R: [[0, 'lap']] },
  },
  cam: { f: 4, close: .05, hand: .25, keys: [key(0, [27.45, 10.42, -88.55], [28.10, 10.95, -91.6], 34), key(GATE, [27.50, 10.36, -88.45], [28.12, 10.62, -91.0], 34)] },
  cuts: [
    { t: GATE, cam: { f: 2.8, fine: 2, close: .03, hand: .12, keys: [key(0, [29.62, 11.22, -81.25], [29.06, 10.87, -81.90], 45), key(1, [29.58, 11.18, -81.28], [29.06, 10.86, -81.88], 45)] } },
    { t: HALL, cam: { f: 0, close: .03, hand: 0, keys: [key(0, [3.40, .30, 26.0], [2.2, 1.35, 46], 19), key(2.4, [3.40, .30, 26.4], [2.2, 1.35, 46], 19)] } },
    { t: DOORS, cam: { f: 4, close: .03, hand: .1, keys: [key(0, [3.55, .16, CAR[1] + 3.6], [2.7, .30, CAR[1] + 2.0], 30), key(.6, [3.50, .16, CAR[1] + 3.5], [2.6, .32, CAR[1] + 2.0], 30)] } },
    { t: RIDE, cam: { f: 2, fine: 3, close: .03, hand: .25, keys: [key(0, car(1.08, 1.30, .98), car(-.93, .98, -.14), 32), key(.9, car(1.02, 1.29, .92), car(-.93, .98, -.12), 34)] } },
    { t: NEAR, cam: { f: 2, fine: 3, close: .03, hand: .2, alone: 1, keys: [key(0, car(.42, 1.12, .40), car(-.93, 1.03, -.02), 62), key(.9, car(.30, 1.11, .36), car(-.93, 1.04, -.02), 64)] } },
    { t: CLOSE, cam: { f: 2.8, fine: 2, close: .03, hand: .15, keys: [key(0, car(2.75, 1.30, 3.35), car(-.93, 1.0, .0), 42), key(.6, car(2.75, 1.30, 3.35), car(-.93, 1.0, .0), 43)] } },
  ],
};
