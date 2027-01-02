/** Run in the game page before the first approach. Keep weak references so the audit cannot keep a released platform alive. */
export function watchLoads() {
  const { below, foot, streets } = window.LDN, { sants, doors } = below;
  const loads = [], releases = [], openings = [], errors = [], retired = [];
  const renderItems = scene => {
    const { opaque, transparent, transmissive } = below.G.renderer.renderLists.get(scene, 0);
    return [...opaque, ...transparent, ...transmissive];
  };
  window.santsLoads = {
    loads, releases, openings, errors,
    afterGC: () => retired.map(({ platform, assets }, i) => {
      const remaining = assets.map(ref => ref.deref()).filter(Boolean);
      if (remaining.length && !releases[i].cache) {
        const held = o => remaining.includes(o.geometry);
        const { motion } = below.G.finish, { waterMirror } = window.LDN;
        releases[i].cache = {
          reflected: waterMirror.town.filter(held).length,
          shown: waterMirror.shown.filter(held).length,
          above: below.above.list.filter(held).length,
          motion: [...motion.crowds.keys()].filter(held).map(o => motion.frame - motion.crowds.get(o).seen),
          street: renderItems(below.street).filter(held).length,
          below: renderItems(below.scene).filter(held).length,
          bytes: remaining.reduce((bytes, o) => bytes + (o.index?.array?.byteLength ?? 0), 0),
        };
      }
      return [!!platform.deref(), remaining.length];
    }),
  };
  const { prepare, furnish, dispose } = sants;
  const time = () => Math.round(performance.now());
  sants.furnish = async function() {
    const record = { target: 'hall', start: time() };
    loads.push(record);
    try { await furnish.call(this); }
    finally { record.end = time(); record.ready = !!this.hall; }
  };
  sants.prepare = async function(service) {
    const record = { target: service.pair, start: time() };
    loads.push(record);
    try { await prepare.call(this, service); }
    finally { record.end = time(); record.ready = this.platform?.service === service; }
  };
  const close = doors.close;
  doors.close = function() {
    const mouth = this.shown;
    if (!mouth?.stair) return close.call(this);
    const { meshes, id } = mouth;
    const unique = new Set(meshes.map(([o]) => o));
    const masked = meshes.every(([o]) => o.parent === this.group && o.material.stencilWrite && o.renderOrder === 52);
    close.call(this);
    const restored = meshes.every(([o, parent, material, order]) => o.parent === parent && o.material === material && !material.stencilWrite && o.renderOrder === order);
    openings.push({ id, count: meshes.length, unique: unique.size, masked, restored });
    if (!masked || !restored || !unique.size || unique.size !== meshes.length) errors.push(`Incorrect stair mesh ownership: ${id}`);
  };
  sants.dispose = function(P) {
    const resources = new Set([P.sheet.map]), walls = P.lifts.flatMap(l => l.walls ?? []);
    const visit = o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) resources.add(o);
      resources.add(o.geometry);
      for (const m of [].concat(o.material)) resources.add(m);
    };
    P.group.traverse(visit);
    for (const zone of P.zones.values()) for (const o of zone) visit(o);
    for (const lift of P.lifts) { lift.g?.traverse(visit); lift.kiosk?.traverse(visit); }
    const pending = new Set(resources), released = e => pending.delete(e.target);
    for (const o of resources) o.addEventListener('dispose', released);
    const live = P.live;
    try { dispose.call(this, P); }
    finally { for (const o of resources) o.removeEventListener('dispose', released); }
    const retained = walls.filter(id => {
      const [x, z, u, v] = streets.side(id);
      return !streets.spare.includes(id) || streets.solid.near((x + u) / 2, (z + v) / 2, .5).includes(id);
    });
    const attached = !!(P.group.parent || doors.shown?.S === P || below.mouths.some(m => m.S === P) ||
      below.lifts.all.some(l => l.S === P) || P.lifts.some(l => l.g?.parent || l.kiosk?.parent || foot.cars.has(l.car)) ||
      foot.cars.has(P.consist) || foot.floor === P.floors || foot.from === P.floors);
    const lastDraw = renderItems(below.scene).filter(item => resources.has(item.geometry)).length;
    releases.push({ id: P.id, live, ms: time(), walls, retained, attached, assets: resources.size, lastDraw, pending: [...pending].map(o => o.type) });
    retired.push({ platform: new WeakRef(P), assets: [...resources].map(o => new WeakRef(o)) });
    if (pending.size || attached || retained.length) errors.push(`Incomplete release: ${P.id}`);
  };
}
