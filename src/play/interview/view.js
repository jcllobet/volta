// What is outside the window: sky and city. Built only for the rooms that show it, thrown away with them.
import * as THREE from 'three';
export async function view(scene) { return { show() { scene.background = new THREE.Color(0xc3d3df); }, update() {}, dispose() { scene.background = null; } }; }
