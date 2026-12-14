import { scans } from "./materials.js";
import * as T from "three";
import {
  texture,
  box,
  place,
  contactRect,
  rand,
  group,
  cord,
  cyl,
} from "./geometry.js";

// US Letter pages. The same layouts appear on desks and on the noticeboards.
const ink = "#26313e",
  blue = "#27486c",
  red = "#9d2f29";
const copies = [];
function page(draw, bg = "#f7f5eb") {
  const map = texture(680, 880, (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    function text(t, x, y, size = 17, style = "Arial", color = ink, cap = 564) {
      c.fillStyle = color;
      c.font = size + "px " + style;
      c.fillText(t, x, y, cap);
    }
    function rule(x, y, width, height = 1, color = ink) {
      c.fillStyle = color;
      c.fillRect(x, y, width, height);
    }
    function paragraph(t, y) {
      c.font = "19px Georgia";
      let line = "";
      for (let word of t.split(" ")) {
        if (c.measureText(line + word).width > 554) {
          text(line, 58, y, 19, "Georgia");
          line = "";
          y += 27;
        }
        line += word + " ";
      }
      text(line, 58, y, 19, "Georgia");
      return y + 42;
    }
    draw(c, text, rule, paragraph);
    // Faint fold and a little variation along the edge of the recycled stock.
    const crease = c.createLinearGradient(0, 420, 0, 456);
    crease.addColorStop(0, "#00000000");
    crease.addColorStop(0.52, "#41280b14");
    crease.addColorStop(0.56, "#ffffff8a");
    crease.addColorStop(1, "#ffffff00");
    c.fillStyle = crease;
    c.fillRect(0, 420, w, 36);
    for (let i = 0; i < 6800; i++) {
      c.fillStyle = "#59433213";
      c.fillRect(rand() * w, rand() * h, 1.3, 1);
    }
  });
  map.anisotropy = 8;
  const m = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    color: 0xf6f5f1,
    normalMap: scans.card[1],
    normalScale: new T.Vector2(0.13, 0.13),
    roughness: 0.92,
  });
  copies.push(m);
  return m;
}
function header(t, r, title, dept) {
  t("MERIDIAN", 54, 72, 32, "Georgia", blue);
  t("Chicago  /  Illinois", 456, 70, 17);
  r(54, 88, 571, 4, blue);
  t(dept.toUpperCase(), 56, 125, 16, "Arial", blue);
  t(title, 54, 186, 38, "Georgia");
  r(54, 805, 571);
  t("MERIDIAN  /  CHICAGO BRANCH", 55, 831, 13);
  t("October 2004      1 / 1", 485, 831, 13);
}
function stamp(c, t, x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.16);
  c.strokeStyle = "#912919a8";
  c.lineWidth = 4;
  c.strokeRect(0, 0, 166, 45);
  c.font = "bold 23px Courier New";
  c.fillStyle = c.strokeStyle;
  c.fillText(t, 11, 30, 144);
  c.restore();
}
const report = page((c, t, r, p) => {
  header(t, r, "Quarterly review register", "Records Audit and Review    /    working copy");
  p(
    "The chart summarises review activity for the first three quarters. The register excludes files received after the end of September.",
    242,
  );
  r(62, 505, 545, 2);
  [0.65, 0.58, 0.69, 0.52, 0.71, 0.64, 0.59, 0.79, 0.92].forEach((v, i) => {
    r(78 + 59 * i, 505 - 181 * v, 33, v * 181, i === 8 ? red : blue);
    t(
      "Jan Feb Mar Apr May Jun Jul Aug Sep".split(" ")[i],
      79 + i * 59,
      531,
      14,
    );
  });
  r(55, 571, 568, 34, blue);
  t(
    "Category             July             August         September        Q3 total",
    65,
    594,
    16,
    "Arial",
    "#fff",
  );
  [
    "Residential       44               62               68              174",
    "Childcare         12               12               16               40",
    "Supported living  27               31               34               92",
  ].forEach((s, i) => {
    t(s, 63, 630 + 36 * i, 16, "Courier New");
    r(57, 641 + 36 * i, 563, 1, "#838996");
  });
  stamp(c, "DRAFT", 409, 750);
});
for (const [title, dept, body, more, signature] of [
  [
    "Building access",
    "Facilities",
    "Starting Monday, the west lobby will close at 7 p.m. Please use the Dearborn Street entrance if you need to return after hours. The side door will remain locked.",
    "Bring your identification badge. If you have visitors coming in after six, call the front desk before you leave for the day. Security will need their names and an approximate arrival time.",
    "Ann Walsh",
  ],
  [
    "Network maintenance",
    "Information Services",
    "We will take the file server offline this Friday evening while the replacement controller is installed. Shared drives and print queues will be unavailable overnight.",
    "Please save a local copy of any documents you expect to need over the weekend. Leave your computer switched on if a member of our team has arranged a visit to your desk.",
    "Martin Hale",
  ],
  [
    "Time sheet reminder",
    "Payroll",
    "Please bring signed time sheets to the payroll desk by noon on Wednesday. There is a blue tray on the cabinet to the left of the copier.",
    "If you worked an additional shift this month, attach the original approval slip to your sheet. We cannot process overtime from a photocopy. Leave a number where we can reach you.",
    "Jo Fields",
  ],
]) {
  page((c, t, r, p) => {
    header(t, r, title, dept);
    t("MEMORANDUM", 56, 237, 17, "Arial", blue);
    r(56, 250, 562);
    t("TO           All Chicago staff", 56, 284, 17, "Courier New");
    t("FROM     " + signature, 56, 311);
    t("DATE      October 12, 2004", 56, 339);
    let end = p(body, 392);
    end = p(more, end + 6);
    t(signature, 62, end + 35, 35, "Segoe Script", blue);
    t(dept, 62, end + 68, 17);
  });
}
page((c, t, r) => {
  t("LAKE OFFICE SUPPLY", 48, 78, 32, "Arial");
  t("INVOICE", 459, 78, 37, "Georgia");
  t("308 West Lake Street     Chicago IL", 48, 109);
  r(48, 135, 579, 3);
  t("BILL TO", 52, 191);
  t("Meridian  /  Purchasing", 52, 225, 22, "Georgia");
  t("Floor 7, Chicago", 52, 256);
  t("No.    044792", 458, 185, 20, "Courier New");
  t("07/10/2004", 458, 219, 18, "Courier New");
  r(48, 301, 578, 37, ink);
  t(
    "Qty          Item description                             Unit              Amount",
    56,
    326,
    18,
    "Arial",
    "#fff",
  );
  const rows = [
    " 12    Copier paper, ivory      6.10    73.20",
    "  2    Fax ribbon              18.00    36.00",
    "  4    File folders, box       14.25    57.00",
    "  1    Black toner             64.50    64.50",
  ];
  for (let i = 0; i < 7; i++) {
    t(rows[i] || "", 57, 376 + i * 39, 20, "Courier New");
    r(48, 387 + i * 39, 577, 1, "#899096");
  }
  t("TOTAL        $230.70", 392, 683, 19, "Courier New");
  t("Terms    Net 30", 54, 794);
  stamp(c, "RECEIVED", 122, 686);
}, "#eee8cf");
page((c, t, r) => {
  t("STAFF DIRECTORY", 46, 80, 40, "Georgia");
  t("October 2004", 467, 77, 20);
  r(46, 102, 586, 4);
  t("Dial 9 for an outside line", 48, 145, 20);
  const names = [
    "Walsh, Ann",
    "Fields, Jo",
    "Hale, Martin",
    "Davis, Rita",
    "Roth, Ben",
    "Grant, Janet",
    "Henry, Matt",
    "Lee, Paul",
    "Torres, Amy",
    "Wells, Nancy",
    "Olsen, Peter",
    "Kruger, Sam",
    "Mehta, Ravi",
    "Blake, Rose",
  ];
  names.forEach((s, i) => {
    let y = 213 + i * 41;
    if (i % 2 === 0) r(48, y - 25, 582, 40, "#c7d2d6");
    t(s, 59, y, 19);
    t(
      ["Facilities", "Payroll", "Support", "Records", "Accounts"][i % 5],
      321,
      y,
      18,
    );
    t(String(215 + i * 3), 552, y, 20, "Courier New");
  });
  c.strokeStyle = red;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(566, 290, 39, 20, -0.13, 0, 6.3);
  c.stroke();
}, "#e2ebec");
page((c, t, r, p) => {
  t("OCTOBER", 43, 96, 59, "Georgia", red);
  t("2004", 496, 94, 49, "Georgia");
  ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].forEach((d, i) =>
    t(d, 61 + i * 84, 180),
  );
  c.strokeStyle = "#4b4d53";
  for (let i = 0; i < 42; i++) {
    const x = 45 + (i % 7) * 84,
      y = 199 + Math.floor(i / 7) * 84;
    c.strokeRect(x, y, 84, 84);
    if (i >= 5 && i <= 35)
      t(i - 4, x + 8, y + 30, 22, "Georgia", i % 7 === 0 ? red : ink);
  }
  c.strokeStyle = red;
  c.lineWidth = 4;
  c.beginPath();
  c.arc(491, 398, 27, 0, 6.3);
  c.stroke();
  t("Payroll due on the 20th", 76, 777, 28, "Segoe Print", blue);
});
page((c, t, r, p) => {
  r(42, 45, 596, 196, red);
  t("FIRE DRILL", 78, 147, 84, "Arial", "#fff");
  t("THURSDAY   /   21 OCTOBER   /   10 AM", 81, 207, 24, "Arial", "#fff");
  p(
    "Use the nearest stairwell and meet your floor captain in the plaza on the north side of the building.",
    313,
  );
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = ink;
      c.lineWidth = 5;
      c.strokeRect(66 + i * 135, 435 + j * 127, 135, 87);
    }
  r(67, 540, 532, 7, red);
  t("EXIT", 63, 710, 29, "Arial", red);
  t("FLOOR 7", 479, 710, 29);
}, "#fff3cb");
page((c, t, r, p) => {
  t("FOR SALE", 58, 120, 91, "Georgia");
  r(56, 151, 567, 6);
  t("Olympus OM-1", 59, 245, 58, "Georgia", blue);
  p(
    "35 mm film camera with 50 mm lens. The light meter works. Includes strap, lens cap, case and two spare batteries.",
    329,
  );
  t("$145", 57, 543, 72, "Georgia");
  t("Call Martin at ext. 221", 58, 622, 38);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(70 + i * 73, 839);
    c.rotate(-Math.PI / 2);
    t("OM-1   x221", 0, 0, 18);
    r(-22, 19, 166, 1);
    c.restore();
  }
}, "#f6e2b1");

