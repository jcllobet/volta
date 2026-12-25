// Walk, ride, fly: one movement through three pictures.
import cut from '../../../tools/score2.cut.json' with { type: 'json' };
const me = cut.shots.find(s => s.id === 'way');
export default { id: 'way', file: '08_way', beats: me.beats, set: 'paving', time: [[0, 'wish']], ev: 0, look: { con: 1.45, sat: 1.12, cool: .8, warm: .7, bloom: .08, key: .26 }, cam: { f: 0, hand: 0, close: .05, keys: [{ t: 0, p: [.02, .86, 1.20], look: [.02, 0, -.12], mm: 31 }] } };
