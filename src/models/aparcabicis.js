// Three U-shaped steel stands in the place of a parked car, with three bicycles that have nothing in common and one wheel that lost the rest of its bicycle. 2.7 x 1.95 m, bicycles nose to the pavement (-z).
import { bicycle, gather } from './_bicycle.js';
export const meta = {
  id: 'aparcabicis', name: 'Bike stands', kind: 'street',
  about: 'One car takes the room of eight bicycles, and of one front wheel that is still locked very well.',
  place: { order: 16, at: 'bay', every: 40, chance: .42, districts: { gotic: 0, raval: .5, montjuic: .3, '*': 1 }, size: [2.8, 1.95], tall: 1.1, face: 'wall', apart: 75, near: 18, far: 110, maxNear: 4, maxFar: 20, max: 420, colors: [0x23272c, 0x7d1b1e, 0x27466b, 0x2f5a46, 0xb9bcbc, 0xc9a13a, 0x4d6c7c, 0xd9d6cc, 0x6b3f5b] },
};
export function build(k, detail) {
  const far = !!detail, C = 0xa7adb0, X = [-.9, 0, .9], hoops = X.flatMap(x => far ? [k.rod([x, 0, -.4], [x, .76, -.36], .025, C, .025, 4), k.rod([x, 0, .4], [x, .76, .36], .025, C, .025, 4), k.rod([x, .76, -.36], [x, .76, .36], .025, C, .025, 4)] : [k.tube([[x, .004, -.42], [x, .35, -.4], [x, .66, -.385], [x, .765, -.33], [x, .785, -.22], [x, .785, .22], [x, .765, .33], [x, .66, .385], [x, .35, .4], [x, .004, .42]], .0245, C, 26, 7), ...[-.42, .42].flatMap(z => [k.cyl(.062, .068, .01, 0x81878a, 16, x, .005, z), ...[0, 1, 2].map(i => k.cyl(.007, .007, .01, 0xc0c5c6, 6, x + Math.sin(i * 2.1) * .048, .013, z + Math.cos(i * 2.1) * .048))])]);
  const lock = (x, y, z, hex) => far ? [] : [k.tube([[x, y, z], [x + .07, y + .05, z + .05], [x + .1, y - .03, z + .12], [x + .04, y - .1, z + .1], [x - .02, y - .06, z + .03], [x, y, z]], .0095, hex, 16, 5), k.box(.034, .05, .026, 0x1c1e20, x + .1, y - .03, z + .12)];
  const lone = far ? [] : [k.put(k.paint(new k.THREE.TorusGeometry(.31, .0155, 5, 24), 0x17181a), { rot: [0, Math.PI / 2, -.16], at: [.98, .33, .2] }), k.put(k.paint(new k.THREE.TorusGeometry(.287, .009, 4, 24), 0x9a9fa1), { rot: [0, Math.PI / 2, -.16], at: [.98, .33, .2] })];
  const loops = [...lock(-.85, .6, -.2, 0x2a5f9a), ...lock(.04, .55, .05, 0xb03a28), ...lock(.93, .5, .1, 0xc8a02a)];
  return { parts: gather(k, [[{ metal: hoops, matte: [...loops, ...lone] }],
    [bicycle(k, far, { bars: 'town', guards: true, basket: true, crank: .6 }), [-.78, 0, -.02], [0, .03, -.06]],
    [bicycle(k, far, { frame: 0x1b1d21, bars: 'drop', crank: 2.1, chain: 0xb8691c }), [-.12, 0, .08], [0, Math.PI - .03, -.05]],
    [bicycle(k, far, { frame: 0x8b3a2c, bars: 'flat', noSaddle: true, noWheel: true, crank: 2.9, chain: 0xb8691c }), [.77, -.012, .05], [-.035, .02, .07]]]) };
}
