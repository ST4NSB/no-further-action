import * as T from 'three';
import { scene } from './geometry.js';

// A sparse field lives entirely outside the west-facing windows. Positions wrap
// independently, and the shader clock is real time rather than shift time.
const count = 2200, positions = new Float32Array(count * 3), seeds = new Float32Array(count);
let seed = 19381;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (let i = 0; i < count; i++) {
  positions[i * 3] = -8.35 - random() * 35;
  positions[i * 3 + 1] = random();
  positions[i * 3 + 2] = -42 + random() * 84;
  seeds[i] = random();
}
const geometry = new T.BufferGeometry();
geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
geometry.setAttribute('seed', new T.BufferAttribute(seeds, 1));
const material = new T.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { time: { value: 0 } },
  vertexShader: `
    uniform float time; attribute float seed; varying float opacity;
    void main() {
      float cycle = fract(position.y - time * (0.13 + seed * 0.13));
      vec3 p = vec3(position.x + sin(time * .12 + seed * 31.) * .16,
                    -18. + cycle * 42., position.z + (cycle - .5) * (.8 + seed));
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = clamp((8. + seed * 8.) / max(1., -mv.z), 1., 3.2);
      opacity = .16 + seed * .17;
    }`,
  fragmentShader: `varying float opacity; void main() {
    vec2 p = gl_PointCoord - .5;
    float a = 1. - smoothstep(.12,.5,length(p));
    gl_FragColor = vec4(.66,.77,.84,opacity*a);
  }`,
});
const rain = new T.Points(geometry, material);
rain.frustumCulled = false;
scene.add(rain);
export function updateWeather(seconds) { material.uniforms.time.value = seconds; }
