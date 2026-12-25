// Everything on foot, underground and on board starts here, once the first ride has begun and the shaders of the street are made. Each part adds one line.
import { Below } from './below.js';

export async function start(G) {
  const below = G.below = new Below(G);
  return below;
}
