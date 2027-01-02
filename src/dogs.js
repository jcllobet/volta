import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { single } from './kit.js';
import { sizeOf } from './seen.js';
import { Fleet, model } from './world.js';

/** Each part is already in its joint's own coordinates. Give every vertex the full weight of that joint. */
function skin(parts) {
  const g = mergeGeometries(parts.map(p => p.geo));
  const n = g.attributes.position.count;
  const indices = new Uint8Array(n * 4), weights = new Uint8Array(n * 4);
  let at = 0;
  for (const [i, p] of parts.entries()) {
    const end = at + p.geo.attributes.position.count * 4;
    for (; at < end; at += 4) { indices[at] = i; weights[at] = 255; }
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(indices, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4, true));
  return g;
}

class Dogs {
  constructor(scene, c, max) {
    this.c = c; this.max = max; this.items = []; this.meshes = [];
    const geometry = skin(c.list);
    for (let i = 0; i < max; i++) {
      const rig = single({ ...c, list: [] });
      const joints = c.list.map(p => rig.J[p.joint]);
      const bones = new THREE.Skeleton(joints, joints.map(() => new THREE.Matrix4()));
      this.size ??= sizeOf({ root: rig, meshes: c.list.map((p, j) => ({ geometry: p.geo, joint: joints[j] })) });
      const m = new THREE.SkinnedMesh(geometry, c.list[0].mat);
      m.bindMode = THREE.DetachedBindMode;
      m.bind(bones, new THREE.Matrix4());
      m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), this.size);
      m.rig = rig; m.crowd = this;
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      this.meshes.push(m);
      scene.add(m);
    }
  }
  pose(t) {
    for (const m of this.meshes) if (!this.items.includes(m.dog)) { m.visible = false; m.dog = null; }
    for (const dog of this.items) {
      const m = this.meshes.find(q => q.dog === dog) ?? this.meshes.find(q => !q.visible);
      if (m.dog !== dog) m.userData.cut = true;
      m.dog = dog; m.visible = true;
      m.position.set(dog.x, dog.y, dog.z);
      m.rig.rotation.y = -dog.yaw;
      m.rig.tick(t + dog.phase, dog.state);
      m.rig.updateMatrixWorld(true);
    }
  }
}

export class DogPack extends Fleet {
  /** The film renderer interpolates instance matrices between simulation steps. Keep its articulated instances. */
  async load() {
    if (this.o.maxFar || /[?&]film/.test(globalThis.location?.search)) return super.load();
    const c = await model(this.id);
    if (!c || c === 'later') return null;
    if (c.list.some(p => p.slot !== 'uber' || p.mat !== c.list[0].mat)) return super.load();
    this.a = new Dogs(this.scene, c, this.o.maxNear);
    this.moving = true;
    return this;
  }
}
