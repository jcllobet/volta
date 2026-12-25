// The open data draw the two tracks of L4 up to .45 m beside where they lie and their height is only reckoned. Within the station they are laid on the measured lines, and eased back over the way to the next stations, so that trains stand at the edge of these platforms.
import { T, track } from '../../timetable.js';
import { FRAME, RAIL, track as line, HILL, SEA } from './plan.js';

const EASE = 130, soft = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export function settle() {
  const c = Math.cos(FRAME.yaw), s = Math.sin(FRAME.yaw);
  T.tracks.forEach((t, i) => {
    if (t.settled || !t.lines.some(l => (l.id ?? l) === 'L4')) return; const P = track(i), n = P.x.length; let hit = false, off = null;
    const own = Array.from({ length: n }, (_, k) => { const x = P.x[k] - FRAME.x, z = P.z[k] - FRAME.z; return [x * c + z * s, z * c - x * s]; });
    for (let k = 0; k < n; k++) { const [a, z] = own[k]; if (Math.abs(z) < 30 && Math.abs(a) < 4) { hit = true; off = FRAME.y + RAIL - P.y[k]; } } if (!hit) return; t.settled = true; for (const q of t.stops) if (q.stop.station === 'urquinaona') q.stop.y = FRAME.y;
    for (let k = 0; k < n; k++) { const [a, z] = own[k]; if (Math.abs(a) > 150 || Math.abs(z) > 220) continue; const far = z < HILL ? HILL - z : z > SEA ? z - SEA : 0; P.y[k] += off * (1 - soft((far - 12) / EASE)); const w = 1 - soft((far - 6) / 26), b = a + (line(t.dir ? 1 : 0, z) - a) * w; P.x[k] = FRAME.x + b * c - z * s; P.z[k] = FRAME.z + b * s + z * c; }
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), dx = P.x[b] - P.x[a], dz = P.z[b] - P.z[a], l = Math.hypot(dx, dz) || 1; P.tx[k] = dx / l; P.tz[k] = dz / l; P.ty[k] = (P.y[b] - P.y[a]) / (P.m[b] - P.m[a] || 1); }
  });
}
