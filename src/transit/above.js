// Keeps the street ready while only the world below is drawn. The city goes on being built over her head, but what is never drawn never reaches the graphics card: without this it would all go there in the first frame in which she sees daylight.
import * as THREE from 'three';
const NEAR = 420, MS = 2.5; // metres round her; milliseconds a frame

export class Above {
  constructor(G) {
    this.G = G; this.sent = new WeakSet(); this.list = []; this.i = 0; this.at = 0; this.busy = 0; this.cam = new THREE.Camera(); this.speck = new THREE.WebGLRenderTarget(1, 1);
    const m = new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(2., 2., 2., 1.); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.); }', depthWrite: false, colorWrite: false }); m.landKind = 3; m.name = 'to the card';
    this.wall = Object.assign(new THREE.Scene(), { overrideMaterial: m, matrixWorldAutoUpdate: false });
  }
  /** Shapes of these objects to the graphics card, seen by nobody. */
  send(L) {
    const r = this.G.renderer, t = r.getRenderTarget(), a = r.shadowMap.autoUpdate, n = r.shadowMap.needsUpdate, was = L.map(o => [o.frustumCulled, o.visible]); for (const o of L) { o.frustumCulled = false; o.visible = true; }
    this.wall.children = L; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; r.setRenderTarget(this.speck); try { r.render(this.wall, this.cam); } finally { r.setRenderTarget(t); r.shadowMap.autoUpdate = a; r.shadowMap.needsUpdate = n; this.wall.children = []; L.forEach((o, i) => { [o.frustumCulled, o.visible] = was[i]; this.sent.add(o.geometry); }); }
  }
  /** Once for every picture in which the street is not drawn. */
  tick() {
    const { G } = this, { renderer: r, scene, camera, cells } = G, t = performance.now(), p = G.foot.pos; if (cells.staged?.length) this.send(cells.stage.children.slice());
    if (this.i >= this.list.length && t - this.at > 900) { this.at = t; this.i = 0; this.list.length = 0; const V = new THREE.Vector3(); scene.traverseVisible(o => { if (!o.geometry || !o.material || o.isSprite) return; const M = [].concat(o.material); if (this.sent.has(o.geometry) && M.every(m => this.done.has(m))) return; const b = o.geometry.boundingSphere; if (o.frustumCulled && !o.isInstancedMesh && b) { V.copy(b.center).applyMatrix4(o.matrixWorld); if (Math.hypot(V.x - p.x, V.z - p.z) - b.radius > NEAR) return; } this.list.push(o); }); }
    while (this.i < this.list.length && performance.now() - t < MS) { const o = this.list[this.i++]; if (!o.parent) continue; if (!this.sent.has(o.geometry)) this.send([o]); for (const m of [].concat(o.material)) this.look(m, o, r, scene, camera); }
  }
  done = new WeakSet();
  /** Shader and pictures of a material; one picture a frame at most, shaders beside the game. */
  look(m, o, r, scene, camera) {
    if (this.done.has(m)) return; if (!r.properties.get(m).programs) { if (this.busy > 1) return; this.busy++; const t = r.getRenderTarget(); r.setRenderTarget(this.G.finish.rt); r.compileAsync(o, camera, scene).finally(() => this.busy--); r.setRenderTarget(t); }
    for (const v of Object.values(m)) if (v?.isTexture && !v.isRenderTargetTexture && v.image && v.version > 0 && r.properties.get(v).__version !== v.version) { r.initTexture(v); return; } this.done.add(m);
  }
}
