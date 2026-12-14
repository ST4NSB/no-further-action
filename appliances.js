import * as T from "three";
import {
  aged,
  box,
  contact,
  cord,
  cyl,
  group,
  place,
  print,
  texture,
} from "./geometry.js";
const half = Math.PI / 2;
const abs = aged(0x282625, 0.32, 0.6),
  rim = aged(0x181516, 0.23, 0.55);
const stainless = new T.MeshStandardMaterial({
  color: 0xbab8ac,
  metalness: 0.9,
  roughness: 0.27,
});
const coffee = new T.MeshStandardMaterial({
  color: 0x432011,
  roughness: 0.115,
});
const glass = new T.MeshStandardMaterial({
  color: 0xc2bbb0,
  roughness: 0.075,
  transparent: true,
  opacity: 0.17,
  depthWrite: false,
  side: T.DoubleSide,
});
glass.userData.ior = 1.5;
function turn(mat, x, y, z, section) {
  const g = new T.LatheGeometry(
    section.map((p) => new T.Vector2(...p)),
    64,
  );
  if (mat === glass) {
    // Flare the rim opposite the handle, leaving the band and base circular.
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const flare =
        T.MathUtils.smoothstep(p.getY(i), 0.123, 0.164) *
        T.MathUtils.smoothstep(-p.getX(i), 0.062, 0.077) *
        Math.exp(-((p.getZ(i) / 0.024) ** 2));
      p.setX(i, p.getX(i) - 0.04 * flare);
      p.setY(i, p.getY(i) + 0.009 * flare);
    }
  }
  g.computeVertexNormals();
  place(g, mat, x, y, z);
}
const maker = print("BREWMASTER  12", "#282625", "#b3aba1", 45);
const settings = print(
  "AUTO       HR       MIN       ON",
  "#242325",
  "#e6d7bd",
  34,
);
export function drip(clock) {
  group(-1, 0.972, 0.091, 0, () => {
    contact(0, 0, 0, 0.62, 0.7);
    box(abs, 0, 0.024, -0.062, 0.319, 0.048, 0.397, 0.022);
    box(rim, 0, 0.011, -0.062, 0.321, 0.008, 0.386, 0.004);
    box(abs, 0, 0.223, -0.183, 0.312, 0.401, 0.154, 0.038);
    for (let s of [-1, 1]) {
      box(stainless, 0.156 * s, 0.225, -0.183, 0.004, 0.279, 0.043, 0.002);
      box(rim, 0.159 * s, 0.23, -0.183, 0.004, 0.217, 0.024, 0.002);
      for (let i = 0; i < 6; i++)
        box(0xc5c3b9, 0.162 * s, 0.14 + i * 0.036, -0.184, 0.002, 0.003, 0.014);
    }
    turn(stainless, 0, 0.047, 0, [
      [0, 0],
      [0.117, 0],
      [0.119, 0.002],
      [0.117, 0.009],
      [0, 0.009],
    ]);
    turn(rim, 0, 0.054, 0, [
      [0, 0],
      [0.109, 0],
      [0.109, 0.006],
      [0, 0.007],
    ]);
    // Blown glass, a separate meniscus and the metal band holding the handle.
    turn(glass, 0, 0.06, 0, [
      [0, 0],
      [0.083, 0],
      [0.095, 0.005],
      [0.104, 0.017],
      [0.108, 0.039],
      [0.105, 0.075],
      [0.095, 0.113],
      [0.078, 0.139],
      [0.077, 0.158],
      [0.083, 0.165],
      [0.081, 0.169],
      [0.076, 0.164],
    ]);
    turn(coffee, 0, 0.061, 0, [
      [0, 0],
      [0.083, 0],
      [0.096, 0.008],
      [0.105, 0.028],
      [0.105, 0.047],
      [0.102, 0.067],
      [0.101, 0.073],
      [0.094, 0.071],
      [0, 0.071],
    ]);
    turn(stainless, 0, 0.085, 0, [
      [0.104, 0],
      [0.109, 0.002],
      [0.11, 0.018],
      [0.107, 0.021],
    ]);
    turn(abs, 0, 0.204, 0, [
      [0, 0],
      [0.079, 0],
      [0.082, 0.014],
      [0.092, 0.022],
      [0.093, 0.027],
      [0.082, 0.032],
      [0.034, 0.036],
      [0, 0.036],
    ]);
    cord(
      abs,
      0.015,
      [0.063, 0.219, 0],
      [0.142, 0.216, 0],
      [0.155, 0.197, 0],
      [0.149, 0.114, 0],
      [0.135, 0.098, 0],
      [0.105, 0.098, 0],
    );
    for (let i = 0; i < 5; i++) {
      let h = 0.109 + i * 0.017;
      box(
        0xe3dbc5,
        -0.029,
        h,
        Math.sqrt((0.106 - 0.004 * i) ** 2 - 0.029 ** 2),
        0.017,
        0.002,
        0.003,
        0,
        0.22,
        -0.28,
      );
    }
    box(abs, 0, 0.354, -0.046, 0.319, 0.142, 0.355, 0.043);
    turn(abs, 0, 0.241, 0, [
      [0, 0],
      [0.014, 0],
      [0.014, 0.017],
      [0.084, 0.019],
      [0.096, 0.024],
      [0.124, 0.083],
      [0, 0.083],
    ]);
    box(stainless, 0, 0.424, -0.048, 0.305, 0.012, 0.34, 0.006);
    box(abs, 0, 0.438, -0.048, 0.314, 0.024, 0.351, 0.012);
    // Hinged reservoir lid with a shallow finger tab and steam vents.
    box(rim, 0, 0.45, -0.056, 0.29, 0.004, 0.305, 0.002);
    box(abs, 0, 0.454, -0.056, 0.284, 0.008, 0.298, 0.004);
    box(stainless, 0, 0.456, 0.094, 0.084, 0.006, 0.02, 0.003);
    for (let i = -3; i <= 3; i++)
      box(0x100e0c, i * 0.014, 0.458, -0.097, 0.006, 0.002, 0.081, 0.001);
    for (const side of [-1, 1])
      cyl(rim, side * 0.091, 0.448, -0.204, 0.009, 0.054, 0, half);
    box(rim, 0, 0.355, 0.13, 0.256, 0.109, 0.017, 0.008);
    place(new T.PlaneGeometry(0.14, 0.023), maker, 0, 0.388, 0.14);
    box(clock, -0.037, 0.348, 0.141, 0.113, 0.039, 0.006, 0.003);
    for (let i = 0; i < 4; i++)
      cyl(
        i === 3 ? 0x9d3420 : 0xc3b9a2,
        0.033 + (i % 2) * 0.041,
        0.357 - Math.floor(i / 2) * 0.027,
        0.142,
        0.009,
        0.012,
        half,
      );
    place(new T.PlaneGeometry(0.166, 0.015), settings, 0, 0.313, 0.14);
  });
}
const wrap = new T.MeshStandardMaterial({
  roughness: 0.44,
  map: texture(1536, 512, (c, w, h) => {
    c.fillStyle = "#75271d";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 6) {
      c.fillStyle = "#55150936";
      c.fillRect(0, i, w, 2);
    }
    c.translate(w * 0.5, h * 0.5);
    c.textAlign = "center";
    c.fillStyle = "#edc990";
    for (let s of [-1, 1]) {
      c.fillRect(-770, 229 * s, 1540, 8);
      c.fillRect(-770, 212 * s, 1540, 2);
    }
    c.beginPath();
    c.ellipse(0, 0, 244, 171, -0.08, 0, 7);
    c.fill();
    c.fillStyle = "#32211a";
    c.beginPath();
    c.ellipse(0, 0, 235, 162, -0.08, 0, 7);
    c.fill();
    c.fillStyle = "#efd9a5";
    c.font = "italic bold 118px Georgia";
    c.fillText("Java", 0, 28);
    c.font = "bold 20px Arial";
    c.fillText("C O L O M B I A N", 0, -83);
    c.fillText("GROUND COFFEE", 0, 96);
    c.font = "bold 23px Georgia";
    c.fillText("MEDIUM ROAST", 0, 199);
    for (let j = 0; j < 20; j++)
      c.fillRect(349, -157 + j * 16, 160 + 37 * Math.sin(j), 5);
    for (let j = 0; j < 45; j++)
      c.fillRect(-555 + j * 4, 11, j % 3 ? 3 : 1, 96);
  }),
});
export function coffeeTin() {
  group(-1.61, 0.97, -0.009, 0.12, () => {
    contact(0, 0, 0, 0.39, 0.39);
    cyl(stainless, 0, 0.119, 0, 0.114, 0.238);
    place(
      new T.CylinderGeometry(0.115, 0.115, 0.221, 72, 1, true, Math.PI),
      wrap,
      0,
      0.119,
      0,
    );
    for (let y of [0.005, 0.231])
      place(new T.TorusGeometry(0.114, 0.004, 9, 64), stainless, 0, y, 0, half);
    turn(aged(0x9a2f1e, 0.41), 0, 0.227, 0, [
      [0.114, 0],
      [0.119, 0],
      [0.12, 0.016],
      [0.118, 0.021],
      [0.108, 0.021],
      [0.106, 0.018],
      [0, 0.018],
    ]);
  });
}
const grille = new T.MeshStandardMaterial({
  roughness: 0.18,
  metalness: 0.19,
  map: texture(768, 448, (c, w, h) => {
    const reflection=c.createLinearGradient(0,0,w,h*.8);
    for(const [t,col] of [[0,"#292e31"],[.25,"#515657"],[.27,"#454b4b"],[.49,"#252c30"],[1,"#171b1f"]])
      reflection.addColorStop(t,col);
    c.fillStyle=reflection;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#090909";
    for (let j = 0; j < 108; j++)
      for (let i = 0; i < 188; i++) c.fillRect(i * 4 + 10, j * 4 + 10, 2, 2);
  }),
});
export function microwave() {
  box(stainless,.93,1.16,.228,.456,.289,.017,.008);
  box(abs,.93,1.16,.238,.451,.285,.019,.009);
  box(stainless,.903,1.16,.249,.369,.215,.008,.004);
  for(const y of [1.049,1.27]){
    cyl(abs,1.117,y,.259,.022,.023,half);
    cyl(stainless,1.117,y,.27,.019,.007,half);
  }
  for(const y of [1.06,1.164]){
    cyl(rim,1.23,y,.216,.041,.009,half);
    cyl(abs,1.23,y,.245,.034,.01,half);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18;
      box(abs,1.23+.039*Math.cos(a),y+.039*Math.sin(a),.233,.002,.003,.022,.0008,0,0,a);
    }
    box(stainless,1.23,y,.253,.011,.058,.009,.004);
  }
  for(const s of [-1,1]){
    box(stainless,.99+s*.312,1.16,.209,.006,.326,.005,.002);
    for(let j=0;j<12;j++) box(abs,.99+s*.325,1.219,-.156+j*.016,.003,.083,.007,.001);
  }
  for(const s of [-1,1]){
    box(rim,.99+s*.325,1.169,.167,.002,.323,.004);
    box(stainless,.698,1.16+s*.101,.244,.017,.041,.018,.002);
  }
  for(const [y,label] of [[1.117,"TIME"],[1.222,"POWER"]])
    place(new T.PlaneGeometry(.061,.012),print(label,"#b5b39c","#30312d",62),1.23,y,.212);
  box(rim,1.238,1.279,.215,.135,.062,.032,.004);
  box(rim, 0.929, 1.16, 0.239, 0.446, 0.281, 0.022, 0.011);
  box(grille, 0.903, 1.16, 0.252, 0.36, 0.205, 0.007, 0.003);
  cord(
    stainless,
    0.013,
    [1.117, 1.049, 0.239],
    [1.117, 1.063, 0.287],
    [1.117, 1.101, 0.295],
    [1.117, 1.231, 0.295],
    [1.117, 1.257, 0.283],
    [1.117, 1.272, 0.24],
  );
  for (let i = 0; i < 2; i++) {
    let y = 1.06 + i * 0.104;
    for (let j = 0; j < 17; j++) {
      let a = (j - 8) * 0.313;
      box(
        abs,
        1.23 + 0.047 * Math.sin(a),
        y + 0.047 * Math.cos(a),
        0.212,
        0.002,
        0.006,
        0.003,
        0,
        0,
        -a,
      );
    }
    place(new T.TorusGeometry(0.038, 0.002, 8, 48), stainless, 1.23, y, 0.242);
  }
  place(
    new T.PlaneGeometry(0.108, 0.019),
    print("AVALON", "#393a38", "#deded1", 65),
    0.9,
    1.04,
    0.251,
  );
  for (let i = 0; i < 24; i++)
    box(rim, 0.812 + i * 0.013, 1.351, -0.127, 0.005, 0.002, 0.088, 0.001);
}
