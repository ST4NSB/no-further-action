import * as T from "three";
import {
  box,
  place,
  texture,
  cyl,
  cord,
  group,
  contact,
  rand,
  block,
  print,
} from "./geometry.js";

const rubber = new T.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.48 });
const steel = new T.MeshStandardMaterial({
  color: 0x959b9a,
  roughness: 0.25,
  metalness: 0.73,
});
const seam = 0x323d46;
const pow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
function cushion(back, material) {
  // Parametric upholstery with rounded corners, lumbar support and a piped edge.
  const point = (u, v) => {
    const a = u * Math.PI * 2,
      b = (v - 0.5) * Math.PI;
    const r = pow(Math.cos(b), 0.49);
    const x = r * pow(Math.cos(a), 0.52),
      y = r * pow(Math.sin(a), 0.52),
      z = pow(Math.sin(b), 0.54);
    const fold =
      0.004 *
      Math.sin(16 * a + 3 * b) *
      Math.exp(-Math.abs(b) * 4) *
      Math.sin(7 * a);
    return back
      ? new T.Vector3(
          x * (0.246 + 0.015 * y),
          0.861 + y * 0.241,
          -0.251 +
            0.052 * z +
            fold +
            0.007 * z * Math.sin(3 * y) -
            0.037 * y +
            0.056 * x * x +
            0.034 * Math.exp(-((y + 0.47) ** 2) * 4),
        )
      : new T.Vector3(
          0.254 * x,
          0.477 +
            0.055 * z +
            0.029 * x * x -
            0.018 * y * y +
            fold -
            0.008 * Math.cos(4 * x) * Math.cos(1.7 * y),
          0.241 * y,
        );
  };
  const g = new T.PlaneGeometry(1, 1, 64, 28);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let u = g.attributes.uv.getX(i),
      v = g.attributes.uv.getY(i);
    const p = point(back ? u : 1 - u, v);
    pos.setXYZ(i, p.x, p.y, p.z);
    g.attributes.uv.setXY(i, p.x * 4.2, (back ? p.y : p.z) * 4.2);
  }
  g.computeVertexNormals();
  place(g, material, 0, 0, 0);
  const loop = Array.from({ length: 80 }, (_, i) => point(i / 80, 0.54));
  place(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(loop, true),
      100,
      0.0025,
      6,
      true,
    ),
    seam,
    0,
    0,
    0,
  );
}
export function swivel(material) {
  cyl(rubber, 0, 0.187, 0, 0.052, 0.194);
  cyl(steel, 0, 0.335, 0, 0.029, 0.16);
  for (let i = 0; i < 4; i++)
    cyl(rubber, 0, 0.196 + 0.024 * i, 0, 0.056, 0.014);
  for (let i = 0; i < 5; i++)
    group(0, 0, 0, 1.256637 * i, () => {
      cord(
        rubber,
        0.025,
        [0, 0.145, 0],
        [0, 0.145, 0.07],
        [0, 0.124, 0.18],
        [0, 0.087, 0.284],
      );
      cyl(rubber, 0, 0.079, 0.284, 0.026, 0.041);
      for (let s of [-1, 1]) {
        cyl(rubber, s * 0.019, 0.035, 0.296, 0.035, 0.026, 0, Math.PI / 2);
        cyl(0x404141, s * 0.033, 0.035, 0.296, 0.022, 0.003, 0, Math.PI / 2);
      }
      contact(0, 0, 0.29, 0.19, 0.19);
    });
  for (let side of [-1, 1]) {
    cyl(steel, 0.295 * side, 0.597, -0.04, 0.009, 0.014, 0, Math.PI / 2);
    box(rubber, side * 0.277, 0.547, -0.025, 0.046, 0.128, 0.052, 0.016, 0.25);
    for (let i = 0; i < 5; i++)
      box(
        0x424441,
        0.277 * side,
        0.517 + 0.011 * i,
        0.005 - 0.00275 * i,
        0.037,
        0.003,
        0.003,
        0.001,
        0.25,
      );
  }
  box(rubber, 0, 0.404, 0, 0.38, 0.068, 0.36, 0.025);
  cord(
    rubber,
    0.029,
    [0, 0.375, 0],
    [0, 0.38, -0.226],
    [0, 0.462, -0.29],
    [0, 0.74, -0.28],
  );
  cord(steel, 0.007, [0, 0.404, 0], [0.17, 0.392, 0.023], [0.25, 0.354, 0.08]);
  box(rubber, 0.251, 0.354, 0.08, 0.063, 0.021, 0.051, 0.01);
  cushion(false, material);
  cushion(true, material);
  for (let s of [-1, 1]) {
    cord(
      rubber,
      0.018,
      [s * 0.114, 0.414, 0],
      [s * 0.254, 0.408, 0],
      [s * 0.278, 0.47, 0],
      [s * 0.278, 0.657, -0.047],
    );
    const pad = new T.SphereGeometry(1, 28, 14),
      pv = pad.attributes.position;
    for (let i = 0; i < pv.count; i++) {
      const x = pv.getX(i),
        y = pv.getY(i),
        z = pv.getZ(i);
      pv.setXYZ(
        i,
        0.039 * pow(x, 0.69),
        0.022 * pow(y, 0.59) + 0.013 * z * z - 0.007 * x * x,
        0.143 * pow(z, 0.76),
      );
    }
    pad.computeVertexNormals();
    place(pad, rubber, s * 0.277, 0.673, 0, 0.045);
    box(0x454548, s * 0.277, 0.649, 0.008, 0.062, 0.015, 0.218, 0.007);
  }
}
const bark = new T.MeshStandardMaterial({
  roughness: 0.82,
  map: texture(256, 512, (c, w, h) => {
    c.fillStyle = "#67503b";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) {
      c.fillStyle = i % 3 ? "#21160936" : "#e7d59932";
      c.fillRect(
        Math.sin(i * 37) * 128 + 128,
        (i * 43) % 512,
        1 + (i % 3),
        6 + (i % 15),
      );
    }
  }),
});
const pot = new T.MeshStandardMaterial({ color: 0x806954, roughness: 0.62 });
const leaves = [0x618443, 0x778749, 0x476632, 0x97a15e].map(
  (color) =>
    new T.MeshStandardMaterial({
      color,
      side: T.DoubleSide,
      roughness: 0.38,
      map: texture(128, 512, (c, w, h) => {
        let stripe = c.createLinearGradient(0, 0, w, 0);
        [
          [0, "#b19e54"],
          [0.11, "#e0de92"],
          [0.22, "#abb789"],
          [0.47, "#babb8c"],
          [0.52, "#e5e2bd"],
          [0.79, "#b6c09f"],
          [0.94, "#d4d69f"],
          [1, "#9f8945"],
        ].forEach(([t, col]) => stripe.addColorStop(t, col));
        c.fillStyle = stripe;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 85; i++) {
          let x = 2 + ((i * 47) % 120),
            y = (i * 57) % 492;
          c.fillStyle = i % 4 ? "#ece38319" : "#60422c73";
          c.fillRect(x, y, 1 + (i % 4), 1 + (i % 8));
        }
          for(let i=0;i<31;i++){
            const y=15+i*16+3*Math.sin(i*81);
            c.strokeStyle=i%3?"#34421e42":"#fff7b438";
            c.beginPath(); c.moveTo(6,y+25);c.quadraticCurveTo(45,y+10,64,y);
            c.quadraticCurveTo(90,y+7,122,y+27);c.stroke();
          }
        c.fillStyle = "#806034";
        c.fillRect(0, 0, w, 11);
        for (let i = 0; i < 170; i++) {
          c.fillStyle = i % 2 ? "#ffffff34" : "#26252524";
          c.fillRect((i * 37) % 128, 0, 1, h);
        }
        c.fillStyle = "#eeedbd";
        c.fillRect(62, 0, 3, 512);
      }),
    }),
);
export function palm(x, z) {
  group(x, 0, z, 0, () => {
    block(0, 0, 0.46, 0.46);
    contact(0, 0, 0, 1.28, 1.2);
    const section = [
      [0, 0.001],
      [0.192, 0.001],
      [0.207, 0.016],
      [0.209, 0.033],
      [0.202, 0.037],
      [0.19, 0.021],
      [0.157, 0.021],
      [0.164, 0.041],
      [0.229, 0.385],
      [0.236, 0.406],
      [0.241, 0.432],
      [0.238, 0.442],
      [0.224, 0.444],
      [0.218, 0.428],
      [0.211, 0.378],
      [0.151, 0.048],
      [0, 0.048],
    ];
    place(
      new T.LatheGeometry(
        section.map((k) => new T.Vector2(...k)),
        80,
      ),
      pot,
      0,
      0,
      0,
    );
    for (let i = 0; i < 11; i++)
      place(
        new T.TorusGeometry(0.221 - 0.00145 * i, 0.0026, 6, 64),
        pot,
        0,
        0.346 - 0.008 * i,
        0,
        Math.PI / 2,
      );
    for (let i = 0; i < 130; i++) {
      let r = 0.202 * Math.sqrt(i / 130),
        a = i * 2.4;
      const g = new T.IcosahedronGeometry(0.009 + 0.003 * Math.sin(i), 0);
      g.scale(1.46, 0.65, 0.79);
      place(
        g,
        [0x412f1a, 0x211d16, 0x5a3925, 0x6c563b][i % 4],
        r * Math.cos(a),
        0.429 + 0.006 * Math.sin(a * 7),
        r * Math.sin(a),
        0.4,
        a,
      );
    }
    cyl(0x211d16, 0, 0.429, 0, 0.213, 0.008);
    for (const y of [0.398])
      place(
        new T.TorusGeometry(y < 0.1 ? 0.166 : 0.229, 0.011, 10, 64),
        0x897562,
        0,
        y,
        0,
        Math.PI / 2,
      );
    for (let j = 0; j < 5; j++)
      group(0, 0, 0, j * 2.399, () => {
        const seed = x * 12.23 + z * 0.55 + j * 4.74;
        const height = 1.74 - j * 0.208 + 0.089 * Math.cos(seed);
        for (let q = 0.525; q < height - 0.14; q += 0.062) {
          let t = (q - 0.43) / (height - 0.43);
          cyl(bark, 0.104 + t * 0.004, q, 0, 0.019, 0.013, 0.046, 0, 0.021);
        }
        cord(
          bark,
          0.018,
          [0.06, 0.43, 0],
          [0.104, 0.51, 0],
          [0.108, height - 0.14, 0],
          [0.15, height, 0],
        );
        group(0.15, height, 0, 0, () => {
          for (let i = 0; i < 24; i++)
            group(0, 0, 0, i * 2.399 + seed, () => {
              const f = i / 24,
                len =
                  (0.144 + 0.337 * f) * (1 + 0.17 * Math.sin(seed + i * 6.87)),
                angle = 1.27 - f * 1.07 + 0.18 * Math.cos(seed + i * 17);
              const g = new T.PlaneGeometry(1, 1, 6, 20),
                p = g.attributes.position;
              for (let k = 0; k < p.count; k++) {
                const u = p.getX(k) * 2,
                  t = p.getY(k) + 0.5;
                const w =
                  (0.032 + 0.007 * Math.cos(seed + i * 73)) *
                  Math.sin(Math.PI * (0.09 + 0.91 * t)) ** 0.61;
                const a = angle - t * f * 1.04;
                p.setXYZ(
                  k,
                  Math.cos(a) * t * len,
                  Math.sin(a) * t * len +
                    w *
                      (0.36 * Math.abs(u) +
                        0.14 * Math.sin(16 * t + seed) * u +
                        0.27 * u * t * Math.sin(i)),
                  u * w + 0.034 * Math.sin(5 * t) * Math.sin(i + seed),
                );
              }
              g.computeVertexNormals();
              place(g, leaves[(i + j) % 4], 0, 0, 0, Math.sin(i) * 0.45);
            });
        });
      });
  });
}

