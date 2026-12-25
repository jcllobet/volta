// What a company has at its street door: a sign that stands out from the wall with its logo on both sides, below it a green strip when it is looking for people, and a brass panel with the bell.
import * as THREE from 'three';
const W = 512, H = 1024, V = new THREE.Vector3();
/** Where things are in the one picture of a company, in shares of it: sign, strip, panel. */
const AT = { sign: [0, .5, 1, 1], strip: [0, .39, 1, .5], panel: [0, 0, .56, .39], brass: [.6, .02, .98, .37] };
let iron = null, box = null;
/** The dark metal of all signs: frame, arm, bracket. One geometry with a strip and one without. */
function frames() {
  if (box) return box; const part = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), join = L => { const P = [], N = [], I = []; let n = 0; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); I.push(...[...g.index.array].map(i => i + n)); n += g.attributes.position.count; g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
  const base = () => [part(.07, .66, .66, 0, 3.02, .5), part(.035, .035, .2, 0, 3.24, .09), part(.035, .035, .2, 0, 2.8, .09), part(.09, .56, .015, 0, 3.02, .008), part(.33, .5, .035, .62, 1.47, .012)]; return box = { plain: join(base()), hiring: join([...base(), part(.07, .19, .66, 0, 2.57, .5)]), post: join([...base(), part(.07, .19, .66, 0, 2.57, .5), part(.1, 3.4, .1, 0, 1.7, -.05), part(.66, .06, .05, .34, 1.62, -.025), part(.66, .06, .05, .34, 1.32, -.025), part(.05, 1.7, .05, .77, .85, -.025)]) }; // post: where there is no wall
}
function quads(hiring) {
  const P = [], N = [], U = [], I = [], quad = (c, n, [u0, v0, u1, v1]) => { const k = P.length / 3; for (const q of c) P.push(...q); for (let i = 0; i < 4; i++) N.push(...n); U.push(u0, v0, u1, v0, u1, v1, u0, v1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }, side = (s, y0, y1, r) => { const x = s * .037, a = .5 + s * .31, b = .5 - s * .31; quad([[x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a]], [s, 0, 0], r); };
  for (const s of [1, -1]) { side(s, 2.71, 3.33, AT.sign); if (hiring) side(s, 2.485, 2.655, AT.strip); } quad([[.47, 1.235, .031], [.77, 1.235, .031], [.77, 1.705, .031], [.47, 1.705, .031]], [0, 0, 1], AT.panel);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
/** The largest size at which the words fit into w, on up to two lines. */
function words(g, t, x, y, w, size, lines = 2) { const L = lines > 1 && t.length > 9 && t.includes(' ') ? t.split(' ').reduce((a, s) => { const l = a.at(-1); (l + ' ' + s).length <= Math.max(9, t.length / 2 + 2) ? a[a.length - 1] = (l + ' ' + s).trim() : a.push(s); return a; }, ['']) : [t]; let s = size; for (; s > 14; s -= 2) { g.font = `700 ${s}px Cabin, sans-serif`; if (L.every(l => g.measureText(l).width <= w)) break; } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + (i - (L.length - 1) / 2) * s * 1.08)); }
function paint(c, logo) {
  const e = document.createElement('canvas'), g = e.getContext('2d'), n = c.roles?.length || 0; e.width = W; e.height = H; g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
  if (logo) { const k = 400 / Math.max(logo.width, logo.height); g.drawImage(logo, 256 - logo.width * k / 2, 256 - logo.height * k / 2, logo.width * k, logo.height * k); } else { g.fillStyle = '#17181b'; words(g, c.name, 256, 260, 430, 120); }
  g.fillStyle = '#0f8a50'; g.fillRect(0, 512, W, 113); g.fillStyle = '#fff'; words(g, n > 1 ? `Busquem gent: ${n}` : 'Busquem gent', 256, 572, 460, 66, 1);
  // the panel: brass, name, bell with a lit ring
  const y0 = 625, w = 287, h = 399, q = g.createLinearGradient(0, y0, w, H); q.addColorStop(0, '#dcbc78'); q.addColorStop(.5, '#ab8741'); q.addColorStop(1, '#d2b16b'); g.fillStyle = q; g.fillRect(0, y0, w, h); g.fillStyle = '#fbf8ee'; g.fillRect(20, y0 + 22, w - 40, 128); if (logo) { const k = 104 / Math.max(logo.width, logo.height); g.drawImage(logo, w / 2 - logo.width * k / 2, y0 + 86 - logo.height * k / 2, logo.width * k, logo.height * k); } else { g.fillStyle = '#17181b'; words(g, c.name, w / 2, y0 + 88, w - 60, 46); }
  g.fillStyle = '#2b2114'; words(g, c.name, w / 2, y0 + 186, w - 36, 34, 1); g.fillStyle = '#2f2616'; g.beginPath(); g.arc(w / 2, y0 + 292, 68, 0, 7); g.fill(); g.strokeStyle = n ? '#46e08c' : '#ffd98a'; g.lineWidth = 11; g.beginPath(); g.arc(w / 2, y0 + 292, 54, 0, 7); g.stroke(); g.fillStyle = '#f6eedb'; g.beginPath(); g.arc(w / 2, y0 + 292, 41, 0, 7); g.fill(); return e;
}

export class Bells {
  /** o: scene, firsts, streets */
  constructor(o) { this.o = o; this.up = new Map(); this.dark = null; }
  has(id) { return this.up.has(id); }
  /** Puts up what belongs to a door (Door.door). Resolves when it can be seen. */
  async put(D) {
    if (this.has(D.id)) return; const B = { root: null }; this.up.set(D.id, B); iron ??= new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: .5, metalness: .6 }); const c = D.c, logo = c.logo ? await load(`./data/logos/${c.logo}`) : null, hiring = !!c.roles?.length;
    const map = new THREE.CanvasTexture(paint(c, logo)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const m = B.face = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: this.glow, roughness: .45 }), g = B.root = new THREE.Group(), face = new THREE.Mesh(quads(hiring), m), body = new THREE.Mesh(frames()[D.free ? 'post' : hiring ? 'hiring' : 'plain'], iron); face.name = body.name = 'company sign'; body.castShadow = true; face.receiveShadow = body.receiveShadow = true; g.add(face, body); g.position.set(D.wx, this.o.streets.height(D.x, D.z), D.wz); g.rotation.y = Math.atan2(D.nx, D.nz); g.updateMatrixWorld(true);
    B.free = () => { this.o.scene.remove(g); face.geometry.dispose(); map.dispose(); m.dispose(); }; await this.o.firsts?.ready(g, this.o.scene); if (this.up.get(D.id) === B) this.o.scene.add(g); else B.free();
  }
  drop(id) { const B = this.up.get(id); this.up.delete(id); B?.root?.parent && B.free(); }
  get glow() { return this.dark ? .5 : .06; }
  night(on) { if (on === this.dark) return; this.dark = on; for (const B of this.up.values()) if (B.face) B.face.emissiveIntensity = this.glow; }
  /** The lamp of the bell answers. */
  press(id) { const m = this.up.get(id)?.face; if (!m) return; m.emissiveIntensity = 1.4; setTimeout(() => { m.emissiveIntensity = this.glow; }, 700); }
}
