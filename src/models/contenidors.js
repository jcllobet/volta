// The five big street bins in a row at the kerb: rest (grey), glass (green), paper (blue), packaging (yellow) and organic (brown). 9.4 m long, in the place of parked cars.
// People use them from the pavement: that side is -z. The road sees their backs, with reflecting chevrons.
export const meta = {
  id: 'contenidors', name: 'Recycling bins', kind: 'street',
  about: 'Grey, green, blue, yellow, brown. Every child in Barcelona knows which is which; visitors stand there holding a bottle.',
  place: { order: 12, at: 'bay', every: 60, chance: .5, districts: { gotic: 0, raval: .3, born: .2, barceloneta: .5, ciutadella: 0, '*': 1 }, size: [9.4, 1.55], tall: 1.75, face: 'wall', apart: 110, near: 26, far: 190, maxNear: 4, maxFar: 18, max: 420, farShadow: true },
};
const BINS = [['RESTA', 0x6f7577, '#5e6466'], ['VIDRE', 0x2f7d45, '#2c7a42'], ['PAPER I CARTRÓ', 0x23599c, '#215697'], ['ENVASOS', 0xe2ad1c, '#e0a918'], ['ORGÀNICA', 0x7a4a2a, '#754626']];
const BODY = 0x92979a, DARK = 0x43494c, W = 1.78, STEP = 1.88;

