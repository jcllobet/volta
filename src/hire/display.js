import * as THREE from 'three';
import { q, steer } from '../models/_hire.js';

const DIGITS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const BARS = { a: [5, 0, 41, 0], b: [46, 5, 46, 37], c: [46, 47, 46, 79], d: [5, 84, 41, 84], e: [0, 47, 0, 79], f: [0, 5, 0, 37], g: [5, 42, 41, 42] };

/** A live replacement for the parked Bolt's printed screen. Mount on the steering head, not on the frame. */
export function speedometer() {
  const canvas = new OffscreenCanvas(256, 336), g = canvas.getContext('2d');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const panel = new THREE.MeshBasicMaterial({ map, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.0604, .0784), panel);
  screen.name = 'Bolt speedometer';
  screen.position.set(...q([steer(1.12) - .01, 0, 1.128]));
  screen.rotation.x = -56 * Math.PI / 180;
  screen.translateZ(.009);
  g.lineCap = 'round';
  function digit(x, value) {
    for (const id of DIGITS[value]) {
      const [a, b, c, d] = BARS[id];
      g.beginPath(); g.moveTo(x + a, 87 + b); g.lineTo(x + c, 87 + d); g.stroke();
    }
  }
  let last;
  screen.updateSpeed = kmh => {
    const speed = Math.min(99, kmh);
    if (speed === last) return;
    last = speed;
    g.shadowBlur = 0;
    g.fillStyle = '#080d14'; g.fillRect(0, 0, 256, 336);
    g.fillStyle = '#58eed3'; g.fillRect(105, 41, 46, 14); g.fillRect(152, 45, 4, 6);
    g.shadowBlur = 12; g.shadowColor = '#126bff'; g.strokeStyle = '#66efff'; g.lineWidth = 9;
    if (speed >= 10) digit(48, Math.floor(speed / 10));
    digit(speed >= 10 ? 116 : 83, speed % 10);
    g.fillStyle = '#91eaff'; g.font = 'bold 18px sans-serif'; g.fillText('km/h', 178, 170);
    for (const r of [112, 125]) {
      g.lineWidth = r === 112 ? 8 : 3;
      g.beginPath(); g.arc(128, 137, r, .29 * Math.PI, .71 * Math.PI); g.stroke();
    }
    map.needsUpdate = true;
  };
  screen.updateSpeed(0);
  return screen;
}
