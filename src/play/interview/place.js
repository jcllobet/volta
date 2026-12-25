// Where in its house a company sits, for the way up and for the room: storey, what the plate says, what kind of house. What nobody knows is made up, always the same for the same company.
const hash = s => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const plate = n => n <= 0 ? 'Baixos' : n < 9 ? ['', '1r', '2n', '3r', '4t', '5è', '6è', '7è', '8è'][n] : n + 'è';
/** c: a company of companies.json. */
export function placeOf(c) {
  const h = hash(c.id), base = c.room || 'loft', level = c.level ?? (c.house === 'tower' ? 11 + h % 8 : undefined) ?? { garden: 1 + h % 4, loft: h % 3, factory: h % 2, lab: h % 4, glass: 2 + h % 7 }[base] ?? 1 + h % 4, door = c.floor ? '' : level && base === 'garden' ? ` ${1 + (h >> 4) % 2}a` : '';
  return { level, floor: /^(\d+(r|n|t|è|a)\b|Baixos|Entresol|Principal|Àtic|Sobreàtic)/.test(c.floor || '') && c.floor.length < 13 ? c.floor : plate(level) + (c.floor ? '' : door), house: c.house || (level >= 9 ? 'tower' : { garden: 'eixample', loft: 'factory', factory: 'factory', lab: 'modern', glass: 'modern' }[base]), logo: c.logo ? `./data/logos/${c.logo}` : null, ...(c.look ? { look: c.look } : {}) };
}