export function build(k, detail) {
  const far = !!detail, { put, box, cyl, skin, THREE } = k, Q = Math.PI / 2, matte = [], metal = [], rubber = [], prints = [], N = far ? 8 : 28;
  /** Rounded rectangle seen from above, counter-clockwise from outside as the angle grows. */
  const ring = (w, d, y, p = 5, z = 0) => Array.from({ length: N }, (_, i) => { const a = (i + (far ? .5 : 0)) / N * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = (Math.abs(s) ** p + Math.abs(c) ** p) ** (-1 / p); return [s * r * w / 2, y, c * r * d / 2 + z]; });
  const cut = (g, x, y, w, h) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / 1024, 1 - (y + (1 - u.getY(i)) * h) / 1024); return g; }, mud = new THREE.Color(0x524a3e);
  BINS.forEach(([word, hex], b) => {
    const M = [], S = [], R = [], P = [], h = q => k.hash(b * 7 + q, 5), flat = b === 1 || b === 2 || b === 3;
    // tub, narrower at the foot, with ribs pressed into it; a dark collar; the lid in its colour
    M.push(skin((far ? [[.92, .8, .12], [1, .93, 1.12]] : [[.86, .74, .1], [.9, .78, .13], [.93, .83, .42], [.935, .84, .46], [.955, .87, .72], [.96, .88, .76], [.99, .925, 1.09], [1, .935, 1.12]]).map(([a, d, y]) => ring(W * a, 1.4 * d, y)), BODY, { closeU: true }));
    if (!far) M.push(put(skin([ring(W * .86, 1.4 * .74, 0), ring(.01, .01, 0)], 0x2b2f31, { closeU: true }), { scale: [1, 1, 1], at: [0, .1, 0], rot: [Math.PI, 0, 0] }));
    M.push(skin((far ? [[1.03, .97, 1.1], [1.03, .97, 1.24]] : [[1, .935, 1.1], [1.035, .975, 1.11], [1.045, .985, 1.14], [1.045, .985, 1.2], [1.02, .955, 1.235]]).map(([a, d, y]) => ring(W * a, 1.4 * d, y)), DARK, { closeU: true }));
    M.push(k.shade(skin((far ? [[1.0, .94, 1.23], [.93, .84, 1.55], [.55, .4, 1.7], [.001, .001, 1.71]] : [[1.005, .94, 1.23], [1.0, .93, 1.32], [.965, .885, 1.47], [.88, .77, 1.6], [.72, .58, 1.68], [.4, .3, 1.715], [.001, .001, 1.72]]).map(([a, d, y]) => ring(W * a, 1.4 * d, y, y > 1.5 ? 3.4 : 5)), hex, { closeU: true }), (x, y, z, c) => { c.multiplyScalar(.92 + .14 * k.hash(Math.round(x * 5) + b, Math.round(z * 5))); if (y > 1.6) c.lerp(new THREE.Color(0xb3aea1), .1); })); // sun and dust on top
    if (!far) {
      // side arms the lorry takes hold of, hinge covers, wheels of the brake, pedal
      for (const s of [-1, 1]) { M.push(put(k.plate([[-.09, 0], [.09, 0], [.05, .62], [-.05, .62]], .05, DARK, [], .01), { rot: [0, Q, 0], at: [s * (W / 2 + .005), .62, 0] })); S.push(cyl(.05, .05, .09, 0xb2b7b8, 14, s * (W / 2 + .045), 1.02, 0, 0, 0, Q), box(.016, .42, .07, 0xa3a8a9, s * (W / 2 + .034), .82, 0)); for (const z of [-.42, .42]) R.push(box(.18, .1, .16, 0x1b1d1e, s * .62, .05, z)); }
      for (const x of [-.52, 0, .52]) M.push(put(k.plate([[-.035, 0], [.035, 0], [.022, .15], [-.022, .15]], .03, 0x7f8588, [], .006), { rot: [.09, Math.PI, 0], at: [x, .3, -.59] }), put(k.plate([[-.05, 0], [.05, 0], [.04, .55], [-.04, .55]], .022, 0x858b8e, [], .006), { rot: [-.13, 0, 0], at: [x, .42, .575] }));
      S.push(k.tube([[-.42, .3, -.55], [-.42, .2, -.72], [-.3, .17, -.77], [.3, .17, -.77], [.42, .2, -.72], [.42, .3, -.55]], .014, 0xa9aeaf, 26, 6)); M.push(box(.5, .018, .07, 0x24282a, 0, .185, -.765));
      // mouths: round holes for glass, a letterbox for paper, a hatch with a handle for the rest
      const face = (g, y, z, tip = .16) => put(g, { at: [0, y, z], rot: [tip, Math.PI, 0] });
      if (b === 1) for (const x of [-.42, .42]) M.push(face(k.lathe([[.17, 0], [.165, .03], [.12, .04], [.115, .0]], 0x1d2022, 18).rotateX(Q).translate(x, 0, 0), 1.42, -.632), face(k.paint(new THREE.CircleGeometry(.12, 16), 0x050606).translate(x, 0, .004), 1.42, -.635)); else if (flat) M.push(face(k.plate([[-.6, -.11], [.6, -.11], [.6, .11], [-.6, .11]], .05, 0x1d2022, [[[-.55, -.06], [.55, -.06], [.55, .06], [-.55, .06]]], .008), 1.41, -.64), face(box(1.12, .13, .01, 0x050606), 1.41, -.638)); else { M.push(face(k.plate([[-.62, -.14], [.62, -.14], [.58, .15], [-.58, .15]], .04, hex, [], .012), 1.4, -.65, .2)); S.push(k.tube([[-.24, 1.33, -.68], [-.2, 1.32, -.73], [.2, 1.32, -.73], [.24, 1.33, -.68]], .012, 0xb0b5b6, 16, 6)); }
      // stickers and scribbles: front, back
      P.push(put(cut(k.card(1.1, .5), b % 2 * 512, Math.floor(b / 2) * 233, 512, 233), { rot: [.105, Math.PI, 0], at: [0, .84, -.6445] }), put(cut(k.card(1.1, .5), b % 2 * 512, Math.floor(b / 2) * 233, 512, 233), { rot: [-.105, 0, 0], at: [0, .84, .6445] }));
      for (const s of [-1, 1]) for (const f of [-1, 1]) P.push(put(cut(k.card(.15, .5), s > 0 ? 512 : 600, 480, 80, 220), { rot: [f < 0 ? .1 : -.1, f < 0 ? Math.PI : 0, 0], at: [s * .755, .8, f * .636] }));
    } else P.push(put(cut(k.card(1.1, .5), b % 2 * 512, Math.floor(b / 2) * 233, 512, 233), { rot: [-.12, 0, 0], at: [0, .84, .68] }));
    for (const g of M) k.shade(g, (x, y, z, c) => { if (y < .6) c.lerp(mud, .55 * (1 - y / .6)); });
    const to = { at: [(b - 2) * STEP, 0, (h(1) - .5) * .08], rot: [0, (h(2) - .5) * .05, 0] }; matte.push(...put(M, to)); metal.push(...put(S, to)); rubber.push(...put(R, to)); prints.push(...put(P, to));
  });
  if (!far) { // what would not fit, on the pavement (the kerb is .92 in front, .12 up): a bag, a flattened box, a chair somebody hopes to pass on
    matte.push(put(k.body([{ at: [0, .02, 0], r: [.2, .2] }, { at: [0, .14, 0], r: [.25, .23] }, { at: [.02, .3, 0], r: [.17, .16] }, { at: [.03, .38, .01], r: [.045, .04] }, { at: [.05, .44, .02], r: [.07, .05] }], 0x25282a, 12), { at: [-4.2, .12, -1.22] }), put(box(.62, .78, .03, 0xa98556), { rot: [.2, .1, .04], at: [1.85, .52, -1.0] }), put(box(.5, .66, .02, 0xb38f5e), { rot: [.26, -.15, -.03], at: [2.0, .47, -1.08] }));
  }
  const sheet = k.decal(k.merge(prints), 1024, 1024, (c) => {
    c.clearRect(0, 0, 1024, 1024); const R = k.hash; c.textBaseline = 'middle'; BINS.forEach(([word, , col], b) => { const x = b % 2 * 512, y = Math.floor(b / 2) * 233; c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath(); c.roundRect(96, 14, 320, 92, 10); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `700 50px ${k.FONT}`; c.fillText(word, 256, 62, 296);
      c.textAlign = 'left'; const names = ['Kroma', 'sab7', 'NÚVOL', 'oi!', 'Mar 21']; c.save(); c.translate(40 + R(b, 1) * 170, 168); c.rotate(-.08 + R(b, 2) * .12); c.transform(1, 0, -.25, 1.2, 0, 0); c.font = `italic 900 ${62 + R(b, 3) * 26}px "Brush Script MT", "Marker Felt", cursive`; c.fillStyle = c.strokeStyle = ['#17191e', '#e4e6e2', '#a8262b', '#17191e', '#dfe2df'][b]; c.lineWidth = 3; c.strokeText(names[b], 0, 0); c.fillText(names[b], 0, 0); c.restore();
      const st = (X, Y, a, w, h, f, t, tc) => { c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = f; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = tc; c.font = '700 20px sans-serif'; c.textAlign = 'center'; c.fillText(t, 0, 1, w * .88); c.restore(); }; st(420, 150 + R(b, 5) * 40, -.1 + R(b, 6) * .2, 92, 52, ['#d3a62a', '#c0402f', '#e5e1d3', '#2f6f9a', '#3d7f58'][b], ['ES LLOGA', 'BUIDEM', 'CLASSES', 'RUMBA', 'HORT'][b], b === 2 || b === 0 ? '#222' : '#fff'); c.restore(); });
    for (const [x, d] of [[512, 1], [600, -1]]) { c.save(); c.beginPath(); c.rect(x, 480, 80, 220); c.clip(); c.fillStyle = '#e9e8e2'; c.fillRect(x, 480, 80, 220); c.fillStyle = '#c4261d'; for (let i = -2; i < 7; i++) { const y = 480 + i * 56; c.beginPath(); c.moveTo(x, y + (d > 0 ? 0 : 60)); c.lineTo(x + 80, y + (d > 0 ? 60 : 0)); c.lineTo(x + 80, y + (d > 0 ? 88 : 28)); c.lineTo(x, y + (d > 0 ? 28 : 88)); c.fill(); } c.restore(); }
  }, { key: 'contenidors-sheet', clear: 1, rough: .6 });
  return { parts: { matte, ...(far ? {} : { metal, rubber }) }, extra: [sheet] };
}
