import * as T from "three";
import { box, place, cyl, cord, group } from "./geometry.js";
const alloy = new T.MeshStandardMaterial({
  color: 0x757675,
  metalness: 0.63,
  roughness: 0.36,
});
const seal = 0x232527;
const slat = new T.MeshStandardMaterial({
  color: 0xd9d3bb,
  metalness: 0.29,
  roughness: 0.44,
  side: T.DoubleSide,
});

// Sweep a rolled aluminium strip along its long axis. It has a shallow
// concave section and turned down edges, rather than a rectangular prism.
export function blind(x, y, z, length, depth, tilt) {
  const g = new T.PlaneGeometry(length, depth, 1, 10);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) * 2) / depth;
    p.setZ(i, depth * (0.08 * (1 - t * t) - 0.028 * t ** 10));
  }
  g.computeVertexNormals();
  place(g, slat, x, y, z, tilt - Math.PI / 2);
}

// Extruded cross sections in local XY, plus a smooth lip along each edge.
function channel(m, points, length, x, y, z, rx = 0, ry = 0) {
  const section = new T.Shape(points.map(([u, v]) => new T.Vector2(u, v)));
  const g = new T.ExtrudeGeometry(section, {
    depth: length,
    bevelSegments: 3,
    bevelSize: 0.0014,
    bevelThickness: 0.0014,
  });
  g.translate(0, 0, -length * 0.5);
  place(g, m, x, y, z, rx, 0, -ry);
}
export function jamb(x, y, z, height) {
  const points = [
    [-0.034, -0.047],
    [0.034, -0.047],
    [0.034, 0.046],
    [0.027, 0.049],
    [0.024, 0.039],
    [0.019, 0.039],
    [0.019, 0.047],
    [-0.019, 0.047],
    [-0.019, 0.039],
    [-0.024, 0.039],
    [-0.027, 0.049],
    [-0.034, 0.046],
  ];
  channel(alloy, points, height, x, y, z, Math.PI / 2);
  for (let s of [-1, 1])
    box(seal, x + s * 0.036, y, z, 0.007, height, 0.041, 0.002);
}
export function casing() {
  const oak = new T.MeshStandardMaterial({ color: 0x654332, roughness: 0.45 });
  const profile = [
    [-0.044, 0.0],
    [0.044, 0],
    [0.044, 0.027],
    [0.038, 0.033],
    [0.029, 0.033],
    [0.026, 0.028],
    [0.018, 0.028],
    [0.012, 0.037],
    [-0.031, 0.037],
    [-0.037, 0.033],
    [-0.044, 0.02],
  ];
  for (let side of [-1, 1]) {
    group(0.625 * side, 1.116, 0.079, 0, () => {
      channel(oak, profile, 2.23, 0, 0, 0, Math.PI / 2);
      box(seal, -0.045 * side, 0, 0.013, 0.008, 2.21, 0.012, 0.003);
    });
  }
  channel(oak, profile, 1.34, 0, 2.27, 0.079, Math.PI / 2, Math.PI / 2);
  for (let y of [0.23, 1.12, 1.96]) {
    cyl(alloy, -0.573, y, 0.107, 0.008, 0.109);
    for (let i of [-1, 1])
      cyl(seal, -0.573, y + i * 0.026, 0.108, 0.0085, 0.002);
  }
  box(alloy, 0, 0.006, 0.117, 1.156, 0.012, 0.086, 0.005);
  for (let x of [-0.49, -0.16, 0.16, 0.49])
    cyl(seal, x, 0.013, 0.122, 0.003, 0.001);
  cyl(alloy, 0.464, 1, 0.153, 0.032, 0.035, Math.PI / 2);
  cord(
    alloy,
    0.014,
    [0.465, 1, 0.146],
    [0.465, 1, 0.182],
    [0.45, 1, 0.199],
    [0.327, 1, 0.206],
    [0.31, 1, 0.19],
    [0.31, 1, 0.178],
  );
  cyl(alloy, 0.464, 0.929, 0.144, 0.017, 0.007, Math.PI / 2);
  box(seal, 0.464, 0.929, 0.148, 0.003, 0.018, 0.002);
  for (let y of [0.898, 1.1])
    cyl(seal, 0.465, y, 0.143, 0.003, 0.003, Math.PI / 2);
}
export function partitionEnd() {
  // Deep return at the facade. The transverse frame terminates before
  // the window blind track so both sets of blinds can move independently.
  box(alloy, -7.792, 1.585, -2.65, 0.066, 1.66, 0.116, 0.008);
  box(seal, -7.823, 1.58, -2.65, 0.008, 1.61, 0.086, 0.002);
}
