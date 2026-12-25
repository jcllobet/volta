// Everything on foot, underground and on board starts here, once the first ride has begun and the shaders of the street are made. Each part adds one line.
import { Below } from './below.js';
import { Trains } from './trains.js';
import { buses } from './buses.js';
import { Air } from './live-air.js';

export async function start(G) {
  const below = G.below = new Below(G);
  below.trains = below.use(new Trains(below)); below.trains.start().catch(e => console.error('trains', e));
  await buses(G);
  below.use(below.air = await new Air(G).start());
  return below;
}
