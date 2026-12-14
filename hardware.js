import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  box,
  place,
  texture,
  cyl,
  cord,
  contact,
  rand,
  print,
  aged,
} from "./geometry.js";

const dark = 0x323331,
  shadow = 0x161618;
const ivory = aged(0xdad1b9, 0.46, 0.55);
const controls = print(
  "MENU      –         +      EXIT",
  "#d9d2bc",
  "#514e45",
  34,
);
const trim = aged(0x9a9587, 0.5);
function profile(points, m, x, y, z) {
  place(
    new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      64,
    ),
    m,
    x,
    y,
    z,
  );
}
function outline(path, w, h, r) {
  path.moveTo(-w + r, -h);
  path.lineTo(w - r, -h);
  path.quadraticCurveTo(w, -h, w, -h + r);
  path.lineTo(w, h - r);
  path.quadraticCurveTo(w, h, w - r, h);
  path.lineTo(-w + r, h);
  path.quadraticCurveTo(-w, h, -w, h - r);
  path.lineTo(-w, -h + r);
  path.quadraticCurveTo(-w, -h, -w + r, -h);
  return path;
}
const rim = outline(new T.Shape(), 0.217, 0.17, 0.019);
rim.holes.push(outline(new T.Path(), 0.203, 0.153, 0.009));
const grille = new T.MeshStandardMaterial({
  roughness: 0.7,
  map: texture(256, 256, (c) => {
    c.fillStyle = "#777468";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 32; j++) {
        c.beginPath();
        c.arc(8 * i + 2 + 4 * (j % 2), 8 * j + 4, 3.2, 0, Math.PI * 2);
        c.fillStyle = "#131416";
        c.fill();
      }
  }),
});
export function casing(cream, plastic) {
  // Tilting cradle, fine parting seam and flared rear tube cover.
  profile(
    [
      [0, 0],
      [0.146, 0],
      [0.161, 0.004],
      [0.166, 0.01],
      [0.166, 0.016],
      [0.16, 0.021],
      [0.129, 0.026],
      [0.115, 0.034],
      [0.093, 0.052],
      [0.086, 0.072],
      [0, 0.074],
    ],
    plastic,
    0,
    0.761,
    0,
  );
  cyl(trim, 0, 0.784, 0, 0.143, 0.003);
  const body = new RoundedBoxGeometry(0.455, 0.383, 0.332, 5, 0.029);
  const pos = body.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = T.MathUtils.smoothstep(-pos.getZ(i), -0.16, 0.16);
    pos.setX(i, pos.getX(i) * (1 - 0.35 * t));
    pos.setY(i, pos.getY(i) * (1 - 0.31 * t));
  }
  body.computeVertexNormals();
  place(body, plastic, 0, 1.046, -0.158);
  box(trim, 0, 1.04, 0.002, 0.473, 0.407, 0.026, 0.012);
  box(cream, 0, 1.038, 0.079, 0.49, 0.427, 0.147, 0.024);
  place(
    new T.ExtrudeGeometry(rim, {
      depth: 0.006,
      bevelSize: 0.0025,
      bevelThickness: 0.003,
      bevelSegments: 5,
      curveSegments: 10,
    }),
    ivory,
    0,
    1.053,
    0.154,
  );
  box(dark, 0, 1.053, 0.155, 0.421, 0.319, 0.006, 0.003);
  for (let i = -12; i <= 12; i++) {
    const x = i * 0.011;
    for (let j = 0; j < 2; j++)
      box(
        dark,
        x,
        1.252,
        -0.015 + 0.05 + j * 0.051,
        0.004,
        0.0015,
        0.04,
        0.0007,
      );
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 10; j++)
      box(dark, s * 0.245, 1.137 - j * 0.007, 0.071, 0.001, 0.003, 0.067);
    box(trim, s * 0.245, 1.038, 0.028, 0.001, 0.378, 0.002);
  }
  box(trim, 0.036, 0.854, 0.153, 0.104, 0.019, 0.004, 0.002);
  place(new T.PlaneGeometry(0.099, 0.018), controls, 0.036, 0.874, 0.153);
  for (let i = 0; i < 4; i++)
    box(plastic, i * 0.024, 0.854, 0.157, 0.019, 0.012, 0.008, 0.003);
  cyl(dark, 0.186, 0.861, 0.156, 0.018, 0.003, Math.PI / 2);
  cyl(trim, 0.186, 0.861, 0.154, 0.019, 0.005, Math.PI / 2);
  cord(
    dark,
    0.004,
    [0.06, 1, -0.315],
    [0.076, 0.817, -0.349],
    [0.018, 0.769, -0.306],
    [-0.275, 0.769, -0.278],
    [-0.4, 0.74, -0.31],
  );
}
export function speakers(plastic) {
  for (let s of [-1, 1]) {
    const x = s * 0.291;
    contact(x, 0.761, 0, 0.156, 0.186);
    box(trim, x, 0.766, 0, 0.08, 0.012, 0.104, 0.005);
    box(plastic, x, 0.861, 0, 0.079, 0.19, 0.098, 0.014);
    box(trim, x, 0.884, 0.047, 0.069, 0.128, 0.012, 0.006);
    box(grille, x, 0.885, 0.053, 0.065, 0.123, 0.007, 0.003);
    cyl(dark, x, 0.797, 0.05, 0.011, 0.005, Math.PI / 2);
    if (s > 0) {
      cyl(ivory, x, 0.797, 0.056, 0.009, 0.011, Math.PI / 2);
      box(dark, x, 0.801, 0.062, 0.0015, 0.006, 0.001);
    } else cyl(shadow, x, 0.797, 0.053, 0.005, 0.004, Math.PI / 2);
    cord(
      dark,
      0.002,
      [x, 0.79, -0.046],
      [x, 0.764, -0.131],
      [s * 0.23, 0.764, -0.211],
      [s * 0.124, 0.766, -0.292],
    );
  }
}
export function tower() {
  box(ivory, -0.69, 0.325, 0.269, 0.216, 0.562, 0.023, 0.011);
  box(trim, -0.69, 0.151, 0.281, 0.189, 0.159, 0.006, 0.003);
  for (let j = 0; j < 12; j++) {
    box(dark, -0.69, 0.089 + j * 0.011, 0.285, 0.168, 0.006, 0.003, 0.001);
    box(ivory, -0.69, 0.092 + j * 0.011, 0.288, 0.169, 0.004, 0.004, 0.001);
  }
  for (let y of [0.551, 0.486]) {
    box(trim, -0.69, y, 0.281, 0.195, 0.061, 0.005, 0.002);
    box(ivory, -0.69, y, 0.285, 0.19, 0.056, 0.007, 0.003);
    box(dark, -0.69, y + 0.007, 0.289, 0.158, 0.024, 0.002);
    box(ivory, -0.69, y + 0.007, 0.29, 0.154, 0.02, 0.002);
    cyl(dark, -0.765, y - 0.014, 0.29, 0.004, 0.003, Math.PI / 2);
  }
  for (let j = 0; j < 13; j++)
    box(dark, -0.578, 0.432, 0.012 + j * 0.01, 0.002, 0.127, 0.004);
  for (let s of [-1, 1])
    box(trim, -0.69 + s * 0.095, 0.342, 0.281, 0.001, 0.17, 0.001);
}
export function stationery(px) {
  contact(px, 0.761, 0.047, 0.173, 0.16);
  profile(
    [
      [0, 0],
      [0.043, 0],
      [0.048, 0.005],
      [0.051, 0.105],
      [0.051, 0.11],
      [0.047, 0.113],
      [0.045, 0.11],
      [0.041, 0.006],
      [0, 0.006],
    ],
    dark,
    px,
    0.761,
    0.047,
  );
  for (let j = 0; j < 3; j++)
    cyl(trim, px, 0.861 - j * 0.006, 0.047, 0.051, 0.0016);
  for (let i = 0; i < 8; i++) {
    const a = (i - 4) * 0.078,
      y = 0.864 + rand() * 0.028,
      z = 0.023 + rand() * 0.051,
      x = px - a * 0.106;
    const tip = (m, r, d, h, b = r) =>
      cyl(m, x - d * Math.sin(a), y + d * Math.cos(a), z, r, h, 0, a, b);
    tip([0x134062, 0xf4b334, 0x972d19, dark][i % 4], 0.0042, 0, 0.17);
    if (i % 2) {
      tip(0xb3ada0, 0.0045, 0.084, 0.013);
      tip(0xc97461, 0.004, 0.094, 0.007);
    } else {
      tip(dark, 0.005, 0.083, 0.027);
      tip(trim, 0.005, 0.069, 0.002);
    }
  }
}
