// The girl's eyes, very near: a dark figure with a helmet stands in them. Made in Blender.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(s => s.id === 'eyes');
export default { id: 'eyes', file: '01_eyes', beats: me.beats, set: 'paving', time: [[0, 'wish']], ev: 0, look: { con: 1.45, sat: 1.12, cool: .8, warm: .7, bloom: .08, key: .26 }, cam: { f: 0, hand: 0, close: .05, keys: [{ t: 0, p: [.02, .86, 1.20], look: [.02, 0, -.12], mm: 31 }] } };