const ceramics = [0x913826, 0xeae3d3, 0x204968].map(
  (color) => new T.MeshStandardMaterial({ color, roughness: 0.19 }),
);
const coffee = new T.MeshStandardMaterial({ color: 0x331a0b, roughness: 0.08 });
export function cup(x, y, z, i) {
  const m = ceramics[i % 3];
  const profile = [
    [0, 0],
    [0.036, 0],
    [0.04, 0.002],
    [0.042, 0.009],
    [0.045, 0.106],
    [0.044, 0.11],
    [0.042, 0.111],
    [0.04, 0.11],
    [0.039, 0.102],
    [0.036, 0.011],
    [0, 0.011],
  ];
  place(
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      64,
    ),
    m,
    x,
    y,
    z,
  );
  cyl(coffee, x, y + 0.086, z, 0.039, 0.001);
  cord(
    m,
    0.006,
    [x + 0.041, y + 0.089, z],
    [x + 0.069, y + 0.086, z],
    [x + 0.076, y + 0.066, z],
    [x + 0.068, y + 0.038, z],
    [x + 0.041, y + 0.021, z],
  );
  contact(x, y, z, 0.192, 0.16);
}
export function trash() {
  group(-0.36, 0, 0.219, 0, () => {
    const wire = 0x535756;
    for (let i = 0; i < 54; i++)
      group(0, 0, 0, (i * 2 * Math.PI) / 54, () => {
        for (let s of [-1, 1])
          cord(
            wire,
            0.0017,
            [0.11, 0.02, 0],
            [0.12, 0.166, s * 0.029],
            [0.125, 0.318, s * 0.061],
          );
      });
    cyl(0x2a2926, 0, 0.013, 0, 0.11, 0.022);
    for (let y of [0.028, 0.308, 0.32])
      place(
        new T.TorusGeometry(y < 0.1 ? 0.11 : 0.14, 0.005, 8, 56),
        rubber,
        0,
        y,
        0,
        Math.PI / 2,
      );
    contact(0, 0, 0, 0.55, 0.5);
    for (let j = 0; j < 13; j++) {
      let g = new T.IcosahedronGeometry(0.049, 3),
        p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        let a = p.getX(k),
          b = p.getY(k),
          c = p.getZ(k);
        let r =
          1 +
          0.22 * Math.sin(225 * a + 87 * c) * Math.cos(170 * b) +
          0.16 * Math.sin(157 * c);
        p.setXYZ(k, a * r, b * r, c * r);
      }
      g.computeVertexNormals();
      place(
        g,
        j % 3 ? 0xbdb7a5 : 0x927c57,
        0.068 * Math.sin(j * 2.4),
        0.047 + j * 0.019,
        0.065 * Math.cos(j * 2.4),
      );
    }
  });
}
const spine = [
  "INVOICES",
  "ARCHIVE",
  "OCTOBER",
  "REPORTS",
  "Q4  2004",
  "PAYROLL",
  "RECEIPTS",
].map((t) => print(t, "#ede7d4", "#283043", 67));
export function binder(x, i) {
  const cover = [0x203441, 0x913a28, 0x435047, 0x272732][i % 4];
  box(0xc9c3aa, x, 0.912, -0.235, 0.043, 0.294, 0.22);
  for (let k = 0; k < 5; k++) {
    const u = x + (k - 2) * 0.0071;
    box(k % 2 ? 0xa9a089 : 0xeee7d4, u, 1.059, -0.235, 0.002, 0.001, 0.217);
    if (i % 3 === 0 && k % 2)
      box(
        k === 1 ? 0xc2aa57 : 0xbc8068,
        u,
        1.055,
        -0.187 - 0.029 * k,
        0.001,
        0.019,
        0.032,
      );
  }
  for (let s of [-1, 1])
    box(cover, x + s * 0.023, 0.918, -0.236, 0.004, 0.31, 0.25, 0.001);
  box(cover, x, 0.918, -0.112, 0.05, 0.31, 0.012, 0.005);
  place(
    new T.PlaneGeometry(0.136, 0.034),
    spine[i % 7],
    x,
    0.956,
    -0.1035,
    0,
    0,
    Math.PI / 2,
  );
  box(0x16181a, x, 0.96, -0.105, 0.039, 0.151, 0.002, 0.001);
  cyl(steel, x, 0.817, -0.105, 0.015, 0.004, Math.PI / 2);
  cyl(0x101010, x, 0.817, -0.102, 0.011, 0.002, Math.PI / 2);
}
const polymer = new T.MeshStandardMaterial({
  color: 0xe1d7bc,
  roughness: 0.36,
});
export function deskMouse(skew) {
  group(0.36 + skew * 0.037, 0.766, 0.302, -0.09 + skew * 0.074, () => {
    const shell = new T.SphereGeometry(1, 48, 32),
      p = shell.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      p.setXYZ(
        i,
        x * 0.034 * (1 + z * 0.09),
        Math.max(0.002, 0.012 + 0.024 * y + 0.004 * z),
        0.058 * z,
      );
    }
    shell.computeVertexNormals();
    place(shell, polymer, 0, 0, 0);
    const lip = new T.TorusGeometry(1, 0.03, 8, 56);
    lip.scale(0.032, 0.055, 0.038);
    place(lip, 0x776e59, 0, 0.008, 0, Math.PI / 2);
    box(0x554f45, 0, 0.034, -0.022, 0.01, 0.004, 0.023, 0.002, 0.2);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.341 - 1.19;
      box(
        0x444442,
        0,
        0.034 + 0.008 * Math.cos(a),
        -0.023 + 0.008 * Math.sin(a),
        0.006,
        0.001,
        0.001,
        0,
        a,
      );
    }
    cyl(rubber, 0, 0.034, -0.023, 0.008, 0.006, 0, Math.PI / 2);
    cord(
      0x524d42,
      0.001,
      [0, 0.034, -0.014],
      [0, 0.03, -0.034],
      [0, 0.023, -0.049],
      [0, 0.01, -0.057],
    );
    cord(
      0x524d42,
      0.001,
      [-0.033, 0.013, -0.009],
      [-0.024, 0.028, -0.005],
      [0, 0.036, 0],
      [0.024, 0.028, -0.005],
      [0.033, 0.013, -0.009],
    );
    contact(0, 0.001, 0, 0.138, 0.18);
  });
}
