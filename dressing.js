import * as T from "three";
import {
  texture,
  box,
  cyl,
  cord,
  group,
  place,
  contact,
  contactRect,
  rand,
  print,
} from "./geometry.js";
import { cup } from "./models.js";
import { papers, pinned } from "./paperwork.js";
const silver = new T.MeshStandardMaterial({
  color: 0xa8a7a4,
  metalness: 0.65,
  roughness: 0.27,
});
const charcoal = 0x202327;
const ring = new T.MeshStandardMaterial({
  transparent: true,
  depthWrite: false,
  roughness: 0.95,
  map: texture(256, 256, (c) => {
    for (let i = 0; i < 4500; i++) {
      const a = i / 710,
        r = 85 + 3 * Math.sin(16 * a) + rand() * 12;
      c.fillStyle = "rgba(67,35,13," + (0.03 + 0.045 * Math.cos(3 * a)) + ")";
      c.fillRect(128 + r * Math.cos(a), 128 + r * Math.sin(a), 2.6, 2.4);
    }
  }),
});
function stain(x, y, z) {
  place(new T.PlaneGeometry(0.123, 0.123), ring, x, y, z, -Math.PI / 2);
}

// Period objects on the conference table, including an analogue speakerphone.
export function conference() {
  group(-5, 0.807, -4.22, -0.11, () => {
    contact(0, 0, 0, 0.7, 0.62);
    cyl(charcoal, 0, 0.025, 0, 0.105, 0.05, 0, 0, 0.113);
    for (let i = 0; i < 3; i++)
      group(0, 0, 0, (Math.PI * 2 * i) / 3, () => {
        box(charcoal, 0, 0.025, 0.121, 0.1, 0.049, 0.153, 0.022, 0.097);
        for (let j = 0; j < 7; j++)
          box(
            0x0d0e0e,
            0,
            0.05 - j * 0.0007,
            0.126 + j * 0.007,
            0.052,
            0.002,
            0.003,
          );
        box(0x6a2b1d, 0, 0.032, 0.196, 0.035, 0.01, 0.004);
      });
    cyl(0x3c4041, 0, 0.051, 0, 0.084, 0.013);
    for (let j = -9; j <= 9; j++)
      box(
        0x171719,
        0,
        0.058,
        j * 0.007,
        0.13 * Math.sqrt(1 - (j * j) / 93),
        0.002,
        0.003,
      );
    cord(
      charcoal,
      0.003,
      [-0.08, 0.016, -0.05],
      [-0.17, 0.006, -0.03],
      [-0.32, 0.006, -0.11],
      [-0.5, 0.004, -0.18],
      [-0.67, 0.006, -0.12],
    );
    cyl(charcoal, -0.67, 0.004, -0.12, 0.037, 0.007);
  });
  cup(-6.31, 0.807, -4.15, 0);
  stain(-6.18, 0.807, -4.1);
  group(-4.12, 0.808, -4.025, Math.PI + 0.24, () => papers(0, 0, 0, 2));
  for (let i = 0; i < 3; i++) {
    const x = -4.15 + i * 0.067;
    box(0x153b60, x, 1.144, -5.818, 0.038, 0.053, 0.005, 0.002, 0, 0, 0.21);
  }
}
export function equipment(x, z) {
  const label = print(
    "MIS   /   " + String(Math.round((x + 10) * 123 + z * 9)).padStart(4, "0"),
    "#ebe6cd",
    "#282528",
    50,
  );
  place(new T.PlaneGeometry(0.113, 0.029), label, -0.69, 0.418, 0.282);
  cyl(0x717269, -0.69, 0.32, 0.288, 0.017, 0.007, Math.PI / 2);
  box(0x5ba26a, -0.638, 0.318, 0.282, 0.011, 0.004, 0.004);
  for (let y of [0.551, 0.486]) {
    box(0xbdb6a4, -0.617, y - 0.012, 0.292, 0.022, 0.009, 0.005, 0.002);
    box(0x43503c, -0.74, y - 0.014, 0.29, 0.012, 0.003, 0.004);
  }
  for (let s of [-1, 1])
    cord(
      charcoal,
      0.004,
      [s * 0.22, 0.46, -0.368],
      [s * 0.17, 0.17, -0.265],
      [s * 0.24, 0.021, -0.077],
      [s * 0.33, 0.018, -0.016],
      [s * 0.58, 0.114, -0.216],
    );
  for (let i = 0; i < 3; i++) {
    const y = 0.196 + i * 0.215;
    for (let side of [-1, 1])
      box(silver, 0.68 + side * 0.079, y, 0.415, 0.012, 0.022, 0.042, 0.004);
    cyl(silver, 0.84, y, 0.401, 0.014, 0.014, Math.PI / 2);
    box(charcoal, 0.84, y, 0.41, 0.002, 0.015, 0.003);
  }
}
const inOut = [
  print("IN", "#d7d2c3", "#282727", 74),
  print("OUT", "#d7d2c3", "#282727", 74),
];
export function tray(x, z) {
  group(x, 0.762, z, -0.052, () => {
    contactRect(0, 0, 0, 0.292, 0.344);
    for (let i = 0; i < 2; i++) {
      let y = 0.016 + i * 0.083;
      box(charcoal, 0, y, 0, 0.282, 0.008, 0.332, 0.003);
      for (let side of [-1, 1]) {
        box(charcoal, side * 0.138, y + 0.022, 0, 0.006, 0.046, 0.33, 0.002);
        for (let a of [-1, 1])
          cyl(silver, side * 0.131, y + 0.026, a * 0.135, 0.004, 0.079);
      }
      box(charcoal, 0, y + 0.024, -0.164, 0.28, 0.044, 0.008, 0.003);
      box(charcoal, 0, y + 0.006, 0.163, 0.281, 0.02, 0.008, 0.002);
      place(
        new T.PlaneGeometry(0.065, 0.016),
        inOut[i],
        -0.083,
        y + 0.006,
        0.168,
      );
      papers(0, y + 0.005, 0, 1 + i);
    }
  });
}
export function detailsAtDesk(x, z, screen) {
  stain(0.596, 0.761, 0.092);
  if (screen) {
    // Torn-off carbon copy and an overdue return slip.
    pinned(0.89, 1.27, -0.423, 4, 0.09, 0.13);
    group(0.735, 0.763, 0.303, 0.17, () => {
      contactRect(0, -0.001, 0, 0.099, 0.098);
      box(0x212327, 0, 0.005, 0, 0.093, 0.006, 0.095, 0.002);
      box(0xc5c4ba, 0, 0.008, -0.029, 0.056, 0.002, 0.034);
      box(0x151515, 0.012, 0.01, -0.029, 0.01, 0.002, 0.026);
      box(0xe4ddbb, 0, 0.009, 0.019, 0.08, 0.002, 0.048);
      place(
        new T.PlaneGeometry(0.072, 0.022),
        print("Q3 BACKUP", "#dfd8b8", "#193462", 57),
        0,
        0.0103,
        0.02,
        -Math.PI / 2,
      );
      box(0xb43d2c, 0, 0.0102, 0.002, 0.078, 0.001, 0.005);
    });
  }
  if (x > 1 && z < 1) tray(0.724, 0.227);
  if (x < -4 || x > 4) {
    // Split rail shelf with brackets and ring-bound manuals.
    box(0x736d63, 0, 1.542, -0.32, 1.96, 0.034, 0.32, 0.004);
    for (let s of [-1, 1])
      box(0x5e5e5d, s * 0.93, 1.462, -0.38, 0.029, 0.16, 0.14);
    for (let i = 0; i < 6; i++) {
      const u = (x < 0 ? -0.8 : 0.38) + i * 0.065,
        h = 0.245 + 0.03 * Math.sin(i);
      box(0xd1c9b0, u, 1.56 + h * 0.5, -0.303, 0.059, h, 0.188);
      const cover = [0x304048, 0x623029, 0x656250][i % 3];
      box(cover, u, 1.56 + h * 0.5, -0.204, 0.063, h, 0.013, 0.004);
      for (let s of [-1, 1])
        box(cover, u + s * 0.03, 1.56 + h * 0.5, -0.3, 0.003, h, 0.2);
      box(0xddcfab, u, 1.728, -0.196, 0.047, 0.052, 0.003);
      for (let j = 0; j < 3; j++)
        box(
          0x332929,
          u,
          1.741 - j * 0.009,
          -0.194,
          0.036 - j * 0.006,
          0.003,
          0.002,
        );
    }
  }
}
export function kitchenette() {
  for (let x of [-0.51, -0.133, 0.49]) stain(x, 0.972, 0.19);

  place(
    new T.PlaneGeometry(0.244, 0.061),
    print("WASH  UP", "#ece9cf", "#364c4d", 66),
    -0.01,
    1.33,
    -0.475,
  );
  contact(1.612, 0.97, 0.061, 0.46, 0.39);
  for (let i = 0; i < 6; i++) {
    const y = 0.972 + 0.016 * i;
    const plate = new T.LatheGeometry(
      [
        [0, 0],
        [0.067, 0],
        [0.079, 0.004],
        [0.116, 0.02],
        [0.13, 0.025],
        [0.132, 0.028],
        [0.129, 0.031],
        [0.11, 0.028],
        [0.074, 0.008],
        [0, 0.006],
      ].map((p) => new T.Vector2(...p)),
      48,
    );
    place(plate, 0xe3e0d1, 1.61 + Math.sin(i) * 0.005, y, 0.061);
  }
}
