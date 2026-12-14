import * as T from "three";
import { scene } from "./geometry.js";

// A sparse field lives entirely outside the west-facing windows. Positions wrap
// independently, and the shader clock is real time rather than shift time.
export const weatherTime = { value: 0 };
const count = 12500,
  positions = new Float32Array(count * 3),
  seeds = new Float32Array(count);
let seed = 19381;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (let i = 0; i < count; i++) {
  positions[i * 3] = -8.35 - random() ** 1.65 * 35;
  positions[i * 3 + 1] = random();
  positions[i * 3 + 2] = -42 + random() * 84;
  seeds[i] = random();
}
const geometry = new T.BufferGeometry();
geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
geometry.setAttribute("seed", new T.BufferAttribute(seeds, 1));
const material = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { time: weatherTime },
  vertexShader: `
    uniform float time; attribute float seed; varying float opacity, lean, width;
    void main() {
      float cycle=fract(position.y-time*(.144+.109*seed));
      float gust=.41*sin(time*.78+position.x*.081);
      float drift=2.9+seed*1.6+gust;
      vec3 p=vec3(position.x+.12*sin(time*.68+position.z),
                  -18.+cycle*42.,position.z+(cycle-.5)*drift);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((23.+seed*30.)/max(1.,-mv.z),1.4,17.);
      lean=.04*drift*viewMatrix[2].x;
      width=clamp(1.05/gl_PointSize,.042,.38);
      opacity=(.19+.23*seed)*(1.-smoothstep(10.,34.,-mv.z))*(.64+.36*sin(position.z*.57+seed));
    }`,
  fragmentShader: `varying float opacity, lean, width; void main() {
    vec2 p = gl_PointCoord - .5;
    float a=(1.-smoothstep(.0,width,abs(p.x+p.y*lean)))*(1.-smoothstep(.09,.5,abs(p.y)));
    gl_FragColor=vec4(.49,.62,.75,opacity*a);
  }`,
});
export function rainCount(n) { geometry.setDrawRange(0, n); }
const rain = new T.Points(geometry, material);
geometry.boundingSphere = new T.Sphere(new T.Vector3(-26, 3, 0), 54);
rain.layers.set(4);
scene.add(rain);
export function updateWeather(seconds) {
  material.uniforms.time.value = seconds;
}
