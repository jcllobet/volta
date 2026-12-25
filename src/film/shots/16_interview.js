// The interview. A glass room over the city in the last sun; two people across a table read the CV of somebody of whom we see a shoulder and a scarf. Everything stands still for once.
// Words and their times come from tools/score2.cut.json, as do the glove, the bite and the stamp: sound, lips, subtitles and picture follow one table.
// 'Alone?' is said 2.75 s after the line begins.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(s => s.id === 'interview'), sec = k => ((me.cues[k] < 0 ? me.beats : 0) + me.cues[k]) * cut.beat, GLOVE = sec('cookie'), BITE = sec('bite'), STAMP = sec('stamp'), [night, help, gap, year, weak] = me.lines.map(l => l.at), GRAB = GLOVE + .52, ALONE = 2.7, END = me.beats * cut.beat;
const key = (t, p, look, mm) => ({ t, p, look, mm });
export default {
  id: 'interview', file: '16_interview', beats: me.beats, set: 'office', time: [[0, 'gold']], ev: 0,
  look: { con: 1.62, sat: 1.06, cool: 1.2, warm: .5, bloom: .06, key: .3 },
  play: {
    lines: me.lines, bite: BITE, stamp: STAMP, down: weak - .12,
    marta: {
      look: [[0, 'cv'], [night + .62, 'guest'], [night + .86, 'cv'], [night + ALONE - .12, 'guest'], [gap - .35, 'cv'], [gap + .62, 'guest'], [year + .75, 'oriol'], [weak + .1, 'guest'], [GLOVE + .1, 'glove'], [BITE + .42, 'oriol'], [STAMP - .15, 'guest']],
      brow: [[0, .1], [night + .2, .15], [night + ALONE, .7], [help + .6, .35], [gap, .1], [gap + .8, .75], [year + .5, .45], [year + 1, .9], [GLOVE, .1], [GLOVE + .5, .8], [BITE + .3, .9], [STAMP, .4], [END, .5]], smile: [[0, 0], [help + .5, .1], [gap + 1.6, .28], [year + 1, .05], [BITE + .3, .05], [BITE + .9, .35], [STAMP + .5, .8], [END, .9]],
      squint: [[0, .2], [gap + .8, .35], [year + .6, 0]], press: [[0, .2], [night, 0], [help - .1, 0], [help + .4, .35], [gap - .2, 0], [gap + 1.8, .4], [year + 1, .3], [BITE, .2], [STAMP, 0]], lean: [[0, .1], [night + ALONE - .1, .16], [gap, .14], [gap + .8, .2], [year + .8, .08], [GLOVE, .06], [STAMP, .1]], tilt: [[0, 0], [gap + .5, 0], [gap + 1, .07], [year + .8, 0]],
      L: [[0, 'paper'], [weak - .12, 'desk']], R: [[0, 'paper'], [weak - .12, 'desk']], blink: [.32, 2.5, 5.3, 7.1, 9.5, 11.6, 13.7] },
    oriol: {
      look: [[0, 'guest'], [.7, 'marta'], [night + ALONE + .1, 'guest'], [gap - .1, 'marta'], [gap + 1.25, 'guest'], [year + .72, 'marta'], [weak - .28, 'notes'], [weak + .12, 'guest'], [GLOVE + .16, 'glove'], [BITE + .5, 'marta'], [STAMP - .05, 'guest']],
      brow: [[0, 0], [night + ALONE - .2, .5], [help + .2, .3], [help + .9, .7], [gap, .2], [year + .3, .6], [weak, .2], [GLOVE + .3, .75], [BITE + .5, .6], [END, .4]], smile: [[0, .12], [help + .1, .15], [help + .9, .65], [gap + .8, .2], [year + .5, .5], [weak, .2], [GLOVE + .4, .1], [BITE + .3, .35], [STAMP, .7], [END, 1]],
      lean: [[0, .04], [help + .8, .12], [year, .06], [weak, .14], [BITE, .1], [END, .04]], tilt: [[0, .05], [help + .8, -.07], [year + .8, .02], [BITE + .6, .06]], nod: [[0, 0], [STAMP - .35, 0], [STAMP - .2, .16], [STAMP, 0]],
      L: [[0, 'desk']], R: [[0, 'chin'], [gap + .9, 'pen']], blink: [1.1, 3.9, 6.0, 8.5, 10.4, 12.4, 13.9] },
    guest: { grab: GRAB, cuff: [[0, 0], [GRAB - .001, 0], [GRAB, 1], [GRAB + .1, 1], [GRAB + .101, 0]], reach: [[0, 0], [GLOVE + .02, 0], [GRAB - .04, 1], [GRAB + .14, 1], [GRAB + .36, 1.22], [BITE, 2]] },
  },
  words: [...me.lines.map(l => ({ t: l.at, len: l.most, kind: 'say', text: l.words })), { t: STAMP + .3, len: 1, kind: 'passed', text: 'MISSION PASSED', hold: 1 }],
  cam: { f: 2, close: .05, hand: .12, keys: [key(0, [.56, 1.40, 1.92], [-.02, 1.08, -.95], 40), key(help - .1, [.42, 1.40, 1.70], [-.02, 1.17, -.95], 47)] },
  cuts: [
    { t: help - .1, cam: { f: 2, fine: 4, close: .05, hand: .1, keys: [key(0, [-.03, 1.25, .33], [.545, 1.215, -.95], 67), key(1.7, [-.01, 1.25, .28], [.545, 1.22, -.95], 67)] } },
    { t: gap - .15, cam: { f: 2, fine: 4, close: .05, hand: .1, keys: [key(0, [.02, 1.22, .34], [-.515, 1.13, -.95], 58), key(2.3, [.0, 1.22, .26], [-.515, 1.135, -.95], 58)] } },
    { t: year - .12, cam: { f: 2.2, close: .05, hand: .1, keys: [key(0, [-.62, 1.32, 1.72], [.06, 1.25, -.95], 58), key(1.2, [-.58, 1.31, 1.66], [.06, 1.255, -.95], 58)] } },
    { t: weak - .12, cam: { f: 2, fine: 4, close: .05, hand: .1, keys: [key(0, [.10, 1.21, .22], [.55, 1.17, -.95], 70), key(1.05, [.12, 1.21, .18], [.55, 1.17, -.95], 70)] } },
    { t: GLOVE, cam: { f: 4, fine: 2, close: .03, hand: .06, keys: [key(0, [.47, .93, .43], [.07, .775, .05], 50), key(1.2, [.455, .92, .41], [.07, .775, .05], 50)] } },
    { t: BITE, cam: { f: 2.8, fine: 4, alone: 1, close: .05, hand: .1, keys: [key(0, [.04, 1.29, 1.16], [.02, 1.30, -.95], 51), key(1.2, [.04, 1.28, 1.0], [.02, 1.30, -.95], 51)] } },
    { t: STAMP - .14, cam: { f: 5.6, close: .03, hand: [[0, .1], [.13, .1], [.15, 2.2], [.42, .1]], keys: [key(0, [-.19, 1.08, .37], [-.215, .74, .075], 42), key(1.4, [-.19, 1.06, .35], [-.215, .74, .075], 42)] } },
  ],
};
