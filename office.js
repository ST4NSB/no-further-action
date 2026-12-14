import { power, roomShader } from "./circuits.js";
import * as T from "three";
import { drip, coffeeTin, microwave } from "./appliances.js";
import { eastWing, executiveSuite } from "./rooms.js";
import { blind, jamb, partitionEnd } from "./profiles.js";
import { conference, kitchenette } from "./dressing.js";
import { wear } from "./wear.js";
import { installSwitch } from "./switch.js";
import { MICHAEL_DESK } from "./workstations.js";
import { palm } from "./models.js";
import { skyline, partitionGlass } from "./windows.js";
import { details } from "./details.js";
import {
  aged,
  rand,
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
  batch,
} from "./geometry.js";
import { desk, chair, mug, papers, oak, black, cream } from "./props.js";

const wall = surface(14734777, "paint", 4);
const rail = 5986129;
const trim = 11184026;
const tubes = glow(14745581, 3.8);
tubes.onBeforeCompile = (shader) => {
  shader.uniforms.circuits = { value: power };
  shader.vertexShader =
    "varying vec3 fixture;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\nfixture=position;",
    );
  shader.fragmentShader =
    roomShader +
    "varying vec3 fixture;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 vec2 bay=floor(fixture.xz/vec2(4.,3.));
 vec2 p=fixture.xz-bay*vec2(4.,3.)-vec2(2.,1.5);
 if(abs(fixture.z)<.2) p=vec2(fixture.x-(fixture.x<14.?12.:16.9),fixture.z);
 float row=floor(p.y/.173+.5);
 float r=fract(sin(dot(bay,vec2(42.89,12.41))+row)*642.3);
 vec3 tint=(bay.x==1.||(bay.x>1.&&bay.x<4.&&bay.y>=0.))?vec3(1.,.91,.78):vec3(.95,1.,.98);
 float tube=1.-smoothstep(.007,.062,abs(p.y-row*.173));
 float ends=1.-smoothstep(.42,.563,abs(p.x));
 diffuseColor.rgb*=mix(.00035,1.,roomPower(fixture.xz))*tint*(.61+.45*r)*(.32+tube*1.14)*(.31+.69*ends);
 `,
    );
};
const tile = surface(14998986, "tile");
function shell() {
  wall.userData.worn = true;
  wear();
  place(
    new T.PlaneGeometry(16, 12),
    surface(6055016, "rug", 8),
    0,
    0,
    0,
    -Math.PI / 2,
  );
  place(
    new T.PlaneGeometry(12, 12),
    surface(6055016, "rug", 6),
    14,
    0,
    0,
    -Math.PI / 2,
  );
  box(5328712, 6, 3.04, 0, 28, 0.07, 12);
  for (let i = 0; i < 28; i++)
    for (let j = 0; j < 20; j++) {
      let x = i - 7.5,
        z = j * 0.6 - 5.7;
      box(tile, x, 3, z, 0.986, 0.022, 0.587);
    }
  // Exposed T-bar flanges sit just below the acoustical panels.
  for(let i=0;i<=28;i++) box(trim,i-8,2.988,0,.019,.006,12);
  for(let j=0;j<=20;j++) box(trim,6,2.989,j*.6-6,28,.006,.019);
  for (const x of [12, 16.9]) {
    box(rail, x, 2.95, 0, 0.94, 0.068, 0.25, 0.01);
    box(tubes, x, 2.908, 0, 0.9, 0.023, 0.2, 9e-3);
    for (let s of [-1, 1])
      box(trim, x + s * 0.441, 2.9, 0, 0.024, 0.03, 0.21, 5e-3);
  }
  for (let x of [-6, -2, 2, 6, 10, 14, 18])
    for (let z of [-4.5, -1.5, 1.5, 4.5]) {
      let on = !(
        (x === 2 && z > 0) ||
        (x === -6 && z === 1.5) ||
        (x === -2 && z === -1.5)
      );
      box(rail, x, 2.966, z, 1.22, 0.06, 0.58, 7e-3);
      for (let s of [-1, 1]) {
        box(trim, x, 2.921, z + s * 0.277, 1.214, 0.035, 0.021, 5e-3);
        box(trim, x + s * 0.59, 2.921, z, 0.039, 0.038, 0.55, 5e-3);
        for (let t of [-1, 1])
          cyl(rail, x + s * 0.59, 2.901, z + t * 0.225, 6e-3, 3e-3);
      }
      box(6645857, x, 2.93, z, 1.18, 0.015, 0.54);
      for (let row of [-1, 0, 1])
        box(
          on ? tubes : 7565412,
          x,
          2.916,
          z + row * 0.173,
          1.133,
          0.018,
          0.128,
          8e-3,
        );
      for (let i = -5; i <= 5; i++)
        box(trim, x + i * 0.102, 2.903, z, 6e-3, 0.032, 0.52);
      for (let i of [-1, 1])
        box(trim, x, 2.901, z + i * 0.09, 1.16, 0.029, 8e-3);
      box(rail, x + 1, 2.978, z - 0.6, 0.54, 0.035, 0.39);
      for (let i = -7; i <= 7; i++)
        box(trim, x + 1, 2.955, z - 0.6 + i * 0.024, 0.52, 0.02, 0.012);
    }
  for (let a of [0, Math.PI, -Math.PI / 2]) {
    let side = a < 0;
    group(side ? 20 : 6, 0, side ? 0 : a ? 6 : -6, a, () => {
      box(wall, 0, 1.5, 0, side ? 12 : 28, 3, 0.12);
      box(trim,0,2.968,.068,side?12:28,.038,.023);
      if(!a || side) box(rail,0,.052,.065,side?12:28,.104,.018);
    });
  }
  group(-8, 0, 0, Math.PI / 2, () => {
    box(wall, 0, 0.37, 0, 12, 0.74, 0.18);
    box(wall, 0, 2.87, 0, 12, 0.26, 0.18);
    box(cream, 0, 0.75, 0.065, 12, 0.052, 0.32, 9e-3);
    box(rail, 0, 0.716, 0.182, 12, 0.016, 0.042, 5e-3);
    for (let i = -5; i <= 5; i += 2) {
      box(2631973, i, 0.784, 0.013, 1.9, 0.018, 0.022, 5e-3);
      box(trim, i, 0.792, 0.049, 1.91, 0.039, 0.037, 5e-3);
      box(rail, i, 0.735, 0.224, 1.98, 4e-3, 4e-3, 2e-3);
    }
    for (let i = -6; i <= 6; i += 2) {
      box(rail, i, 1.75, 0, 0.088, 2, 0.19, 6e-3);
      jamb(i, 1.75, 0.11, 1.95);
      if (i === 6) break;
      let count = [18, 13, 28, 8, 23, 17][(i + 6) / 2];
      box(trim, i + 1, 2.72, 0.1, 1.99, 0.09, 0.13);
      for (let j = 0; j < count; j++)
        blind(
          i + 1,
          2.65 - j * 0.061,
          0.11,
          1.91,
          0.056,
          -0.19 + 0.093 * Math.sin(i + 1.48) + 0.011 * Math.cos(j * 2.7),
        );
      box(trim, i + 1, 2.65 - count * 0.061, 0.11, 1.97, 0.024, 0.062);
      for (let k of [0.2, 1.8])
        cyl(
          trim,
          i + k,
          2.67 - count * 0.0305,
          0.11,
          4e-3,
          count * 0.061 + 0.06,
        );
    }
  });
  skyline();
  partitionEnd();
  for (let x of [-8, 20]) block(x, 0, 0.24, 12);
  for (let z of [-6, 6]) block(6, z, 28, 0.24);
}
function frontage(x, w, name) {
  group(x, 0, -2.65, 0, () => {
    let span = w - 1.22;
    box(wall, 0, 2.7, 0, w, 0.6, 0.13);
    for (let y of [0.09, 2.37, 1.01]) box(rail, -0.61, y, 0, span, 0.075, 0.09);
    block(-0.61, 0, span, 0.12);
    for (let i = 0; i <= 3; i++) jamb(-w / 2 + (i * span) / 3, 1.2, 0, 2.4);
    for (let j = 0; j < 12; j++)
      blind(-0.61, 2.28 - j * 0.055, 0.083, span - 0.02, 0.046, 0.45);
    box(rail, -0.61, 2.33, 0.078, span, 0.043, 0.073, 5e-3);
    box(trim, -0.61, 1.624, 0.083, span, 0.019, 0.046, 4e-3);
    for (let t of [0.09, 0.34, 0.66, 0.91])
      cyl(trim, -w / 2 + span * t, 1.978, 0.083, 2e-3, 0.713);
    const cx = span / 3 - 0.61;
    const plaque = print(name, "#142c32", "#fff9e2", 46);
    plaque.emissiveMap = plaque.map;
    plaque.emissive.setScalar(0.095);
    box(12038040, cx, 1.485, 0.023, 0.752, 0.198, 0.027, 6e-3);
    place(new T.PlaneGeometry(0.736, 0.184), plaque, cx, 1.485, 0.037);
    for (const dx of [-0.347, 0.347])
      cyl(9801079, cx + dx, 1.485, 0.038, 7e-3, 4e-3, Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      let mid = -w / 2 + ((i + 0.5) * span) / 3;
      for (let dy of [0.154, 0.968, 1.057, 2.319])
        box(2303268, mid, dy, 0.021, span / 3 - 0.052, 0.013, 0.028);
      for (let dx of [-1, 1])
        box(
          2500133,
          mid + dx * (span / 6 - 0.038),
          1.2,
          0.021,
          0.014,
          2.29,
          0.025,
        );
    }
  });
}
const laminate = aged(13482656, 0.47, 0.86);
function breakRoom() {
  group(11.9, 0, 5.46, Math.PI, () => {
    block(0, 0, 4, 0.9);
    box(oak, 0, 0.504, -0.015, 3.9, 0.85, 0.725, 4e-3);
    box(cream, 0, 0.94, 0, 4, 0.06, 0.79, 0.015);
    box(oak, 0, 2.1, -0.198, 3.862, 0.827, 0.545, 9e-3);
    box(4274994, 0, 0.043, 0, 3.86, 0.079, 0.692, 5e-3);
    for (let i = -3; i <= 3; i++) {
      let x = i * 0.55;
      for (let y of [0.48, 2.1]) {
        const top = y > 1,
          z = top ? 0.109 : 0.389,
          u = top ? y - 0.235 : y + 0.213;
        box(laminate, x, y, z - 0.019, 0.542, 0.803, 0.038, 7e-3);
        for (let s of [-1, 1]) {
          box(oak, x, y + 0.392 * s, z, 0.54, 0.021, 0.022, 8e-3);
          box(oak, x + 0.266 * s, y, z - 4e-3, 0.01, 0.77, 0.013, 4e-3);
          box(13216907, x, y + 0.376 * s, z, 0.522, 5e-3, 6e-3, 2e-3);
        }
        let hand = x + (i % 2 === 0 ? -0.2 : 0.2);
        for (let d of [-1, 1])
          cyl(rail, hand, u + 0.069 * d, z + 4e-3, 0.014, 9e-3, Math.PI / 2);
        cord(
          rail,
          9e-3,
          [hand, u - 0.069, z],
          [hand, u - 0.066, z + 0.032],
          [hand, u - 0.052, z + 0.049],
          [hand, u + 0.052, z + 0.049],
          [hand, u + 0.066, z + 0.032],
          [hand, u + 0.069, z],
        );
      }
    }
    const enamel = new T.MeshStandardMaterial({
      color: 2630688,
      metalness: 0.34,
      roughness: 0.18,
    });
    const clock = print("0 : 0 0", "#09150f", "#73f175", 93);
    clock.emissiveMap = clock.map;
    clock.emissive.set(10944442);
    clock.emissiveIntensity = 0.9;
    box(cream, 0, 1.03, -0.35, 4, 0.13, 0.06);
    for (let x of [-1.4, 0.47]) {
      box(cream, x, 1.21, -0.462, 0.113, 0.148, 0.023, 5e-3);
      for (let y of [1.18, 1.24]) {
        cyl(trim, x, y, -0.447, 0.026, 8e-3, Math.PI / 2);
        for (let j of [-1, 1])
          box(black, x + j * 9e-3, y, -0.441, 5e-3, 0.014, 6e-3);
      }
      cyl(black, x, 1.18, -0.422, 0.021, 0.045, Math.PI / 2);
      cord(
        black,
        5e-3,
        [x, 1.18, -0.428],
        [x, 1.138, -0.35],
        [x + 0.015, 1.103, -0.3],
        [x + 0.025, 1.02, -0.272],
        [x + 0.178, 0.979, -0.213],
        [x + 0.423, 1, -0.12],
      );
    }
    box(rail,0,.942,.395,3.98,.006,.004);
    box(trim,0,1.691,.062,3.85,.024,.028,.004);
    for(let i=-3;i<=3;i++) for(const y of [.22,.74,1.85,2.34]){
      const x=i*.55+(i%2===0?.261:-.261);
      cyl(rail,x,y,y>1?.119:.399,.006,.058);
    }
    drip(clock);
    coffeeTin();
    contact(1, 0.97, 0, 1.21, 0.77);
    kitchenette();
    box(11049856, 0.124, 1.023, 0.01, 0.27, 0.11, 0.152, 9e-3);
    box(
      print("NAPKINS", "#c4ac88", "#473529", 69),
      0.124,
      1.024,
      0.089,
      0.211,
      0.064,
      5e-3,
    );
    box(cream, 0.124, 1.101, 0.01, 0.125, 0.076, 8e-3, 0, 0.11, 0, 0.17);
    for (let i = 0; i < 3; i++) group(-.6 + i*.19,.97,.18,[.45,-.92,2.4][i],()=>mug(0,0,0,i));
    box(trim, 0.99, 1.16, 0, 0.65, 0.38, 0.42, 0.02);
    box(black, 0.93, 1.16, 0.22, 0.46, 0.29, 0.02, 0.01);
    microwave();
    box(clock, 1.238, 1.279, 0.234, 0.125, 0.048, 9e-3);
    for (let i = 0; i < 2; i++) {
      cyl(rail, 1.23, 1.06 + i * 0.104, 0.23, 0.039, 0.03, Math.PI / 2);
      box(cream, 1.23, 1.077 + i * 0.104, 0.258, 4e-3, 0.023, 4e-3);
    }
    box(cream, 0.99, 0.982, 0, 0.55, 0.026, 0.39);
    for (let i = 0; i < 5; i++)
      box(7953211, -0.684 + i * 0.043, 1.04, -0.187, 0.039, 0.14, 0.123, 2e-3);
    box(
      print("TEA", "#305741", "#f3d9a1", 81),
      -0.601,
      1.027,
      -0.121,
      0.234,
      0.099,
      0.014,
    );
  });
}
export function build(screen) {
  shell();
  for (let x of [-1.4, 3.65]) {
    box(wall, x, 1.5, -4.32, 0.14, 3, 3.36);
    block(x, -4.32, 0.14, 3.36);
  }
  frontage(-4.58, 6.36, "01    CONFERENCE");
  frontage(1.125, 5.05, "02    DIRECTOR");
  partitionGlass([
    [-7.76, -2.62],
    [-1.4, 2.43],
  ]);
  box(oak, -5, 0.76, -4.32, 3.45, 0.09, 1.05, 0.043);
  block(-5, -4.32, 3.45, 1.05);
  for (let x of [-6.25, -3.75]) box(rail, x, 0.36, -4.32, 0.14, 0.72, 0.84);
  for (let x of [-6.17, -5, -3.83]) {
    chair(x, -5.27, (x + 5) * 0.24);
    chair(x, -3.44, Math.PI + (x + 5) * 0.19, true);
    if (x !== -5) papers(x, 0.806, -4.55, x < -5 ? 1 : 3);
  }
  conference();
  details();
  installSwitch();
  executiveSuite();
  for (let z of [-0.65, 2.24])
    for (let x of [-5.47, -2.06, 2.04, 4.49])
      desk(x, z, false, rand());
  eastWing(wall, screen);
  breakRoom();
  palm(-7.23, 4.67);
  palm(8.65, 5.25);
  // Add after the desks so extra sheets don't change seeded furniture placement.
  group(MICHAEL_DESK.x - .751, 0, MICHAEL_DESK.z + .309, Math.PI/2, () => {
    papers(0, .761, 0, 7);
  });
  palm(-7.39, -5.36);
  batch();
}

