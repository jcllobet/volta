// Everything on foot, underground and on board starts here, once the first ride has begun and the shaders of the street are made. Each part adds one line.
import { Below } from './below.js'; import { Card } from './card.js'; import { Lifts } from './lifts.js'; import { Riders } from './riders.js';

export async function start(G) {
  const below = G.below = new Below(G);
  below.card = below.use(new Card(below)); below.lifts = below.use(new Lifts(below)); below.riders = below.use(new Riders(below));
  return below;
}
