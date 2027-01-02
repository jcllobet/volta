import * as THREE from 'three';
import { Floors } from '../transit/floor.js';
import { Shape } from '../transit/kit/shape.js';
import { ave } from './ave.js';
import { rodalies } from './rodalies.js';

/** Aim from the aisle in the carrier frame. On rising, glide towards the standing view at the end of the row. */
function seatView(camera, foot, yaw, pitch) {
  const seat = foot.sat;
  if (!seat) {
    const e = this.matrix.elements;
    camera.position.x -= foot.at.x * e[0];
    camera.position.z -= foot.at.x * e[2];
    return;
  }
  const side = Math.sign(seat.x), behind = Math.cos(seat.yaw);
  const x = -.28 * side, distance = this.floor.room(x, 1.82, seat.z, 0, behind, 1.15);
  camera.position.set(x, 1.82, seat.z + behind * distance).applyMatrix4(this.matrix);
  const across = seat.x - x;
  camera.rotation.set(pitch - Math.atan2(.58, Math.hypot(distance, across)), -yaw - Math.atan2(behind * across, distance), 0, 'YXZ');
}

export function train(s, r, service, light) {
  const { S } = r, windows = new Shape();
  const matrix = S.group.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(service.trainX, 0, 0));
  const seatFit = { hipY: .17, hipZ: .04, bagTilt: .36, step: .5 };
  const car = { matrix, floor: new Floors(), doors: [], seats: [], sections: [], liveHints: true, seatView, seatFit };
  const build = service.name === 'AVE' ? ave : rodalies;
  build(s, { ...r, windows }, service, car);
  car.doorReach = Math.SQRT2 * Math.max(...car.doors.map(d => Math.hypot(d.x, d.z) + d.w + 1.1));
  S.group.add(windows.mesh(S.finishes, { ...light, clear: true }));
  return car;
}
