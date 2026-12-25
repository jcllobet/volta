// Builds the near version of a landmark beside the game (near() in src/mason.js): up to a third of a second of plain sums that no frame should wait for.
// Only numbers go back. The materials stay in the game: a part names its material by its place among those of the far version, which both sides build alike. A model that uses others near by, or moves, is built in the game as before.
const base = new Promise(ok => self.addEventListener('message', e => { if (e.data.base) { const get = self.fetch.bind(self); self.fetch = (u, o) => get(typeof u === 'string' && u.startsWith('./') ? new URL(u, e.data.base).href : u, o); ok(); } }));
self.document ??= { createElement: () => { const c = new OffscreenCanvas(1, 1); c.style = {}; return c; }, createElementNS: () => new OffscreenCanvas(1, 1) }; self.window ??= self;
const ready = base.then(async () => { const [{ CAT }, { compile, materials }] = await Promise.all([import('./models/index.js'), import('./kit.js')]); return { CAT, compile, materials }; });
let last = Promise.resolve();
self.addEventListener('message', e => { const { id } = e.data; if (id) last = last.then(() => one(id)).catch(err => postMessage({ id, no: String(err?.message || err) })); });
async function one(id) {
  const { CAT, compile, materials } = await ready, common = materials(), far = (await compile(CAT[id], 1)).list.filter(p => p.slot === 'extra').map(p => p.mat), c = await compile(CAT[id], 0); if (c.animate) return postMessage({ id, no: 'it moves' });
  const send = [], arr = a => { if (a.isInterleavedBufferAttribute) throw new Error('interleaved'); const t = a.array.byteLength === a.array.buffer.byteLength ? a.array : a.array.slice(); if (!send.includes(t.buffer)) send.push(t.buffer); return [t, a.itemSize, a.normalized]; };
  const list = c.list.map(p => { let m = p.slot === 'extra' ? far.indexOf(p.mat) : -1; if (p.slot === 'extra' && m < 0) m = Object.keys(common).find(k => common[k] === p.mat) ?? -1; if (p.slot === 'extra' && m === -1) throw new Error('a material of its own near by: ' + p.mat.name); const g = p.geo; g.computeBoundingSphere(); g.computeBoundingBox(); const s = g.boundingSphere, b = g.boundingBox; return { joint: p.joint, slot: p.slot, tint: p.tint, m, at: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, arr(a)])), ix: g.index && arr(g.index), groups: g.groups, slim: !!g.userData.slim, s: [...s.center.toArray(), s.radius], b: [...b.min.toArray(), ...b.max.toArray()] }; });
  postMessage({ id, list, joints: c.joints }, send);
}
