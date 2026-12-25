// He goes to the interview by the yellow line: Urquinaona, as it stands. Down the steps, a tap of the card, the platform of 1926 and the train, a step over the edge; then a small girl opposite looks up and sees who sits there. We do not.
// Places are those of the station (src/transit/special/urquinaona/plan.js): x across, + the side of track 1, y above the platform, z along it, + towards the sea. The cues come from tools/score2.cut.json.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(s => s.id === 'metro'), sec = k => me.cues[k] * cut.beat, TAP = sec('tap'), TRAIN = sec('train'), DOORS = sec('doors'), RIDE = sec('ride'), CLOSE = sec('close');
const key = (t, p, look, mm, more) => ({ t, p, look, mm, ...more }), GATE = TAP - .55, HALL = TAP + .9, NEAR = RIDE + .8;
const STOP = -39.5, CAR = [1.595, STOP + 42.45]; // where the front stands, and the middle of the third car
const car = (x, y, z) => [CAR[0] + x, y, CAR[1] + z]; // in the car: x across (- the girl's side), y above the platform, z along it
export default {
  id: 'metro', file: '12b_metro', beats: me.beats, set: 'metro', time: [[0, 'gold']], warmth: .25, ev: [[0, .5], [GATE - .01, .5], [GATE, .25], [HALL - .01, .25], [HALL, -.05], [DOORS - .01, -.05], [DOORS, .15], [RIDE - .01, .15], [RIDE, .35], [CLOSE + .6, .35]],
  look: { con: 1.5, sat: 1.02, cool: .3, warm: .15, bloom: .06, key: .36 },
  play: {
    parts: [[0, 'steps'], [GATE, 'gate'], [HALL, 'platform'], [DOORS, 'doors'], [RIDE, 'ride'], [CLOSE, 'leave']], tap: TAP, open: DOORS - .10, shut: CLOSE + .04, wind: TRAIN + .55,
    steps: { n: 7, T: .3 }, gate: { at: 1, x: 29.48, z: -82.50, from: [.36, 1.21, -.34], hand: [.41, 1.02, -.51], fingers: [[.05, .50, -.86], [-.05, .52, -.85]], palm: [[.75, -.55, -.35], [.42, -.76, -.48]], held: [15.2, 1.0, -2.0], light: [1.2, 2.4, -1.3], k: 3.0 },
    train: { in: TRAIN, v: 14.2, stop: STOP, lamps: 130 }, wait: [4.22, 0, 27.05, -Math.PI / 2], enter: { at: DOORS + .1, from: .2, v: 1.35, T: .46, x: 3.5, z: CAR[1] + 2.1 }, speed: 16.67, seat: [1.0, .78], off: [CAR[0] + 1.95, 0, CAR[1] + 2.1, Math.PI / 2],
    spots: { lap: car(-.20, .62, .05), him: car(.95, 1.28, .66), door: car(1.9, 1.35, 2.2) },
    others: [ // far down the platforms; all of them invented people of the game
      { id: 'qid-rosa', at: [-4.7, 37.2], yaw: 62, look: [[0, [-1.6, 1.4, 52]], [TRAIN + .7, [1.6, 1.4, 30]]], L: [[0, 'clutch']], R: [[0, 'hang']], blink: [2.2, 3.4] }, { id: 'eng-pol', at: [-4.45, 41.0], yaw: 95, look: [[0, [-3.4, .9, 40.9]]], L: [[0, 'paper']], R: [[0, 'paper']], blink: [2.6] },
      { id: 'seq-ines', at: [4.75, 42.4], yaw: -70, look: [[0, [1.6, 1.2, 50]], [TRAIN + .5, [1.6, 1.4, 36]]], L: [[0, 'hang']], R: [[0, 'clutch']], blink: [2.9] }, { id: 'pre-ola', at: [-4.9, 31.8], yaw: 80, look: [[0, [0, 1.5, 44]], [TRAIN + .9, [1.6, 1.5, 28]]], L: [[0, 'hang']], R: [[0, 'hang']], blink: [2.0, 3.1] }],
    neta: { at: [-.93, 0], yaw: 90, look: [[0, 'lap'], [RIDE + .30, 'him'], [CLOSE + .30, 'door']], blink: [RIDE + .32, NEAR + .22, CLOSE + .30], // she looks up; then, close: a blink, the brow, a smile, and only then the mouth
      brow: [[0, 0], [NEAR + .30, .05], [NEAR + .52, .75], [CLOSE, .6]], smile: [[0, .02], [NEAR + .46, .04], [NEAR + .84, .46], [CLOSE + .3, .7]], jaw: [[0, 0], [NEAR + .66, 0], [NEAR + .98, .24], [CLOSE + .4, .16]], lean: [[0, .06], [RIDE + .5, 0], [NEAR + .9, .07]], tilt: [[0, 0], [NEAR + .3, 0], [NEAR + .8, .05]], L: [[0, 'lap']], R: [[0, 'lap']] },
    iaia: { at: [-.93, -.46], yaw: 90, look: [[0, car(-.2, .45, -.40)]], smile: .30, brow: .1, nod: [[RIDE, -.26], [NEAR + .1, -.17], [NEAR + .7, .02], [CLOSE + .1, -.08], [CLOSE + .6, -.02]], tilt: [[RIDE, -.12], [CLOSE, -.20]], lean: -.02, jaw: .08, blink: [], asleep: 1, L: [[0, 'lap']], R: [[0, 'lap']] },
  },
  cam: { f: 4, close: .05, hand: .25, keys: [key(0, [28.86, 10.80, -88.75], [28.10, 11.05, -91.3], 35), key(GATE, [28.82, 10.62, -88.65], [28.10, 10.78, -90.6], 34)] },
  cuts: [
    { t: GATE, cam: { f: 5.6, fine: 2, close: .03, hand: .12, keys: [key(0, [29.90, 11.19, -82.02], [29.10, 10.86, -81.72], 28.5), key(1.45, [29.93, 11.18, -82.01], [29.12, 10.90, -81.66], 28.5)] } },
    { t: HALL, cam: { f: 0, close: .03, hand: 0, keys: [key(0, [3.40, .30, 26.0], [2.2, 1.35, 46], 19), key(2.4, [3.40, .30, 26.4], [2.2, 1.35, 46], 19)] } },
    { t: DOORS, cam: { f: 4, close: .03, hand: .1, keys: [key(0, [3.55, .16, CAR[1] + 3.6], [2.7, .30, CAR[1] + 2.0], 30), key(.6, [3.50, .16, CAR[1] + 3.5], [2.6, .32, CAR[1] + 2.0], 30)] } },
    { t: RIDE, cam: { f: 2, fine: 3, close: .03, hand: .25, keys: [key(0, car(1.10, 1.45, .94), car(-.93, 1.03, -.08), 40), key(.9, car(1.07, 1.43, .91), car(-.93, 1.05, -.08), 43)] } },
    { t: NEAR, cam: { f: 2, fine: 3, close: .03, hand: .2, alone: 1, keys: [key(0, car(.36, 1.15, .44), car(-.93, 1.08, -.14), 58), key(.9, car(.25, 1.14, .41), car(-.93, 1.08, -.10), 66)] } },
    { t: CLOSE, cam: { f: 2.8, fine: 2, close: .03, hand: .15, keys: [key(0, car(2.75, 1.28, 2.92), car(-.83, 1.02, .02), 44), key(.6, car(2.68, 1.27, 2.86), car(-.83, 1.02, .02), 48)] } },
  ],
};
