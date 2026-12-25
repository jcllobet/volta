// The last sun goes, and on the last bare slope of the Turo de la Rovira he climbs to the crest; behind it lies the whole city, its lamps going on. Then from the side: he looks at it for a moment, and we know there is only one way from here: down.
/** The trees below the crest are left out: they would stand before the city. */
export const VIEW = [[-756, -3556, 15], [-768, -3566, 14], [-740, -3533, 24], [-718, -3532, 22], [-764, -3538, 24], [-735, -3492, 44], [-700, -3455, 58], [-655, -3405, 66], [-765, -3462, 48], [-692, -3515, 26], [-610, -3340, 70], [-700, -3380, 60], [-560, -3440, 60], [-630, -3480, 48], [-745, -3420, 50], [-540, -3370, 60], [-650, -3310, 60]];
export default {
  id: 'carmel', file: '17_carmel', beats: 3, time: [[0, 'sunset'], [.3, 'sunset'], [1.75, 'blue'], [3, 'blue']], ev: [[0, 0], [.6, .1], [1.8, .9]], take: 9, haze: .45, lights: 1.5, traffic: 0, leaves: 0, cells: { reach: 3600, max: 130 }, clear: false, centre: [-742, -3552],
  build: [['grade', { con: 1.5, sat: 1.12, cool: 1.1, warm: .6, bloom: .08, key: .42 }], ['prune', VIEW]],
  lead: { who: 'hidden', ride: { pts: [[-756, -3640], [-752, -3612], [-747, -3584], [-743, -3560], [-739, -3545], [-735, -3530]], speed: [[0, 5], [1.8, 3.6], [3, 1.6]], start: 74 }, tray: ['parcel'], wind: .5, stand: [[0, 1], [1.2, .6], [1.7, 0]], cadence: 6 },
  key: { p: [3.6, 2.5, .4], at: [0, 1.2, 0], k: [[0, 0], [1.79, 0], [1.8, 34]], c: 0xffdcc0, angle: .34, reach: 16 },
  cam: { f: 0, hand: .15, keys: [{ t: 0, on: 'lead', p: [-.8, .7, -9.5], look: [0, 1.5, 4], mm: 28 }, { t: 1.8, on: 'lead', p: [-.4, 5.2, -8.6], look: [0, 1.4, 9], mm: 28 }] },
  cuts: [{ t: 1.8, cam: { f: 0, hand: .12, keys: [{ t: 0, on: 'lead', p: [3.4, 1.5, -4.0], look: [-.9, 1.3, 2.2], mm: 30 }, { t: 1.2, on: 'lead', p: [3.0, 1.8, -4.8], look: [-.7, 1.35, 2.2], mm: 32 }] } }],
};
