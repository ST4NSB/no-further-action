import { workstationNumber, MICHAEL_DESK } from "./workstations.js";
import { casing, tower, speakers, stationery } from "./hardware.js";
import { equipment, detailsAtDesk } from "./dressing.js";
import { keyboard, phone } from "./peripherals.js";
import { deskMouse, swivel, binder, cup, trash } from "./models.js";
import { taskLight, reminders } from "./finishes.js";
import { wire, connect } from "./circuits.js";
import * as T from "three";
import {
  scene,
  aged,
  rand,
  texture,
  surface,
  glow,
  group,
  block,
  place,
  box,
  cyl,
  cord,
  print,
  contact,
} from "./geometry.js";
export const oak = surface(0xb48559, "oak"),
  black = 0x232327,
  cream = aged(0xded6c0, 0.42, 0.42);
const enamel = aged(0xa6a497, 0.43, 0.56);
const metal = new T.MeshStandardMaterial({
  color: 0x848682,
  roughness: 0.36,
  metalness: 0.08,
});
const cloth = surface(0x415863, "weave", 3),
  seat = surface(0x263e49, "weave"),
  plastic = aged(0xc3bca7, 0.51, 0.74),
  led = glow(0x5eff60, 2);
const brand = print("AVALON   •   17", "#c6bfad", "#434039", 47);
import { papers, pinned } from "./paperwork.js";
export { papers };

