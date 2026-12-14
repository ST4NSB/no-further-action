import * as T from "three";
import {
  box,
  place,
  texture,
  group,
  cord,
  cyl,
  contact,
  print,
  glow,
} from "./geometry.js";

const ivory = 0xded7bf,
  grey = 0xaca68f,
  ink = 0x333333;
const lit = glow(0x9aca44, 1.1);
const rows = [
  "Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12",
  "~ 1 2 3 4 5 6 7 8 9 0 - = Back:2",
  "Tab:1.5 Q W E R T Y U I O P [ ] |:1.5",
  "Caps:1.8 A S D F G H J K L ; @ Enter:2.2",
  "Shift:2.3 Z X C V B N M , . / Shift:2.7",
  "Ctrl:1.5 Win:1.25 Alt:1.5 _:6.5 Alt:1.5 Win:1.25 Ctrl:1.5",
];
const keyset = [];
for (const [row, line] of rows.entries()) {
  let x = -0.22;
  function add(token) {
    const [label, units] = token.split(":"),
      w = Number(units || 1) * 0.0196;
    if (label === "gap") {
      x += w;
      return;
    }
    const double = label === "+" || label === "Ent";
    keyset.push({
      d: double ? 0.039 : 0.018,
      label,
      x: x + w / 2,
      z: (row - 2.5 + (double ? 0.5 : 0)) * 0.021,
      w: w - 0.0016,
      row,
    });
    x += w;
  }
  for (const t of line.split(" ")) {
    if (!row && ["F1", "F5", "F9"].includes(t)) x += 0.01;
    add(t);
  }
  x = 0.082;
  for (const t of ["Pr Sc Br", "Ins Hm Pg", "Del End Dn", "", "gap ^", "< v >"][
    row
  ].split(" "))
    if (t) add(t);
  x = 0.149;
  for (const t of ["", "Num / * -", "7 8 9 +", "4 5 6", "1 2 3 Ent", "0:2 ."][
    row
  ].split(" "))
    if (t) add(t);
}
// Map the legends directly onto the sculpted tops, without a floating decal.
const keyTexture = texture(2048, 640, (c) => {
  c.scale(2048 / 0.46, 640 / 0.14);
  c.translate(0.23, 0.07);
  for (const k of keyset) {
    c.save();
    c.translate(k.x, k.z);
    c.fillStyle = k.row === 0 || k.label.length > 1 ? "#bdb7a5" : "#e4decd";
    c.fillRect(-k.w / 2 - 0.00065, -k.d / 2 - 0.001, k.w + 0.0013, k.d + 0.002);
    c.scale(0.00022, 0.00022);
    c.fillStyle = "#2e2b27";
    c.textAlign = "center";
    c.textBaseline = "middle";
    let text = k.label;
    if (text !== "_") {
      c.font = "bold " + (text.length > 1 ? 18 : 24) + "px Arial";
      c.fillText(text, 0, -4, (k.w - 0.006) / 0.00022);
    }
    c.restore();
  }
});
const keyPlastic = new T.MeshStandardMaterial({
  map: keyTexture,
  roughness: 0.43,
});
function cap(k) {
  const path = [];
  // Successive rings define the flared bottom skirt, shoulder, and dish.
  const rings = [
    [0, 0.0001],
    [0.0014, 0],
    [0.01, 0.00135],
    [0.0115, 0.00184],
    [0.012, 0.0026],
    [0.01184, 0.0032],
    [0.01135, 0.0054],
    [0.0111, 0.0076],
  ];
  for (const [h, inset] of rings) {
    const x = k.w / 2 - inset,
      z = k.d / 2 - inset,
      r = Math.min(0.0019, z * 0.81, x * 0.81);
    for (let corner = 0; corner < 4; corner++) {
      const dx = corner === 0 || corner === 3 ? 1 : -1,
        dz = corner < 2 ? 1 : -1;
      for (let j = 0; j <= 3; j++) {
        const a = (corner + j / 3) * Math.PI * 0.5;
        const u = (x - r) * dx + r * Math.cos(a),
          v = (z - r) * dz + r * Math.sin(a);
        path.push([
          u,
          h + (k.label === "_" ? 0.0013 * (inset / 0.0076) : 0),
          v,
        ]);
      }
    }
  }
  const index = [];
  for (let i = 16; i < path.length; i++) {
    const j = i % 16 === 15 ? i - 15 : i + 1;
    index.push(i - 16, i, j, j, j - 16, i - 16);
  }
  const end = path.length - 16;
  for (let j = 1; j < 15; j++) index.push(end, end + j + 1, end + j);
  const g = new T.BufferGeometry();
  g.setIndex(index);
  g.setAttribute("position", new T.Float32BufferAttribute(path.flat(), 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      path.flatMap(([x, y, z]) => [
        0.5 + (k.x + x) / 0.46,
        0.5 - (k.z + z) / 0.14,
      ]),
      2,
    ),
  );
  g.computeVertexNormals();
  return g;
}
const caps = keyset.map(cap);
export function keyboard(on) {
  contact(0, 0.761, 0.313, 0.79, 0.32);
  group(0, 0.796, 0.316, 0, () => {
    box(grey, 0, -0.017, 0, 0.485, 0.031, 0.169, 0.009, 0.067);
    box(ivory, 0, -0.009, 0, 0.483, 0.017, 0.167, 0.006, 0.067);
    for (let [x, z, w, d] of [
      [-0.073, 0.01, 0.296, 0.107],
      [0.111, 0.01, 0.062, 0.107],
      [0.188, 0.01, 0.08, 0.107],
      [-0.086, -0.052, 0.273, 0.022],
      [0.111, -0.052, 0.062, 0.022],
    ]) {
      box(ink, x, 0.001 - z * 0.067, z, w, 0.005, d, 0.002, 0.067);
    }
    for (const [i, k] of keyset.entries()) {
      place(
        caps[i].clone(),
        keyPlastic,
        k.x,
        0.003 - k.z * 0.067,
        k.z,
        0.067 + (k.row - 2.6) * 0.018,
      );
    }
    box(grey, 0, -0.013, 0.082, 0.455, 0.004, 0.004, 0.001, 0.067);
    for (let i = 0; i < 3; i++) {
      box(ink, 0.164 + i * 0.02, 0.0046, -0.054, 0.009, 0.002, 0.004, 0.001);
      box(
        i || !on ? 0x405336 : lit,
        0.164 + i * 0.02,
        0.0059,
        -0.054,
        0.006,
        0.001,
        0.0026,
      );
    }
  });
}
const keys = "123456789*0#"
  .split("")
  .map((s) => print(s, "#494744", "#f7f3e8", 104));
