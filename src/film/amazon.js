// The mark of the firm in shot 13, drawn as strokes and curves on a canvas, so that it is sharp at any size. Used only while BRAND in office.js is 'amazon'.
// Letters stand on y 0, x to the right, y up; the small letters are 1 high.
const W = .27; // how thick a stroke is
const GLYPH = { // width, and strokes: M/L points, C curves; Z closes
  a: [.92, [['M', .70, 0, 'L', .70, .60, 'C', .70, .80, .60, .875, .43, .875, 'C', .30, .875, .20, .845, .11, .80], ['M', .70, .565, 'C', .52, .575, .135, .56, .135, .30, 'C', .135, .06, .50, .06, .70, .30]]],
  m: [1.42, [['M', .135, 0, 'L', .135, 1], ['M', .135, .62, 'C', .20, .80, .32, .875, .44, .875, 'C', .60, .875, .68, .78, .68, .60, 'L', .68, 0], ['M', .68, .62, 'C', .75, .80, .87, .875, .99, .875, 'C', 1.16, .875, 1.225, .78, 1.225, .60, 'L', 1.225, 0]]],
  z: [.82, [['M', .05, .87, 'L', .76, .87], ['M', .625, .87, 'L', .185, .13], ['M', .05, .13, 'L', .78, .13]]],
  o: [.99, [['M', .495, .875, 'C', .27, .875, .15, .72, .15, .50, 'C', .15, .28, .27, .125, .495, .125, 'C', .72, .125, .84, .28, .84, .50, 'C', .84, .72, .72, .875, .495, .875, 'Z']]],
  n: [.90, [['M', .135, 0, 'L', .135, 1], ['M', .135, .60, 'C', .21, .80, .34, .875, .47, .875, 'C', .65, .875, .725, .77, .725, .58, 'L', .725, 0]]],
  p: [.95, [['M', .135, -.42, 'L', .135, 1], ['M', .135, .70, 'C', .22, .82, .32, .875, .45, .875, 'C', .66, .875, .78, .72, .78, .50, 'C', .78, .27, .66, .125, .45, .125, 'C', .32, .125, .22, .18, .135, .30]]],
  r: [.60, [['M', .135, 0, 'L', .135, 1], ['M', .135, .58, 'C', .20, .78, .32, .87, .56, .86]]],
  i: [.33, [['M', .165, 0, 'L', .165, 1], ['M', .165, 1.17, 'L', .165, 1.43]]],
  e: [.93, [['M', .15, .50, 'L', .79, .50, 'C', .79, .74, .68, .875, .48, .875, 'C', .27, .875, .15, .72, .15, .50, 'C', .15, .26, .28, .125, .52, .125, 'C', .64, .125, .74, .15, .82, .20]]],
};
const GAP = .085, wide = w => [...w].reduce((s, l) => s + GLYPH[l][0] + GAP, -GAP);
/** The word with its left foot at x, y; size: height of a small letter. Returns its width. */
export function word(c, text, x, y, size, color) {
  c.save(); c.translate(x, y); c.scale(size, -size); c.strokeStyle = color; c.lineWidth = W; c.lineCap = 'butt'; c.lineJoin = 'miter'; let at = 0;
  for (const l of text) { for (const s of GLYPH[l][1]) { c.beginPath(); for (let i = 0; i < s.length;) { const k = s[i++]; if (k === 'M') c.moveTo(at + s[i++], s[i++]); else if (k === 'L') c.lineTo(at + s[i++], s[i++]); else if (k === 'C') c.bezierCurveTo(at + s[i++], s[i++], at + s[i++], s[i++], at + s[i++], s[i++]); else c.closePath(); } c.stroke(); } at += GLYPH[l][0] + GAP; }
  c.restore(); return wide(text) * size;
}
/** The smile: from its left tip at x, y (y down, as on a canvas), w wide: a crescent, and the arrow head that turns up at its right end. */
export function smile(c, x, y, w, color) {
  c.save(); c.translate(x, y); c.scale(w, w); c.fillStyle = color;
  c.beginPath(); c.moveTo(.008, .018); c.bezierCurveTo(.004, .002, .018, -.006, .032, .004); c.bezierCurveTo(.30, .165, .60, .170, .872, .058); c.bezierCurveTo(.895, .048, .912, .072, .892, .088); c.bezierCurveTo(.64, .282, .25, .262, .008, .018); c.fill();
  c.beginPath(); c.moveTo(.795, .030); c.bezierCurveTo(.850, -.012, .965, -.022, .990, .008); c.bezierCurveTo(1.012, .040, .972, .172, .915, .220); c.bezierCurveTo(.902, .230, .892, .223, .898, .208); c.bezierCurveTo(.918, .160, .940, .085, .926, .062); c.bezierCurveTo(.912, .040, .850, .046, .808, .050); c.bezierCurveTo(.790, .052, .784, .040, .795, .030); c.fill();
  c.restore();
}
/** Word and smile, centred on x, with the letters' feet at y; w: width of the word. */
export function mark(c, text, x, y, w, color, arrow = color) {
  const s = w / wide(text), x0 = x - w / 2; word(c, text, x0, y, s, color);
  if (text === 'amazon') smile(c, x0 + s * .42, y + s * .27, s * (wide('amaz') - .50), arrow); else smile(c, x0 + s * .1, y + s * .62, w * .96, arrow);
}
