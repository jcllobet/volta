// Traffic sign on a grey post, 2.95 m tall. There are eight signs on one sheet, and each copy shows the one its place in the town gives it. The face looks to the drivers (-z).
export const meta = {
  id: 'senyal', name: 'Traffic sign', kind: 'street',
  about: 'Càrrega i descàrrega: loading and unloading. For half the vans of the city these are the two most important words there are.',
  place: { order: 40, at: 'kerb', every: 48, chance: .5, streets: ['main', 'high', 'side'], districts: { gotic: .35, born: .4, ciutadella: .3, '*': 1 }, size: [.3, .3], tall: 2.95, out: .42, walk: 1.4, face: 'traffic', turn: .07, apart: 22, solid: .07, near: 22, far: 170, maxNear: 8, maxFar: 50, max: 900 },
};
const POST = 0x8f9596, N = 8;

let face; // one material for every copy: front from the sheet, back bare aluminium with the same outline
function faceMaterial(k) {
  if (face) return face; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), F = k.FONT, P = Math.PI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
  const BL = '#1c5fb0', RD = '#c4201f', WH = '#f3f3ee', BK = '#1c1e20', disc = (r, f, y = 128) => { g.fillStyle = f; g.beginPath(); g.arc(128, y, r, 0, 7); g.fill(); }, sq = (f, x, y, w, h, r = 12) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, t = (s, y, px, f, max = 220, w = 700) => { g.font = `${w} ${px}px ${F}`; g.fillStyle = f; g.fillText(s, 128, y, max); }, line = (f, w, ...p) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  const plate = (L, y = 262, f = WH, ink = BK) => { const h = 16 + L.length * 30; sq(BK, 12, y, 232, h, 9); sq(f, 15, y + 3, 226, h - 6, 7); L.forEach((s, i) => t(s, y + 24 + i * 30, 25, ink, 210)); }, arrow = (x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = f; g.fillRect(-.11 * s, -.1 * s, .22 * s, .6 * s); g.beginPath(); g.moveTo(-.34 * s, 0); g.lineTo(0, -.46 * s); g.lineTo(.34 * s, 0); g.fill(); g.restore(); };
  const stop = both => { disc(122, WH); disc(118, RD); disc(94, BL); g.save(); g.beginPath(); g.arc(128, 128, 97, 0, 7); g.clip(); line(RD, 24, [58, 58], [198, 198]); if (both) line(RD, 24, [198, 58], [58, 198]); g.restore(); };
  const S = [
    () => { stop(1); plate(['Excepte bus']); },
    () => { stop(0); plate(['Càrrega', 'i descàrrega', 'Feiners 8-14 h']); },
    () => { sq(WH, 10, 10, 236, 236, 16); sq(BL, 16, 16, 224, 224, 12); t('P', 138, 200, WH); plate(['Residents', 'Zona 14'], 262, '#3f9a55', WH); },
    () => { disc(122, WH); disc(118, RD); sq(WH, 40, 106, 176, 46, 4); plate(['Excepte', 'veïns i bicis']); },
    () => { sq(WH, 8, 28, 240, 200, 12); sq(BL, 14, 34, 228, 188, 9); g.save(); arrow(150, 128, P / 2, 190, WH); g.fillStyle = WH; g.fillRect(40, 107, 100, 42); g.restore(); },
    () => { disc(122, WH); disc(118, RD); disc(90, WH); t('30', 136, 116, BK, 170); plate(['Zona escolar'], 262, '#f0c22e'); },
    () => { disc(122, WH); disc(117, BL); g.strokeStyle = WH; g.lineWidth = 9; for (const x of [82, 174]) { g.beginPath(); g.arc(x, 150, 30, 0, 7); g.stroke(); } line(WH, 9, [82, 150], [104, 104], [156, 104], [122, 150], [82, 150]); line(WH, 9, [174, 150], [152, 88], [170, 84]); line(WH, 9, [122, 150], [98, 90]); line(WH, 10, [84, 88], [112, 88]); },
    () => { sq(BK, 4, 8, 248, 352, 10); sq(WH, 7, 11, 242, 346, 8); sq(BL, 12, 122, 232, 116, 4); const d = [['Centre ciutat', 40, BK, 0], ['Platges', 152, WH, P / 2], ['Sants', 268, BK, -P / 2]]; g.textAlign = 'left'; for (const [s, y, f, a] of d) { g.font = `700 33px ${F}`; g.fillStyle = f; g.fillText(s, 22, y, 168); arrow(218, y + 4, a, 42, f); } g.font = `500 22px ${F}`; g.fillStyle = BK; g.fillText('Estació', 22, 78); g.fillText('Hospital', 22, 312); g.fillStyle = WH; g.fillText('Port Olímpic', 22, 196); g.textAlign = 'center'; },
  ];
  S.forEach((f, i) => { g.save(); g.translate(i % 4 * 256, Math.floor(i / 4) * 512); f(); g.globalCompositeOperation = 'source-atop'; for (let j = 0; j < 26; j++) { g.fillStyle = `rgba(74,66,54,${.05 + k.hash(i, j) * .1})`; g.fillRect(k.hash(j, i + 9) * 256, k.hash(i + 30, j) * 380, 2 + k.hash(j, 5) * 5, 20 + k.hash(j, 6) * 90); } if (i % 3 === 1) { g.save(); g.translate(176, 176); g.rotate(-.3); g.fillStyle = '#e4e0d2'; g.fillRect(-30, -17, 60, 34); g.fillStyle = '#24282c'; g.font = '700 15px sans-serif'; g.fillText('SOROLL', 0, 1); g.restore(); } g.restore(); });
  const m = new k.THREE.CanvasTexture(c); m.colorSpace = k.THREE.SRGBColorSpace; m.anisotropy = 8; face = new k.THREE.MeshStandardMaterial({ map: m, roughness: .38, alphaTest: .5, side: k.THREE.DoubleSide }); face.name = 'senyal-face';
  face.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      mat4 sm = modelMatrix;
      #ifdef USE_INSTANCING
      sm = sm * instanceMatrix;
      #endif
      float pick = mod(floor(sm[3].x * .37) * 3. + floor(sm[3].z * .29) * 5., ${N}.); vMapUv = vec2((mod(pick, 4.) + uv.x) / 4., (1. - floor(pick / 4.) + uv.y) / 2.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(.2, .208, .212);');
  };
  face.customProgramCacheKey = () => 'senyal-face'; return face;
}

