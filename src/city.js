// Everything that says which city this is. Read by the game, by the node tools and by tools/city.py, so keep one plain value per line.
export const LAT0 = 41.3870; // origin of the world: Plaça de Catalunya
export const LON0 = 2.1700;
export const KX = 83641; // metres per degree of longitude here
export const KZ = 111061; // metres per degree of latitude here
export const SOUTH = 41.3665; // the ride area: from the Hotel W to Gràcia, from Plaça d'Espanya to Poblenou
export const WEST = 2.1350;
export const NORTH = 41.4150;
export const EAST = 2.2050;
export const SIDE = 1; // traffic keeps to the right (1) or to the left (-1) of its direction
/** World metres (x east, z south) of a place on the map, and back. */
export const project = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];
export const unproject = (x, z) => [LAT0 - z / KZ, LON0 + x / KX];