page((c, t, r, p) => {
  r(0, 0, 680, 284, "#295254");
  t("FALL", 46, 133, 117, "Georgia", "#fff4d7");
  t("BOOK DRIVE", 55, 231, 86, "Georgia", "#fff4d7");
  t("Oct. 18 through Nov. 5", 54, 390, 46, "Arial", ink);
  p(
    "We are collecting gently used books for the library sale. Please bring your donations to the mail room on the second floor.",
    469,
  );
  p(
    "We can use volunteers on Saturday morning to help sort and box books. Call Jo at extension 145 if you can lend a hand.",
    611,
  );
  r(54, 780, 560, 5);
  t("FRIENDS OF THE LIBRARY", 55, 828, 24);
}, "#eee6ce");
page((c, t, r, p) => {
  header(t, r, "Heating repairs", "Building services");
  p(
    "The south stairwell will be closed for repairs this weekend. The contractor will also need access to the radiators on floors six and seven.",
    261,
  );
  p(
    "If you have a desk by a window, please remove all personal belongings from the window ledge before you go home on Friday.",
    390,
  );
  p(
    "The heat will be back on by eight on Monday morning. Thank you for your patience.",
    523,
  );
  t("Frank Marino", 53, 693, 37, "Segoe Script", blue);
  t("Building Superintendent", 54, 742, 21);
});
function sheet(w, h, bend, hang = false) {
  const g = new T.PlaneGeometry(w, h, 18, 22),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let u = g.attributes.uv.getX(i),
      v = g.attributes.uv.getY(i);
    const corner = Math.max(0, 1.45 - 2 * u - 1.6 * v);
    const tip = Math.max(0, (u + v - 1.64) * 2.8);
    const lift = hang
      ? (1 - v) ** 3 * (0.35 + 0.3 * Math.cos(4 * u)) +
        0.1 * Math.sin(u * 6) ** 2
      : 0.045 * Math.sin(u * 5) ** 2;
    p.setZ(i, bend * (lift + 0.4 * corner ** 4 + tip ** 3 * 0.49));
  }
  g.computeVertexNormals();
  return g;
}
export function pinned(x, y, z, index, a, w = 0.216) {
  const h = w * 1.294;
  contactRect(x + 0.0025, y - 0.005, z - 0.001, w, h, true, a);
  place(
    sheet(w, h, 0.012, true),
    copies[index % copies.length],
    x,
    y,
    z,
    0,
    0,
    a,
  );
  const top = h * 0.427;
  const px = x - Math.sin(a) * top,
    py = y + Math.cos(a) * top;
  cyl(0x9c9084, px, py, z, 0.001, 0.02, Math.PI / 2);
  cyl(
    [0xa9291b, 0x18477d, 0xc0ad82][index % 3],
    px,
    py,
    z + 0.011,
    0.005,
    0.009,
    Math.PI / 2,
  );
}
export function notices(breakRoom) {
  const layout = [
    [-0.805, 1.89, 7, 0.056, 0.236],
    [-0.51, 1.97, 1, -0.027, 0.216],
    [-0.194, 1.84, 8, 0.074, 0.29],
    [0.144, 1.92, 5, -0.05, 0.236],
    [0.448, 1.865, 6, 0.007, 0.319],
    [0.796, 1.91, 2, 0.07, 0.224],
    [-0.73, 1.39, 3, -0.08, 0.295],
    [-0.387, 1.442, 10, 0.06, 0.215],
    [-0.065, 1.36, 0, -0.045, 0.24],
    [0.24, 1.39, 9, 0.097, 0.223],
    [0.755, 1.405, 4, -0.043, 0.23],
  ];
  if (breakRoom) {
    for (let [x, y, i, a, w] of [
      [-0.8, 1.737, 9, -0.08, 0.34],
      [-0.42, 1.871, 7, 0.013, 0.26],
      [-0.373, 1.349, 2, -0.12, 0.228],
      [0.003, 1.762, 6, 0.03, 0.35],
      [0.413, 1.906, 8, -0.01, 0.26],
      [0.686, 1.434, 10, 0.085, 0.276],
      [0.81, 1.97, 5, -0.05, 0.216],
    ])
      pinned(x, y, 0.054, i, a, w);
  } else for (let [x, y, i, a, w] of layout) pinned(x, y, 0.054, i, a, w);
}
const steel = new T.MeshStandardMaterial({
  color: 0xb6b8b2,
  roughness: 0.25,
  metalness: 0.7,
});
export function papers(x, y, z, count = 1, hero = false) {
  group(x, y, z, rand() * 0.32 - 0.16, () => {
    contactRect(0, 0.0003, 0.004, 0.246, 0.321);
    for (let k = 0; k < count; k++)
      group(
        rand() * 0.018 - 0.01,
        k * 0.014,
        rand() * 0.017 - 0.01,
        rand() * 0.15 - 0.075,
        () => {
          const manila = [0xc9a458, 0xafbdab, 0xd1ae76, 0xb0a788][
            Math.floor(rand() * 4)
          ];
          box(manila, 0, 0.001, 0, 0.237, 0.001, 0.311);
          box(manila, -0.062, 0.001, -0.159, 0.11, 0.001, 0.024, 0.0004);
          for (let j = 0; j < 6; j++)
            box(
              j % 2 ? 0xe2dfd3 : 0xf5ebce,
              0,
              0.0027 + 0.0014 * j,
              0,
              0.217,
              0.00135,
              0.284,
              0,
              0,
              0.032 * Math.sin(j + count),
            );
          if (k < count - 1) {
            box(manila, 0, 0.012, 0, 0.236, 0.001, 0.309);
            return;
          }
          const doc = hero ? report : copies[Math.floor(rand() * 6)];
          place(
            sheet(0.216, 0.28, 0.006),
            doc,
            0,
            0.0117,
            0,
            -Math.PI / 2,
            0.017,
          );
          cord(
            steel,
            0.0006,
            [-0.096, 0.013, -0.118],
            [-0.096, 0.013, -0.142],
            [-0.09, 0.013, -0.144],
            [-0.09, 0.013, -0.117],
            [-0.094, 0.013, -0.116],
            [-0.094, 0.013, -0.133],
          );
        },
      );
    if (hero || rand() < 0.4)
      group(0.079, 0.014 * count + 0.004, 0.026, 0.13, () => {
        cyl(0x162848, 0, 0, 0, 0.0048, 0.119, Math.PI / 2);
        cyl(steel, 0, 0, 0.065, 0.001, 0.011, Math.PI / 2, 0, 0.0047);
        cyl(steel, 0, 0, -0.052, 0.005, 0.006, Math.PI / 2);
        box(steel, 0, 0.005, -0.044, 0.003, 0.001, 0.03);
      });
  });
}
