import { JOHAN_DESK } from "./workstations.js";
﻿import * as T from "three";
import {
  box,
  place,
  block,
  group,
  cyl,
  cord,
  contact,
  texture,
  print,
  aged,
} from "./geometry.js";
import { oak, cream, desk, chair, files, papers, mug } from "./props.js";
import { carton } from "./cartons.js";
import { palm } from "./models.js";
import { washroom, kitchen } from "./amenities.js";

const steel = new T.MeshStandardMaterial({
  color: 0xb1b1a8,
  roughness: 0.36,
  metalness: 0.63,
});
const charcoal = 0x303437,
  walnut = aged(0x714128, 0.39),
  teal = 0x2d514e;
const half = Math.PI / 2;
function sign(text, x, y, z, width = 0.89) {
  const plate = print(
    text,
    "#193533",
    "#f2eed2",
    Math.min(49, 765 / text.length),
  );
  plate.emissiveMap = plate.map;
  plate.emissive.setScalar(0.038);
  box(steel, x, y, z, width + 0.015, width / 4 + 0.016, 0.031, 0.006);
  place(new T.PlaneGeometry(width, width / 4), plate, x, y, z + 0.016);
  for (const s of [-1, 1])
    cyl(steel, x + s * (width * 0.5 - 0.013), y, z + 0.018, 0.005, 0.006, half);
}
function partition(x, z, w, d, paint) {
  box(paint, x, 1.5, z, w, 3, d);
  block(x, z, w, d);
  box(charcoal, x, 0.073, z, w + 0.014, 0.146, d + 0.014, 0.004);
  box(steel, x, 0.148, z, w + 0.018, 0.006, d + 0.018);
}
function entry(left, right, z, door, title, paint) {
  const gap = 0.67;
  for (const [a, b] of [
    [left, door - gap],
    [door + gap, right],
  ])
    partition((a + b) / 2, z, b - a, 0.16, paint);
  box(paint, door, 2.638, z, gap * 2, 0.724, 0.16);
  for (const s of [-1, 1]) {
    const x = door + s * gap;
    box(walnut, x, 1.136, z, 0.103, 2.272, 0.204, 0.009);
    box(charcoal, x - s * 0.05, 1.13, z, 0.013, 2.26, 0.051, 0.003);
    for (let face of [-1, 1])
      box(
        oak,
        x + s * 0.022,
        1.135,
        z + face * 0.106,
        0.113,
        2.27,
        0.022,
        0.005,
      );
    for (let face of [-1, 1]) {
      box(
        walnut,
        x + s * 0.061,
        1.136,
        z + face * 0.12,
        0.028,
        2.272,
        0.016,
        0.007,
      );
      box(
        oak,
        x - s * 0.027,
        1.136,
        z + face * 0.12,
        0.016,
        2.272,
        0.013,
        0.006,
      );
      box(
        steel,
        x + s * 0.02,
        0.137,
        z + face * 0.12,
        0.114,
        0.268,
        0.012,
        0.003,
      );
      for (let h of [0.031, 0.244])
        cyl(charcoal, x + s * 0.02, h, z + face * 0.127, 0.004, 0.004, half);
    }
    if (s === 1) {
      box(steel, x - s * 0.059, 1.021, z, 0.008, 0.141, 0.064, 0.004);
      box(charcoal, x - s * 0.064, 1.02, z, 0.003, 0.045, 0.02);
    } else
      for (let y of [0.26, 1.14, 2])
        cyl(steel, x - s * 0.06, y, z, 0.009, 0.11);
  }
  box(oak, door, 2.285, z, 1.5, 0.105, 0.231, 0.009);
  for (let face of [-1, 1]) {
    box(walnut, door, 2.319, z + face * 0.12, 1.5, 0.026, 0.016, 0.007);
    box(oak, door, 2.243, z + face * 0.12, 1.265, 0.016, 0.013, 0.005);
  }
  box(steel, door, 0.008, z, 1.25, 0.016, 0.23, 0.004);
  for (let k = -4; k <= 4; k++)
    box(charcoal, door, 0.016, z + k * 0.021, 1.227, 0.002, 0.003, 0.001);
  group(door, 0, z, z > 0 ? Math.PI : 0, () => {
    sign(title, 0, 2.57, 0.097, 1.15);
    sign(title, 1.23, 1.52, 0.1, 0.79);
  });
}
const titles = [
  "CARE RECORDS",
  "INCIDENTS",
  "CASE REVIEWS",
  "SAFEGUARDING",
  "ASSESSMENTS",
  "REGULATIONS",
  "RETENTION",
  "DIRECTORY",
  "HANDBOOK",
  "AUDIT",
  "ARCHIVE",
  "PROCEDURES",
];
const bindings = titles.map((title, i) => {
  const map = texture(136, 768, (c, w, h) => {
    c.fillStyle = [
      "#253948",
      "#444738",
      "#63251b",
      "#263030",
      "#784f2d",
      "#284842",
    ][i % 6];
    c.fillRect(0, 0, w, h);
    const curve = c.createLinearGradient(0, 0, w, 0);
    for (const [x, col] of [
      [0, "#00000099"],
      [0.11, "#ffffff28"],
      [0.27, "#ffffff0d"],
      [0.9, "#00000025"],
      [1, "#00000099"],
    ])
      curve.addColorStop(x, col);
    c.fillStyle = curve;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#c6a463";
    for (let j of [42, 56, 89, 571, 578, 704]) c.fillRect(6, j, w - 12, 3);
    c.textAlign = "center";
    c.font = "bold 35px Georgia";
    c.fillText("19" + (85 + i), 68, 654);
    c.translate(68, 326);
    c.rotate(-Math.PI / 2);
    c.font = "bold 39px Georgia";
    c.fillText(title, 0, 9, 425);
  });
  return new T.MeshStandardMaterial({
    map,
    roughness: 0.48,
    bumpMap: map,
    bumpScale: 0.0005,
  });
});
function stackBooks(x, y, z, n) {
  const offset = Math.floor(Math.abs(131 * x + y * 47));
  for (let i = 0; i < n; i++) {
    const variation = Math.sin(i * 37 + x + offset);
    const h = 0.211 + 0.084 * Math.abs(variation),
      w = 0.05,
      u = x + i * 0.055,
      depth = z + variation * 0.016;
    const spine = bindings[(offset + i) % bindings.length];
    const tint = [0x304658, 0x35473f, 0x763426, 0x242b2e, 0x72583a][
      (offset + i) % 5
    ];
    box(0xc9bb9a, u, y + h / 2, depth, w - 0.003, h - 0.006, 0.152);
    for (let side of [-1, 1])
      box(tint, u + side * 0.024, y + h / 2, depth, 0.002, h, 0.166);
    const cover = new T.PlaneGeometry(w, h, 12),
      p = cover.attributes.position;
    for (let j = 0; j < p.count; j++)
      p.setZ(j, 0.012 * Math.sqrt(Math.max(0, 1 - (p.getX(j) / 0.025) ** 2)));
    cover.computeVertexNormals();
    place(cover, spine, u, y + h * 0.5, depth + 0.081);
    for (let k = 0; k < 4; k++)
      box(
        0xb8ab87,
        u + 0.009 * (k - 1.5),
        y + h - 0.0029,
        depth,
        0.0005,
        0.0006,
        0.15,
      );
  }
}
function shelves(x, z, count = 2) {
  group(x, 0, z, 0, () => {
    const width = 1.48 * count;
    block(0, 0, width, 0.55);
    contact(0, 0, 0, width * 1.35, 1.05);
    for (let i = 0; i <= count; i++)
      for (let d of [-0.24, 0.24]) {
        const u = i * 1.48 - width / 2;
        box(steel, u, 1.106, d, 0.04, 2.21, 0.04, 0.004);
        for (let j = 0; j < 27; j++)
          box(charcoal, u, 0.082 + j * 0.078, d + 0.021, 0.009, 0.025, 0.002);
      }
    for (let i = 0; i < 5; i++) {
      const y = 0.16 + i * 0.483;
      box(0x787e77, 0, y, 0, width, 0.038, 0.52, 0.006);
      box(0xb2b4a8, 0, y, -0.248, width, 0.066, 0.015);
      for (let j = 0; j < count; j++) {
        let base = -width / 2 + 0.74 + j * 1.48;
        if (i === 4) {
          box(0xa69b7a, base - 0.17, y + 0.142, 0, 0.49, 0.245, 0.37, 0.012);
          box(0xc3ac77, base - 0.17, y + 0.265, 0, 0.061, 0.003, 0.37);
          continue;
        }
        if ((i + j) % 3 === 1) {
          stackBooks(base - 0.63, y + 0.02, 0.11, 10);
          for (let k = 0; k < 4; k++) {
            box(
              k % 2 ? 0xede6cb : 0xe1decb,
              base + 0.29,
              y + 0.052 + k * 0.065,
              0,
              0.34,
              0.063,
              0.252,
              0.004,
            );
            box(
              0x3c6177,
              base + 0.29,
              y + 0.052 + k * 0.065,
              0.127,
              0.153,
              0.045,
              0.003,
            );
          }
        } else {
          carton(base - 0.421, y + 0.02, 0.01, 0.03);
          carton(base + 0.09, y + 0.02, -0.018, -0.04);
        }
      }
    }
    for (let s of [-1, 1])
      box(
        steel,
        0,
        1.12,
        -0.265,
        0.032,
        Math.hypot(width, 1.89),
        0.012,
        0,
        0,
        0,
        s * Math.atan2(width, 1.89),
      );
  });
}
function storage() {
  for (let i = 0; i < 4; i++) files(13.61 + i * 0.82, -5.51, 5, i === 3 ? ["0400 – 0499","0300 – 0399","0200 – 0299","0100 – 0199","0000 – 0099"] : null);
  shelves(18.36, -5.5);
  group(19.51, 0, -2.62, -half, () => shelves(0, 0, 1));
  shelves(14.98, -3.65, 1);
  // Archive table on the right, with a sorting tray, tape and case files.
  group(18.23, 0, -1.7, Math.PI, () => {
    block(0, 0, 1.5, 0.69);
    box(oak, 0, 0.743, 0, 1.54, 0.052, 0.7, 0.008);
    for (let x of [-0.68, 0.68])
      for (let z of [-0.26, 0.26]) box(steel, x, 0.36, z, 0.052, 0.72, 0.052);
    carton(0.383, 0.77, 0.02, 0.08, true);
    papers(-0.35, 0.77, 0, 4);
  });
  sign("B   /   LEDGERS", 15.04, 2.23, -5.915);
  sign("C   /   SUPPLIES", 18.29, 2.52, -5.915);
}
export function eastWing(paint, screen) {
  partition(13, -3.6, 0.16, 4.8, paint);
  partition(9.2, 3.6, 0.16, 4.8, paint);
  partition(15.3, 3.6, 0.16, 4.8, paint);
  entry(13, 20, -1.2, 16.3, "05    ARCHIVE", paint);
  entry(9.2, 15.3, 1.2, 12.58, "03    KITCHEN", paint);
  entry(15.3, 20, 1.2, 17.35, "04    RESTROOM", paint);
  // North-facing workstations and an uninterrupted east-west circulation aisle.
  for (let x of [4.96, 7.23, 9.5, 11.76])
    desk(x, -5.23, false, 0.26 + 0.5 * Math.abs(Math.cos(x)));
  for (let x of [7.03, 9.5, 11.76]) desk(x, -2.35, x === JOHAN_DESK.x ? screen : false, 0.55);
  desk(7.03, 2.24, false, 0.75);
  storage();
  kitchen();
  washroom();
  group(19.89, 0, 0, -half, () => {
    sign("MERIDIAN     /     7", 0, 1.82, 0, 1.19);
    sign("<   ARCHIVE", 0, 1.45, 0, 0.96);
    sign("RESTROOM   >", 0, 1.17, 0, 0.96);
  });
  palm(19.43, -0.81);
  // Waiting bench, periodicals and a side table in the former filing alcove.
  group(4.53, 0, 5.48, Math.PI, () => {
    block(0, 0, 2.41, 0.84);
    const fabric = aged(0x394b48, 0.86);
    box(charcoal, 0, 0.21, 0, 2.29, 0.21, 0.76, 0.048);
    for (let x of [-0.74, 0, 0.74]) {
      box(fabric, x, 0.411, 0, 0.729, 0.203, 0.71, 0.082);
      box(fabric, x, 0.745, -0.315, 0.73, 0.697, 0.19, 0.076, -0.125);
    }
    for (let s of [-1, 1]) {
      box(fabric, s * 1.15, 0.496, 0, 0.147, 0.482, 0.76, 0.052);
      for (let z of [-0.29, 0.29]) cyl(steel, s * 1.09, 0.075, z, 0.028, 0.15);
    }
  });
  group(6.32, 0, 5.45, 0, () => {
    block(0, 0, 0.77, 0.68);
    box(oak, 0, 0.51, 0, 0.77, 0.054, 0.68, 0.02);
    for (let s of [-1, 1]) box(walnut, s * 0.31, 0.251, 0, 0.042, 0.502, 0.59);
    papers(0.12, 0.538, 0, 2);
    mug(-0.17, 0.54, 0, 0);
  });
}
function diploma(x, y, title) {
  const art = new T.MeshStandardMaterial({
    map: texture(640, 468, (c) => {
      c.fillStyle = "#efe4c8";
      c.fillRect(0, 0, 640, 468);
      c.strokeStyle = "#7d633d";
      c.lineWidth = 4;
      c.strokeRect(17, 17, 606, 434);
      c.strokeRect(24, 24, 592, 420);
      c.textAlign = "center";
      c.fillStyle = "#232b35";
      c.font = "bold 34px Georgia";
      c.fillText(title, 320, 93);
      c.font = "22px Georgia";
      c.fillText("In recognition of distinguished service", 320, 160);
      c.font = "italic 46px Georgia";
      c.fillText("Daniel Mercer", 320, 242);
      c.font = "20px Georgia";
      c.fillText("Chicago, Illinois     1998", 320, 313);
      c.fillStyle = "#bc8b32";
      c.beginPath();
      c.arc(320, 378, 37, 0, 7);
      c.fill();
      c.fillStyle = "#424964";
      c.font = "italic 23px Segoe Script";
      c.fillText("J. Harris", 137, 390);
      c.fillText("R. Lowe", 490, 390);
    }),
  });
  box(walnut, x, y, -5.9, 0.663, 0.499, 0.06, 0.008);
  box(0xac9453, x, y, -5.866, 0.603, 0.445, 0.012);
  place(new T.PlaneGeometry(0.58, 0.418), art, x, y, -5.858);
}
export function executiveSuite() {
  // Credenza and bookcase, leather blotter and side seating.
  group(-1.07, 0, -4.41, half, () => {
    block(0, 0, 2.42, 0.43);
    box(walnut, 0, 1.082, -0.172, 2.42, 2.164, 0.061);
    for (let x of [-1.17, 0, 1.17]) box(oak, x, 1.09, 0, 0.046, 2.18, 0.4);
    for (let y of [0.65, 1.03, 1.41, 1.79, 2.17])
      box(oak, 0, y, 0, 2.44, 0.038, 0.41, 0.005);
    for (let i = 0; i < 4; i++) {
      stackBooks(-1.086, 0.67 + i * 0.38, 0.046, [13, 18, 8, 15][i]);
      stackBooks(0.07, 0.67 + i * 0.38, 0.05, [17, 9, 16, 6][i]);
    }
    for (let x of [-0.87, -0.3, 0.3, 0.87]) {
      box(walnut, x, 0.336, 0.182, 0.55, 0.609, 0.043, 0.007);
      cyl(steel, x, 0.529, 0.225, 0.02, 0.035, half);
    }
  });
  group(0.81, 0, -4.03, Math.PI, () => {
    desk(0, 0, false, 0.54, true);
    box(walnut, 0, 0.416, -0.432, 1.91, 0.558, 0.034, 0.01);
    box(oak, 0, 0.421, -0.454, 1.72, 0.411, 0.016, 0.008);
    box(0x925f28, 0, 0.679, -0.458, 1.91, 0.013, 0.008);
  });
  group(0.81, 0, -4.03, 0, () =>
    sign("D. MERCER", -0.58, 0.823, 0.377, 0.448),
  );
  diploma(0.42, 1.83, "Meridian Care Group");
  diploma(1.208, 1.83, "Service Award");
  palm(3, -5.37);
  chair(-0.227, -3.14, Math.PI - 0.33);
  group(3.21, 0, -4.32, -half, () => {
    block(0, 0, 1.24, 0.51);
    box(oak, 0, 0.454, 0, 1.24, 0.908, 0.51, 0.015);
    for (let s of [-1, 1]) {
      box(walnut, 0.303 * s, 0.46, 0.263, 0.589, 0.81, 0.032, 0.006);
      cyl(steel, 0.073 * s, 0.69, 0.299, 0.018, 0.048, half);
    }
    papers(0.236, 0.91, 0, 3);
  });
  // Suspended projector aligned to the conference board.
  cyl(steel, -5, 2.78, -3.41, 0.029, 0.41);
  box(charcoal, -5, 2.57, -3.41, 0.39, 0.14, 0.31, 0.028);
  box(cream, -5, 2.545, -3.41, 0.406, 0.095, 0.309, 0.024);
  cyl(charcoal, -5.102, 2.549, -3.577, 0.05, 0.058, half);
  cyl(0x213044, -5.102, 2.549, -3.608, 0.04, 0.008, half);
  for (let i = 0; i < 12; i++)
    box(charcoal, -4.956 + i * 0.01, 2.547, -3.566, 0.004, 0.046, 0.006);
  cord(
    charcoal,
    0.007,
    [-4.83, 2.58, -3.37],
    [-4.88, 2.69, -3.3],
    [-4.97, 2.88, -3.41],
    [-4.97, 2.99, -3.41],
  );
}
