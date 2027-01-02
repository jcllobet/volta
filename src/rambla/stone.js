import * as THREE from 'three';
import { patch } from '../road/shade.js';
import { LAYER, TILE } from '../road/stone.js';
import { LANE } from './plan.js';

const colour = `
  vec2 w = vP.xz, dx = dFdx(w), dy = dFdy(w);
  float s = vWalk.x, t = vWalk.y, u = vWalk.z, px = max(.0001, length(dx) + length(dy));
  bool lane = u > 0. && u < ${LANE}, plaza = vWalk.w > .5 && vWalk.w < 1.5, crossing = vWalk.w > 1.5;
  float bar = floor(s / .3), shift = hs1(bar, 7.), period = lane ? .6 : 1.2;
  vec2 size = vec2(.3, period), q = vec2(s, t + floor(shift * 4.) * period * .25) / size;
  vec2 edge = (.5 - abs(fract(q) - .5)) * size;
  float joint = min(edge.x, edge.y), roll = hs(floor(q));
  float band = abs(mod(s + .15, 6.) - .15);
  vec3 honey = vec3(1.13, .952, .75), pearl = vec3(1.62, 1.55, 1.4), red = vec3(.54, .33, .244);
  vec3 tone = lane ? vec3(.655, .505, .415) : honey;
  if (!lane && u > 3.5 && u < 6.3) tone *= .88;
  if (!lane && u < -.47 && u > -3.1) tone *= .91;
  if (plaza) {
    vec3 vein = shift < .29 ? red : shift < .60 ? pearl : honey;
    tone = mix(vein, honey * .985, smoothstep(.16, .86, px));
    if (lane) tone *= .88;
    if (band < .29 || abs(mod(t + .2, 6.) - .2) < .17) tone = pearl;
  } else if (crossing && lane) {
    tone = mod(s, .6) < .3 ? pearl : red;
  } else if (s > 1090. && u < 0.) {
    tone = mix(pearl, honey, .25 + .55 * hs1(floor(t / .3), 91.));
  } else if (band < .15 || roll < .045 && !lane) tone *= 1.085;
  if (min(abs(u), abs(u - 3.5)) < .22) tone = plaza ? honey : vec3(.83, .77, .70);
  if (crossing && (u < -.24 && u > -.84 || u > 3.74 && u < 4.34)) {
    float button = length(fract(vec2(s, u) * 16.) - .5);
    tone *= .76 + .31 * smoothstep(.28, .31, button) * (1. - smoothstep(.015, .07, px));
  }
  vec2 m = vec2(t, 556. - s);
  float r = length(m * vec2(.98, 1.03)) + .065 * sin(m.x * 2. + m.y);
  if (r < 4.16) {
    vec3 black = vec3(.036, .031, .03);
    vec2 p = vec2(m.x + .14 * m.y, m.y - .09 * m.x);
    tone = r > 3.84 ? black : vec3(2.13, 2.02, 1.77);
    float disc = length((p - vec2(-.88, 1.42)) * vec2(.85, 1.));
    float arc = length((p + vec2(1.32, 1.42)) * vec2(.84, 1.));
    if (disc < 1.53) tone = disc < 1.23 ? vec3(2.28, .168, .053) : black;
    if (abs(arc - 1.05) < .14 || arc < .38) tone = black;
    if (p.x > .2 + .47 * p.y && p.y < .28 && r < 3.9) tone = p.x > .55 + .47 * p.y && p.y < -.02 && r < 3.63 ? vec3(.056, .45, 1.94) : black;
    if (p.x > 1.42 && p.y > .18 && r < 3.95) tone = p.x > 1.78 && p.y > .53 && r < 3.56 ? vec3(2.85, 1.91, .062) : black;
    if (abs(p.y - .095 * p.x) < .12 || abs(p.x - 1.45 + .18 * p.y) < .14 && p.y > -.7) tone = black;
    vec2 seam = (.5 - abs(fract(m * 10.) - .5)) * .1;
    joint = min(seam.x, seam.y) * 1.9;
    roll = hs(floor(m * 10.));
  }
  vec3 uvw = vec3(w / ${TILE[LAYER.plank]}, ${LAYER.plank}.);
  vec3 stone = texture(tStone, uvw).rgb, grain = texture(tStoneN, uvw).rgb;
  vec4 wr = wear(w), grime = texture2D(tN, w / 6.);
  float seam = (1. - smoothstep(.001, .0045 + .32 * px, joint)) * min(1., .009 / px);
  float age = 1. + (roll - .5) * .19 * (1. - smoothstep(.14, .7, px)) + (grime.r - .5) * .24 - wr.g * .11;
  diffuseColor.rgb = stone * tone * age * (1. - .56 * seam);
  float wet = max(uWet, uPavingWet), film = pool(w, wr.x, 0., dx, dy) * wet;
  diffuseColor.rgb *= 1. - .36 * wet - .15 * film;
  gRough = mix(grain.z + .08 * seam, .37 - .32 * film, wet);
  vec2 slope = (grain.xy * 2. - 1.) * (1. - .86 * film);
  if (uWet > .01) slope += rings(w, length(vP - landEye)) * .28 * uWet;
  gN = normalize(vec3(slope.x, 1., slope.y)); gGloss = wet * (.7 + .3 * film);`;

export function ramblaStone() {
  return patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), 'rambla', {
    vary: 'varying vec4 vWalk;', vhead: 'attribute vec4 aRambla;', vert: 'vWalk = aRambla;', colour,
  });
}