const lcd = print("", "#858f75", "#333b30", 68);
const handset = new T.MeshStandardMaterial({
  color: 0x292a2c,
  roughness: 0.29,
});
// Oval receiver sections taper into the grip. The underside is hollowed
// between the two transducers and the housing seam follows its curve.
function receiver() {
  const outline = new T.CatmullRomCurve3(
    [
      [-0.122, 0.001, 0.002, 0.109],
      [-0.118, 0.021, 0.017, 0.114],
      [-0.108, 0.032, 0.029, 0.116],
      [-0.084, 0.034, 0.033, 0.116],
      [-0.067, 0.031, 0.028, 0.12],
      [-0.051, 0.023, 0.019, 0.13],
      [0, 0.021, 0.016, 0.133],
      [0.053, 0.023, 0.019, 0.13],
      [0.066, 0.03, 0.027, 0.12],
      [0.087, 0.034, 0.032, 0.115],
      [0.109, 0.031, 0.028, 0.117],
      [0.119, 0.018, 0.016, 0.113],
      [0.122, 0.001, 0.001, 0.108],
    ].map(([z, w, h]) => new T.Vector3(z, w, h)),
  );
  const g = new T.PlaneGeometry(1, 1, 24, 44),
    p = g.attributes.position;
  const seams = [[], []];
  for (let j = 0; j <= 44; j++) {
    const { x: z, y: w, z: h } = outline.getPoint(j / 44);
    const y =
      0.134 -
      0.021 * T.MathUtils.smoothstep(Math.abs(z), 0.04, 0.086) -
      z * 0.126;
    for (let i = 0; i <= 24; i++) {
      const a = (-i / 24) * Math.PI * 2;
      p.setXYZ(j * 25 + i, w * Math.cos(a), y + h * Math.sin(a), z);
    }
    for (let s = 0; s < 2; s++)
      seams[s].push([-0.066 + (s ? 1 : -1) * w, y, z]);
  }
  g.computeVertexNormals();
  place(g, handset, -0.066, 0, 0);
  for (let line of seams) cord(0x151514, 0.0007, ...line);
  for (let s of [-1, 1]) {
    box(
      0x171719,
      -0.066,
      0.081 - 0.011 * s,
      0.084 * s,
      0.079,
      0.031,
      0.051,
      0.014,
      0.146,
    );
    for (let i = -3; i <= 3; i++)
      box(
        0x0c0c0e,
        -0.066 + i * 0.005,
        0.145 - 0.011 * s - i * i * 0.0004,
        s * 0.086,
        0.0019,
        0.0019,
        0.018,
        0.0007,
        0.126,
      );
  }
}
export function phone(angle = 0.24) {
  group(-0.675, 0.765, 0.015, angle, () => {
    contact(0, 0, 0, 0.39, 0.34);
    box(0x1d1d1f, 0, 0.037, 0, 0.219, 0.066, 0.213, 0.015, 0.146);
    box(ink, 0, 0.064, 0, 0.215, 0.022, 0.21, 0.01, 0.146);
    box(0x141418, 0.031, 0.086, -0.062, 0.129, 0.012, 0.05, 0.005, 0.146);
    box(lcd, 0.031, 0.093, -0.061, 0.107, 0.005, 0.036, 0, 0.146);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const x = 0.003 + i * 0.029,
          z = j * 0.028 - 0.011,
          y = 0.082 - z * 0.146;
        box(0x494744, x, y, z, 0.025, 0.014, 0.021, 0.004, 0.146);
        place(
          new T.PlaneGeometry(0.023, 0.017),
          keys[i + j * 3],
          x,
          y + 0.0074,
          z,
          -Math.PI / 2 + 0.146,
        );
      }
    for (let i = 0; i < 4; i++)
      box(
        i === 3 ? 0x97392a : 0xbdb6a3,
        0.088,
        0.085 - 0.004 * i,
        i * 0.028 - 0.011,
        0.016,
        0.009,
        0.017,
        0.003,
        0.146,
      );
    receiver();
    box(0x100f10, 0, 0.057, 0, 0.219, 0.004, 0.212, 0.002, 0.146);
    for (let i = 0; i < 3; i++)
      box(
        0x696963,
        0.004 + i * 0.027,
        0.082,
        0.001 - 0.023,
        0.021,
        0.006,
        0.006,
        0.002,
        0.146,
      );
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200,
        a = t * Math.PI * 46;
      pts.push(
        new T.Vector3(
          -0.154 + 0.007 * Math.cos(a) - 0.018 * Math.sin(t * Math.PI),
          0.005 + 0.007 * Math.sin(a),
          0.12 - 0.211 * t,
        ),
      );
    }
    place(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 300, 0.0021, 6, false),
      ink,
      0,
      0,
      0,
    );
    cord(
      ink,
      0.003,
      [-0.066, 0.108, 0.116],
      [-0.083, 0.03, 0.132],
      [-0.147, 0.005, 0.12],
    );
    cord(
      ink,
      0.003,
      [-0.147, 0.005, -0.091],
      [-0.14, 0.043, -0.092],
      [-0.095, 0.049, -0.08],
    );
  });
}

