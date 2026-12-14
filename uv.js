import * as T from "three";
import { scene, solids, texture } from "./geometry.js";
import { camera } from "./render.js";
import { powered, connect } from "./circuits.js";
import { MICHAEL_DESK } from "./workstations.js";
import { handwriting } from "./ink.js";

let owned = false,
  enabled = false;
const flashlight = new T.Group();
const rubber = new T.MeshStandardMaterial({ color: 0x212327, roughness: 0.72 });
const alloy = new T.MeshStandardMaterial({
  color: 0x777e84,
  metalness: 0.48,
  roughness: 0.36,
});
function barrel(x, r, length, material, end = r) {
  const part = new T.Mesh(new T.CylinderGeometry(r, end, length, 32), material);
  part.rotation.z = -Math.PI / 2;
  part.position.x = x;
  flashlight.add(part);
}
barrel(-0.019, 0.023, 0.174, alloy);
barrel(-0.104, 0.026, 0.018, rubber);
barrel(-0.046, 0.024, 0.094, rubber);
for (let i = 0; i < 14; i++) barrel(-0.09 + i * 0.0066, 0.025, 0.0026, rubber);
barrel(0.006, 0.024, 0.009, new T.MeshStandardMaterial({ color: 0xe6bb54 }));
barrel(0.073, 0.033, 0.036, alloy, 0.023);
barrel(0.103, 0.033, 0.024, rubber);
barrel(0.115, 0.029, 0.002, alloy);
barrel(
  0.117,
  0.025,
  0.002,
  new T.MeshStandardMaterial({ color: 0x372350, roughness: 0.13 }),
);
const button = new T.Mesh(
  new T.CylinderGeometry(0.009, 0.011, 0.008, 20),
  rubber,
);
button.position.set(0.033, 0.023, 0);
flashlight.add(button);
flashlight.position.set(MICHAEL_DESK.x - 0.4, 0.794, MICHAEL_DESK.z + 0.3);
scene.add(flashlight);
const light = new T.SpotLight(0x8246ff, 0, 4, 0.86, 0.65, 1.25);
scene.add(light, light.target);
const map = texture(2048, 410, (c) => {
  c.strokeStyle = "#c9d6ff";
  handwriting(c, [
    "Conference room, it's the plant.",
    "Was the kid in case 0261 right??",
  ]);
});
map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
// The emitter is at the eye. Depth testing occludes individual strokes,
// while the same cone as the spotlight controls fluorescence per fragment.
const material = new T.MeshBasicMaterial({
  map,
  transparent: true,
  depthWrite: false,
});
material.onBeforeCompile = (s) => {
  s.vertexShader =
    "varying vec3 viewPoint;\n" +
    s.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\nviewPoint=mvPosition.xyz;",
    );
  s.fragmentShader =
    "varying vec3 viewPoint;\n" +
    s.fragmentShader.replace(
      "#include <map_fragment>",
      `
 #include <map_fragment>
 vec3 v = viewPoint;
 diffuseColor.a*=smoothstep(.652,.931,-normalize(v).z)*(1.-smoothstep(1.7,3.8,length(v)));
 `,
    );
};
const note = new T.Mesh(new T.PlaneGeometry(0.82, 0.164), material);
note.position.set(16.709, 1.34, 4.65);
note.rotation.y = -Math.PI / 2;
scene.add(note);
connect("bathroom", () => (note.visible = false));
const direction = new T.Vector3(),
  delta = new T.Vector3();
export function uvPickupAt(ray) {
  return (
    !owned &&
    ray.ray.origin.z > MICHAEL_DESK.z &&
    ray.intersectObject(flashlight, true).some((hit) => hit.distance < 2)
  );
}
export function collectUV() {
  if (owned) return false;
  owned = true;
  flashlight.visible = false;
  return true;
}
export function toggleUV() {
  if (!owned) return false;
  enabled = !enabled;
  updateUV();
  return true;
}
export function updateUV(suspended = false) {
  note.visible = false;
  light.intensity = enabled && !suspended ? 1.65 : 0;
  if (!light.intensity) return;
  const p = camera.position;
  camera.getWorldDirection(direction);
  light.position.copy(p);
  light.target.position.copy(p).add(direction);
  if (powered("bathroom") || p.x >= note.position.x || p.x < 15.46 || p.z < 1.3)
    return;
  // Sample the width so an open doorway can expose just one end of the line.
  for (let i = -3; i <= 3; i++) {
    delta.copy(note.position).sub(p);
    delta.z += i * 0.127;
    if (
      delta.length() >= 3.8 ||
      direction.dot(delta) <= delta.length() * Math.cos(light.angle)
    )
      continue;
    const blocked = solids.some(([a, b, c, d]) => {
      const t0 = (c - p.z) / (delta.z || 1e-8),
        t1 = (d - p.z) / (delta.z || 1e-8);
      return (
        Math.max(0, (a - p.x) / delta.x, Math.min(t0, t1)) <
        Math.min(1, (b - p.x) / delta.x, Math.max(t0, t1))
      );
    });
    if (!blocked) {
      note.visible = true;
      break;
    }
  }
}
export function uvState() {
  return { owned, enabled, noteVisible: note.visible };
}
