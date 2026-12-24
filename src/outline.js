// The outline of the ride area: the rectangle of src/city.js, with room for corners that are cut out of it (none in Barcelona). Used by the ground, the forest, the horizon and its worker, so no three.js and no page here.
import { project, SOUTH, WEST, NORTH, EAST } from './city.js';
/** x0, z0, x1, z1. Each cut reaches from its corner of the rectangle: the first from the north-west, the second from the south-east. */
export const RIDE = [...project(NORTH, WEST), ...project(SOUTH, EAST)], CUTS = [];
/** Metres to the rim, below 0 outside. */
export const rimAt = (x, z) => { let d = Math.min(x - RIDE[0], RIDE[2] - x, z - RIDE[1], RIDE[3] - z); const [a, b] = CUTS; if (a) d = Math.min(d, Math.max(x - a[2], z - a[3])); if (b) d = Math.min(d, Math.max(b[0] - x, b[1] - z)); return d; };
