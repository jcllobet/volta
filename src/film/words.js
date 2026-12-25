// Words on the screen, drawn at the size of the final picture (never scaled up), so that they stay sharp in 4K.
// A shot lists them: words: [{ t, len, kind, text, ... }, ...]. Kinds:
//   combo  { text, times, at }  the name of a trick and its multiplier      points { text, at }     "+250", jumps up and floats off
//   passed { text, under }  MISSION PASSED across the picture           stamp  { text, at }     HIRED, comes down hard and a little askew
//   say    { text, who }    a spoken line at the foot of the picture    meter  { text }         the fare, top right
//   title  { text, under }  the film's name and address
// t and len in seconds of the shot; at: [across, down] from 0 to 1.
import * as THREE from 'three';
import { clamp } from '../data.js';
import { smooth } from './track.js';
import { logo } from './tile.js';
const NARROW = "'Archivo Narrow', 'Arial Narrow', sans-serif", ROUND = "Cabin, 'Gill Sans', 'Gill Sans Nova', Optima, sans-serif";
/** 0 to 1 with a small swing past the end, in d seconds. */
const spring = (t, d = .28) => { const u = clamp(t / d, 0, 1); return u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(7.5 * u) * (1 - u); };

const DRAW = {
  // PROTOTYPE 9a: the logo, what to do and where, over a shade that rises from the foot of the picture
  card(g, q, t, out, X) { const s = g.createLinearGradient(0, X(.5625 * .72), 0, X(.5625)); s.addColorStop(0, 'rgba(5, 8, 22, 0)'); s.addColorStop(.55, 'rgba(5, 8, 22, .62)'); s.addColorStop(1, 'rgba(5, 8, 22, .72)'); g.fillStyle = s; g.fillRect(0, X(.5625 * .72), X(1), X(.5625 * .28)); logo(g, X(.5), X(.5625 * q.top), X(q.high)); g.textAlign = 'center'; g.shadowColor = 'rgba(4, 7, 20, .8)'; g.shadowBlur = X(.006); g.font = `600 ${X(.0265)}px ${ROUND}`; g.letterSpacing = `${X(.0006)}px`; g.fillStyle = '#ffd98c'; g.fillText(q.say, X(.5), X(.5625 * .868)); g.font = `600 ${X(.034)}px ${ROUND}`; g.letterSpacing = `${X(.0014)}px`; g.fillStyle = '#fff'; g.fillText(q.text, X(.5), X(.5625 * .940)); },
  combo(g, q, t, out, X) { const k = spring(t), s = 1 + 1.4 * (1 - k); const [x, y] = q.at || [.5, .8]; g.translate(X(x), X(.5625 * y)); g.scale(s, s); g.rotate(-.035); g.globalAlpha *= clamp(t / .06, 0, 1); g.textAlign = 'center'; edged(g, q.text, 0, 0, X(.047), NARROW, '#ffd23f', X); if (q.times) { const j = spring(t - .18, .3); if (j > 0) { g.save(); g.translate(0, X(.047)); g.scale(2.2 - 1.2 * j, 2.2 - 1.2 * j); edged(g, `x${q.times}`, 0, 0, X(.04), NARROW, '#fff', X); g.restore(); } } },
  points(g, q, t, out, X) { const [x, y] = q.at || [.5, .4], k = spring(t, .22); g.translate(X(x), X(y * .5625) - X(.03) * smooth(t / 1.2)); g.scale(k, k); g.textAlign = 'center'; edged(g, q.text, 0, 0, X(.036), NARROW, '#8df06a', X); },
  passed(g, q, t, out, X) { const k = smooth(t / .22), y = X(.5625 * .5); g.fillStyle = `rgba(8, 9, 12, ${.62 * k})`; g.fillRect(0, y - X(.075) * k, X(1), X(.15) * k); g.textAlign = 'center'; g.globalAlpha *= clamp(t / .12, 0, 1); const s = 1.35 - .35 * spring(t, .35); g.translate(X(.5), y + X(q.under ? .012 : .024)); g.scale(s, s); edged(g, q.text || 'MISSION PASSED', 0, 0, X(.074), NARROW, '#ffc93c', X); if (q.under) { g.font = `600 ${X(.021)}px ${ROUND}`; g.fillStyle = '#fff'; g.fillText(q.under, 0, X(.042)); } },
  stamp(g, q, t, out, X) { const [x, y] = q.at || [.5, .5], k = smooth(t / .11), s = 2.6 - 1.6 * k, f = X(.07); g.translate(X(x), X(y * .5625)); g.rotate(-.16); g.scale(s, s); g.globalAlpha *= k * .93; g.font = `700 ${f}px ${NARROW}`; g.textAlign = 'center'; const w = g.measureText(q.text).width / 2 + X(.018); g.strokeStyle = g.fillStyle = '#c8201c'; g.lineWidth = X(.0052); g.strokeRect(-w, -f * .68, w * 2, f * 1.02); g.fillText(q.text, 0, f * .13); },
  say(g, q, t, out, X) { g.globalAlpha *= clamp(t / .1, 0, 1); g.font = `600 ${X(.0195)}px ${ROUND}`; g.textAlign = 'center'; g.lineJoin = 'round'; const y = X(.5625 * .925), s = q.who ? `${q.who}: ${q.text}` : q.text; g.strokeStyle = 'rgba(0, 0, 0, .8)'; g.lineWidth = X(.0042); g.strokeText(s, X(.5), y); g.fillStyle = '#fff'; g.fillText(s, X(.5), y); },
  meter(g, q, t, out, X) { g.globalAlpha *= clamp(t / .1, 0, 1); if (q.big) { const s = 1.5 - .5 * spring(t, .25); g.translate(X(.965), X(.03)); g.scale(q.big * s, q.big * s); g.translate(-X(.965), -X(.03)); } g.font = `700 ${X(.026)}px ${NARROW}`; g.textAlign = 'right'; const w = g.measureText(q.text).width, x = X(.965), y = X(.062); g.fillStyle = 'rgba(16, 17, 20, .82)'; g.beginPath(); g.roundRect(x - w - X(.012), y - X(.027), w + X(.024), X(.038), X(.006)); g.fill(); g.fillStyle = '#ffd23f'; g.fillText(q.text, x, y); },
  title(g, q, t, out, X) { g.globalAlpha *= smooth(t / .7); g.textAlign = 'center'; g.fillStyle = '#fff6e2'; g.shadowColor = 'rgba(4, 7, 20, .7)'; g.shadowBlur = X(.008); const y = X(.5625 * (q.y ?? .9)); g.font = `600 ${X(q.size ?? .026)}px ${ROUND}`; g.letterSpacing = `${X(.0018)}px`; g.fillText(q.text, X(.5), y); if (q.under) { g.font = `500 ${X((q.size ?? .026) * .52)}px ${ROUND}`; g.letterSpacing = `${X(.0012)}px`; g.fillStyle = '#ffd98c'; g.fillText(q.under, X(.5), y + X((q.size ?? .026) * 1.05)); } },
};
/** Heavy letters with a dark rim, readable over anything. */
function edged(g, s, x, y, size, font, fill, X) { g.font = `700 ${size}px ${font}`; g.lineJoin = 'round'; g.strokeStyle = 'rgba(12, 13, 17, .94)'; g.lineWidth = size * .17; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); }

