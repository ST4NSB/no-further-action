import { compatible } from "./pipeline.js";
import { icon } from "./pc-icons.js";
import { recordQuery, recordsUI, recordsKey, emailUI, scrollEmail, startEmailScroll, dragEmailScroll, endEmailScroll, openInstructions, shift } from "./records.js";
import { desktopApps } from "./desktop.js";
import { minefield } from "./minefield.js";
import { connect } from "./circuits.js";
import * as T from "three";
import { home, sites } from "./sites.js";
const canvas = document.createElement("canvas");
// Touch uses the DOM canvas for reading. Only the distant in-world CRT
// needs a WebGL texture, including during the approach and exit.
const compact = compatible && document.documentElement.classList.contains("touch");
const scale = compact ? 1 : 2;
canvas.width = 800 * scale;
canvas.height = 600 * scale;
const c = canvas.getContext("2d");
c.scale(scale, scale);
const preview = compact ? document.createElement("canvas") : canvas;
if (compact) {
  preview.width = 320;
  preview.height = 240;
}
const map = new T.CanvasTexture(preview);
map.colorSpace = T.SRGBColorSpace;
if (compact) {
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
} else map.anisotropy = 8;
const display = new T.MeshBasicMaterial({ map });
// The desktop texture is already decoded from sRGB. Target a modest paper
// white in display space and invert the office film curve into linear HDR.
// This keeps highlights below the bloom knee without flattening dark type.
const white = { value: 0 };
connect("office", (on) => (white.value = on ? 0.855 : 0.735));
display.onBeforeCompile = (s) => {
  s.uniforms.paperWhite = white;
  s.fragmentShader =
    "uniform float paperWhite;\n" +
    s.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
    vec2 uv = vMapUv;
    float falloff = 1. - .06*dot(uv-.5,uv-.5);
    float lines = 1. - .008*cos(uv.y*1884.956)*max(0.,1.-300.*fwidth(uv.y));
    vec3 y = diffuseColor.rgb * pow(paperWhite*falloff*lines,2.174);
    vec3 a = 2.46 - 2.43*y, b = .59*y - .03;
    diffuseColor.rgb = (b+sqrt(b*b+.56*a*y))/(2.92*a)
      + vec3(.0015,.002,.0025)*(1.+pow(uv.y,8.));`,
    );
};
const tube = new T.PlaneGeometry(0.396, 0.297, 48, 36);
const vertices = tube.attributes.position;
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i) / 0.198,
    y = vertices.getY(i) / 0.1485;
  vertices.setZ(i, 0.0016 * (1 - x * x - y * y));
}
tube.computeVertexNormals();
export const screen = new T.Mesh(tube, display);
// Task buttons keep launch order. Only non-minimized windows occupy the stack.
const tasks = new Set(),
  stack = [];
function activate(name) {
  tasks.add(name);
  hide(name);
  stack.push(name);
  app = name;
}
function hide(name) {
  const pos = stack.indexOf(name);
  if (pos >= 0) stack.splice(pos, 1);
  app = stack.at(-1) || "";
}
let links = [],
  app = "",
  menu = false,
  focus = false,
  select = false,
  history = [home],
  index = 0,
  offset = 0,
  limit = 0,
  address = "http://" + home;
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function grad(x, y, w, h, ...colors) {
  let g = c.createLinearGradient(x, y, x, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  rect(x, y, w, h, g);
}
function label(
  t,
  x,
  y,
  size = 15,
  color = "#151515",
  style = "",
  font = "Tahoma",
) {
  c.fillStyle = color;
  c.font = style + " " + size + "px " + font + ", Arial";
  c.fillText(t, x, y);
}
function hit(x, y, w, h, run, cursor = "pointer") {
  links.push({ x, y, w, h, run, cursor });
}
function wallpaper() {
  grad(0, 0, 800, 600, "#004aa9", "#2092ec", "#ecfbff");
  for (let [x, y, w] of [
    [152, 118, 154],
    [612, 190, 204],
    [335, 249, 102],
    [759, 64, 76],
  ]) {
    for (let i = 0; i < 80; i++) {
      let u = Math.random() - 0.5,
        r = w * (0.04 + Math.random() * 0.15),
        a = x + u * w,
        b = y - Math.random() * w * (0.18 - u * u * 0.6);
      let g = c.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, "#ffffff8a");
      g.addColorStop(1, "#ffffff00");
      rect(a - r, b - r, r * 2, r * 2, g);
    }
  }
  // Texture each slope from its own horizon so grass never spills into the sky.
  for (let x = 0; x < 800; x++) {
    const far = 359 + Math.sin(x * 0.006) * 42;
    const near = 425 - Math.cos((x - 201) * 0.0053) * 68;
    grad(x, far, 1, 250, "#94bf43", "#538124", "#344f0e");
    grad(x, near, 1, 280, "#a3c941", "#628d0a", "#243e07");
    for (let i = 0; i < 95; i++) {
      const y = Math.min(far, near) + Math.random() * 240;
      const length = Math.max(0.4, (y - near) / 80);
      rect(x, y, 0.6, length, Math.random() < 0.48 ? "#fffac52b" : "#1d34052e");
    }
  }
  if (!compact) return c.getImageData(0, 0, canvas.width, canvas.height);
}
const bg = wallpaper();
const bgSource = document.createElement("canvas");
bgSource.width = canvas.width;
bgSource.height = canvas.height;
if (compact) bgSource.getContext("2d").drawImage(canvas, 0, 0);
else bgSource.getContext("2d").putImageData(bg, 0, 0);
function navigate(url, add = true) {
  url = url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  if (add) {
    history.splice(index + 1);
    history.push(url);
    index++;
  }
  address = "http://" + url;
  offset = 0;
  focus = false;
  app = "Internet Explorer";
}
function toolbar() {
  rect(14, 39, 772, 68, "#ece9d8");
  const buttons = [
    ["◀ Back", () => index && navigate(history[--index], false)],
    [
      "▶ Forward",
      () => index < history.length - 1 && navigate(history[++index], false),
    ],
    ["⌂ Home", () => navigate(home)],
    ["Refresh", () => navigate(history[index], false)],
  ];
  buttons.forEach(([s, f], i) => {
    let x = 23 + i * 106;
    grad(x, 43, 101, 28, "#fffef6", "#dad7ca");
    label(
      s,
      x + 8,
      63,
      15,
      (i === 0 && !index) || (i === 1 && index === history.length - 1)
        ? "#97968e"
        : "#143a6e",
      "bold",
    );
    hit(x, 42, 103, 30, f);
  });
  label("Address", 23, 96);
  rect(88, 76, 632, 26, "#7293ac");
  rect(89, 77, 630, 24, "white");
  c.save();
  c.beginPath();
  c.rect(91, 77, 626, 24);
  c.clip();
  if (focus && select)
    rect(94, 79, c.measureText(address).width + 4, 20, "#144ba3");
  label(
    address + (focus && !select ? "|" : ""),
    95,
    95,
    16,
    focus && select ? "white" : "black",
  );
  c.restore();
  hit(
    88,
    76,
    632,
    26,
    () => {
      focus = true;
      select = true;
    },
    "text",
  );
  label("➜ Go", 729, 96, 16, "#146e19", "bold");
  hit(721, 75, 60, 29, () => navigate(address));
}
function page() {
  let site = sites[history[index]] || {
    brand: "Page unavailable",
    tag: "INTERNET EXPLORER",
    color: "#555",
    accent: "#555",
    items: [
      [
        "The page cannot be displayed",
        "Check the spelling of the address or return to the staff portal.",
        home,
      ],
    ],
  };
  const board = site.short === "Classifieds",
    journal = site.short === "Photo Journal",
    news = site.brand === "LakeWire";
  rect(14, 107, 772, 432, journal ? "#fff5db" : board ? "#fffde8" : "white");
  c.save();
  c.beginPath();
  c.rect(14, 107, 752, 432);
  c.clip();
  let y = 107 - offset;
  rect(14, y, 752, 72, site.color);
  label(site.brand, 36, y + 47, 34, "white", "bold", "Georgia");
  label(site.tag, 421, y + 46, 12, "white", "bold");
  y += 72;
  rect(14, y, 752, 6, site.accent);
  y += 6;
  rect(
    14,
    y,
    178,
    800,
    journal ? "#d4d7bd" : board ? "#f3e7fb" : news ? "#eee" : "#e1e9ee",
  );
  label("DIRECTORY", 30, y + 32, 15, site.color, "bold");
  function link(t, x, b, url) {
    label(t, x, b, 15, "#112588");
    let w = c.measureText(t).width;
    rect(x, b + 2, w, 1, "#112588");
    if (b > 109 && b < 553)
      hit(x, Math.max(107, b - 17), w, 21, () => navigate(url));
  }
  Object.keys(sites).forEach((url, i) =>
    link(sites[url].short || sites[url].brand, 30, y + 66 + i * 34, url),
  );
  label("Last updated", 30, y + 263, 13);
  label("10/22/04  4:32 PM", 30, y + 281, 13);
  if (news) {
    rect(211, y + 9, 531, 24, "#951910");
    label(
      "LOCAL     |     TRAFFIC     |     WEATHER     |     COMMUNITY",
      222,
      y + 26,
      14,
      "white",
      "bold",
    );
    y += 33;
  }
  if (journal) {
    c.drawImage(bgSource, 213, y + 15, 522, 156);
    y += 180;
  }
  for (let [title, body, url] of site.items) {
    if (board) rect(210, y + 10, 530, 31, "#ebe1f2");
    y += 32;
    label(
      title,
      213,
      y,
      board ? 17 : 19,
      site.accent,
      "bold",
      board ? "Arial" : "Georgia",
    );
    let line = "";
    c.font = "17px Arial";
    for (let word of body.split(" ")) {
      if (c.measureText(line + word).width > 520) {
        label(line, 213, (y += 22), 17, "#060606", "", "Arial");
        line = "";
      }
      line += word + " ";
    }
    label(line, 213, (y += 22), 17, "#060606", "", "Arial");
    if (url) link("Read more »", 213, (y += 24), url);
    rect(213, (y += 16), 527, 1, "#bec9d6");
  }
  c.restore();
  limit = Math.max(0, y + offset - 512);
  rect(766, 107, 20, 432, "#eee");
  rect(768, 109 + (offset / (limit || 1)) * 330, 16, 96, "#adc6e9");
  hit(766, 107, 20, 432, (_, y) => {
    offset = Math.round(((y - 107) / 432) * limit);
  });
  label("Done", 22, 555, 13);
  label("Local intranet", 668, 555, 13);
}
const apps = desktopApps({ rect, grad, label, hit, c });
const mines = minefield({ rect, grad, label, hit, c });
function draw() {
  links = [];
  if (compact) c.drawImage(bgSource, 0, 0);
  else c.putImageData(bg, 0, 0);
  const browser = "Internet Explorer";
  if (!app)
    for (const [name, y] of [
      ["Records", 40],
      ["Email", 145],
      ["Pairs", 250],
      ["Minefield", 355],
    ]) {
      c.save();
      c.shadowColor = "#00102da6";
      c.shadowOffsetY = 3;
      c.shadowBlur = 4;
      icon(c, name, 29, y - 4, 44);
      c.textAlign = "center";
      c.shadowOffsetY = 2;
      label(name, 51, y + 60, 14, "white", "bold");
      c.restore();
      hit(4, y - 8, 96, 86, () => activate(name));
    }
  if (app) {
    hit(0, 0, 800, 566, () => {}, "default");
    let web = app === browser;
    rect(0, 0, 800, 566, "#ece9d8");
    grad(0, 0, 800, 32, "#77b3ff", "#1667ea", "#0754db", "#0747c1", "#155ae0");
    icon(c, app, 8, 6, 20);
    const title = web
      ? (sites[history[index]]?.title || "Error") +
        " - Microsoft Internet Explorer"
      : app;
    label(title, 35, 23, 16, "#16408b", "bold");
    label(title, 34, 22, 16, "white", "bold");
    for (let i = 0; i < 2; i++) {
      const x = 768 - i * 27;
      rect(x, 4, 24, 24, "#ffffff");
      grad(
        x + 1,
        5,
        22,
        22,
        i ? "#8cbaff" : "#ffae84",
        i ? "#376def" : "#e95128",
        i ? "#0b43bd" : "#bc2809",
      );
      if (i) rect(x + 5, 20, 11, 3, "white");
      else {
        c.save();
        c.translate(x + 12, 16);
        c.rotate(Math.PI / 4);
        rect(-8, -1.5, 16, 3, "white");
        rect(-1.5, -8, 3, 16, "white");
        c.restore();
      }
      hit(x - 2, 0, i ? 27 : 34, 31, () => {
        if (!i) tasks.delete(app);
        hide(app);
        if (!i && web) {
          index = 0;
          history = [home];
          address = "http://" + home;
          offset = 0;
        }
      });
    }
    if (app === "Records") recordsUI({ rect, grad, label, hit, c });
    else if (app === "Email") emailUI({ rect, grad, label, hit, c });
    else if (web) {
      rect(14, 539, 772, 21, "#ece9d8");
      toolbar();
      page();
    } else if (app === "Pairs") apps.game();
    else if (app === "Minefield") mines.draw();
    else if (app === "Notes") apps.notes();
    else {
      rect(14, 40, 772, 520, "white");
      [
        "Rita,",
        "The new staff page is up.",
        "Click the blue e to take a look.",
        "",
        "The directory links should work now.",
        "",
        "P.S. Last one out? Use the switch",
        "by the exit to turn off the lights.",
        "",
        "- M.",
      ].forEach((s, i) =>
        label(s, 43, 86 + i * 41, 28, "#101820", "bold", "Consolas"),
      );
    }
  }
  grad(0, 566, 800, 34, "#92bbff", "#2869db", "#1d58cd", "#1951c3", "#114095");
  grad(0, 566, 103, 34, "#a4dc8c", "#439b35", "#398b31", "#256322");
  icon(c, "start", 8, 569, 27);
  label("start", 39, 592, 22, "#195723", "bold italic", "Arial");
  label("start", 38, 591, 22, "white", "bold italic", "Arial");
  hit(0, 566, 103, 34, () => (menu = true));
  let tx = 112;
  for (const name of tasks) {
    const active = app === name,
      x = tx;
    rect(x, 570, 181, 27, active ? "#0b367d" : "#2052aa");
    grad(
      x + 1,
      571,
      179,
      25,
      ...(active
        ? ["#0c3988", "#174eac", "#1a58ba"]
        : ["#83afff", "#4387fa", "#336fdd"]),
    );
    icon(c, name, x + 7, 575, 17);
    label(name, x + 31, 589, 14, "white");
    hit(x, 569, 181, 30, () => (active ? hide(name) : activate(name)));
    tx += 185;
  }
  grad(706, 566, 94, 34, "#70d9ff", "#149feb", "#168cd8", "#0771c2");
  rect(706, 567, 2, 33, "#076bad");
  icon(c, "sound", 716, 575, 17);
  label(shift.time.slice(11), 742, 589, 14, "white");
  if (menu) {
    rect(0, 288, 265, 278, "#1959bf");
    grad(2, 290, 261, 43, "#1d5bc8", "#438eee");
    rect(4, 333, 257, 172, "white");
    label("Johan Lenonian", 19, 317, 17, "white", "bold");
    hit(0, 288, 265, 278, () => {}, "default");
    ["Records", "Email", "Pairs", "Minefield"].forEach((name, i) => {
      const y = 335 + i * 42;
      icon(c, name, 15, y + 4, 32);
      label(name, 58, y + 26, 15, "#19395b", "bold");
      hit(4, y, 257, 42, () => activate(name));
    });
    grad(3, 505, 259, 58, "#418ffa", "#1856bd");
    label("Leave computer", 58, 540, 15, "white", "bold");
    hit(4, 505, 257, 60, () => document.querySelector("#leave").click());
  }
  map.needsUpdate = true;
  if (compact) updatePreview();
}
function updatePreview() {
  preview.getContext("2d").drawImage(canvas, 0, 0, preview.width, preview.height);
}
draw();
function at(x, y) {
  return links.findLast(
    (l) => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h,
  );
}
let started = false;
export const computer = {
  canvas,
  textValue(value) {
    if (app === "Records") return recordQuery(value);
    if (app === "Internet Explorer") {
      if (value !== undefined) { address = value; select = false; }
      return address;
    }
    return "";
  },
  start() {
    if (!started) { started = true; openInstructions(); activate("Email"); }
    draw();
  },
  refresh() { draw(); },
  startScroll(x, y) { if (app !== "Email" || !startEmailScroll(x, y)) return false; draw(); return true; },
  dragScroll(y) { if (!dragEmailScroll(y)) return false; draw(); return true; },
  endScroll() { endEmailScroll(); },
  tick() {
    if (app === "Pairs" && apps.tick()) {
      draw();
      return true;
    }
    return false;
  },
  shift,
  get info() {
    return { app, tasks: [...tasks], address, offset, index };
  },
  cursor: (x, y) => at(x, y)?.cursor || "default",
  click(x, y) {
    const l = at(x, y);
    let was = menu;
    menu = focus = false;
    if (!was || (x < 265 && y >= 288 && y < 566) || (x >= 103 && y >= 566))
      l?.run(x, y);
    draw();
  },
  key(e) {
    if (app === "Records") {
      recordsKey(e);
      draw();
      return;
    }
    if (app === "Notes") {
      apps.key(e);
      draw();
      return;
    }
    if (focus) {
      if (e.ctrlKey && e.key === "a") {
        e.preventDefault();
        select = true;
      } else if (e.key === "Enter") navigate(address);
      else if (e.key === "Backspace" || e.key === "Delete") {
        address = select ? "" : address.slice(0, -1);
        select = false;
      } else if (!e.ctrlKey && e.key.length === 1) {
        address = (select ? "" : address) + e.key;
        select = false;
      }
      draw();
    } else if (["PageUp", "PageDown", "ArrowUp", "ArrowDown"].includes(e.key))
      this.scroll(e.key.endsWith("Up") ? -165 : 165);
  },
  scroll(d, x = 800) {
    if (app === "Email") { scrollEmail(d, x); draw(); }
    else if (app === "Internet Explorer") {
      offset = T.MathUtils.clamp(offset + d, 0, limit);
      draw();
    }
  },
};
