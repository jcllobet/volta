import { Vector3, Quaternion, Matrix4, MathUtils } from 'three';
import { wrist } from './grasp.js';

const identity = new Matrix4(), still = [identity, identity, identity, identity];

function arm(side) {
  const hand = wrist.clone().setX(wrist.x * side);
  const elbow = new Vector3(.361 * side, 1.224, .177), shoulder = new Vector3(.205 * side, 1.35, .42);
  const forearm = elbow.clone().sub(hand), length = forearm.length();
  const lower = new Matrix4(), upper = new Matrix4();
  const end = new Vector3(), joint = new Vector3();
  const rotation = new Quaternion(), from = new Vector3(), to = new Vector3();
  function align(matrix, p, q, target, aim) {
    rotation.setFromUnitVectors(from.subVectors(q, p).normalize(), to.subVectors(aim, target).normalize());
    matrix.makeRotationFromQuaternion(rotation).setPosition(from.copy(p).applyQuaternion(rotation).negate().add(target));
  }
  function follow(turn) {
    end.copy(hand).applyMatrix4(turn);
    joint.copy(elbow).applyMatrix4(turn).sub(end).lerp(forearm, .55);
    joint.y -= .061 * MathUtils.smoothstep(end.z - hand.z, 0, .13);
    joint.setLength(length).add(end);
    align(lower, hand, elbow, end, joint);
    align(upper, elbow, shoulder, joint, shoulder);
  }
  return { lower, upper, follow };
}

/** Both arms keep their length. The wrist follows the steering head, the elbow shares its turn and the shoulder can roll forward. */
export function reach() {
  const left = arm(-1), right = arm(1);
  return {
    bones: [left.lower, left.upper, right.lower, right.upper],
    follow(turn) { left.follow(turn); right.follow(turn); },
  };
}

export function bendArm(shader, arms) {
  shader.uniforms.uArm = { value: arms.reach?.bones ?? still };
  shader.uniforms.uTurn = { value: arms.turn };
  shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
    attribute float aH;
    attribute vec2 what;
    uniform mat4 uArm[4], uTurn;`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
    int side = what.y > 0. ? 2 : 0;
    float elbow = smoothstep(.34, .57, uv.y);
    mat4 pose = (1. - elbow) * uArm[side] + elbow * uArm[side + 1];
    pose = (1. - aH) * pose + aH * uTurn;
    objectNormal = normalize(mat3(pose) * objectNormal);`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    transformed = (pose * vec4(transformed, 1.)).xyz;`);
}
