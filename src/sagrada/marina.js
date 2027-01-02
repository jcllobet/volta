import * as THREE from 'three';
import { FRAME, toOwn } from '../inside/plan.js';
import { patch } from '../road/shade.js';
import { LAYER, TILE } from '../road/stone.js';

export const RADIUS = 113, CENTRE = 19;
export const arc = (x, r = RADIUS) => Math.sqrt(r * r - x * x) - CENTRE;

const boundary = [
  [0, -1, -37], [-1, 0, 58], [1, 0, 62],
  ...Array.from({ length: 25 }, (_, i) => {
    const angle = (i - 12) * .05;
    return [Math.sin(angle), Math.cos(angle), RADIUS - CENTRE * Math.cos(angle)];
  }),
];

/** Partitions one tile layer at the edge of the square. Both parts use the same cut vertices, including where the terrain changes slope. */
export function divideMarina(p, n, ix, ox, oz, raster) {
  if (raster) for (let i = 0; i < raster.length; i++) {
    if (raster[i] !== 2 && raster[i] !== 3) continue;
    const [x, z] = toOwn(ox + (i % 512 + .5) / 2, oz + ((i >> 9) + .5) / 2);
    if (x >= -58 && x <= 62 && z <= -37 && -z <= arc(x) + .25) raster[i] = 1;
  }
  const pos = Array.from(p), nor = Array.from(n), plaza = [], rest = [], local = [];
  for (let i = 0; i < p.length; i += 3) {
    const [x, z] = toOwn(p[i] + ox, p[i + 2] + oz);
    local.push([x, -z]);
  }
  const fan = (list, poly) => {
    for (let i = 2; i < poly.length; i++) list.push(poly[0], poly[i - 1], poly[i]);
  };
  for (let i = 0; i < ix.length; i += 3) {
    let poly = [ix[i], ix[i + 1], ix[i + 2]];
    const outside = [];
    for (const [a, b, d] of boundary) {
      const side = j => a * local[j][0] + b * local[j][1] - d;
      if (poly.every(j => side(j) <= 0)) continue;
      const keep = [], drop = [];
      let u = poly.at(-1), f = side(u);
      for (const v of poly) {
        const g = side(v);
        if (f * g < 0) {
          const t = f / (f - g), j = local.length;
          for (let k = 0; k < 3; k++) pos.push(pos[u * 3 + k] * (1 - t) + pos[v * 3 + k] * t);
          nor.push(0, 1, 0);
          local.push(local[u].map((x, k) => x * (1 - t) + local[v][k] * t));
          keep.push(j); drop.push(j);
        }
        if (g <= 0) keep.push(v);
        if (g >= 0) drop.push(v);
        u = v; f = g;
      }
      if (keep.length < 3) { poly = []; break; }
      outside.push(drop);
      poly = keep;
    }
    if (!poly.length) { rest.push(ix[i], ix[i + 1], ix[i + 2]); continue; }
    fan(plaza, poly);
    for (const q of outside) fan(rest, q);
  }
  return { p: Float32Array.from(pos), n: Float32Array.from(nor), rest, plaza };
}

const colour = `
  vec2 w = vP.xz, gx = dFdx(w), gy = dFdy(w);
  vec2 p = turn(w - vec2(${FRAME.x}, ${FRAME.z}), vec2(.70710678));
  p.y = -p.y;
  vec2 centre = p + vec2(0., ${CENTRE}.);
  float radius = length(centre), depth = ${RADIUS}. - radius;
  vec2 spoke = p - vec2(0., 23.);
  float theta = atan(spoke.x, spoke.y), bay = theta / .20943951;
  float radial = abs(fract(bay + .5) - .5) * length(spoke) * .20943951;
  float px = max(.001, .6 * (length(gx) + length(gy)));
  float field = 1. - smoothstep(2. - px * .04, 2. + px * .04, abs(bay));
  float row = floor(depth / .9), span = abs(bay) < 2. ? .6 : .9;
  float s = atan(centre.x, centre.y) * (${RADIUS}. - (row + .5) * .9) + mod(row, 2.) * span * .5;
  vec2 pitch = vec2(span, .9), st = vec2(s, depth) / pitch;
  vec2 id = floor(st), face = fract(st) - .5, edge = (.5 - abs(face)) * pitch;
  float h = hs(id), h2 = hs(id + 129.), grain = texture2D(tN, w / 3.2).r;
  float joint = min(radial - .012, min(edge.x, edge.y)) + .005 * (grain - .5);
  float open = (1. - smoothstep(.002, .008 + px * .6, joint)) * min(1., .015 / px);
  vec2 tile = w / ${TILE[LAYER.plank]} + vec2(h, h2), dx = gx / ${TILE[LAYER.plank]}, dy = gy / ${TILE[LAYER.plank]};
  vec3 c = textureGrad(tStone, vec3(tile, ${LAYER.plank}.), dx, dy).rgb;
  vec3 bump = textureGrad(tStoneN, vec3(tile, ${LAYER.plank}.), dx, dy).rgb;
  float quiet = 1. - smoothstep(.19, .9, px);
  float course = mod(row, 5.) < .5 ? .875 : 1.;
  c *= mix(vec3(.75,.77,.78), vec3(1.11,1.08,1.03), field) * course;
  c *= 1. + (.24 * (h - .5) + .1 * (grain - .5)) * quiet + .25 * (texture2D(tN, w / 33.).r - .5);
  c *= 1. - .27 * (1. - smoothstep(.02, .10 + px, radial)) * quiet;
  c *= 1. - .15 * (1. - smoothstep(.005, .045, joint)) * quiet;
  c = mix(c, vec3(.047,.046,.041), open);
  float drain = abs(depth - 6.);
  if (drain < .145) {
    float slot = abs(fract(112. * atan(centre.x, centre.y) / .037) - .5);
    float grille = mix(.45, smoothstep(.21,.32,slot), 1. - smoothstep(.006,.041,px));
    if (drain > .115 || abs(fract(s / .75) - .5) > .47) grille = .9;
    c = vec3(.075,.078,.073) * (.28 + 1.5 * grille);
  }
  vec2 normal2 = (bump.xy - .5) * 1.65;
  vec2 bevel = sign(face) * (1. - smoothstep(vec2(.003), vec2(.018), edge));
  vec2 radialN = centre / radius, slope = bevel.x * vec2(radialN.y,-radialN.x) - bevel.y * radialN;
  normal2 += vec2(slope.x + slope.y, slope.x - slope.y) * .18 * (1. - smoothstep(.004, .026, px));
  float wet = max(uWet, uPavingWet), poolDepth = wet * pool(w, drain, -.075, gx, gy);
  diffuseColor.rgb = c * (1. - .36 * wet - .13 * poolDepth);
  gRough = mix(bump.z, .34, wet) - .28 * poolDepth;
  gGloss = wet * (.6 + .4 * poolDepth);
  normal2 *= 1. - .54 * wet - .44 * poolDepth;
  if (uWet > .01) normal2 += rings(w, length(vP - landEye)) * (.10 + .24 * poolDepth);
  gN = normalize(vec3(normal2.x, 1., normal2.y));`;

let granite;
export const marinaGranite = () => granite ??= patch(new THREE.MeshStandardMaterial(), 'marina', { colour });
