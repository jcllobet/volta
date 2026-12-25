// Which chain a shop belongs to and how the chain looks (public/data/brands.json, written by tools/brands.mjs from tools/brands.txt).

/** Small letters without accents, single spaces; apostrophes and full stops inside words vanish. */
export const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/l·l/g, 'll').replace(/['’`´.]/g, '').replace(/[^a-z0-9&+]+/g, ' ').trim();
/** A finder over a list of chains: name, kind -> chain or undefined. "=x" is the whole name, "~x" stands anywhere, "!x" forbids, all else are whole words at the start; the longest wins. */
export function matcher(list) {
  const whole = new Map(), first = new Map(), any = [], no = new Map(); for (const b of list) for (const m of b.match) { const s = plain(m.replace(/^[=~!]/, '')); if (m[0] === '=') whole.set(s, b); else if (m[0] === '~') any.push([s, b]); else if (m[0] === '!') no.set(b, [...no.get(b) || [], s]); else { const k = s.split(' ')[0]; if (!first.has(k)) first.set(k, []); first.get(k).push([s, b]); } } for (const L of first.values()) L.sort((a, b) => b[0].length - a[0].length);
  const ok = (b, s) => !no.get(b)?.some(w => ` ${s} `.includes(` ${w} `)); return name => { const s = plain(name), w = whole.get(s); if (w) return w; for (const [m, b] of first.get(s.split(' ')[0]) || []) if ((s === m || s.startsWith(m + ' ')) && ok(b, s)) return b; for (const [m, b] of any) if (` ${s} `.includes(` ${m} `) && ok(b, s)) return b; };
}
