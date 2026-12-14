import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import {
  scene,
  texture,
  box,
  place,
  group,
  cyl,
  cord,
  print,
  block,
  contact,
  aged,
} from "./geometry.js";
import { oak, cream, papers, mug } from "./props.js";
import { pinned } from "./paperwork.js";
const half = Math.PI / 2,
  dark = 0x323331;
const chrome = new T.MeshStandardMaterial({
  color: 0xb8c3c4,
  roughness: 0.24,
  metalness: 0.75,
});
const porcelain = new T.MeshStandardMaterial({
  color: 0xf5f2e5,
  roughness: 0.24,
});
const blue = aged(0x506969, 0.56, 0.81);
function tiles(width, height, unit, tints, gloss = 0.42) {
  const map = texture(1024, 1024, (c, w, h) => {
    c.fillStyle = "#868579";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = tints[(i * 5 + j * 7 + i * j) % tints.length];
        c.fillRect(i * 128 + 1, j * 128 + 1, 126, 126);
        c.fillStyle = "#ffffff33";
        c.fillRect(i * 128 + 2, j * 128 + 2, 124, 1);
        c.fillStyle = "#26271a35";
        c.fillRect(i * 128 + 126, j * 128 + 1, 1, 126);
      }
    let seed = 976;
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    if(height===1.52){
      // Soft mineral deposits below intermittent stretches of grout.
      for(let i=0;i<54;i++){
        c.save();
        c.translate(random()*w,128*Math.floor(random()*8));
        c.scale(.18+random(),.28+random()*.75);
        const stain=c.createRadialGradient(0,0,1,0,0,53);
        stain.addColorStop(0,"#66421c23");
        stain.addColorStop(1,"#66421c00");
        c.fillStyle=stain;
        c.fillRect(-53,-8,106,65);
        c.restore();
      }
    }
    for(let i=0;i<680;i++){
      const x=Math.floor(random()*8)*128,y=random()*h;
      c.fillStyle=i%3?"#65442326":"#faf8dd23";
      c.fillRect(x-2,y,4,random()*36);
      c.fillRect(y,x-2,random()*37,4);
    }
    for (let i = 0; i < 64000; i++) {
      c.fillStyle = i % 2 ? "#36281116" : "#fffdf114";
      c.fillRect(random() * w, random() * h, random() * 3, 1);
    }
  });
  map.repeat.set(width / (unit * 8), height / (unit * 8));
  // Red encodes height and green encodes roughness independently of glaze colour.
  const relief = texture(1024, 1024, (c, w, h) => {
    c.fillStyle = "rgb(0,218,0)";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        for (let k = 1; k <= 3; k++) {
          c.fillStyle =
            "rgb(" +
            85 * k +
            "," +
            Math.round(255 * gloss + (3 - k) * 35) +
            ",0)";
          c.fillRect(i * 128 + k, j * 128 + k, 128 - 2 * k, 128 - 2 * k);
        }
      }
  });
  relief.colorSpace = T.NoColorSpace;
  relief.repeat.copy(map.repeat);
  return new T.MeshStandardMaterial({
    map,
    bumpMap: relief,
    roughnessMap: relief,
    bumpScale: 0.0011,
    roughness: 1,
  });
}
function floor(x, z, w, d, unit, palette) {
  place(
    new T.PlaneGeometry(w, d),
    tiles(w, d, unit, palette),
    x,
    0.005,
    z,
    -half,
  );
}
function lathe(m, points, x, y, z, stretch = 1) {
  const g = new T.LatheGeometry(
    points.map((p) => new T.Vector2(...p)),
    56,
  );
  g.scale(1, 1, stretch);
  place(g, m, x, y, z);
}
function faucet() {
  cyl(chrome, 0, 0.958, -0.239, 0.034, 0.045);
  cord(
    chrome,
    0.019,
    [0, 0.949, -0.239],
    [0, 1.14, -0.239],
    [0, 1.198, -0.178],
    [0, 1.192, -0.068],
    [0, 1.121, -0.044],
  );
  cyl(chrome, 0, 1.113, -0.044, 0.023, 0.035);
  for (const s of [-1, 1]) {
    cyl(chrome, s * 0.112, 0.956, -0.239, 0.026, 0.057);
    box(chrome, s * 0.138, 0.992, -0.239, 0.104, 0.018, 0.02, 0.008);
    cyl(s === 1 ? 0x365b93 : 0x9e3326, s * 0.112, 1.003, -0.239, 0.009, 0.003);
  }
}
function sink(x, bath) {
  const shell = bath ? porcelain : chrome;
  group(x, 0, 0, 0, () => {
    // The countertop has an opening around each bowl.
    for (const s of [-1, 1]) {
      box(cream, s * 0.385, 0.898, 0, 0.229, 0.072, 0.69, 0.006);
      box(cream, 0, 0.898, s * 0.273, 0.54, 0.072, 0.144, 0.004);
      box(blue, s * 0.245, 0.46, 0.318, 0.477, 0.787, 0.037, 0.006);
      box(chrome, s * 0.082, 0.749, 0.354, 0.119, 0.017, 0.041, 0.004);
    }
    box(blue, 0, 0.387, -0.02, 0.985, 0.74, 0.59);
    box(cream, 0, 0.982, -0.323, 1, 0.131, 0.044, 0.004);
    const bowl = new T.LatheGeometry(
      [
        [0, 0.784],
        [0.084, 0.784],
        [0.143, 0.788],
        [0.186, 0.806],
        [0.209, 0.85],
        [0.231, 0.917],
        [0.252, 0.94],
        [0.279, 0.945],
        [0.295, 0.936],
        [0.295, 0.912],
        [0.224, 0.81],
        [0, 0.768],
      ].map((v) => new T.Vector2(...v)),
      64,
    );
    // Rounded rectangular basin.
    const p = bowl.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let X = p.getX(i),
        Z = p.getZ(i),
        r = Math.hypot(X, Z);
      if (r > 0) {
        const k = r / Math.pow(X ** 6 + Z ** 6, 1 / 6);
        p.setX(i, X * k);
        p.setZ(i, Z * k * 0.76);
      }
    }
    bowl.computeVertexNormals();
    const glaze = shell.clone();
    glaze.side = T.DoubleSide;
    place(bowl, glaze, 0, 0, 0);
    cyl(chrome, 0, 0.79, 0, 0.04, 0.008);
    cyl(dark, 0, 0.795, 0, 0.025, 0.002);
    for(let i=0;i<4;i++) box(chrome,0,.796,0,.052,.002,.003,0,i*Math.PI/4);
    for(const dx of [-.112,0,.112]){
      const r=dx?.029:.036;
      cyl(chrome,dx,.937,-.239,r,.007);
      place(new T.TorusGeometry(r,.0017,5,26),0xb9ae8b,dx,.935,-.239,half);
    }
    cyl(dark,0,1.095,-.044,.016,.002);
    faucet();
    if (!bath || x < 0) {
      group(.379,.936,-.18,-.21,()=>{
        lathe(bath?0xa9d1c5:0x498c74,[[0,0],[.038,0],[.045,.003],[.049,.011],
          [.05,.042],[.045,.108],[.047,.138],[.046,.151],[.042,.162],
          [.036,.169],[.023,.175],[.018,.181],[.018,.19],[0,.19]],0,0,0,.81);
        cyl(chrome,0,.192,0,.022,.018);
        cyl(porcelain,0,.213,0,.009,.028);
        cord(porcelain,.008,[.015,.227,0],[0,.229,0],[-.046,.227,.009],[-.062,.219,.014],[-.064,.21,.014]);
        const label=print(bath?"HAND SOAP":"LEMON", "#f7eac6","#194431",73);
        place(new T.CylinderGeometry(.047,.049,.043,32,1,true,-.94,1.88).scale(1,1,.82),label,0,.079,0);
        contact(0,0,0,.16,.14);
      });
    }
  });
}
function toilet(x) {
  group(x, 0, 5.495, Math.PI, () => {
    block(0, 0, 0.52, 0.844);
    contact(0, 0.005, 0.03, 1.04, 1.33);
    box(porcelain, 0, 0.516, -0.293, 0.473, 0.657, 0.21, 0.062);
    box(porcelain, 0, 0.851, -0.293, 0.496, 0.046, 0.233, 0.021);
    cyl(chrome, 0.126, 0.877, -0.31, 0.023, 0.012);
    lathe(
      porcelain,
      [
        [0, 0],
        [0.159, 0],
        [0.163, 0.02],
        [0.13, 0.061],
        [0.116, 0.182],
        [0.163, 0.233],
        [0.209, 0.351],
        [0.209, 0.396],
        [0.203, 0.401],
        [0.169, 0.401],
        [0.146, 0.312],
        [0.074, 0.243],
        [0, 0.231],
      ],
      0,
      0.006,
      0.097,
      1.35,
    );
    cyl(0x698488, 0, 0.267, 0.098, 0.084, 0.002);
    const seat = new T.TorusGeometry(0.181, 0.026, 14, 64);
    seat.scale(1, 1.34, 0.59);
    place(seat, 0x202827, 0, 0.431, 0.097, half);
    for (let s of [-1, 1])
      box(chrome, s * 0.092, 0.422, -0.151, 0.027, 0.035, 0.092, 0.008);
    box(chrome, 0.593, 0.692, 0.244, 0.079, 0.047, 0.14);
    cyl(porcelain, 0.538, 0.683, 0.244, 0.064, 0.123, half);
    box(porcelain, 0.474, 0.621, 0.244, 0.003, 0.151, 0.118);
  });
}

