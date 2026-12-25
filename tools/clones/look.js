// One station alone on a page, for tools/clones.mjs. Not part of the game.
import * as THREE from 'three';
import { Finish, LOOK } from '/src/light/finish.js'; import { build } from '/src/transit/kit/index.js'; import { loadLand, asleep } from '/src/land.js';

const cv = document.getElementById('view'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true }); R.autoClear = false; R.info.autoReset = false; R.setPixelRatio(1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1.5, .05, 400), fin = new Finish(R); let S = null; scene.background = new THREE.Color(0);
Object.assign(LOOK, { con: 1.5, sat: .98, cool: .3, warm: .1, bloom: .05, key: .43 }); // as src/transit/below.js sets it
const size = (w, h) => { R.setSize(w, h, false); fin.resize(w, h, 4); cam.aspect = w / h; };
window.LOOKAT = {
  async load(id) { const t = performance.now(); asleep(false); if (S) { scene.remove(S.group); S.dispose(); } S = this.S = await build(id, { G: {}, foot: { pos: { x: 0, z: 0 } } }); asleep(true); S.group.updateMatrixWorld(true); scene.add(S.group); S.group.add(cam); let v = 0, i = 0, n = 0; S.group.traverse(o => { if (o.geometry) { n++; v += o.geometry.attributes.position.count; i += (o.geometry.index?.count || 0) / 3; } }); return { ms: Math.round(performance.now() - t), meshes: n, corners: v, triangles: i, finishes: S.finishes.n, parts: S.parts?.map(P => ({ line: P.part.line, half: P.half, tracks: P.tracks.map(q => +q.toFixed(2)), strips: P.strips.map(q => [+q.x0.toFixed(2), +q.x1.toFixed(2), q.wall]), h: P.h, y: +P.y.toFixed(2), holes: P.holes.map(q => JSON.stringify(q)) })) }; },
  /** c: { p: [x, y, z], part (z along its way; without it the frame of the station), to: -1 along -z or 1, yaw to the right, pitch up, roll, f: focal length for a picture 36 wide }. */
  shot(c, w = 1200, h = 800) { size(w, h); let [x, y, z] = c.p, turn = 0; if (c.part !== undefined) { const P = S.parts[c.part]; turn = P.way.at(-z).yaw; [x, z] = P.way.out(x, z); y += P.y; } cam.fov = 2 * Math.atan(18 / c.f * h / w) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.position.set(x, y, z); cam.rotation.set(c.pitch || 0, (c.to > 0 ? Math.PI : 0) - turn - (c.yaw || 0), c.roll || 0, 'YXZ'); cam.updateMatrixWorld(true); this.draw(12); return { calls: R.info.render.calls, triangles: R.info.render.triangles }; },
  draw(n = 1) { for (let i = 0; i < n; i++) { R.info.reset(); for (const f of S.ticks) f(.05); fin.render(scene, cam, 1.3); } },
  time(n = 60) { const g = R.getContext(), b = new Uint8Array(4); this.draw(3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); const t = performance.now(); for (let i = 0; i < n; i++) { this.draw(1); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); } return (performance.now() - t) / n; },
};
await loadLand(); window.READY = true;
