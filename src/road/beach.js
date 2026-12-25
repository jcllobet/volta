// The beaches: what is drawn. Their shape comes from sand.js, by way of cells-worker.js.
// The sand is dry and trodden above, raked in places, dark and smooth where the waves run up.
import * as THREE from 'three';
import { patch } from './shade.js';
import { SWASH, W } from './water.js';

/** Shows the beaches of one cell. All blocks share their corners; each is a mesh, so that a beach behind you costs nothing. */
export function beach({ pos, nor, ad, blocks }, mat, put) {
  const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 3), aD: new THREE.BufferAttribute(ad, 1) };
  for (const { index, box } of blocks) { const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(index, 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(...box.slice(0, 3)), new THREE.Vector3(...box.slice(3))); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; put(m); }
}

/** aD: metres to the water's edge. */
const SAND = `
  vec2 w = vP.xz; float far = length(vP - landEye), px = length(fwidth(w)), kd = 9.; vec4 n1 = texture2D(tN, w / 61.), n2 = texture2D(tN, w / 13.), n3 = texture2D(tN, w / 2.3), n4 = texture2D(tN, w / .61);
  float run = swash(w), damp = smoothstep(5.6, 3.4, vD + (n2.r - .5) * 2.2), film = smoothstep(run + .15, run - .5, vD), dry = 1. - damp, near = smoothstep(26., 6., far), e = .012; vec3 h3 = vec3(0.);
  if (near > .01) { h3 = vec3(tread(w), tread(w + vec2(e, 0.)), tread(w + vec2(0., e))); }
  float rake = smoothstep(.52, .60, texture2D(tN, w / 90. + .4).r) * smoothstep(12., 18., vD) * smoothstep(.06, .015, px), rs = cos(vD * 25.13 + n2.r * 5.) * rake; vec2 soft = (texture2D(tN, w / 3.1 + vec2(.01, 0.)).rg - texture2D(tN, w / 3.1).rg) * vec2(3.) + (n3.rg - .5) * .5;
  vec3 c = mix(vec3(.335, .265, .172), vec3(.440, .356, .238), smoothstep(.3, .7, n1.r * .5 + n2.r * .5)); float gr = texture2D(tN, w / .19).b; c *= .90 + .20 * mix(.5, gr, smoothstep(.006, .001, px)); c *= 1. + 9. * h3.x * near * dry; c *= .93 + .14 * n4.r; c = mix(c, vec3(.50, .47, .42), step(.993, hs(floor(w * 90.))) * smoothstep(.006, .002, px) * .7); // bits of shell
  c *= mix(vec3(1.), vec3(.50, .47, .45), damp); float weed = smoothstep(.62, .70, n2.g * .5 + n3.r * .5) * smoothstep(1.2, .2, abs(vD - 6.2 - (n2.r - .5) * 3.)); c = mix(c, vec3(.060, .050, .030), weed * .6);
  float rim = smoothstep(.30, .0, abs(vD - run + (n3.r - .5) * .5)) * smoothstep(.35, .6, n3.g * .5 + n4.r * .5), lace = film * smoothstep(.55, .66, texture2D(tN, w / 1.3 + uTime * .01).r * .6 + n4.g * .4) * .6; c = mix(c, vec3(.70, .72, .70), max(rim * .85, lace)); c = mix(c, c * vec3(.80, .92, .92), film * .6);
  diffuseColor.rgb = c; gRough = mix(mix(.96, .50, damp), .20, film * (1. - rim)); vec2 t = -(h3.yz - h3.x) / e * near * mix(1., .25, damp) + soft * .16 * dry + vec2(rs) * .12 * dry; vec3 nw = normalize((vec4(normalize(vNormal), 0.) * viewMatrix).xyz); gN = normalize(nw + vec3(t.x, 0., t.y) * (1. - film)); gGloss = 0.;
  if (uWet > .01) { diffuseColor.rgb *= mix(1., .58, uWet * dry); gRough = mix(gRough, .55, uWet * dry); }`;
export function sandMat(T) {
  return patch(new THREE.MeshStandardMaterial(), 'sand', { level: true, vary: 'varying float vD;', vhead: 'attribute float aD;', vert: 'vD = aD;', uniforms: W, colour: SAND, head: `${SWASH}
  // footprints: in every cell of 34 cm perhaps a heel and a ball of a foot, pressed in with a small lip round them; trodden over and over they become the soft hollows of dry sand
  float tread(vec2 w) { float h = (texture2D(tN, w / 1.7).r - .5) * .050 + (texture2D(tN, w / .53).g - .5) * .020; for (int k = 0; k < 2; k++) { vec2 g = w / .34 + float(k) * vec2(.5, .37), c0 = floor(g); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 c = c0 + vec2(x, y) - step(fract(g), vec2(.5)) * 1., s = c + float(k) * 71.; float r = hs(s); if (r > .8) continue; float an = floor(hs(s + 9.) * 5.) * 1.2566 + hs(floor(s / 6.)) * 6.28; vec2 d = (g - c - .3 - .4 * vec2(hs(s + 3.), hs(s + 5.))) * .34; d = vec2(dot(d, vec2(cos(an), sin(an))), dot(d, vec2(-sin(an), cos(an)))); float q1 = length((d - vec2(.045, .006)) / vec2(.082, .050)), q2 = length((d + vec2(.062, 0.)) / vec2(.056, .040)), q = -log(exp(-q1 * 5.) + exp(-q2 * 5.)) / 5. + (texture2D(tN, w / .37).r - .5) * .9; h += (-.013 * smoothstep(1.15, .25, q) + .004 * smoothstep(2., 1.3, q) * smoothstep(.9, 1.3, q)) * (1. - .8 * r); } } return h; }` });
}
