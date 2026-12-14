import { connect, wire } from "./circuits.js";
import * as T from "three";
import {
  scene,
  texture,
  glow,
  place,
  box,
  cyl,
  cord,
  contact,
  rand,
  print,
  group,
} from "./geometry.js";

const graphite = new T.MeshStandardMaterial({
  color: 0x273333,
  roughness: 0.31,
  metalness: 0.34,
});
export function taskLight(x, z) {
  const warm = glow(0xffda88, 3.8);
  const lit = warm.color.clone();
  connect("office", (on) =>
    warm.color.copy(lit).multiplyScalar(on ? 1 : 0.001),
  );
  group(-0.756, 0.764, -0.254, 0, () => {
    contact(0, 0, 0, 0.39, 0.39);
    const shell = [
      [0, 0],
      [0.119, 0],
      [0.123, 0.003],
      [0.124, 0.008],
      [0.122, 0.013],
      [0.111, 0.024],
      [0.096, 0.034],
      [0.085, 0.038],
      [0.052, 0.043],
      [0.034, 0.043],
      [0, 0.043],
    ];
    place(
      new T.LatheGeometry(
        shell.map((p) => new T.Vector2(...p)),
        64,
      ),
      graphite,
      0,
      0,
      0,
    );
    place(
      new T.TorusGeometry(0.119, 0.003, 8, 64),
      0x111518,
      0,
      0.002,
      0,
      Math.PI / 2,
    );
    box(0x171719, 0.036, 0.035, 0.063, 0.029, 0.012, 0.034, 0.006, 0.22);
    box(0x535756, 0.036, 0.042, 0.063, 0.022, 0.008, 0.026, 0.003, 0.46);
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      cyl(graphite, -0.045 * t, 0.065 + 0.25 * t, 0, 0.0158, 0.004, 0.0, 0.15);
    }
    cyl(0x9d9586, 0, 0.051, 0, 0.029, 0.025);
    cord(
      graphite,
      0.014,
      [0, 0.05, 0],
      [-0.045, 0.34, 0],
      [-0.045, 0.525, 0.05],
      [0.075, 0.57, 0.124],
      [0.136, 0.518, 0.139],
    );
    const shade = [
      [0.119, -0.062],
      [0.121, -0.059],
      [0.117, -0.049],
      [0.097, -0.02],
      [0.073, 0.018],
      [0.054, 0.054],
      [0.049, 0.06],
      [0.034, 0.064],
      [0.029, 0.073],
      [0.024, 0.075],
      [0, 0.075],
    ];
    place(
      new T.LatheGeometry(
        shade.map((p) => new T.Vector2(...p)),
        72,
      ),
      graphite,
      0.148,
      0.468,
      0.145,
      0.16,
      0,
      0.29,
    );
    place(
      new T.TorusGeometry(0.12, 0.004, 12, 72),
      graphite,
      0.165,
      0.409,
      0.135,
      Math.PI / 2 + 0.16,
      0,
      0.29,
    );
    cyl(warm, 0.164, 0.414, 0.136, 0.112, 0.003, 0.16, 0.29);
    place(new T.SphereGeometry(0.036, 24, 16), warm, 0.167, 0.432, 0.136);
    cord(
      0x232327,
      0.004,
      [0, 0.014, 0],
      [-0.136, 0.005, 0.047],
      [-0.118, 0.004, -0.144],
      [0.05, 0.006, -0.164],
    );
  });
  const lamp = new T.SpotLight(0xffb665, 0.95, 1.65, 1.17, 0.77, 2);
  lamp.position.set(x - 0.588, 1.16, z - 0.123);
  lamp.target.position.set(x - 0.35, 0.76, z + 0.15);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.camera.near = 0.025;
  lamp.shadow.bias = -0.0002;
  lamp.shadow.normalBias = 0.001;
  scene.add(lamp, lamp.target);
  const bounce = new T.PointLight(0xffb76b, 0.078, 1.24);
  bounce.position.set(x - 0.54, 1.1, z - 0.156);
  wire("office", lamp);
  wire("office", bounce);
  scene.add(bounce);
}
const calendar = new T.MeshStandardMaterial({
  map: texture(352, 422, (c) => {
    c.fillStyle = "#e7e4d7";
    c.fillRect(0, 0, 352, 422);
    let g = c.createLinearGradient(0, 0, 0, 181);
    g.addColorStop(0, "#1c3550");
    g.addColorStop(0.64, "#ec9967");
    g.addColorStop(1, "#968c78");
    c.fillStyle = g;
    c.fillRect(8, 8, 336, 174);
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#856e6d", "#524857", "#212F36"][j];
      for (let x = 8; x < 344; x++) {
        let h =
          92 +
          j * 31 +
          Math.sin(0.034 * x + j * 1.6) * 11 +
          rand() * 6 +
          Math.sin(0.075 * x + j) * 6;
        c.fillRect(x, h, 1, 182 - h);
      }
    }
    c.fillStyle = "#253445";
    c.font = "bold 23px Georgia";
    c.fillText("OCTOBER     2004", 59, 218);
    c.font = "18px Arial";
    for (let i = 0; i < 31; i++) {
      let n = i + 5;
      c.fillText(i + 1, 19 + (n % 7) * 46, 251 + Math.floor(n / 7) * 30);
    }
    c.strokeStyle = "#c73c1a";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(256, 304, 16, 0, 6.29);
    c.stroke();
  }),
});
const sticky = [
  ["Call Amy", "x 246"],
  ["5:30 Tues", "Rm. 112"],
  ["IT desk", "Ext 221"],
  ["Reports", "by Fri!"],
  ["Call Mark!", "4pm"],
  ["Fax P.O.", "to Bob"],
  ["Supplies", "on 3rd"],
].map(
  ([a, b], i) =>
    new T.MeshStandardMaterial({
      side: T.DoubleSide,
      map: texture(240, 232, (c) => {
        const tint = ["#ffaf91", "#f1e68f", "#ffee95", "#b8da9d"][i % 4];
        c.fillStyle = tint;
        c.fillRect(0, 0, 240, 232);
        c.fillStyle = "#77590912";
        c.fillRect(0, 0, 240, 44);
        c.rotate(-0.05);
        c.fillStyle = "#233359";
        c.font = '41px "Segoe Print", cursive';
        c.fillText(a, 17, 100, 193);
        c.fillText(b, 35, 166, 156);
        c.fillRect(36, 175, 82 + i * 3, 2);
      }),
    }),
);
export function reminders(v, screen) {
  if (screen || v < 0.5)
    box(calendar, 0.632, 1.298, -0.425, 0.253, 0.309, 0.007);
  const n = screen ? 3 : 1 + Math.floor(v * 4);
  for (let i = 0; i < n; i++) {
    const paper = new T.PlaneGeometry(0.09, 0.087, 6, 9);
    const p = paper.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const t = 1 - paper.attributes.uv.getY(j);
      p.setZ(
        j,
        t * t * (0.011 + 0.14 * p.getX(j) + 0.006 * Math.sin(14 * v + i)),
      );
    }
    paper.computeVertexNormals();
    place(
      paper,
      sticky[(Math.floor(v * 7) + i) % 7],
      0.335 + (i % 2 ? 0.115 : 0),
      1.394 - i * 0.083 + (screen ? 0 : 0.062 * (v - 0.5)),
      -0.428,
      0,
      0,
      0.127 * Math.sin(i + v * 11),
    );
  }
}
