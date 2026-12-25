// Which key does what. Letters under the right hand, the same on the number row for people who ride with the arrows; and a gamepad (standard mapping).
export const HOLDS = { Space: 'hop', KeyK: 'wheel', Digit2: 'wheel', KeyL: 'grind', Digit3: 'grind', KeyJ: 'bars', Digit1: 'bars', KeyI: 'hands', Digit4: 'hands', KeyO: 'feet', Digit5: 'feet', KeyU: 'special', Digit6: 'special' };
export const TAPS = { KeyF: 'finger', Enter: 'enter' };
export const CAPS = { hop: ['Space', 'A'], wheel: ['K', 'B'], grind: ['L', 'Y'], bars: ['J', 'X'], hands: ['I', 'RB'], feet: ['O', 'LB'], special: ['U', 'LB+RB'], finger: ['F', '◀'], bell: ['B', '▲'], go: ['W', 'RT'], brake: ['S', 'LT'], left: ['A', 'Left stick'], right: ['D', 'Left stick'], skid: ['C', 'L3'], enter: ['Enter', 'Back'], use: ['E', 'R3'] };
/** Every key of the game by situation, as the menu shows it. docs/KEYS.md says who answers to which. */
export const PAGES = [
  ['On the bike', [['W', 'Pedal'], ['A D', 'Steer'], ['S', 'Brake. Standing still: walk back'], ['Shift', 'Stand on the pedals'], ['C', 'Skid'], ['B', 'Bell'], ['F', 'The finger'], ['Q', 'Look behind'], ['E', 'Dock. Away from a dock, standing: get off'], ['R', 'Back to the street'], ['X', 'Drop the errand'], ['Enter', 'Start a run, end the lesson']]],
  ['Tricks', [['Space', 'Hop. Hold it to go higher'], ['A D', 'In the air: spin'], ['K', 'Hold: wheelie. W and S keep the balance'], ['S K', 'Stoppie, on the front wheel'], ['J', 'In the air: bar spin'], ['I', 'In the air: no hands'], ['O', 'In the air: no feet'], ['L', 'Hold: grind a kerb, bench or ledge; tap a wall'], ['U', 'Special trick, when the bar is full'], ['1 – 6', 'J K L I O U, for riding with the arrows']]],
  ['On foot', [['Z', 'Walk, or back to a bike'], ['W A S D', 'Walk and turn. Or click into the picture and turn with the mouse'], ['Shift', 'Run'], ['C', 'Walking pace or jogging'], ['Space', 'Jump. Behind a thief, when the ring is green: catch them'], ['E', 'The nearest thing: bench, chair of a terrace, bike at a dock, company door, police desk'], ['V', 'Her own eyes, or from behind'], ['1 – 4', 'Choose an answer'], ['X', 'Give up the chase']]],
  ['Metro, FGC and bus', [['W', 'Down the steps, through the gates, over the threshold of an open door'], ['E', 'Wave the bus down, tap the card, sit down, stand up'], ['T', 'On a platform: the next train comes sooner'], ['B', 'At a stop: the next bus comes sooner. On board: ask to get off'], ['M', 'Entrances, stops and lines. Set a goal, then "Go there by metro"']]],
  ['As the pigeon', [['Tab', 'To the pigeon, and back to the bike or her feet'], ['W', 'Flap, climb'], ['A D', 'Bank and turn'], ['S', 'Brake, land'], ['Shift', 'Fold the wings: dive'], ['Space', 'Drop. On the ground: peck, take off'], ['E', 'Snatch or eat'], ['N', 'A dare'], ['G', 'Aiming ring off, for more points'], ['V', 'Its own eyes, behind, round about']]],
  ['In an interview', [['W S', 'Up and down the answers'], ['A D', 'Move the slider, swap sides'], ['1 – 9', 'Choose an answer'], ['E', 'Say it, go on. Space and Enter too'], ['Esc', 'Leave']]],
  ['Always', [['Z', 'On foot, or on the bike'], ['Tab', 'The pigeon'], ['M', 'City map'], ['G', 'Forget the goal'], ['/', 'On the map: search'], ['+ –', 'On the map: closer, farther. Arrows move it'], ['V', 'Change view'], ['Drag', 'Look around'], ['T', 'Next time of day'], ['P', 'Camera'], ['H', 'Hide the display'], ['Esc', 'Menu']]],
];
// buttons of the standard gamepad
const PAD = { 0: 'hop', 1: 'wheel', 2: 'bars', 3: 'grind', 4: 'feet', 5: 'hands' }, PRESS = { 8: 'enter', 9: 'pause', 11: 'use', 12: 'bell', 13: 'back', 14: 'finger', 15: 'view' };
export class Keys {
  /** o: { riding(): are we in the street?, act(name): one press, K: the held keys of src/main.js, touch, pause() } */
  constructor(o) {
    Object.assign(this, o); this.held = { tilt: 0 }; this.pad = false; this.was = []; this.mine = {};
    const typing = e => e.metaKey || e.ctrlKey || e.altKey || e.target?.tagName === 'INPUT' || e.target?.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter');
    addEventListener('keydown', e => { if (typing(e)) return; const h = HOLDS[e.code], t = TAPS[e.code]; if (h) { if (!e.repeat) { this.held[h] = true; if (this.riding()) this.down(h); } } else if (t && !e.repeat && this.riding()) { this.act(t); if (t === 'enter') e.preventDefault(); } if (!e.repeat) this.pad = false; });
    addEventListener('keyup', e => { const h = HOLDS[e.code]; if (h) this.held[h] = false; }); addEventListener('blur', () => { for (const k in HOLDS) this.held[HOLDS[k]] = false; });
  }
  /** Once a frame, before the world moves. */
  poll() {
    const P = navigator.getGamepads?.(); let g = null; if (P) for (const q of P) if (q?.connected && q.mapping === 'standard') { g = q; break; } if (!g) return; this.g = g; const b = i => (g.buttons[i]?.value || 0) > .4, ax = i => Math.abs(g.axes[i] || 0) < .16 ? 0 : g.axes[i], M = this.mine, K = this.K;
    for (let i = 0; i < 16; i++) { const on = b(i); if (on === !!this.was[i]) continue; this.was[i] = on; this.pad = true; if (PAD[i]) { this.held[PAD[i]] = on; if (on && this.riding()) { this.down(PAD[i]); if (i === 0) this.act('hop'); } } else if (PRESS[i] === 'back') K.back = on; else if (on && PRESS[i]) PRESS[i] === 'pause' ? this.pause() : this.riding() || PRESS[i] === 'use' ? this.act(PRESS[i]) : 0; }
    const both = b(4) && b(5); if (both && !M.both) { this.held.special = true; if (this.riding()) this.down('special'); } else if (!both && M.both) this.held.special = false; M.both = both;
    const set = (k, on) => { if (on !== !!M[k]) { M[k] = on; K[k] = on; if (on) this.pad = true; } }; set('go', b(7)); set('sprint', (g.buttons[7]?.value || 0) > .93); set('brake', b(6)); set('skid', b(10)); const s = ax(0); if (s || M.steer) { this.touch.steer = s; M.steer = s; if (s) this.pad = true; } this.held.tilt = this.pad ? ax(1) : 0; const lx = ax(2), ly = ax(3); if (lx || ly || M.look) { this.look(lx, ly); M.look = lx || ly; }
  }
  rumble(strong, weak, ms) { const v = this.pad && this.g?.vibrationActuator; if (v) v.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {}); }
  /** The sign for an action, as key caps. */
  cap(k) { const c = CAPS[k]; return c ? `<kbd>${c[this.pad ? 1 : 0]}</kbd>` : ''; }
}