const tissue = new T.MeshStandardMaterial({
  color: 0xe9e5d5,
  roughness: 0.96,
  side: T.DoubleSide,
  flatShading: true,
});
function housekeeping() {
  // Recessed towel slot and the next sheet hanging from the stack.
  group(18.86, 0, 1.29, 0, () => {
    box(chrome, 0, 1.462, 0.09, 0.364, 0.495, 0.179, 0.023);
    box(blue, 0, 1.455, 0.182, 0.345, 0.455, 0.038, 0.019);
    box(dark, 0, 1.462, 0.203, 0.022, 0.195, 0.006, 0.003);
    box(dark, 0, 1.248, 0.193, 0.279, 0.027, 0.039, 0.006);
    const sheet = new T.PlaneGeometry(0.228, 0.186, 24, 16),
      p = sheet.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        t = 0.093 - p.getY(i);
      p.setXYZ(
        i,
        x,
        p.getY(i) + 0.026 * x * Math.sin(52 * x),
        0.012 * Math.sin(39 * x + 9 * t) + 0.042 * Math.sin(17 * t),
      );
    }
    sheet.computeVertexNormals();
    place(sheet, tissue, 0, 1.154, 0.218);
    block(0, 0.29, 0.4, 0.4);
    contact(0, 0.005, 0.29, 0.79, 0.78);
    lathe(
      chrome,
      [
        [0, 0.006],
        [0.159, 0.006],
        [0.198, 0.584],
        [0.195, 0.592],
        [0.181, 0.588],
        [0.17, 0.512],
        [0, 0.512],
      ],
      0,
      0,
      0.29,
    );
    cyl(dark, 0, 0.548, 0.29, 0.183, 0.043);
    place(new T.TorusGeometry(0.191, 0.012, 8, 56), dark, 0, 0.584, 0.29, half);
  });
  // A few splash marks on the shared ledge.
  const wet = new T.MeshStandardMaterial({
    color: 0xa7b8b2,
    roughness: 0.06,
    transparent: true,
    opacity: 0.46,
  });
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4;
    cyl(
      wet,
      19.5 + 0.18 * Math.cos(a),
      0.935,
      2.55 + 0.18 * Math.sin(a * 3.12),
      0.003 + 0.011 * Math.pow(Math.sin(a), 8),
      0.001,
    );
  }
  // Brush in a ceramic holder beside the open stall.
  group(16.52, 0, 5.68, 0, () => {
    contact(0, 0.005, 0, 0.31, 0.31);
    lathe(
      porcelain,
      [
        [0, 0.006],
        [0.074, 0.006],
        [0.085, 0.168],
        [0.078, 0.174],
        [0.068, 0.17],
        [0.06, 0.105],
        [0, 0.105],
      ],
      0,
      0,
      0,
    );
    cyl(dark, 0, 0.135, 0, 0.066, 0.009);
    cyl(chrome, 0.019, 0.287, 0, 0.009, 0.32, 0, -0.12);
    cyl(blue, 0.044, 0.473, 0, 0.017, 0.127, 0, -0.12);
  });
  group(18.21, 0, 3.04, 0, () => {
    cyl(chrome, 0, 0.007, 0, 0.089, 0.004);
    cyl(dark, 0, 0.01, 0, 0.072, 0.003);
    for (let j = -4; j <= 4; j++)
      box(
        chrome,
        0,
        0.012,
        j * 0.015,
        2 * Math.sqrt(0.073 ** 2 - (j * 0.015) ** 2),
        0.002,
        0.007,
      );
  });
}
export function washroom() {
  housekeeping();

  floor(17.625, 3.6, 4.62, 4.74, 0.215, [
    "#879595",
    "#9aa7a6",
    "#a5aba4",
    "#919d98",
  ]);
  const ceramic = tiles(
    4.62,
    1.52,
    0.152,
    ["#ced2c3", "#d7dace", "#c5ccbf", "#d3d9d3"],
    0.27,
  );
  for (const [x, z, r] of [
    [17.65, 5.929, Math.PI],
    [19.922, 3.605, -half],
    [15.39, 3.605, half],
  ]) {
    group(x, 0, z, r, () => {
      place(new T.PlaneGeometry(4.62, 1.52), ceramic, 0, 0.774, 0);
      box(blue, 0, 1.5, 0.008, 4.62, 0.083, 0.012);
      box(chrome, 0, 1.553, 0.01, 4.62, 0.017, 0.022);
      box(blue, 0, 0.063, 0.008, 4.62, 0.117, 0.026);
    });
  }
  for (const [x, w] of [
    [16.035, 1.29],
    [19, 1.96],
  ]) {
    const strip = ceramic.clone();
    strip.map = ceramic.map.clone();
    strip.map.repeat.x = w / (0.152 * 8);
    strip.bumpMap = strip.roughnessMap = ceramic.bumpMap.clone();
    strip.bumpMap.repeat.copy(strip.map.repeat);
    place(new T.PlaneGeometry(w, 1.52), strip, x, 0.774, 1.283);
    box(blue, x, 1.5, 1.292, w, 0.083, 0.012);
    box(chrome, x, 1.553, 1.295, w, 0.017, 0.022);
  }
  for (let i = 0; i < 3; i++) {
    const x = 16.09 + i * 1.29;
    toilet(x);
    for (const dx of [-0.54, 0.54]) {
      box(blue, x + dx, 1.087, 3.867, 0.21, 1.85, 0.044, 0.006);
      block(x + dx, 3.867, 0.21, 0.05);
    }
    // One door ajar and two closed stalls.
    group(x - 0.435, 0, 3.861, i === 0 ? -1.38 : 0, () => {
      box(blue, 0.431, 1.08, 0, 0.859, 1.757, 0.036, 0.008);
      box(chrome,.798,1.12,.025,.102,.056,.011,.003);
      box(dark,.812,1.12,.035,.095,.013,.012,.002);
      for(const h of [.48,1.54]) {
        box(chrome,.033,h,-.02,.067,.071,.006,.003);
        for(const y of [h-.022,h+.022]) cyl(dark,.05,y,-.024,.004,.004,half);
      }
      block(0.431, 0, 0.859, 0.04);
      for (let h of [0.48, 1.54]) cyl(chrome, 0.006, h, -0.024, 0.016, 0.115);
      cyl(chrome, 0.782, 1.12, -0.029, 0.041, 0.028, half);
      box(chrome, 0.738, 1.12, -0.053, 0.117, 0.021, 0.018, 0.006);
    });
  }
  for (let i = 0; i < 4; i++) {
    let x = 15.445 + i * 1.29;
    box(blue, x, 1.083, 4.9, 0.034, 1.85, 2.06, 0.006);
    box(chrome, x, 1.054, 3.853, 0.055, 2.09, 0.064, 0.004);
    box(chrome, x, 0.048, 3.853, 0.112, 0.084, 0.105, 0.006);
    block(x, 4.895, 0.049, 2.13);
  }
  box(chrome, 17.38, 2.06, 3.87, 3.94, 0.08, 0.063, 0.005);
  group(19.582, 0, 2.551, -half, () => {
    block(0, 0, 2, 0.693);
    for (let x of [-0.5, 0.5]) sink(x, true);
    box(chrome, 0, 1.692, -0.29, 1.993, 1.066, 0.054, 0.013);
  });
  const mirror = new Reflector(new T.PlaneGeometry(1.94, 1.02), {
    textureWidth: 768,
    textureHeight: 480,
    color: 0x797e80,
    multisample: 0,
    clipBias: 0.001,
  });
  mirror.position.set(19.841, 1.692, 2.551);
  mirror.rotation.y = -half;
  mirror.layers.set(1);
  mirror.camera.layers.enable(4);

  mirror.visible = false;
  mirror.userData.restroom = true;
  scene.add(mirror);
  const residue=texture(768,404,(c,w,h)=>{
    for(let i=0;i<135;i++){
      const x=(i*721)%w, y=h-95*Math.sin(137*i)**4;
      c.strokeStyle="#cdcaba13"; c.beginPath();c.arc(x,y,1+i%3,0,4.2);c.stroke();
    }
    for(let i=0;i<5;i++){
      c.strokeStyle="#eedfc706";c.beginPath();c.arc(310,550,292+i*3,3.8,5.6);c.stroke();
    }
  });
  place(new T.PlaneGeometry(1.94,1.02),new T.MeshStandardMaterial({map:residue,transparent:true,depthWrite:false,roughness:.46}),19.84,1.692,2.551,0,-half);
  group(15.531, 0, 2.44, half, () => {
    box(porcelain, 0, 1.193, 0, 0.364, 0.474, 0.294, 0.056);
    box(dark, 0, 1.063, 0.15, 0.248, 0.055, 0.02, 0.008);
    place(
      new T.PlaneGeometry(0.193, 0.047),
      print("HAND DRYER", "#dcded6", "#374548", 49),
      0,
      1.276,
      0.15,
    );
    block(0, 0, 0.36, 0.33);
  });
}
function diningChair(x, z, a) {
  group(x, 0, z, a, () => {
    contact(0, 0.005, 0, 0.88, 0.86);
    block(0, 0, 0.45, 0.44);
    box(blue, 0, 0.46, 0, 0.452, 0.083, 0.439, 0.039);
    box(blue, 0, 0.814, -0.197, 0.446, 0.293, 0.074, 0.035, -0.132);
    for (let s of [-1, 1]) {
      cord(
        chrome,
        0.014,
        [0.19 * s, 0.022, 0.192],
        [0.19 * s, 0.411, 0.159],
        [0.19 * s, 0.415, -0.167],
        [0.19 * s, 0.022, -0.195],
      );
      cord(
        chrome,
        0.014,
        [0.18 * s, 0.411, -0.171],
        [0.18 * s, 0.611, -0.172],
        [0.18 * s, 0.854, -0.228],
      );
    }
  });
}
export function kitchen() {
  // Framed print on the kitchen's entrance wall, facing into the room.
  group(10.36, 1.86, 1.295, 0, () => {
    box(0x514638, 0, 0, 0, 0.96, 0.66, 0.035, 0.008);
    box(0xe4ddca, 0, 0, 0.021, 0.88, 0.58, 0.009);
    for(const side of [-1,1]){
      box(oak,side*.457,0,.019,.042,.657,.022,.005);
      box(oak,0,side*.308,.019,.875,.041,.022,.005);
    }
    const art = texture(1200, 790, (c) => {
      c.fillStyle = "#eee9dc"; c.fillRect(0, 0, 1200, 790);
      c.fillStyle = "#363832"; c.textAlign = "center"; c.font = "italic 66px Georgia";
      ["One does not become enlightened", "by imagining figures of light,", "but by making the darkness", "conscious."].forEach((line, i) => c.fillText(line, 600, 205 + i * 100, 1100));
      c.fillRect(509,574,182,2); c.font = "42px Georgia"; c.fillText("— Carl Gustav Jung", 600, 665);
    });
    place(new T.PlaneGeometry(0.82, 0.54), new T.MeshStandardMaterial({ map: art, roughness: 0.27 }), 0, 0, 0.028);
  });
  floor(12.25, 3.6, 6.06, 4.75, 0.385, [
    "#b7b2a1",
    "#bfb9a6",
    "#b0af9e",
    "#b8b2a1",
  ]);
  group(14.86, 0, 3.23, -half, () => {
    block(0, 0, 2, 0.69);
    sink(-0.5, false);
    box(blue, 0.5, 0.443, 0, 0.99, 0.871, 0.643, 0.009);
    box(cream, 0.5, 0.904, 0, 1, 0.069, 0.695, 0.009);
    for (let s of [-1, 1])
      box(blue, 0.5 + s * 0.246, 0.448, 0.332, 0.483, 0.787, 0.039, 0.006);
    box(blue,.488,.948,-.024,.67,.021,.394,.009);
    for(const z of [-.21,.161]){
      box(chrome,.488,.962,z,.67,.016,.012,.005);
      box(chrome,.488,1.013,z,.66,.008,.008,.003);
      for(const x of [.164,.81]) box(chrome,x,.986,z,.009,.073,.009,.004);
    }
    for (let j = 0; j < 8; j++) {
      const x = 0.22 + j * 0.077;
      cord(
        chrome,
        0.005,
        [x, 0.945, -0.166],
        [x, 1.076, -0.155],
        [x, 1.085, 0.095],
        [x, 0.945, 0.121],
      );
      if (j < 5) {
        const profile=[[0,0],[.056,0],[.057,-.004],[.062,-.004],[.065,0],[.084,.005],
          [.11,.018],[.129,.025],[.134,.028],[.135,.031],[.133,.033],[.124,.032],
          [.107,.026],[.08,.012],[.064,.008],[0,.008]];
        const dish=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64);
        place(dish,porcelain,x+.052,1.096,-.02,0,0,half-.075);
        place(new T.TorusGeometry(.124,.0016,8,64),blue,x+.020,1.098,-.02,0,-half,.0);
      }
    }
  });
  group(14.545, 0, 5.414, Math.PI, () => {
    block(0, 0, 0.876, 0.87);
    box(dark, 0, 0.056, 0, 0.794, 0.111, 0.735);
    box(cream, 0, 0.992, -0.03, 0.86, 1.838, 0.764, 0.039);
    for (const [y, h] of [
      [0.756, 1.318],
      [1.672, 0.475],
    ]) {
      box(dark, 0, y, 0.357, 0.835, h, 0.055, 0.018);
      box(porcelain, 0, y, 0.416, 0.85, h - 0.018, 0.094, 0.035);
      const cy = y < 1 ? 1.121 : 1.635;
      cord(
        chrome,
        0.018,
        [0.33, cy - 0.153, 0.45],
        [0.33, cy - 0.138, 0.511],
        [0.33, cy + 0.144, 0.511],
        [0.33, cy + 0.162, 0.45],
      );
    }
    for(let i=0;i<15;i++) box(0x636463,-.34+i*.048,.059,.37,.028,.052,.008);
    for(const y of [.119,1.423,1.891]){
      box(chrome,-.396,y,.444,.051,.035,.042,.005);
      cyl(chrome,-.409,y,.465,.009,.05);
    }
    place(new T.PlaneGeometry(.123,.023),print("AVALON","#d5d2c4","#474a43",62),.208,1.827,.464);
    pinned(-0.128, 1.186, 0.469, 9, 0.068, 0.181);
    pinned(0.111, 0.906, 0.469, 8, -0.157, 0.159);
    for (let i = 0; i < 3; i++)
      cyl(
        [0x832326, 0x3e5a89, 0xe2a63b][i],
        -0.221 + i * 0.186,
        1.727,
        0.469,
        0.023,
        0.016,
        half,
      );
  });
  group(11.13, 0, 3.072, 0, () => {
    block(0, 0, 1.74, 0.91);
    box(oak, 0, 0.769, 0, 1.74, 0.069, 0.916, 0.029);
    box(cream, 0, 0.807, 0, 1.724, 0.012, 0.904, 0.006);
    for (let s of [-1, 1]) {
      cyl(chrome, s * 0.566, 0.387, 0, 0.046, 0.754);
      box(dark, s * 0.566, 0.042, 0, 0.129, 0.072, 0.72, 0.034);
    }
    papers(0.472, 0.814, 0.037, 1);
    mug(-0.414, 0.814, -0.177, 1);
    mug(0.086, 0.814, 0.25, 2);
    box(blue, -0.092, 0.913, -0.113, 0.204, 0.19, 0.102, 0.017);
    box(
      porcelain,
      -0.092,
      1.031,
      -0.113,
      0.163,
      0.077,
      0.009,
      0,
      0,
      0.1,
      0.152,
    );
  });
  diningChair(10.66, 2.284, 0.11);
  diningChair(11.56, 2.208, -0.21);
  diningChair(10.67, 3.911, Math.PI + 0.27);
  diningChair(11.55, 3.844, Math.PI - 0.085);
}