export const mug = cup;
const nickel = new T.MeshStandardMaterial({
  color: 0xc3bfb3,
  roughness: 0.32,
  metalness: 0.87,
});
const fileLabels = [
  "1999-2000",
  "RECEIPTS",
  "STAFF",
  "FY 2003",
  "FY 2004",
  "A - F",
  "G - M",
  "N - Z",
].map((s) => print(s, "#ddd6bb", "#3e3e3a", 69));
export function files(x, z, n, references) {
  block(x, z, 0.76, 0.58);
  contact(x, 0, z, 1.35, 1.23);
  box(metal, x, n * 0.17, z, 0.76, n * 0.34, 0.58, 0.013);
  for (let i = 0; i < n; i++) {
    let y = i * 0.34 + 0.17;
    box(enamel, x, y, z + 0.295, 0.735, 0.323, 0.026, 0.008);
    // Folded label channel with a paper insert and open top.
    box(black, x, y + 0.06, z + 0.31, 0.154, 0.05, 0.004);
    box(nickel, x, y + 0.037, z + 0.316, 0.154, 0.005, 0.009);
    for (const side of [-1, 1]) {
      const px = x + side * 0.073;
      box(nickel, px, y + 0.06, z + 0.316, 0.008, 0.05, 0.009);
      cyl(black, px, y + 0.06, z + 0.321, 0.0024, 0.002, Math.PI / 2);
    }
    box(cream, x, y + 0.06, z + 0.314, 0.137, 0.04, 0.004);
    place(
      new T.PlaneGeometry(0.113, 0.029),
      references?.[i] ? print(references[i], "#eee2bf", "#292b29", 66) : fileLabels[(i + Math.abs(Math.floor(z * 7 + x * 3))) % fileLabels.length],
      x,
      y + 0.06,
      z + 0.3165,
    );
    // Bent pull with stamped feet and a finger gap behind the grip.
    for (const side of [-1, 1]) {
      const px = x + side * 0.087;
      box(nickel, px, y - 0.03, z + 0.312, 0.026, 0.043, 0.007, 0.003);
      for (const dy of [-0.014, 0.014])
        cyl(black, px, y - 0.03 + dy, z + 0.316, 0.003, 0.002, Math.PI / 2);
      box(nickel, px, y - 0.03, z + 0.342, 0.012, 0.015, 0.059, 0.003);
    }
    box(nickel, x, y - 0.03, z + 0.372, 0.186, 0.018, 0.016, 0.005);
    if (i === n - 1) {
      cyl(nickel, x + 0.293, y + 0.103, z + 0.315, 0.016, 0.015, Math.PI / 2);
      box(black, x + 0.293, y + 0.103, z + 0.323, 0.003, 0.014, 0.002);
    }
  }
}
export function chair(x, z, a, aisle = false) {
  // Swivel seats along the glass have rounded corners. Rotating a square
  // bounding box here closes the narrow walking route to the windows.
  if (aisle) block(x, z, 0.51, 0.46);
  group(x, 0, z, a, () => {
    if (!aisle) block(0, 0, 0.55, 0.55);
    contact(0, 0, 0, 1.2, 1.19);
    swivel(seat);
  });
}
const smoked = new T.MeshStandardMaterial({
  color: 0x252e2e,
  roughness: 0.095,
});
function monitor(screen, deskX, deskZ) {
  contact(0, 0.761, 0, 0.81, 0.68);
  casing(cream, plastic);
  if (screen) {
    screen.position.set(deskX, 1.053, deskZ + 0.163);
    scene.add(screen);
    let l = new T.PointLight(0xa5c7ff, 0.044, 1.06);
    l.position.copy(screen.position);
    l.position.z += 0.15;
    wire("crt", l);
    const display = screen.material;
    connect("crt", (on) => {
      screen.material = on ? display : smoked;
      led.color.set(on ? 0x5eff60 : 0x101611).multiplyScalar(on ? 2 : 0.03);
    });
    scene.add(l);
  } else {
    // Convex dark tube glass captures highlights from the room probe.
    const tube = new T.PlaneGeometry(0.402, 0.303, 30, 22),
      p = tube.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(
        i,
        0.003 *
          (1 - (p.getX(i) / 0.201) ** 2) *
          (1 - (p.getY(i) / 0.1515) ** 2),
      );
    tube.computeVertexNormals();
    place(tube, smoked, 0, 1.053, 0.161);
  }
  box(brand, -0.144, 0.861, 0.154, 0.094, 0.023, 0.003);

  cyl(plastic, 0.186, 0.861, 0.155, 0.017, 0.008, Math.PI / 2);
  box(screen ? led : 0x6a4624, 0.15, 0.861, 0.155, 0.009, 0.005, 0.005);
  speakers(plastic);
}
const rail = 0x56514b;
const mat = surface(0x2a4662, "weave", 0.5);
mat.color.setHex(0x8aa1b3);
const michaelReminder = new T.MeshStandardMaterial({map: texture(600, 450, c => {
  c.fillStyle = "#eee2a6"; c.fillRect(0, 0, 600, 450);
  c.fillStyle = "#273448"; c.font = '72px "Segoe Print", cursive';
  ["Ask Ann about", "restroom lock", "again."].forEach((line, i) => c.fillText(line, 34, 105 + i * 120));
}), roughness: 0.9, side: T.DoubleSide});
export function desk(x, z, screen, v, privateRoom = false) {
  const number = workstationNumber(x, z, privateRoom);
  const michael = number === MICHAEL_DESK.number;
  group(x, 0, z, 0, () => {
    block(0, 0, 1.97, 0.91);
    if (number) {
      // A high-contrast directory plate above the partition can be read from the aisle.
    const badge = new T.MeshStandardMaterial({
      roughness: 0.7,
      map: texture(512, 192, (c) => {
        c.fillStyle = "#eae6d5";
        c.fillRect(0, 0, 512, 192);
        c.fillStyle = "#16282c";
        c.textAlign = "center";
        c.font = "bold 150px Arial";
        c.fillText(number, 256, 150);
      }),
    });
    box(0x293d3d, 0.53, 2.00, -0.45, 0.63, 0.25, 0.035, 0.004);
    place(new T.PlaneGeometry(0.61, 0.23), badge, 0.53, 2.00, -0.429);
    place(new T.PlaneGeometry(0.61, 0.23), badge, 0.53, 2.00, -0.471, 0, Math.PI);
    box(0x293d3d, 0.53, 1.73, -0.45, 0.025, 0.52, 0.025);
    }
    contact(0, 0, 0, 3.3, 1.85);
    box(oak, 0, 0.73, 0, 1.97, 0.06, 0.9, 0.008);
    box(0x4e301e, 0, 0.71, 0, 1.975, 0.006, 0.906, 0.003);
    box(oak, 0, 0.46, -0.37, 1.91, 0.46, 0.035);
    for (let s of [-1, 1]) box(oak, s * 0.947, 0.35, 0, 0.044, 0.7, 0.79);
    contact(0.68, 0, 0, 0.93, 1.3);
    box(rail, 0.68, 0.363, 0, 0.46, 0.666, 0.74, 0.01);
    box(black, 0.68, 0.027, -0.01, 0.429, 0.053, 0.692, 0.006);
    // Steel return on the desktop and a radiused strip of ABS edging.
    box(0x693d24, 0, 0.733, 0.45, 1.968, 0.047, 0.009, 0.004);
    box(0xcb9360, 0, 0.755, 0.45, 1.964, 0.006, 0.007, 0.002);
    for (let i = 0; i < 3; i++) {
      box(plastic, 0.68, 0.154 + 0.215 * i, 0.38, 0.45, 0.205, 0.03, 0.008);
      let y = 0.196 + 0.215 * i;
      box(rail, 0.68, y, 0.397, 0.183, 0.043, 0.005, 0.002);
      cord(
        metal,
        0.008,
        [0.601, y, 0.397],
        [0.601, y, 0.426],
        [0.61, y, 0.435],
        [0.75, y, 0.435],
        [0.759, y, 0.426],
        [0.759, y, 0.397],
      );
      box(enamel, 0.68, y - 0.017, 0.403, 0.148, 0.005, 0.015, 0.002);
    }
    box(black, -0.69, 0.022, 0.01, 0.202, 0.044, 0.51, 0.008);
    contact(-0.69, 0, 0, 0.51, 1.14);
    box(cream, -0.69, 0.325, 0.01, 0.222, 0.57, 0.53, 0.013);
    tower();
    cyl(rail, -0.69, 0.32, 0.282, 0.022, 0.01, Math.PI / 2);
    if (!privateRoom) {
      box(metal, 0, 0.084, -0.458, 2, 0.122, 0.078, 0.004);
      box(0x212324, 0, 0.168, -0.458, 2, 0.015, 0.066);
      box(metal, 0, 0.712, -0.458, 2, 0.03, 0.067, 0.004);
      for (let x of [-0.61, 0.62]) {
        box(0x232328, x, 0.39, -0.492, 0.192, 0.094, 0.018, 0.006);
        for (let s of [-1, 1]) {
          box(
            0x666560,
            x + s * 0.043,
            0.39,
            -0.502,
            0.066,
            0.073,
            0.006,
            0.003,
          );
          for (let i of [-1, 1])
            box(
              0x111213,
              x + s * 0.043 + i * 0.009,
              0.395,
              -0.507,
              0.004,
              0.018,
              0.003,
            );
          cyl(
            0x111213,
            x + s * 0.043,
            0.374,
            -0.507,
            0.005,
            0.004,
            Math.PI / 2,
          );
        }
      }
      box(cloth, 0, 0.77, -0.458, 2, 1.49, 0.056);
      box(metal, 0, 1.525, -0.458, 2.03, 0.026, 0.07);
      for (let s of [-1, 1]) {
        box(metal, s, 0.77, -0.458, 0.038, 1.52, 0.07);
        let h = s < 0 ? 1.01 : 1.43;
        box(cloth, s, h / 2, -0.04, 0.05, h, 0.83);
        box(metal, s, h + 0.015, -0.04, 0.065, 0.03, 0.86, 0.006);
        box(metal, s, h / 2, 0.378, 0.062, h, 0.031, 0.006);
        box(metal, s, 0.084, -0.04, 0.066, 0.125, 0.84, 0.005);
        box(0x2e3332, s, 0.71, -0.04, 0.061, 0.031, 0.831, 0.002);
        for (let j = 0; j < 7; j++)
          box(0x1e1f20, s, h - 0.07 - j * 0.047, 0.395, 0.007, 0.02, 0.004);
      }
      if (v > 0.17 || screen) reminders(v, screen);
      for (let i = 0; i < 1 + Math.floor(v * 2); i++) {
        let px = -0.79 + i * 0.294;
        pinned(
          px,
          1.23 + rand() * 0.07,
          -0.425,
          screen ? [5, 3, 1][i] : (Math.floor(v * 6) + i) % 8,
          rand() * 0.15 - 0.075,
        );
      }
    }
    if (screen) taskLight(x, z);
    equipment(x, z);
    detailsAtDesk(x, z, screen);
    const skew = screen ? 0 : Math.sin(x * 63 + z * 14);
    group(0, 0, 0, 0.059 * skew, () => keyboard(!!screen));
    group(0, 0, 0, screen ? 0 : (v - 0.5) * 0.41, () => monitor(screen, x, z));
    // Display lead follows the rear edge down to the tower's rear ports.
    cord(black, 0.0035, [-0.06, 0.99, -0.16], [-0.08, 0.87, -0.24],
      [-0.18, 0.77, -0.30], [-0.40, 0.75, -0.31], [-0.57, 0.67, -0.29],
      [-0.68, 0.53, -0.255]);
    phone(0.208 + 0.095 * skew);
    cord(
      rail,
      0.003,
      [-0.718, 0.796, -0.076],
      [-0.654, 0.766, -0.116],
      [-0.571, 0.765, -0.18],
      [-0.455, 0.761, -0.325],
      [-0.433, 0.723, -0.334],
    );
    for (const x of [-0.424, 0.049]) {
      cyl(black, x, 0.761, -0.31, 0.034, 0.002);
      cyl(rail, x, 0.762, -0.31, 0.03, 0.002);
      cyl(black, x, 0.763, -0.31, 0.017, 0.002);
    }
    group(0, 0, 0, 0.03 * skew, () => {
      box(0x171b21, 0.37, 0.762, 0.301, 0.22, 0.004, 0.228, 0.002);
      box(mat, 0.37, 0.765, 0.301, 0.218, 0.002, 0.226, 0.001);
      deskMouse(skew);
      cord(
        rail,
        0.003,
        [0.366 + skew * 0.037, 0.778, 0.25],
        [0.4, 0.77, 0.1],
        [0.34, 0.77, -0.15],
        [0.195, 0.769, -0.275],
        [0.067, 0.767, -0.31],
        [0.045, 0.744, -0.305],
        [-0.25, 0.70, -0.29],
        [-0.56, 0.61, -0.28],
        [-0.66, 0.48, -0.255],
      );
    });
    cord(
      black,
      0.004,
      [0, 0.78, 0.246],
      [-0.22, 0.767, 0.181],
      [-0.37, 0.77, -0.1],
      [-0.41, 0.7, -0.31],
      [-0.57, 0.59, -0.29],
      [-0.71, 0.43, -0.255],
    );
    // Keep his phone, keyboard and pickup clear; files sit behind the in-tray.
    if (michael) {
      place(new T.PlaneGeometry(0.25, 0.19), michaelReminder, -0.82, 0.766, -0.25, -Math.PI / 2, 0, -0.04);
      box(0x244d80, 0.72, 0.764, -0.22, 0.25, 0.006, 0.31, 0.002);
      papers(0.72, 0.770, -0.22, 3);
    }
    if (!michael && (screen || v > 0.24))
      papers(
        -0.546 - 0.034 * skew,
        0.761,
        0.273,
        screen ? 1 : 1 + Math.floor(v * 2),
        !!screen,
      );
    if (screen || v > 0.36)
      group(0.486, 0, 0.094, -0.48 * skew, () =>
        mug(0, 0.761, 0, Math.floor(v * 3)),
      );
    else if (v <= 0.24) group(-0.77, 0, 0.269, skew, () => mug(0, 0.761, 0, 1));
    if (!michael && !screen && !(x > 1 && z < 1) && v < 0.43) papers(0.73, 0.762, 0.24);
    if (v > 0.55 || screen) {
      let px = screen ? 0.74 : 0.904;
      stationery(px);
    }
    if (!michael && !screen && !(x > 1 && z < 1) && v > 0.44) {
      papers(0.722, 0.762, 0.234, Math.ceil(v * 6));
    }
    if (v < 0.4 || screen) {
      trash();
    }
    const offset = screen ? 0 : Math.floor(v * 47);
    for (let i = 0; i < 2 + v * 5; i++) {
      let px = 0.505 + i * 0.053;
      group(0, 0, 0.018 * Math.sin((i + offset) * 17), 0, () =>
        binder(px, i + offset),
      );
    }
  });
  chair(
    x + (screen ? -0.67 : rand() * 0.39 - 0.2),
    z + 0.948,
    Math.PI + (screen ? -0.88 : rand() * 0.9 - 0.45),
  );
}