/** The sheet of glass before the lens on which the words stand. */
export class Words {
  constructor(renderer) { this.r = renderer; this.c = document.createElement('canvas'); this.g = this.c.getContext('2d'); this.key = ''; }
  async load(list = []) { this.list = list; this.key = ''; if (list.length) await Promise.all(['700 40px "Archivo Narrow"', '600 40px Cabin', '500 40px Cabin'].map(f => document.fonts.load(f).catch(() => {}))); }
  /** The words at time t for a picture of w x h, or null when nothing is said. */
  at(t, w, h) {
    const on = (this.list || []).filter(q => t >= q.t - 1e-6 && t < q.t + (q.len ?? 1.2)); if (!on.length) return null; const { c, g } = this; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.t?.dispose(); this.t = null; }
    const key = `${w} ${on.map(q => `${q.text}${Math.min(t - q.t, 1.5).toFixed(3)} ${Math.max(0, t - q.t - (q.len ?? 1.2) + .2).toFixed(3)}`)}`; if (key !== this.key || !this.t) { this.key = key; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); for (const q of on) { const D = DRAW[q.kind || 'combo']; if (!D) throw new Error('film: no words of the kind ' + q.kind); g.save(); g.globalAlpha = q.hold ? 1 : clamp((q.t + (q.len ?? 1.2) - t) / .15, 0, 1); D(g, q, t - q.t, 0, k => k * w); g.restore(); } if (!this.t) { this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.NoColorSpace; this.t.generateMipmaps = false; this.t.minFilter = this.t.magFilter = THREE.LinearFilter; this.t.premultiplyAlpha = true; } this.t.needsUpdate = true; }
    return this.t;
  }
}
