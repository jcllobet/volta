import { SANS } from '../type.js';
import { KIOSKS, SERVICES, RUN, X, Z, YAW, local } from './plan.js';

const blue = '#165cb7', green = '#10604e', ink = '#152437';

function platformOverview(g, h, service, train, z, low, high) {
  const { start, end, lift, stairs, colour } = service;
  const y = at => 72 + (at - start) * (h - 148) / (end - start);
  g.save();
  g.translate(68, 0);
  g.fillStyle = ink; g.font = `bold 15px ${SANS}`; g.textAlign = 'left';
  g.fillText('Andana completa', -44, 32);
  g.fillStyle = '#fffaf1'; g.fillRect(-10, y(start), 20, y(end) - y(start));
  g.fillStyle = colour;
  for (const { centre, length } of train?.sections || []) {
    const a = y(centre - length / 2), b = y(centre + length / 2);
    g.fillRect(12, a + .6, 9, b - a - 1.2);
  }
  g.fillStyle = green;
  for (const { z: top, dir } of stairs) g.fillRect(-7, y(top), 10, y(top + dir * RUN) - y(top));
  g.fillRect(-6, y(lift[1]) - 3, 10, 6);
  const a = y(Math.max(start, low)), b = y(Math.min(end, high));
  g.strokeStyle = blue; g.lineWidth = 2; g.strokeRect(-18, a, 45, b - a);
  g.fillStyle = blue; g.beginPath(); g.moveTo(-20, y(z)); g.lineTo(-34, y(z) - 7); g.lineTo(-34, y(z) + 7); g.fill();
  g.fillText('Detall', 36, (a + b) / 2);
  g.restore();
}

