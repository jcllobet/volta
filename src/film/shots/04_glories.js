// Torre Glories from under the mirrored canopy of the flea market: a short orbit, then the lens jumps onto the glass scales.
export default {
  id: 'glories', file: '04_glories', beats: 3, time: [[0, 'late']], sun: { az: 238, el: 18 }, take: 5, haze: .8,
  build: [['grade', { con: 1.48, sat: 1.2, cool: 1.2, warm: .8, bloom: .05, key: .5 }], ['mirror', [1384, 9, -1562]]],
  cam: { f: 0, fine: 2, hand: .2, snap: [[.6, 88, .3]], keys: [{ t: 0, p: [1375, 6.4, -1553], look: [1612, 58, -1815], mm: 18 }, { t: .6, p: [1385, 7.4, -1564], look: [1624, 66, -1826], mm: 18 }, { t: .95, p: [1390, 7.9, -1570], look: [1632, 108, -1833], mm: 18 }, { t: 1.8, p: [1402, 9, -1583], look: [1632, 111, -1833], mm: 18.5 }] },
};
