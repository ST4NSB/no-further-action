import { settings } from './settings.js';
import * as T from 'three';
import { step } from './sound.js';
import { solids } from './geometry.js';
import { camera } from './render.js';
export const keys = new Set(), velocity = new T.Vector3();
let stride = 0, strideLength = 0.68;
export function collides(x, z) {
  return solids.some(([a,b,c,d]) => Math.hypot(x - T.MathUtils.clamp(x,a,b), z - T.MathUtils.clamp(z,c,d)) < 0.207);
}
export function look(e) {
  camera.rotation.y -= e.movementX * 0.002 * settings.sensitivity;
  camera.rotation.x = T.MathUtils.clamp(camera.rotation.x - e.movementY * 0.002 * settings.sensitivity, -1.47, 1.47);
}
export const stick = { x: 0, z: 0, run: false };
const direction = new T.Vector3(), up = new T.Vector3(0, 1, 0);
export function move(dt) {
  const k = s => Number(keys.has('Key' + s));
  const sprint = stick.run || keys.has('ShiftLeft') || keys.has('ShiftRight');
  const dir = direction.set(k('D') - k('A') + stick.x, 0, k('S') - k('W') + stick.z).clampLength(0, 1).multiplyScalar(sprint ? 2.65 : 1.72);
  dir.applyAxisAngle(up, camera.rotation.y);
  velocity.lerp(dir, 1 - Math.exp(-dt * 15));
  const p = camera.position, oldX = p.x, oldZ = p.z;
  for (const axis of ['x','z']) {
    const old = p[axis]; p[axis] += velocity[axis] * dt;
    if (collides(p.x,p.z)) p[axis] = old;
  }
  const distance = Math.hypot(p.x-oldX,p.z-oldZ), speed = velocity.length();
  if (distance > 0) {
    const prev = stride; stride += distance * Math.PI * 2 / strideLength;
    if (Math.floor(prev / (Math.PI*2)) !== Math.floor(stride / (Math.PI*2))) { step(Math.min(speed,distance/dt)); strideLength = 0.66 + Math.random()*0.066; }
  }
  p.y = 1.58 + Math.sin(stride)*speed*0.009;
  return distance > 0.00001;
}
