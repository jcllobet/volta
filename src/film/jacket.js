// The blue jacket of the drivers in shot 13. The tailor (courier() in tools/people/fine/wardrobe.mjs) cuts and folds it in plain white cloth; everything with a sharp edge is drawn here, from the place of each spot on the hanging jacket:
// blue yoke and upper sleeves, slate below, the reflecting band, seams, stitches, the zip, and the signs. So it bends with every fold and is as sharp as the picture is large.
import * as THREE from 'three';
import { mark } from './amazon.js';
const f = x => x.toFixed(5), v3 = a => `vec3(${a.map(f).join(',')})`;
/** Signs side by side in one picture: on the left the chest's, on the right the sleeve's. White on black. */
const signs = () => { const c = document.createElement('canvas'); c.width = 4096; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 4096, 1024); mark(g, 'amazon', 1024, 520, 1800, '#fff'); mark(g, 'prime', 3072, 470, 1380, '#fff'); const t = new THREE.CanvasTexture(c); t.anisotropy = 16; return t; };
/** face: a person of src/people/face.js who wears courier(); brand: 'amazon' or 'none'. */
export function jacket(face, brand) {
  const J = face.d.b.J, side = i => J[i].map((v, k) => k ? (v + J[i + 4][k]) / 2 : (Math.abs(v) + Math.abs(J[i + 4][k])) / 2), S = side(7), E = side(8), H = side(9), N = J[4], C = J[3], m = face.mats.cloth[0], own = m.onBeforeCompile, tex = signs(), on = brand === 'amazon' ? 1 : 0;
  m.customProgramCacheKey = () => `filmJacket-${face.who}-${brand}`; m.roughness = .72;
  m.onBeforeCompile = s => { /* ours first: the cloth of face.js puts its own code in place of the same marks */ s.uniforms.tSign = { value: tex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying float vArm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vArm = 0.; for (int i = 0; i < 4; i++) { float b = skinIndex[i]; if ((b > 6.5 && b < 9.5) || (b > 10.5 && b < 13.5)) vArm += skinWeight[i]; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRest; varying float vArm; uniform sampler2D tSign; float jH = 0., jOn = 0., jSh = 0.;
float jIn(float d) { float w = fwidth(d) + 1e-6; return 1. - smoothstep(-w * .6, w * .6, d); } /* 1 inside */
float jLine(float d, float w) { return jIn(abs(d) - w); }
/* a stitched seam at d = 0: a soft groove, and a row of stitches 5 mm beside it */
vec3 jSeam(vec3 c, float d, float along, float show) { float g = exp(-d * d / 1.4e-6) * show; jH -= g * .0011; c *= 1. - .45 * g; float st = jLine(d - .005, .00042) * smoothstep(.25, .45, abs(fract(along / .0042) - .5) * 1.6) * show; jH += st * .0003; return mix(c, c * 1.55 + .012, st * .8); }`)
      .replace('#include <roughnessmap_fragment>', `
{ vec3 r = vRest; float ax = abs(r.x), sg = r.x < 0. ? -1. : 1., cloth = step(3.5, vSlot) * step(vSlot, 4.5), trim = step(7.5, vSlot), front = 1. - step(${f(C[2] - .02)}, r.z); jOn = max(cloth, trim);
  if (jOn > .5) { vec3 q = vec3(ax, r.yz), S = ${v3(S)}, E = ${v3(E)}, H = ${v3(H)}, u = E - S, w = H - E; float a = dot(q - S, u) / dot(u, u), b = dot(q - E, w) / dot(w, w), L = b > 0. && a > .7 ? 1. + b : min(a, 1.), hole = ax - S.x + .012 + (r.y - S.y) * .1, sl = r.y > S.y - .10 ? step(0., hole) * step(.2, vArm) : step(.5, vArm); /* above the armpit the seam decides, below it whose cloth it is */
    vec3 shade = diffuseColor.rgb, blue = vec3(.012, .245, .56), slate = vec3(.024, .034, .052), silver = vec3(.50, .52, .54), c; float y0 = ${f(N[1] - .205)}, bw = .017, arm0 = 1.10, lm = length(w), near = 1. - smoothstep(.00012, .0004, length(fwidth(r))) /* the weave is left out before it could shimmer */, hex = .5 + .5 * near * sin(r.y * 5200.) * sin((r.x + r.z) * 5200.);
    if (cloth > .5) {
      float d1 = (L - arm0 - .07) * lm, d0 = y0 - r.y, d = sl > .5 ? d1 : d0, band = sl > .5 ? jLine(d1, bw) * step(.9, L) : jLine(d0, bw), low = sl > .5 ? jIn(-d1) * step(.9, L) : jIn(-d0); /* each with its own edge: where sleeve meets body the two must not be smoothed into one another */ c = mix(blue, slate, low); c = mix(c, silver * (.86 + .14 * hex), band); jSh = band; jH += band * .0004;
      float al = sl > .5 ? atan(r.z - S.z, r.x) * .05 : r.x + r.z; c = jSeam(c, d - bw, al, 1.); c = jSeam(c, -d - bw, al, 1.); { /* a dark panel under the arm */ float pan = S.x - .050 - ax + max(0., r.y - S.y + .15) * .5; if (sl < .5 && r.y < S.y - .085) { c = mix(c, slate, jIn(pan)); jSh *= 1. - jIn(pan); c = jSeam(c, -pan, r.y, 1.); } } if (sl > .5 && L < .9) c = blue;
      c = jSeam(c, hole, r.y, step(.2, vArm) * step(${f(S[1] - .10)}, r.y)); c = jSeam(c, r.z - ${f(J[2][2] + .01)}, r.y, (1. - sl) * step(.1, ax)); c *= shade; /* folds and shade of the cloth */ } else c = shade;
    if (gl_FrontFacing == false) c = slate * shade; /* the lining */
    /* cloth is never flat: it puckers along the zip and the armholes, and waves a little everywhere */
    if (cloth > .5) { float n = sin(r.y * 61. + 5. * sin(r.x * 23. + r.z * 17.)) * sin(r.x * 47. + 3. * sin(r.y * 29.)), pz = exp(-max(0., ax - .013) / .016) * front * (1. - sl), ph = exp(-abs(hole) / .014) * step(.2, vArm); jH += .0009 * n + .0008 * pz * sin(r.y * 232. + 1.7 * sin(r.y * 71.)) + .0008 * ph * sin(r.y * 251. + 2.1 * sin(r.y * 63.)); jH += .00006 * near * sin((r.x + r.y + r.z) * 2900.) * sin((r.x - r.y + r.z) * 2900.); }
    /* the zip: tape, teeth from both sides, a slider with its pull at the collar bone */
    float zf = front * (1. - sl), top = ${f(N[1] - .010)}, zy = step(r.y, top), tape = jIn(ax - .0105) * zf * zy, k = fract(r.y / .0030 + (r.x > 0. ? .5 : 0.)), tooth = jIn(ax - .0029) * smoothstep(.12, .24, k) * smoothstep(.88, .76, k) * zf * zy, edge = jLine(ax - .0135, .0007) * zf * zy;
    c = mix(c, vec3(.012, .014, .018) * (.8 + .4 * hex), tape); jH += tape * .0010 + tooth * .0014 - edge * .001; c *= 1. - .4 * edge; c = mix(c, vec3(.34, .35, .37), tooth); jSh = mix(jSh, .75, tooth);
    vec2 zp = vec2(r.x, r.y - top); float sd = length(max(abs(zp - vec2(0., -.004)) - vec2(.0032, .0052), 0.)) - .0016, pd = length(max(abs(zp - vec2(.0004, -.022)) - vec2(.0014, .0105), 0.)) - .0012, sl2 = max(jIn(sd), jIn(pd)) * front * cloth; c = mix(c, vec3(.42, .43, .45), sl2); jH += sl2 * .0022; jSh = mix(jSh, .8, sl2);
    /* the signs: the word on the left breast, the other on both upper sleeves */
    ${on ? `vec2 g = vec2(-(r.x + ${f(S[0] * .58)}) / .092, (r.y - y0 - .121) / .046) + .5; float ink = 0.; vec2 gx = dFdx(g), gy = dFdy(g); if (g.x > 0. && g.x < 1. && g.y > 0. && g.y < 1. && front > .5 && sl < .5) ink = textureGrad(tSign, vec2(g.x * .5, g.y), gx * vec2(.5, 1.), gy * vec2(.5, 1.)).r;
    vec2 e = vec2((r.z - ${f(S[2])} - (a * ${f(E[2] - S[2])})) * -sg / .074, (.52 - a) * ${f(Math.hypot(...E.map((x, i) => x - S[i])))} / .037) + .5; vec2 ex = dFdx(e), ey = dFdy(e); if (e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1. && sl > .5 && ax > ${f(S[0])} + a * ${f(E[0] - S[0])}) ink = textureGrad(tSign, vec2(.5 + e.x * .5, e.y), ex * vec2(.5, 1.), ey * vec2(.5, 1.)).r;
    c = mix(c, vec3(.80, .82, .84) * (.6 + .4 * shade), ink * cloth); jH += ink * .00025; jSh = max(jSh, ink * .4);` : ''}
    diffuseColor.rgb = c; } }
#include <roughnessmap_fragment>`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 jN = normal;')
      .replace('#include <lights_physical_fragment>', `if (jOn > .5) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1), hx = dFdx(jH), hy = dFdy(jH); if (max(abs(hx), abs(hy)) > .0009) hx = hy = 0.; /* a jump is an edge, not a slope */ normal = normalize(abs(det) * normal - sign(det) * (hx * R1 + hy * R2) * .8); roughnessFactor = mix(roughnessFactor, .34, jSh); }
#include <lights_physical_fragment>`); own(s); };
  m.needsUpdate = true; return tex;
}
