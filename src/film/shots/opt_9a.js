// PROTOTYPE, proposal 9a: the last frame with the logo and the way to the game; he and his string small beside the moon. `still opt_9a@7.9`.
import wish, { ADDRESS } from './17_wish.js';
const RAD = Math.PI / 180, E = [-735, 262, -3520], AZ = 148.1, EL = .4, MM = 71, K = 1920 / 36 * MM;
const scr = (x, y, d) => { const a = AZ * RAD, e = EL * RAD, f = [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], r = [Math.cos(a), 0, Math.sin(a)], u = [-Math.sin(a) * Math.sin(e), Math.cos(e), Math.cos(a) * Math.sin(e)], v = f.map((c, i) => c + r[i] * (x - 960) / K + u[i] * (540 - y) / K), l = Math.hypot(...v); return v.map((c, i) => E[i] + c / l * d); };
const D = 88, HIM = scr(480, 215, D);
export default { ...wish, id: 'opt_9a', file: 'opt_9a',
  build: [...wish.build.filter(b => b[0] !== 'trail'), ['string', { kit: '2c', t: 7.9, world: 1, hitch: 1, first: 1.0, step: .92, grown: 1.1, way: [scr(408, 246, D), scr(376, 300, D), scr(318, 334, D), scr(245, 338, D), scr(170, 310, D), scr(95, 300, D), scr(30, 318, D)], bulb: .3, glow: 1.6, halo: .5, lit: .3, big: 1.6, thick: .016, moon: [[128, 25, .6, 0xc8d6ff]], amb: [.28, .24, .21] }]],
  wish: { ...wish.wish, at: scr(960, 190, 34 * MM / 32), width: 14, drop: 3.12, size: .68, rider: undefined },
  lead: { who: 'santa', smile: 1, eye: .5, tray: ['parcel', 'pigeon', 'cap'], wind: .8, cadence: 7.5, air: [[0, HIM], [9, HIM]], nose: [[0, 226], [9, 226]], tilt: [[0, 15], [9, 15]], lean: .05 },
  key: { p: [3, 2.8, 2.6], at: [0, 1.1, 0], k: 90, c: 0xffd9a0, angle: .8, reach: 14 },
  words: [{ t: 6.3, len: 2.2, hold: 1, kind: 'card', text: ADDRESS, say: 'Play it free in your browser', top: .412, high: .054 }] };
