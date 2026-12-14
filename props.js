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
    for(const dx of [-.087,.087]) cyl(black,x+dx,y-.03,z+.382,.003,.003,Math.PI/2);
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
  roughness: 0.145,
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
        0.005 *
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
  ["Ask Ann about", "restroom lock", "again."].forEach((line, i) => {
    c.save(); c.translate(35+i*6,110+i*120); c.rotate([-.028,.017,-.036][i]);
    c.fillText(line,0,0,535); c.restore();
  });
}), roughness: 0.9, side: T.DoubleSide});
// Local equipment coordinates rotate with each device. Keep the two desk
// penetrations fixed, and separate the supported runs from hanging loops.
function wiring(skew,yaw,phoneYaw) {
  function rotated(x,y,z,a) {
    return [x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)];
  }
  for(const x of [-.424,.049]){
    cyl(black,x,.761,-.31,.034,.002);
    cyl(rail,x,.762,-.31,.03,.002);
    cyl(black,x,.763,-.31,.019,.002);
  }
  // Mouse rotates around its own centre before the pad transform.
  const tip=rotated(0,.778,-.055,-.09+skew*.074);
  const start=rotated(.36+skew*.037+tip[0],.778,.302+tip[2],.03*skew);
  cord(rail,.0023,start,[start[0],.77,.212],[.364,.764,.145],[.36,.763,.026],
    [.363,.763,-.108],[.294,.763,-.193],[.17,.763,-.248],[.069,.764,-.291],[.057,.763,-.309],[.057,.731,-.31]);
  cord(black,.0028,rotated(-.11,.784,.234,.059*skew),[-.145,.766,.195],[-.213,.763,.157],
    [-.321,.763,.11],[-.374,.763,.015],[-.368,.763,-.16],[-.412,.764,-.285],[-.417,.764,-.31],[-.417,.73,-.31]);
  const jack=rotated(.066,.804,-.108,phoneYaw);
  cord(rail,.0026,[-.675+jack[0],jack[1],.015+jack[2]],[-.625,.767,-.14],
    [-.552,.763,-.188],[-.457,.763,-.271],[-.435,.764,-.309],[-.435,.733,-.31]);
  for(const s of [-1,1]){
    const plug=rotated(s*.065,.958,-.321,yaw);
    cord(black,.0038,plug,[plug[0],.94,plug[2]-.033],[plug[0],.834,-.37],
      [.05+s*.025,.773,-.343],[.045+s*.007,.766,-.318],[.045+s*.007,.732,-.318]);
  }
  // Rear sockets, power rail and telephone termination on the modesty panel.
  box(rail,-.15,.502,-.338,.63,.089,.036,.006);
  for(const x of [-.435,-.283,.052]){
    box(cream,x,.502,-.315,.067,.067,.013,.004);
    box(black,x,.502,-.29,.032,.03,.044,.004);
  }
  cord(rail,.0026,[-.435,.733,-.31],[-.44,.625,-.245],[-.435,.502,-.271]);
  cord(black,.0038,[.052,.732,-.318],[.106,.615,-.243],[.052,.502,-.271]);
  for(const [x,z,y,port] of [[-.417,-.31,.425,-.713],[.057,-.31,.47,-.66],[.038,-.318,.524,-.706],[-.283,-.27,.556,-.655]]){
    const power=x===-.283;
    box(rail,port,y,-.264,.029,.022,.033,.003);
    cord(black,power?.004:.003,[x,power?.502:.73,z],[x-.027,power?.459:.67,-.239],
      [-.41,y-.074,-.228],[-.543,y-.045,-.299],[port,y,-.297],[port,y,-.276]);
  }
}

export function desk(x, z, screen, v, privateRoom = false) {
  const number = workstationNumber(x, z, privateRoom);
  const michael = number === MICHAEL_DESK.number;
  group(x, 0, z, 0, () => {
    block(0, 0, 1.97, 0.91);
    if (number) {
      // A folded channel clips directly to the top rail. Both inserts face the aisle.
      const badge=new T.MeshStandardMaterial({roughness:.54,map:texture(384,192,c=>{
        c.fillStyle="#ece7d6"; c.fillRect(0,0,384,192);
        c.fillStyle="#193339";c.font="bold 158px Arial";c.textAlign="center";c.fillText(number,192,151);
      })});
      for(const side of [-1,1]){
        const mount=side>0&&Math.abs(x)>4?-.154:side>0?-.418:-.498;
        box(metal,.55,1.547,mount,.264,.141,.018,.004);
        place(new T.PlaneGeometry(.247,.124),badge,.55,1.547,mount+side*.0095,0,side<0?Math.PI:0);
        for(const x of [.443,.657]) cyl(metal,x,1.547,mount+side*.01,.004,.003,Math.PI/2);
      }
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
    const yaw = screen ? 0 : (v - .5) * .41;
    group(0,0,0,yaw,()=>monitor(screen,x,z));
    const phoneYaw=.208+.095*skew;
    phone(phoneYaw);
    group(0,0,0,.03*skew,()=>{
      box(0x171b21,.37,.762,.301,.22,.004,.228,.002);
      box(mat,.37,.765,.301,.218,.002,.226,.001);
      deskMouse(skew);
    });
    wiring(skew,yaw,phoneYaw);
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
