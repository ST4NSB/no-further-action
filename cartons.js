import * as T from "three";
import {
  box,
  place,
  texture,
  group,
  contact,
  contactRect,
  rand,
} from "./geometry.js";
import { scans } from "./materials.js";
const [map, normalMap, roughnessMap] = scans.card;
const kraft = [0xffe6dc, 0xe6ccbe, 0xffedd2].map(
  (color) =>
    new T.MeshStandardMaterial({
      map,
      normalMap,
      roughnessMap,
      normalScale: new T.Vector2(0.84, 0.84),
      color,
      roughness: 0.98,
    }),
);
const crease = 0x59432b;
const tape = new T.MeshStandardMaterial({ color: 0xb7894b, roughness: 0.28 });
const records = [
  "Payroll   2002",
  "Travel claims",
  "Accounts  A - L",
  "Receipts  1999",
  "Q4   2001",
  "Client orders",
  "Benefits",
  "Invoices   Q1",
  "Mail logs",
  "Closed files",
  "Returns   2003",
  "Bank deposits",
];
let next = 0;
function indexCard(n) {
  const map = texture(680, 295, (c, w, h) => {
    c.fillStyle = n % 4 ? "#ede2c9" : "#d7dbc3";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#4b4c42";
    c.lineWidth = 3;
    c.strokeRect(12, 12, 656, 271);
    c.fillStyle = "#36372e";
    c.fillRect(12, 12, 656, 43);
    c.font = "bold 23px Arial";
    c.fillStyle = "#f9efd6";
    c.fillText("MERIDIAN     /     RECORDS STORAGE", 27, 42);
    c.fillStyle = "#47463e";
    c.font = "19px Arial";
    c.fillText("CONTENTS", 32, 83);
    c.fillText("BOX", 32, 212);
    c.fillText("RETAIN THROUGH", 236, 212);
    c.fillRect(26, 178, 626, 2);
    c.font = "bold 47px Segoe Print";
    c.fillStyle = "#162842";
    c.fillText(records[n % records.length], 48, 148, 564);
    c.font = "bold 34px Courier New";
    c.fillText("CH - " + (128 + n), 34, 253);
    c.fillText("12 / " + (2006 + (n % 5)), 240, 253);
    for (let i = 0; i < 48; i++) {
      c.fillStyle = "#202025";
      c.fillRect(485 + i * 3.4, 197, rand() * 3, 67);
    }
  });
  return new T.MeshStandardMaterial({ map, roughness: 0.82 });
}
// Folded sidewall with a real punched grip.
function endWall(m, depth) {
  const w = depth / 2;
  const shape = new T.Shape();
  shape.moveTo(-w, 0);
  shape.lineTo(w, 0);
  shape.lineTo(w, 0.292);
  shape.lineTo(-w, 0.292);
  shape.closePath();
  const hole = new T.Path();
  hole.moveTo(-0.048, 0.192);
  hole.absarc(0.048, 0.209, 0.017, -Math.PI / 2, Math.PI / 2);
  hole.absarc(-0.048, 0.209, 0.017, Math.PI / 2, Math.PI * 1.5);
  shape.holes.push(hole);
  let g = new T.ExtrudeGeometry(shape, {
    depth: 0.006,
    bevelSize: 0.0009,
    bevelThickness: 0.001,
    bevelSegments: 2,
    curveSegments: 12,
  });
  place(g, m, 0, 0, 0.165);
  box(0x221b15, 0, 0.21, 0.144, 0.186, 0.078, 0.002);
}
function folders() {
  const tabMaterial = new T.MeshStandardMaterial({
    map: texture(280, 54 * 13, (c) => {
      c.fillStyle = "#eee6c9";
      c.fillRect(0, 0, 280, 54 * 13);
      c.fillStyle = "#322c2a";
      c.font = "bold 34px Courier New";
      for (let i = 0; i < 13; i++)
        c.fillText("PAY / " + (241 + i), 16, 37 + i * 54);
    }),
  });
  // Offset successive tab positions so each case number can be found from above.
  const edges = [0x944827, 0x537265, 0xb3985e, 0x7e957e];
  for (let i = 0; i < 13; i++) {
    const height = 0.263 + Math.sin(7.7 * i) * 0.009;
    const z = 0.14 - i * 0.023;
    const tint = edges[Math.floor(i / 4)];
    const x = ((i % 3) - 1) * 0.108;
    const tilt = 0.029 * Math.sin(i * 3.79);
    group(0, 0, z, tilt, () => {
      box(0xe0d5b5, 0, height * 0.5, 0, 0.365, height, 0.019);
      for (let j = 0; j < 4; j++)
        box(
          j % 2 ? 0xc1b48f : 0xf0ebdc,
          0,
          height,
          j * 0.004 - 0.006,
          0.363,
          0.002,
          0.0017,
        );
      box(tint, 0, 0.149, -0.01, 0.383, 0.27, 0.002);
      box(tint, x, 0.287, -0.01, 0.098, 0.023, 0.002);
      const tab = new T.PlaneGeometry(0.087, 0.016);
      const uv = tab.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setY(k, (12 - i + uv.getY(k)) / 13);
      place(tab, tabMaterial, x, 0.287, -0.008);
    });
  }
}
export function carton(x, y, z, a, open = false) {
  group(x, y, z, a, () => {
    const n = next++,
      m = kraft[n % 3];
    contact(0, 0, 0, 0.8, 0.68);
    contactRect(0, 0.001, 0, 0.445, 0.357);
    box(m, 0, 0.006, 0, 0.428, 0.012, 0.33);
    for (let sign of [-1, 1]) {
      group(0, 0, 0, sign === 1 ? 0 : Math.PI, () => endWall(m, 0.426));
      box(m, 0.212 * sign, 0.144, 0, 0.007, 0.288, 0.337, 0.001);
      box(crease, sign * 0.205, 0.133, 0.172, 0.0009, 0.258, 0.001);
      box(m, sign * 0.196, 0.13, 0.173, 0.016, 0.255, 0.002);
      box(m, sign * 0.17, 0.142, 0.173, 0.003, 0.218, 0.001);
    }
    place(
      new T.PlaneGeometry(0.274, 0.119),
      indexCard(n),
      -0.009,
      0.109,
      0.175,
      0,
      0,
      (rand() - 0.5) * 0.064,
    );
    if (open) {
      for (let side of [-1, 1])
        box(m, side * 0.206, 0.151, 0, 0.004, 0.279, 0.326);
      folders();
      return;
    }
    // Compression line, overlapping lid edges and return flaps.
    box(crease, 0, 0.26, 0, 0.433, 0.007, 0.349, 0.002);
    box(m, 0, 0.315, 0, 0.445, 0.009, 0.356, 0.002);
    for (let s of [-1, 1]) {
      box(m, 0, 0.288, 0.175 * s, 0.445, 0.055, 0.008, 0.0018);
      box(m, 0.219 * s, 0.288, 0, 0.008, 0.055, 0.349, 0.001);
      box(crease, 0.183 * s, 0.289, 0.179 * s, 0.001, 0.051, 0.001);
      box(m, 0.204 * s, 0.289, 0.18 * s, 0.038, 0.053, 0.001);
    }
    if (n % 3 !== 1) {
      const shift = rand() * 0.06 - 0.03;
      box(tape, shift, 0.32, 0, 0.054, 0.001, 0.359);
      box(tape, shift, 0.287, 0.18, 0.054, 0.066, 0.001);
      box(tape, shift, 0.249, 0.174, 0.054, 0.028, 0.001);
    }
  });
}
