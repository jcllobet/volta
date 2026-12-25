// What the map does not say about a house in Barcelona: what it is made of, roughly when it was built, whether the ground floor is a shop, how wide its plot is.
import { hash } from '../data.js';
import { district } from '../district.js';
export { district };

export const MATS = ['stock', 'red', 'stucco', 'stone', 'glass', 'concrete', 'old', 'metal']; // the map's material numbers, by name
/** Per quarter: when its houses were built, as shares of [before 1860, to 1899, to 1918, to 1939, to 1979, since]; how many ground floors are shops, in percent; how wide a plot is, from and to. */
const TOWN = {
  eixample_dreta: [[0, 34, 28, 12, 20, 6], 82, 12, 19], eixample_esquerra: [[0, 16, 24, 20, 34, 6], 80, 12, 19], passeig: [[0, 28, 34, 12, 16, 10], 94, 14, 22], santantoni: [[0, 22, 22, 18, 32, 6], 80, 11, 17], sagrada: [[0, 6, 16, 22, 48, 8], 74, 11, 18], fortpienc: [[0, 6, 14, 18, 50, 12], 72, 12, 19],
  gracia: [[2, 36, 18, 12, 24, 8], 52, 5.5, 9.5], gotic: [[62, 20, 8, 3, 4, 3], 78, 5, 9], raval: [[48, 24, 6, 4, 12, 6], 68, 5, 8.5], born: [[66, 18, 6, 2, 4, 4], 74, 4.5, 8], barceloneta: [[36, 28, 8, 6, 18, 4], 42, 8.4, 8.4], poblesec: [[0, 24, 22, 18, 30, 6], 50, 7, 12], hostafrancs: [[0, 22, 18, 14, 38, 8], 52, 6.5, 12], sants: [[2, 18, 16, 14, 42, 8], 50, 6.5, 12],
  portvell: [[20, 22, 14, 6, 10, 28], 55, 14, 24], vilaolimpica: [[0, 0, 0, 0, 5, 95], 30, 20, 32], ciutadella: [[0, 30, 30, 10, 10, 20], 10, 18, 30], poblenou: [[0, 16, 16, 10, 30, 28], 36, 9, 18], glories: [[0, 6, 8, 8, 28, 50], 34, 15, 28], montjuic: [[0, 0, 6, 34, 30, 30], 6, 18, 30],
  // the outer quarters, counted from the years in the Cadastre
  sarria: [[1, 5, 11, 16, 46, 21], 38, 7, 13], santgervasi: [[0, 1, 6, 17, 60, 16], 40, 9, 17], pedralbes: [[0, 1, 3, 4, 62, 30], 6, 14, 24], lescorts: [[0, 1, 3, 21, 52, 23], 48, 9, 17], vallvidrera: [[0, 0, 4, 9, 55, 32], 5, 8, 13], collserola: [[1, 1, 7, 10, 67, 14], 0, 9, 14],
  horta: [[0, 2, 11, 16, 55, 16], 38, 6, 12], guinardo: [[0, 0, 3, 16, 64, 17], 46, 7, 13], carmel: [[0, 0, 1, 11, 73, 15], 36, 6, 11], noubarris: [[0, 0, 1, 13, 73, 13], 40, 6.5, 12], santandreu: [[1, 4, 16, 16, 42, 21], 44, 5, 12], sagrera: [[0, 2, 6, 11, 64, 17], 50, 8, 15], clot: [[1, 6, 23, 22, 30, 18], 54, 6, 12],
  besos: [[1, 0, 1, 9, 76, 13], 36, 10, 20], diagonalmar: [[0, 1, 9, 8, 18, 64], 24, 16, 32], zonafranca: [[0, 0, 1, 13, 48, 38], 12, 12, 30],
};
export const DISTRICTS = Object.keys(TOWN); const town = d => TOWN[d] || TOWN.eixample_dreta;
const FROM = [1780, 1860, 1900, 1919, 1940, 1980], TO = [1859, 1899, 1918, 1939, 1979, 2018], WORD = ['georgian', 'victorian', 'edwardian', 'interwar', 'postwar', 'modern'];
/** The year the map gives, or a likely one for the quarter, from the height as well: five floors and less are seldom from the sixties in the Eixample, and nine are never from 1880. */
export function age(year, d, h, area, seed) {
  if (year > 0) return year; const s = town(d)[0].map((v, i) => v * (h > 27 ? [0, 0, .1, .4, 2, 2.2][i] : h > 23.5 ? [.1, .6, .9, 1, 1.6, 1.4][i] : h < 14 ? [1.4, 1.3, 1, .7, .5, .7][i] : 1) * (area > 1500 && i < 3 ? .6 : 1)); let t = 0; for (const v of s) t += v;
  let k = hash(seed, 73) * (t || 1), i = 0; while (i < 5 && (k -= s[i]) >= 0) i++; return Math.round(FROM[i] + (TO[i] - FROM[i]) * hash(seed, 74));
}
const period = y => { let i = 5; while (i && y < FROM[i]) i--; return i; };
/** The engine's six words for an age, kept because styles and lived.js know them. Here they mean: georgian before 1860, victorian to 1899, edwardian to 1918, interwar to 1939, postwar to 1979, modern since. */
export const era = y => WORD[period(y)];
// shares of [stock brick, red brick, stucco, stone, glass, concrete] by age, in the same order
const MIX = [[0, 0, 74, 26, 0, 0], [0, 1, 74, 25, 0, 0], [0, 3, 54, 43, 0, 0], [0, 5, 71, 24, 0, 0], [0, 46, 40, 5, 1, 8], [0, 14, 28, 20, 22, 16]];
/** The material. What the map states (sure) always wins, and so do its glass and metal. y: the year, given or guessed. */
export function material(m, sure, seed, d, street, h, area, y) {
  if (sure || m === 4 || m > 5) return m; const i = period(y), w = MIX[i].map((v, j) => j === 4 ? (area > 300 && h > 14 ? v * (h > 40 ? 4 : 1) : 0) : j === 3 && (grand(street) || d === 'passeig') ? v * 1.8 : v); let t = 0; for (const v of w) t += v; let k = hash(seed, 72) * t; for (let j = 0; j < 6; j++) if ((k -= w[j]) < 0) return j; return 2;
}
const flat = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), GRAND = /^(passeig de gracia|rambla de catalunya|gran via( de les corts catalanes)?|(avinguda )?diagonal|avinguda diagonal|via laietana|(la )?rambla( de (canaletes|santa monica|sant josep|les flors|els? caputxins|dels caputxins|dels estudis))?|passeig de sant joan|placa de catalunya)$/, known = new Map();
/** One of the great streets. */
export const grand = s => { if (!s) return false; let g = known.get(s); if (g === undefined) known.set(s, g = GRAND.test(flat(s))); return g; };
/** Is the ground floor a shop, where the map only knows of a house? Nearly always in the Eixample, seldom in the lanes of Gràcia. */
export const trades = (d, street, rank, seed, h) => h > 6.5 && hash(seed, 75) * 100 < town(d)[1] * (grand(street) ? 1.3 : rank > 5 ? .6 : 1);
/** How wide a plot is here. */
export const plotWidth = (d, seed) => { const [, , a, b] = town(d); return a + (b - a) * hash(seed, 60); };
