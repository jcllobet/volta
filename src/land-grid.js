// The grid of heights by itself, without three.js, for workers and tools. In the game ask src/land.js.
/** The file as metres: { x0, z0, nx, nz, h }. For workers and tools too. */
export async function unpack(f) {
  const b = atob(f.h), z = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) z[i] = b.charCodeAt(i);
  const q = new Uint16Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), { nx, nz } = f, h = new Float32Array(nx * nz); if (!(f.step > 0) || q.length !== h.length) throw new Error('land: not the file this game knows');
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (k) q[k] += q[i ? k - 1 : k - nx]; h[k] = q[k] / 64 - 20; } return { x0: f.x0, z0: f.z0, step: f.step, nx, nz, h };
}
/** Height of the ground in metres at world x, z on grid g. The same to a millimetre as landAt() in the shaders: each square is two flat triangles, cut from north-west to south-east. */
export function heightOf(g, x, z) {
  const { nx, nz, h, step } = g; let u = (x - g.x0) / step, v = (z - g.z0) / step; u = u > 0 ? u < nx - 1.001 ? u : nx - 1.001 : 0; v = v > 0 ? v < nz - 1.001 ? v : nz - 1.001 : 0;
  const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * nx + i, a = h[k], m = p > q ? h[k + 1] : h[k + nx], e = h[k + nx + 1]; return p > q ? a + (m - a) * p + (e - m) * q : a + (m - a) * q + (e - m) * p;
}
/** Metres to the rim of the grid; negative beyond it, where only the horizon knows the heights. */
export const inland = (g, x, z) => Math.min(x - g.x0, z - g.z0, g.x0 + (g.nx - 1) * g.step - x, g.z0 + (g.nz - 1) * g.step - z);
