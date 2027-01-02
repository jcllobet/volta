import { Vector3, Matrix4, Quaternion, MathUtils } from 'three';
import { GRIP_IN, GRIP_OUT, q } from '../models/_hire.js';
import { PALM, FOREARM, WRIST, INDEX, HINGE, PIVOT, PULL } from '../hire/grip.js';

const up = new Vector3(0, 1, 0);
const inner = new Vector3(...q(GRIP_IN)).multiply(new Vector3(-1, 1, 1));
const outer = new Vector3(...q(GRIP_OUT)).multiply(new Vector3(-1, 1, 1));
const along = outer.sub(inner).normalize(), forward = up.clone().cross(along).normalize();
const basis = (x, z) => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, z.clone().cross(x), z));
export const onBar = basis(forward, along);
export const palm = inner.clone().addScaledVector(along, PALM);
const place = p => new Vector3(...p).applyQuaternion(onBar).add(palm);
export const wrist = place(WRIST);
const arm = new Vector3(...FOREARM).normalize();
export const wristFrame = onBar.clone().multiply(basis(up.clone().cross(arm).normalize(), arm));
const pivot = inner.clone().addScaledVector(along, PIVOT[0] + HINGE[1]).addScaledVector(forward, PIVOT[1] + HINGE[0]).addScaledVector(up, PIVOT[2]);
const pull = new Quaternion().setFromAxisAngle(up, -PULL);
const [knuckle, middle, tip] = INDEX.map(place);
const pulled = tip.clone().sub(pivot).applyQuaternion(pull).add(pivot);

function bend() {
  const a = knuckle.distanceToSquared(middle), b = tip.distanceToSquared(middle), d = pulled.distanceTo(knuckle);
  const axis = pulled.clone().sub(knuckle).normalize(), h = (a + d * d - b) / (2 * d);
  const pole = middle.clone().sub(knuckle).projectOnPlane(axis).normalize();
  const joint = knuckle.clone().addScaledVector(axis, h).addScaledVector(pole, Math.sqrt(Math.max(0, a - h * h)));
  const turn = (p, q, r, s) => new Quaternion().setFromUnitVectors(q.clone().sub(p).normalize(), s.clone().sub(r).normalize());
  return [turn(knuckle, middle, knuckle, joint), turn(middle, tip, joint, pulled)];
}
const [first, second] = bend();
const { smoothstep } = MathUtils;
const p = new Vector3(), n = new Vector3();

/** Writes the full-brake pose into the supplied point and normal. The pad follows the blade; the first two bones keep their lengths. */
export function brakePose(point, normal, local) {
  const mask = smoothstep(-local.z, .0188, .023) * smoothstep(local.x, .013, .031);
  if (!mask) return;
  const hinge = smoothstep(local.x - local.y * .55, .040, .059);
  const pad = 1 - smoothstep(local.y, .0005, .012);
  p.copy(point).sub(knuckle).applyQuaternion(first).add(knuckle);
  n.copy(normal).applyQuaternion(first);
  const v = point.clone().sub(tip);
  p.lerp(v.clone().applyQuaternion(second).add(pulled), hinge).lerp(v.applyQuaternion(pull).add(pulled), pad);
  n.lerp(normal.clone().applyQuaternion(second), hinge).lerp(normal.clone().applyQuaternion(pull), pad);
  point.lerp(p, mask);
  normal.lerp(n, mask).normalize();
}
