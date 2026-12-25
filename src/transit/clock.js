// The one clock of the city: the real time in Barcelona, second by second. Trains, buses, signs and light are pure functions of it.
// `day` is a service day as in the timetable, which ends about four in the morning: s passes 86400 for the last trains of the night.
import { emit } from '../play/bus.js';

const NIGHT = 4 * 3600, ZONE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
/** The menu's times of day, in seconds since midnight. */
export const TIMES = { morning: 8.5 * 3600, noon: 12.5 * 3600, golden: 0, night: 22 * 3600 };

let shift = 0, base = null, last = 0; // shift: how far the city's time was moved from the real one, in ms
function wall() { // finer than Date.now(), which moves trains in steps of a millisecond; anchored anew when the computer has slept
  const p = performance.now(), d = Date.now(); if (base === null || Math.abs(base + p - d) > 500) base = d - p;
  return base + p;
}

const offsets = new Map();
/** How many ms Barcelona is ahead of UTC at this moment. */
function ahead(t) {
  const k = Math.floor(t / 9e5); let o = offsets.get(k); if (o !== undefined) return o;
  const f = {}, u = k * 9e5; for (const p of ZONE.formatToParts(u)) f[p.type] = +p.value;
  o = Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second) - u; if (offsets.size > 99) offsets.clear(); offsets.set(k, o); return o;
}
const name = u => new Date(u).toISOString().slice(0, 10).replaceAll('-', ''), utc = day => Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8));
const midnights = new Map();
/** The moment (ms) from which the seconds of a service day count: twelve hours before its noon, as GTFS has it, so that days with a change of the hour come out right. */
export function midnight(day) { let m = midnights.get(day); if (m === undefined) { const n = utc(day) + 432e5; m = n - ahead(n - 36e5) - 432e5; midnights.set(day, m); } return m; }
export const dayAfter = (day, n = 1) => name(utc(day) + n * 864e5);
/** 0 Sunday to 6 Saturday. */
export const weekday = day => new Date(utc(day)).getUTCDay();

/** The service day and second of a moment in ms. */
export function read(t) { const day = name(t + ahead(t) - NIGHT * 1000); return { day, s: (t - midnight(day)) / 1000 }; }
/** Now, in the city. */
export const now = () => read(last = wall() + shift);
export const moment = () => wall() + shift;
export const isReal = () => Math.abs(shift) < 1;

const tell = why => emit('clock', { ...now(), why, real: isReal() });
/** Goes to a moment; the clock runs on from there. */
export function at(day, s, why = 'at') { shift = midnight(day) + s * 1000 - wall(); tell(why); }
export function skip(seconds) { shift += seconds * 1000; tell('skip'); }
export function real() { shift = 0; tell('real'); }

/** The day of the calendar in Barcelona, by the real clock. */
export const today = () => { const t = wall(); return name(t + ahead(t)); };
/** Sunset at Barcelona in seconds since midnight, within two minutes; golden hour is forty minutes before it. */
export function sunset(day = today()) {
  const u = utc(day), n = (u - Date.UTC(+day.slice(0, 4), 0, 0)) / 864e5, g = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * g) - 7.53 * Math.cos(g) - 1.5 * Math.sin(g), dec = .4093 * Math.sin(2 * Math.PI * (n - 81) / 365.25), lat = 41.387 * Math.PI / 180;
  const h = Math.acos((-.01454 - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) * 12 / Math.PI; return (12 + h - eot / 60 - 2.17 / 15) * 3600 + ahead(u + 432e5) / 1000;
}
export const timeOf = place => place === 'golden' ? sunset() - 2400 : TIMES[place];
/** One of the menu's places: now, morning, noon, golden or night, always on today's date. */
export function go(place) { if (place === 'now') real(); else at(today(), timeOf(place), place); }

/** The hour of the day, 0 to 24, for the light. */
export const hour = () => { const t = wall() + shift; return (t + ahead(t)) / 36e5 % 24; };
/** Seconds of a service day as a clock shows them: 25:10 is 01:10. */
export const text = (s = now().s) => { const m = Math.floor(s / 60 + 1e-6); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
