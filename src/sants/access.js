import { DESKS, GATES, SERVICES, YAW, local, world } from './plan.js';

export class Access {
  constructor(streets, ui) {
    this.streets = streets;
    this.ui = ui;
    this.tickets = new Set();
    this.lanes = GATES.map(gate => {
      const { x, z, entry, dir, half } = gate;
      const line = [...world(x - half, z), ...world(x + half, z)];
      return { gate, line, towards: entry ? dir : -dir, wall: streets.wall(...line), open: 0, unlocked: false };
    });
  }
  action(p, yaw) {
    const [x, z] = local(p);
    const desk = DESKS.find(q => Math.hypot(x - q.x, z - q.z) < 2);
    if (desk && !desk.service) {
      const title = desk.kiosk[4];
      const directions = title === 'Informació'
        ? 'Mirant cap a Països Catalans: AVE a l’esquerra (1–6), Rodalies a la dreta (7–14).'
        : 'Metro L5 i L3: seguiu els rètols vermells. L’ascensor és entre les dues escales de metro.';
      return [`Demanar informació · ${title}`, () => this.ui.toast(title, directions, '', 6200)];
    }
    const sale = desk?.service ?? SERVICES.find(({ machine: [a, b] }) => Math.abs(x - a) < 2.45 && Math.abs(z - b) < 2.3);
    if (sale) {
      const held = this.tickets.has(sale);
      return [`${held ? 'Bitllet' : 'Comprar bitllet'} · ${sale.name}`, () => {
        this.tickets.add(sale);
        const next = sale.screening ? 'Passeu pel control d’equipatges.' : 'Valideu-lo a l’entrada.';
        this.ui.toast(`${sale.name} · Bitllet de joc`, `Via ${sale.via} · ${sale.destination}. ${next}`, '', 4400);
      }];
    }
    const lane = this.lanes.find(({ gate }) => Math.abs(x - gate.x) < gate.half + .19 && Math.abs(z - gate.z) < 2.35);
    if (!lane || lane.unlocked) return;
    const { gate, towards } = lane, { service, entry } = gate;
    if ((z - gate.z) * towards >= 0) {
      if (yaw !== undefined && -Math.cos(yaw - YAW) * towards > .5) return;
      if (gate.z === service.arrivals?.front) {
        const directions = gate.x < service.x
          ? 'De cara a les portes, seguiu la franja groga a la dreta. Gireu a l’esquerra abans del metro.'
          : 'De cara a les portes, seguiu la franja groga a l’esquerra. Gireu a la dreta al passadís central.';
        return ['Accés no permès · Només arribades', () => this.ui.toast('Sortida a Joan Peiró', directions, '', 6200)];
      }
      const delta = gate.redirect - gate.x, right = delta * towards > 0;
      const target = entry ? 'Sortida' : gate.lounge ? `Vies ${service.boarding.pair}` : 'Entrada';
      const label = `${target} a ${Math.round(Math.abs(delta))} m`;
      const direction = right ? `${label} →` : `← ${label}`;
      return [`Accés no permès · ${direction}`, () => {
        this.ui.toast(service.name, `De cara als torns: ${label} ${right ? 'a la dreta' : 'a l’esquerra'}.`, '', 4800);
      }];
    }
    const title = gate.letter ? `Control d’equipatges · ${gate.letter}` : entry ? 'Validar bitllet' : 'Sortida';
    const detail = gate.island ? `Vies ${gate.island.pair}` : service.name;
    return [`${title} · ${detail}`, () => {
      if (entry && !this.tickets.has(service)) {
        const distance = Math.round(Math.hypot(x - service.machine[0], z - service.machine[1]));
        this.ui.toast('Bitllet no vàlid', `Compra un bitllet de ${service.name} a la màquina a ${distance} m o a les taquilles.`, '', 3900);
        return;
      }
      if (gate.island && this.screened !== service) {
        this.ui.toast(service.name, 'Passa primer pel control d’equipatges.', '', 3200);
        return;
      }
      lane.unlocked = true;
      if (gate.letter) {
        this.ui.toast(`Control ${gate.letter}`, `Equipatge revisat. Valida el bitllet a les vies ${service.boarding.pair}.`, '', 3800);
      } else if (entry) {
        const info = gate.island && !gate.island.via ? `Vies ${gate.island.pair} · Sense tren` : `Via ${service.via} · Tren estacionat`;
        this.ui.toast(service.name, `Bitllet validat · ${info}`, '', 2800);
      } else this.ui.toast(service.name, gate.lounge ? 'Sala d’espera · Sortida al davant' : 'Sortida · Metro L3 / L5', '', 2800);
    }];
  }
  update(dt, p) {
    const [x, z] = local(p);
    for (const lane of this.lanes) {
      const { gate, towards, wall, line } = lane;
      if (lane.unlocked) {
        const distance = (z - gate.z) * towards;
        if (distance > .62 || distance < -2.7 || Math.abs(x - gate.x) > gate.half + .19) {
          if (distance > .62) {
            this.screened = gate.letter || gate.lounge ? gate.service : null;
            this.inside = gate.entry && !gate.letter ? gate.service : null;
            if (!gate.entry && !gate.lounge) this.tickets.delete(gate.service);
          }
          lane.unlocked = false;
        }
      }
      const before = lane.open;
      lane.open = Math.min(1, Math.max(0, before + (lane.unlocked ? 1 : -1) * dt * 3));
      if (before < .8 && lane.open >= .8) this.streets.solid.take(wall, ...line);
      if (before >= .8 && lane.open < .8) this.streets.solid.add(wall, ...line);
    }
  }
}
