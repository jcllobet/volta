// The first ride: six small things, each learnt by doing it. Under a minute and a half; Enter ends it at any time.
import { on, emit } from './bus.js';
export class Lesson {
  constructor(o) {
    Object.assign(this, o); this.i = -1; this.c = {}; this.t = 0; this.hold = 0; const up = (k, n = 1) => { if (this.i >= 0 && !this.hold) this.c[k] = (this.c[k] || 0) + n; };
    on('trick', e => up(e.id)); on('air', () => up('jump')); on('combo', e => { if (e.n > 1) up('combo'); }); on('finger', () => up('finger')); this.up = up; this.was = 0;
  }
  get on() { return this.i >= 0; }
  steps() {
    const c = this.c, K = k => this.keys.cap(k), lit = (k, on) => on ? K(k).replace('<kbd>', '<kbd class="on">') : K(k), pad = this.keys.pad, half = (...L) => L.reduce((a, x) => a + Math.min(1, x), 0) / L.length;
    return [
      { title: 'Ride', text: `Hold ${K('go')} to pedal. Steer with ${pad ? K('left') : lit('left', c.left > .3) + lit('right', c.right > .3)}`, k: half((c.m || 0) / 18, (c.left || 0) / .35, (c.right || 0) / .35) },
      { title: 'Stop and skid', text: `Get going, brake with ${lit('brake', c.brake)}. Then ride and skid with ${lit('skid', c.skid)}`, k: half(c.brake || 0, c.skidT / .4 || 0), small: `Hold ${pad ? 'LT' : 'S'} at a stop to walk back. Stuck? Press ${pad ? '<b style="display:inline;font-size:inherit">Menu</b>, then the map' : 'R'}.` },
      { title: 'Hop', text: `Tap ${lit('hop', c.jump)}. Now hold it and let go: that goes higher`, k: half(c.jump || 0, c.high || 0) },
      { title: 'Wheelie', text: `Ride, then hold ${K('wheel')}. ${pad ? 'Left stick back' : K('brake')} lifts the nose, ${pad ? 'forward' : K('go')} brings it down`, k: (c.wheel || 0) / 2, small: 'Keep the white mark in the green. Two seconds will do' },
      { title: 'A combo', text: `Hold ${K('hop')}, let go, and in the air tap ${lit('bars', c.bars)}. Land on both wheels`, k: half(c.bars || 0, c.combo || 0), small: 'Tricks in one chain multiply. Fall, and they are gone' },
      { title: 'Manners', text: `Ring the bell with ${lit('bell', c.bell)}. Raise a finger with ${lit('finger', c.finger)}`, k: half(c.bell || 0, c.finger || 0) },
    ];
  }
  start() { this.i = 0; this.c = {}; this.t = 0; this.hold = 0; emit('lesson', { on: true }); }
  end(skipped) { if (!this.on) return; this.i = -1; this.saved.taught = true; this.save(); emit('lesson', { on: false }); this.hud.teach(null); if (!skipped) this.took = this.t; }
  update(dt) {
    if (!this.on) return; const B = this.bike, I = this.I, T = this.tricks; this.t += dt; if (this.hold) { this.hold -= dt; if (this.hold <= 0) { this.hold = 0; this.i++; this.c = {}; if (this.i > 6) this.end(); } return; }
    if (this.i > 5) return; const v = Math.abs(B.v); if (T.mode === 'ground') { this.up('m', v * dt); if (I.steer < -.3 && v > 1) this.up('left', dt); if (I.steer > .3 && v > 1) this.up('right', dt); if (I.brake && v > .5 && this.was > 1.5) this.up('brake'); if (B.skid > .5 && this.c.brake) this.up('skidT', dt); if (this.c.skidT > .3) this.c.skid = 1; } if (T.mode === 'wheelie') this.up('wheel', dt); this.was = v;
    if (this.steps()[this.i].k >= .999) { this.sound.ping(784, .16, .06, 'triangle'); this.sound.ping(1047, .3, .06, 'triangle', .1); if (this.i === 5) { this.i = 6; this.hold = 3.2; this.sound.found(); this.fx.burst('confetti', B); this.t0 = this.t; } else this.hold = .75; }
  }
  show() { if (!this.on) return null; if (this.i >= 6) return { title: 'Ara sí. Barcelona is yours.', text: 'The rest is under Menu, Tricks', done: true }; const s = this.steps()[Math.min(5, this.i)]; return this.hold ? { ...s, k: 1, done: true } : { ...s, title: `${this.i + 1}/6 ${s.title}`, small: `${s.small ? s.small + '<br>' : ''}${this.keys.cap('enter').replace(/<\/?kbd>/g, '')} ends the lesson` }; }
}