export function build(k, detail) {
  const far = !!detail, { put, box, cyl, lathe, THREE } = k, Q = Math.PI / 2, paint = [], metal = [];
  const plates = put(k.card(.64, 1.28), { rot: [0, Math.PI, 0], at: [0, 2.28, -.047] }); // the drawn part is its upper three quarters
  if (far) return { parts: { paint: [k.paint(new THREE.CylinderGeometry(.03, .03, 2.95, 4, 1, true), POST, 0, 1.475, 0)] }, extra: [{ geo: plates, mat: faceMaterial(k) }] };
  paint.push(lathe([[.03, 0], [.03, 2.93]], POST, 14), lathe([[.034, 2.925], [.034, 2.95], [.02, 2.958], [0, 2.96]], 0x34393b, 14), lathe([[.055, 0], [.05, .012], [.031, .03]], 0x74746c, 14)); for (const y of [2.76, 2.45, 2.2]) metal.push(lathe([[.031, y - .015], [.0345, y - .015], [.0345, y + .015], [.031, y + .015]], 0xaab0b1, 14), box(.12, .03, .012, 0xa0a6a7, 0, y, -.038), cyl(.007, .007, .02, 0xc4c8c8, 6, .042, y, -.028, Q), cyl(.007, .007, .02, 0xc4c8c8, 6, -.042, y, -.028, Q));
  const mud = new THREE.Color(0x544c3e); for (const g of paint) k.shade(g, (x, y, z, c) => { if (y < .5) c.lerp(mud, .55 * (1 - y / .5)); });
  const stuck = k.decal(k.paint(new THREE.CylinderGeometry(.0312, .0312, .42, 14, 1, true), 0xffffff, 0, 1.42, 0), 256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const st = (x, y, a, bw, bh, col, t, tc, px) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.fillStyle = tc; c.font = `700 ${px}px sans-serif`; c.fillText(t, 0, 2, bw * .88); c.restore(); }; st(128, 90, .06, 84, 90, '#e6e2d4', 'CLASSES', '#7d2320', 17); st(60, 210, -.1, 76, 56, '#c0402f', 'PROU!', '#fff', 22); st(170, 250, .12, 70, 70, '#24282c', 'RUMBA', '#e2b52d', 18); st(110, 390, -.05, 88, 60, '#3d7f58', 'HORT', '#fff', 24); st(220, 420, .08, 60, 90, '#d3a62a', '?', '#1b1b1b', 46); }, { key: 'senyal-stickers', clear: 1, rough: .6 });
  return { parts: { paint, metal }, extra: [{ geo: plates, mat: faceMaterial(k) }, stuck] };
}
