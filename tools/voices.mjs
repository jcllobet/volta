// Has every line of src/play/lines.js spoken once by ElevenLabs and saves small sound files, so that the key is needed here and never in the game.
//   ELEVENLABS_API_KEY=... node tools/voices.mjs [id ...]     makes what is missing in public/data/voices/, or makes the named lines again
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { ALL } from '../src/play/lines.js';
const KEY = (process.env.ELEVENLABS_API_KEY || '').trim(), API = 'https://api.elevenlabs.io', OUT = path.resolve(import.meta.dirname, '../public/data/voices'), again = new Set(process.argv.slice(2)), MODELS = ['eleven_v4', 'eleven_v3'];
if (!KEY) { console.error('ELEVENLABS_API_KEY is not set.'); process.exit(1); }
const ask = async (p, o = {}) => { for (let n = 0; ; n++) { const r = await fetch(API + p, { ...o, headers: { 'xi-api-key': KEY, 'content-type': 'application/json' }, signal: AbortSignal.timeout(60000) }); if (r.ok) return r; const t = (await r.text()).slice(0, 300); if ((r.status === 429 || r.status >= 500) && n < 5) { await new Promise(q => setTimeout(q, 1500 * 2 ** n)); continue; } throw Object.assign(new Error(`${p.split('?')[0]}: ${r.status} ${t}`), { status: r.status }); } };
const WHO = { m: ['male', ['middle_aged', 'middle-aged', 'young']], f: ['female', ['middle_aged', 'middle-aged', 'young']], o: ['male', ['old']], w: ['female', ['old']], y: ['male', ['young']] };
const speak = async (voice, model, l) => Buffer.from(await (await ask(`/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, { method: 'POST', body: JSON.stringify({ text: l.text, model_id: model, language_code: l.lang }) })).arrayBuffer());

// ---- who may speak: voices of the account first, then the public library, each tried once before it is given a part
const own = (await (await ask('/v2/voices?page_size=100')).json()).voices.map(v => ({ id: v.voice_id, name: v.name, gender: v.labels?.gender, age: v.labels?.age, lang: v.labels?.language, accent: v.labels?.accent || '' }));
const shared = {}; for (const lang of ['ca', 'es', 'en']) shared[lang] = (await (await ask(`/v1/shared-voices?page_size=100&language=${lang}`)).json().catch(() => ({ voices: [] }))).voices.map(v => ({ id: v.voice_id, name: v.name, gender: v.gender, age: v.age, lang, accent: v.accent || '' })).filter(v => lang !== 'es' || /spain|castil|peninsul|iberian/i.test(v.accent));
console.log('voices: own', own.length, ', library', Object.entries(shared).map(([k, v]) => `${k} ${v.length}`).join(', ')); let model = null; const bad = new Set(), cast = {};
async function parts(lang, who) {
  const [g, ages] = WHO[who], fit = L => ages.flatMap(a => L.filter(v => v.gender === g && v.age === a)).concat(L.filter(v => v.gender === g && !ages.includes(v.age))), list = [...fit(shared[lang]), ...fit(own.filter(v => v.lang === lang)), ...fit(own)], got = [], probe = ALL.find(l => l.lang === lang && l.who === who) || ALL.find(l => l.lang === lang);
  for (const v of list) { if (got.length > 1) break; if (bad.has(v.id) || got.some(q => q.id === v.id)) continue; for (const m of model ? [model] : MODELS) try { await speak(v.id, m, { ...probe, text: '[shouting] Ei!' }); model ??= m; got.push(v); break; } catch (e) { if (e.status === 401 || e.status === 402) throw e; if (model || m === MODELS.at(-1)) bad.add(v.id); } }
  if (!got.length) throw new Error(`no voice for ${lang} ${who}`); return got;
}
for (const lang of ['ca', 'es', 'en']) for (const who in WHO) if (ALL.some(l => l.lang === lang && l.who === who)) { cast[lang + who] = await parts(lang, who); console.log(lang, who, cast[lang + who].map(v => `${v.name} (${v.age}, ${v.accent})`).join(' | ')); }

// ---- the lines: silence cut off, all equally loud, one channel
fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voices-')), clips = []; let made = 0, failed = 0; const todo = [...ALL.entries()];
await Promise.all([0, 1, 2].map(async () => { for (let job; (job = todo.shift());) { const [i, l] = job, f = path.join(OUT, l.id + '.mp3'), v = cast[l.lang + l.who][i % cast[l.lang + l.who].length]; try {
  if (!fs.existsSync(f) || again.has(l.id)) { const raw = path.join(tmp, l.id + '.mp3'); fs.writeFileSync(raw, await speak(v.id, model, l)); const cut = 'silenceremove=start_periods=1:start_threshold=-45dB'; execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `${cut},areverse,${cut},areverse,loudnorm=I=-16:TP=-1.5`, '-ac', '1', '-ar', '44100', '-b:a', '64k', f]); made++; }
  clips.push({ id: l.id, when: l.when, lang: l.lang, who: l.who, text: l.show, s: +(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])).toFixed(2) }); } catch (e) { failed++; console.log('FAILED', l.id, e.message.slice(0, 200)); } } }));
fs.rmSync(tmp, { recursive: true }); clips.sort((a, b) => a.id < b.id ? -1 : 1); fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ model, clips }));
console.log(`${made} spoken with ${model}, ${clips.length} of ${ALL.length} in place, ${failed} failed, ${Math.round(clips.reduce((a, c) => a + fs.statSync(path.join(OUT, c.id + '.mp3')).size, 0) / 1024)} KB, longest ${Math.max(...clips.map(c => c.s))} s`); process.exit(failed ? 1 : 0);
