import { shift } from "./records.js";
import { cooler } from "./cooler.js";
import { casing } from "./profiles.js";
import * as T from "three";
import {
  box,
  dynamicPivot,
  place,
  block,
  group,
  cyl,
  cord,
  contact,
  surface,
  texture,
  print,
  rand,
} from "./geometry.js";
import { oak, black, cream, papers } from "./props.js";

const aluminum = 0x9b9b93;
import { carton } from "./cartons.js";
import { notices } from "./paperwork.js";
function copier() {
  const railGrey=0x5c5b54;
  block(0, 0, 0.94, 0.8);
  contact(0, 0, 0, 1.76, 1.48);
  box(0x474744, 0, 0.105, 0, 0.66, 0.17, 0.58, 0.024);
  box(cream, 0, 0.52, 0, 0.76, 0.76, 0.67, 0.028);
  for (let i = 0; i < 3; i++) {
    let y = 0.225 + i * 0.144;
    box(0xc5c1b4, 0, y, 0.344, 0.713, 0.136, 0.022, 0.006);
    box(black, 0.11, y, 0.356, 0.173, 0.038, 0.007);
    box(aluminum, 0.11, y + 0.014, 0.366, 0.176, 0.017, 0.024);
  }
  box(black, 0, 0.739, 0.331, 0.651, 0.133, 0.066, 0.015);
  box(cream, 0, 0.704, 0.371, 0.36, 0.016, 0.183);
  box(0xb0ada3, 0, 0.92, 0, 0.78, 0.109, 0.75, 0.023);
  box(black, 0, 0.983, 0, 0.76, 0.018, 0.69);
  box(cream, 0, 1.035, -0.036, 0.76, 0.102, 0.626, 0.021);
  box(0xc3bfae, -0.22, 1.124, -0.03, 0.285, 0.136, 0.497, 0.023);
  box(black, -0.058, 1.161, -0.03, 0.047, 0.048, 0.384);
  box(cream, 0.107, 1.165, -0.03, 0.31, 0.016, 0.437, 0.006, 0, 0, 0.09);
  box(0x505350, 0.063, 0.952, 0.398, 0.58, 0.081, 0.153, 0.015, 0.32);
  const lcd=print("READY      01","#778d71","#1e3021",65);
  lcd.emissiveMap=lcd.map;
  lcd.emissive.setHex(0x8caa80);
  place(new T.PlaneGeometry(.197,.058),lcd,-.082,.998,.405,-Math.PI/2+.32);
  for(let i=0;i<3;i++){
    const y=.225+i*.144;
    box(railGrey,-.205,y,.357,.141,.04,.005,.002);
    place(new T.PlaneGeometry(.129,.032),print((i+1)+"   LETTER","#ebe5d3","#363730",52),-.205,y,.361);
    box(black,.303,y,.358,.013,.072,.004);
    box(cream,.303,y-.017,.361,.008,.031,.003);
  }
  for(const s of [-1,1]){
    box(railGrey,s*.272,1.02,-.344,.087,.085,.055,.006);
    box(railGrey,s*.17,.715,.414,.008,.028,.115,.002);
    for(let i=0;i<14;i++) box(railGrey,s*.381,.265+i*.014,-.165,.003,.006,.178);
    box(railGrey,s*.381,.628,0,.003,.005,.65);
    box(black,s*.29,.036,.222,.064,.071,.061,.012);
  }
  for(let i=0;i<4;i++) box(0xebe8de,.006*i,.714+i*.001,.419,.27,.001,.192,0,0,.014*i);
  for(let i=0;i<4;i++) box(railGrey,.068+i*.052,1.177+i*.0047,-.03,.005,.008,.397,.002);
  for(let i=0;i<8;i++) box(railGrey,-.298+i*.019,1.193,-.043,.008,.003,.237);
  cyl(0xab5237,.231,1,.41,.014,.014,.32);
  box(cream,-.72,.24,-.39,.14,.12,.021,.004);
  cord(railGrey,.004,[-.22,.55,-.33],[-.43,.34,-.374],[-.56,.125,-.35],[-.676,.23,-.387]);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      box(
        aluminum,
        0.08 + i * 0.039,
        1.014 - j * 0.01,
        0.366 + j * 0.028,
        0.028,
        0.014,
        0.02,
        0.004,
        0.32,
      );
  cyl(0x05917f, 0.282, 1, 0.409, 0.034, 0.014, 0.32);
  for (let i = 0; i < 9; i++)
    box(black, -0.381, 0.59 + i * 0.018, 0, 0.005, 0.006, 0.32);
  cord(
    black,
    0.005,
    [-0.3, 0.15, -0.24],
    [-0.54, 0.02, -0.16],
    [-0.69, 0.019, -0.28],
    [-0.72, 0.24, -0.39],
  );
}
function clock() {
  cyl(black, 0, 0, 0, 0.214, 0.069, Math.PI / 2);
  cyl(cream, 0, 0, 0.037, 0.199, 0.01, Math.PI / 2);
  const face = new T.MeshStandardMaterial({
    roughness: 0.48,
    map: texture(512, 512, (c) => {
      c.fillStyle = "#e9e4d6";
      c.fillRect(0, 0, 512, 512);
      c.fillStyle = "#242722";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 44px Arial";
      for (let i = 1; i <= 12; i++)
        c.fillText(
          i,
          256 + 168 * Math.sin((Math.PI * i) / 6),
          256 - 168 * Math.cos((Math.PI * i) / 6),
        );
      c.font = "13px Arial";
      c.fillText("Q U A R T Z", 256, 341);
      c.font = "bold 16px Georgia";
      c.fillText("STERLING", 256, 172);
    }),
  });
  place(new T.CircleGeometry(0.196, 84), face, 0, 0, 0.043);
  place(new T.TorusGeometry(0.204, 0.009, 12, 80), 0x413e39, 0, 0, 0.041);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    box(
      black,
      0.182 * Math.sin(a),
      0.18 * Math.cos(a),
      0.045,
      0.005,
      i % 5 ? 0.011 : 0.031,
      0.003,
      0,
      0,
      0,
      -a,
    );
  }
  const pivot = dynamicPivot(0, 0, 0.051);
  const handMaterial = new T.MeshStandardMaterial({ color: 0x242722, roughness: 0.65 });
  const hands = [[0.112, 0.014], [0.164, 0.009]].map(([length, width]) => {
    const hand = new T.Group();
    const mesh = new T.Mesh(new T.BoxGeometry(width, length, 0.003), handMaterial);
    mesh.position.y = length * 0.43;
    hand.add(mesh);
    pivot.add(hand);
    return hand;
  });
  function updateHands() {
    const [hour, minute] = shift.time.slice(11).split(":").map(Number);
    hands[0].rotation.z = -(hour % 12 + minute / 60) * Math.PI / 6;
    hands[1].rotation.z = -minute * Math.PI / 30;
  }
  updateHands();
  shift.subscribe(updateHands);
  cyl(black, 0, 0, 0.056, 0.013, 0.012, Math.PI / 2);
}
function board() {
  const map = texture(1536, 580, (c, w, h) => {
    c.fillStyle = "#deded2";
    c.fillRect(0, 0, w, h);
    // Chisel-tip marker traces with small changes to pressure and baseline.
    c.lineJoin = "round";
    c.lineCap = "round";
    let seed = 873;
    const jitter = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
    function stroke(points, ink, width = 4) {
      c.strokeStyle = ink;
      c.lineWidth = width + jitter();
      c.beginPath();
      for (let j = 0; j < points.length; j++) {
        const [x, y] = points[j];
        if (!j) {
          c.moveTo(x, y);
          continue;
        }
        const [u, v] = points[j - 1];
        c.quadraticCurveTo(
          (x + u) * 0.5 + jitter() * 8,
          (y + v) * 0.5 + jitter() * 9,
          x + jitter() * 4,
          y + jitter() * 3,
        );
      }
      c.stroke();
    }
    function marker(text, x, y, size, ink) {
      c.font = size + 'px "Segoe Print", cursive';
      for (const char of text) {
        c.save();
        c.translate(x, y + 3 * jitter() + Math.sin(x * 0.021) * 2);
        c.rotate(0.084 * jitter());
        c.transform(
          0.9 + 0.16 * jitter(),
          0,
          -0.12 + 0.05 * jitter(),
          1 + 0.12 * jitter(),
          0,
          0,
        );
        c.fillStyle = ink;
        c.globalAlpha = 0.83 + 0.19 * jitter();
        c.fillText(char, 0, 0);
        c.restore();
        x += c.measureText(char).width * 0.87 + 1 + jitter();
      }
    }
    const navy = "#203e6b",
      red = "#ab382c",
      green = "#144b40";
    const charcoal="#273033";
    marker("RECORDS REVIEW PROCEDURE",396,71,48,navy);
    stroke([[391,84],[799,82],[1148,85]],navy,3);
    const arrow=(x,y,u,v)=>{
      stroke([[x,y],[(x+u)/2+3*jitter(),(y+v)/2],[u,v]],navy,4);
      stroke([[u-11,v-11],[u,v],[u+10,v-12]],navy,4);
    };
    marker("Assigned case",624,141,42,charcoal);
    arrow(755,153,756,184);
    marker("Check original documentation",465,227,41,charcoal);
    arrow(755,238,755,268);
    marker("Compare electronic record",498,308,41,charcoal);
    stroke([[755,321],[755,343]],navy);
    stroke([[353,346],[756,343],[1150,347]],navy);
    for(const x of [353,1150]) arrow(x,346,x,377);
    marker("Consistent documentation",102,420,39,charcoal);
    marker("Outstanding concerns",945,420,39,charcoal);
    for(const x of [353,1150]) arrow(x,429,x,454);
    marker("APPROVE",247,498,44,green);
    marker("RETURN FOR REVIEW",923,498,44,red);
    marker("Check supporting evidence.",117,554,32,navy);
    marker("Record reason for return.",947,554,32,navy);
    for (let i = 0; i < 130; i++) {
      c.strokeStyle = "#6b574307";
      c.beginPath();
      c.ellipse(rand() * w, rand() * h, 141, 29, rand(), 0, 6.28);
      c.stroke();
    }
  });
  box(aluminum, -5, 1.67, -5.89, 3.54, 1.34, 0.07, 0.019);
  box(
    new T.MeshStandardMaterial({ map, roughness: 0.29 }),
    -5,
    1.67,
    -5.85,
    3.48,
    1.28,
    0.013,
  );
  box(aluminum, -5, 1, -5.804, 3.54, 0.024, 0.15);
  box(black,-4.26,1.036,-5.785,.17,.047,.072,.009);
  box(0x736f66,-4.26,1.013,-5.785,.164,.009,.071);
  for(const x of [-6.72,-3.28]) for(const y of [1.035,2.305])
    cyl(black,x,y,-5.852,.007,.006,Math.PI/2);
  for (let i = 0; i < 3; i++)
    cyl(
      [0x19395a, 0x762316, black][i],
      -5 + 0.16 * i,
      1.025,
      -5.77,
      0.013,
      0.14,
      0,
      Math.PI / 2,
    );
}
const cork = surface(0xdcd3c9, "cork");
function noticeboard(breakRoom = false) {
  box(oak, 0, 1.64, 0, 2.1, 1.17, 0.071);
  box(cork, 0, 1.64, 0.041, 2.04, 1.1, 0.02);
  notices(breakRoom);
}
export function details() {
  board();
  group(0, 0, 5.91, Math.PI, () => {
    box(0x372c25, 0, 1.128, 0, 1.29, 2.256, 0.14);
    box(oak, 0, 1.094, 0.076, 1.15, 2.188, 0.036);
    box(aluminum, 0, 0.154, 0.096, 1.14, 0.28, 0.009);
    box(
      print("MERIDIAN     /     7", "#263d42", "#e6e3d6", 47),
      0,
      1.57,
      0.108,
      0.54,
      0.135,
      0.021,
    );
    box(aluminum, 0.467, 1, 0.117, 0.081, 0.24, 0.046, 0.006);
    casing();
    box(black, 0, 2.49, 0.082, 0.48, 0.201, 0.155, 0.01);
    box(aluminum,0,2.49,.045,.505,.215,.055,.009);
    for(const x of [-.23,.23]) cyl(aluminum,x,2.49,.16,.005,.006,Math.PI/2);
    const exit = print("E X I T", "#187447", "#f2fff4", 91);
    exit.emissiveMap = exit.map;
    exit.emissive.set(0xc5ffd4);
    exit.emissiveIntensity = 0.8;
    place(new T.PlaneGeometry(.445,.178),exit,0,2.49,.161);
    group(2.76, 0, 0, 0, noticeboard);
    group(-1.59, 2.06, 0, 0, clock);
    group(-1.69, 0, 0.432, 0, copier);
  });
  group(13.44, 0, -2.37, Math.PI / 2, () => {
    block(0, 0, 1.42, 0.58);
    box(oak, 0, 0.732, 0, 1.43, 0.045, 0.58, 0.008);
    for (let x of [-0.65, 0.65]) box(black, x, 0.35, 0, 0.042, 0.7, 0.51);
    carton(-0.351, 0.756, 0, 0.08, true);
    papers(0.277, 0.755, 0.017, 6);
    carton(0.26, 0, 0.065, 0.113);
    carton(-0.225, 0, 0.048, 0);
    box(
      print("RECORDS   •   1998 – 2004", "#273c3e", "#ffffea", 30),
      0,
      1.68,
      -0.359,
      1.04,
      0.26,
      0.02,
    );
  });
  group(15.08, 0, -5, 0, () => {
    for (let i = 0; i < 4; i++)
      carton(-1.47 + i * 0.82, 1.7, -0.5, rand() * 0.225);
  });
  group(15.19, 0, 2.61, -Math.PI / 2, () => noticeboard(true));
  group(2.18, 2.08, -5.91, 0, clock);
  group(8.89, 0, 1.87, -Math.PI / 2, cooler);
}