function drawGuide(canvas, plan, foot, metro, platform) {
  const service = platform?.service;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const d = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = w * d; canvas.height = h * d;
  const g = canvas.getContext('2d');
  const [x, z] = metro ? [foot.pos.x, foot.pos.z] : local(foot.pos);
  const angle = metro ? 0 : YAW;
  let k, cx, cy;
  if (metro) {
    const boxes = plan.pieces.map(q => q.box);
    const lo = i => Math.min(...boxes.map(b => b[i])), hi = i => Math.max(...boxes.map(b => b[i + 2]));
    k = Math.min(9, (w - 110) / (hi(0) - lo(0)), (h - 78) / (hi(1) - lo(1)));
    cx = w / 2 - k * (lo(0) + hi(0)) / 2; cy = h / 2 - k * (lo(1) + hi(1)) / 2;
  } else {
    k = service ? Math.min((h - 90) / 125, 6) : Math.min((w - 188) / 126, (h - 58) / 140);
    const centre = service ? Math.max(service.start + 60, Math.min(service.end - 60, z)) : 0;
    cx = w / 2 - k * (service?.axis || 0); cy = h / 2 - k * centre;
  }
  if (metro) plan.draw(g, (w / 2 - cx) / k, (h / 2 - cy) / k, k * d, w * d / 2, h * d / 2, w * d, h * d, false);
  else plan.draw(g, X, Z, k * d, cx * d, cy * d, w * d, h * d, false, 0);
  g.setTransform(d, 0, 0, d, 0, 0);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const used = [];
  function label(a, b, text, colour, side = 0, offset = 0) {
    const px = cx + a * k, py = cy + b * k;
    if (py < 0 || py > h || px < 0 || px > w) return;
    g.font = `bold 14px ${SANS}`;
    const radius = g.measureText(text).width / 2 + 8;
    const tx = Math.max(radius + 8, Math.min(w - radius - 8, px + side * (radius + 26)));
    for (const shift of [0, -28, 28, -56, 56]) {
      const ty = py + offset + shift;
      if (ty < 14 || ty > h - 14 || used.some(([u, v, r]) => Math.abs(tx - u) < radius + r + 4 && Math.abs(ty - v) < 27)) continue;
      used.push([tx, ty, radius]);
      g.fillStyle = g.strokeStyle = colour;
      g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty); g.stroke();
      g.beginPath(); g.arc(px, py, 3.2, 0, 2 * Math.PI); g.fill();
      g.beginPath(); g.roundRect(tx - radius, ty - 12, 2 * radius, 24, 3); g.fill();
      g.fillStyle = '#fff'; g.fillText(text, tx, ty + .5);
      return;
    }
  }
  label(x, z, 'Sou aquí', blue, x * k + cx > w / 2 ? 1 : -1);
  if (metro) {
    for (const p of plan.pins) {
      const text = p.destination ? `↕ ${p.destination}` : p.text === 'Exit' ? 'Sortida' : p.text;
      label(p.x, p.z, text, p.colour, p.x < x ? -1 : 1);
    }
    for (const part of metro.parts) {
      const pieces = plan.pieces.filter(q => q.zone === part.zone);
      if (!pieces.length) continue;
      const middle = pieces.reduce((a, b) => a.l > b.l ? a : b);
      label(middle.ax + middle.ux * middle.l / 2, middle.az + middle.uz * middle.l / 2, part.V.line.id, part.V.line.id === 'L3' ? '#267134' : '#0079bc', 1);
    }
  } else if (service) {
    const { axis, stairs, lift, first, trainX, description, via } = service;
    const low = (26 - cy) / k, high = (h - 26 - cy) / k;
    const point = b => Math.max(low, Math.min(high, b));
    const prefix = b => b < low ? '↑  ' : b > high ? '↓  ' : '';
    const { consist } = platform;
    if (w >= 800 && h >= 350) platformOverview(g, h, service, consist, z, low, high);
    label(lift[0], point(lift[1]), prefix(lift[1]) + 'Ascensor', green, -1);
    for (const { z: top, dir, arrivals } of stairs) {
      const landing = top + dir * RUN;
      label(axis, point(landing), prefix(landing) + (arrivals ? 'Sortida · Arribades' : 'Sortida · Vestíbul'), green, -1);
    }
    label(axis - trainX, low, `Via ${first}`, ink, -1);
    label(axis + trainX, low, `Via ${first + 1}`, ink, 1);
    label(axis + trainX, low, via ? `${description} · Estacionat` : `${description} · Sense tren`, service.colour, 1, 30);
    for (const [i, section] of (consist?.sections ?? []).entries()) {
      const text = `Cotxe ${i + 1}` + (i === 3 ? ' · Cafeteria' : '');
      label(axis + trainX, section.centre, text, service.colour, 1);
    }
  } else {
    label(0, -70, 'Plaça dels Països Catalans', green);
    label(0, 70, 'Plaça de Joan Peiró · Taxi', green);
    for (const pin of plan.names.filter(n => n.text === 'Ascensor L5' || n.text === 'Metro L5 · L3')) label(...local(pin), pin.text, pin.text === 'Ascensor L5' ? green : '#bb2032', -1);
    for (const q of SERVICES) {
      const side = Math.sign(q.boarding.axis);
      if (q.screening) {
        for (const { x, letter } of q.screening) label(x, q.front, `AVE ${letter}`, q.colour, 0, -12);
        for (const exit of q.arrivals.exits) label(exit, q.arrivals.front, 'Arribades', green);
      } else label(q.x, q.front, `${q.name} · Entrada`, q.colour, 0, -32);
      for (const exit of q.exits) label(exit, q.front, 'Sortida', green, exit > q.x ? 1 : -1);
      label(...q.machine, 'Bitllets', ink, side, side * 16);
      for (const island of q.platforms) {
        label(...island.lift, '↕', green);
        label(island.axis, island.stairs[0].z, island.pair, q.colour);
      }
    }
    for (const [a, b, , , text] of KIOSKS) if (['Informació', 'Taquilles', 'Atenció al viatger', 'Serveis'].includes(text)) label(a, b, text, ink, Math.sign(a));
  }
  g.save();
  g.translate(cx + x * k, cy + z * k); g.rotate(foot.yaw - angle);
  g.fillStyle = blue; g.strokeStyle = '#fff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 6); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill();
  g.restore();
  g.fillStyle = ink; g.font = `bold 13px ${SANS}`;
  g.fillRect(22, h - 22, 10 * k, 3); g.fillText('10 m', 22 + 5 * k, h - 35);
  g.translate(w - 43, 42); g.rotate(-angle);
  g.fillText('N', 0, -20); g.beginPath(); g.moveTo(0, -11); g.lineTo(-6, 11); g.lineTo(0, 7); g.lineTo(6, 11); g.fill();
}

export function showGuide(sants, map) {
  const { foot, b } = sants;
  const metro = foot.floor && (!foot.car || foot.car.lift?.inner) && [...b.here].find(s => s.id === 'sants-estacio' && s.floors === foot.floor);
  if (!metro && !sants.on) return;
  const plan = b.plan2d, platform = sants.downstairs && sants.platform, service = platform?.service;
  if (!plan) return;
  const title = metro ? `Sants Estació · ${b.place.hood.replace('Floor', 'Planta')}` : service ? `${service.name} · Vies ${service.pair}` : 'Vestíbul';
  const dialog = document.createElement('dialog');
  dialog.className = 'sants-guide';
  dialog.setAttribute('aria-label', `Barcelona Sants · ${title}`);
  dialog.innerHTML = '<header><b>Barcelona Sants</b><span></span><button>Mapa de la ciutat</button><button>Torna al joc</button></header><canvas></canvas>';
  dialog.querySelector('span').textContent = title;
  const canvas = dialog.querySelector('canvas'), [city, close] = dialog.querySelectorAll('button');
  const observer = new ResizeObserver(() => drawGuide(canvas, plan, foot, metro, platform));
  city.onclick = () => { dialog.close(); map.c.focus(); };
  close.onclick = () => map.leave();
  dialog.oncancel = () => map.leave();
  dialog.onclose = () => { observer.disconnect(); dialog.remove(); };
  map.el.append(dialog); dialog.showModal(); observer.observe(canvas);
  return dialog;
}
