import { connect } from "./circuits.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  scene,
  box,
  cyl,
  group,
  place,
  print,
  aged,
  contactRect,
} from "./geometry.js";
// Coordinates are plate origins, 30 mm in front of each existing wall.
export const switches = [];
export function installSwitch() {
  for (const [name, x, z, yaw] of [
    ["office", -0.91, 5.91, Math.PI],
    ["conference", -1.5, -3.04, -Math.PI / 2],
    ["kitchen", 11.55, 1.09, Math.PI],
    ["storage", 17.31, -1.09, 0],
    ["bathroom", 16.35, 1.09, Math.PI],
  ]) {
    const mount = new T.Group();
    mount.position.set(x, 0, z);
    mount.rotation.y = yaw;
    const rocker = new T.Mesh(
      new RoundedBoxGeometry(0.044, 0.088, 0.018, 5, 0.005),
      aged(0xe9dfc9, 0.35, 0.47),
    );
    const indicator = new T.Mesh(
      new T.SphereGeometry(0.0036),
      new T.MeshBasicMaterial(),
    );
    group(x, 0, z, yaw, () => {
      const plastic = aged(0xe7dfca, 0.37, 0.45);
      contactRect(0, 1.307, -0.028, 0.116, 0.174, true);
      box(0x4c4941, 0, 1.31, -0.02, 0.105, 0.167, 0.017, 0.007);
      box(plastic, 0, 1.31, -0.009, 0.111, 0.17, 0.022, 0.009);
      box(0x5b594f, 0, 1.31, 0.003, 0.064, 0.109, 0.005, 0.002);
      box(plastic, 0, 1.31, 0.006, 0.061, 0.106, 0.007, 0.003);
      box(0x312f27, 0, 1.31, 0.01, 0.049, 0.093, 0.004, 0.002);
      for (let s of [-1, 1]) {
        const y = 1.31 + s * 0.068;
        cyl(0x8e8879, 0, y, 0.003, 0.005, 0.004, Math.PI / 2);
        box(0x272622, 0, y, 0.005, 0.008, 0.0014, 0.001, 0, 0, 0, 0.5 * s);
      }
      cyl(0x383629, 0.04, 1.31, 0.004, 0.004, 0.004, Math.PI / 2);
      const name = print("LIGHTS", "#ded7be", "#2d2b24", 73);
      name.emissiveMap = name.map;
      name.emissive.setScalar(0.05);
      box(0xa6a090, 0, 1.422, -0.023, 0.102, 0.031, 0.013, 0.003);
      place(new T.PlaneGeometry(0.097, 0.026), name, 0, 1.422, -0.016);
    });
    rocker.position.set(0, 1.31, 0.018);
    indicator.position.set(0.04, 1.31, 0.007);
    mount.add(rocker, indicator);
    scene.add(mount);
    connect(name, (on) => {
      rocker.rotation.x = on ? 0.21 : -0.21;
      indicator.material.color.set(on ? 0x86ff7c : 0xff5124).multiplyScalar(2);
    });
    switches.push({
      name,
      rocker,
      normal: new T.Vector3(0, 0, 1).applyQuaternion(mount.quaternion),
    });
  }
}
const switchPosition = new T.Vector3();
export function switchAt(ray) {
  for (const { name, rocker, normal } of switches) {
    const facing = ray.direction.dot(normal);
    if (facing >= -0.12) continue;
    const center = rocker.getWorldPosition(switchPosition);
    const distance = center.sub(ray.origin).dot(normal) / facing;
    if (distance <= 0 || distance > 1.72) continue;
    const delta = center.addScaledVector(ray.direction, -distance);
    if (Math.abs(delta.y) < 0.105 && Math.hypot(delta.x, delta.z) < 0.078)
      return name;
  }
  return null;
}
