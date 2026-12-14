import * as T from "three";
import { discoverySound, folderSound } from "./sound.js";
import { scene } from "./geometry.js";
import { camera } from "./render.js";
import { channels, connect } from "./circuits.js";
import { lightAt } from "./transport.js";
import { uvState, toggleUV } from "./uv.js";
import { shift } from "./records.js";
import { folders, letter, message, paint, pageMetadata, isDrawing } from "./paper.js";

const $ = (s) => document.querySelector(s);
const overlay = $("#inspection"),
  drawer = $("#drawer"),
  stock = $("#stock"),
  article = $("#inspection article");
const notice = $("#found"),
  held = $("#held"),
  copy = $("#copy");
const cabinet = new T.Box3(
  new T.Vector3(13.23, 0.04, -5.51),
  new T.Vector3(16.45, 1.71, -5.12),
);
const soil = new T.Plane(new T.Vector3(0, 1, 0), -0.433);
const hit = new T.Vector3();
const folded = new T.Mesh(
  new T.BoxGeometry(0.091, 0.003, 0.056),
  new T.MeshStandardMaterial({ color: 0xd9ceaf, roughness: 0.94 }),
);
folded.position.set(-7.244, 0.425, -5.37);
folded.rotation.set(0.16, 0.27, 0.12);
scene.add(folded);

let ref = "",
  index = 0,
  reverse = false,
  readingLetter = false,
  retrieved = false,
  timer;
export function facingDocument(ray) {
  const near = (box, range) =>
    ray.intersectBox(box, hit) && hit.distanceTo(ray.origin) < range;
  const { x, z } = ray.origin;
  if (z > -5.12 && (z < -3.95 || x > 15.93) && x > 13.12 && near(cabinet, 1.85))
    return "Retrieve archive folder";
  if (!retrieved && z < -2.72 && x < -6.79 && ray.direction.y < -0.1 &&
      ray.intersectPlane(soil, hit) && hit.distanceTo(ray.origin) < 2.1 &&
      Math.hypot(hit.x + 7.39, hit.z + 5.36) <= 0.215)
    return "Search the loose soil";
  return "";
}
export const hasNote = () => retrieved;
export function showHeld(walking) {
  held.hidden = !walking;
  held.replaceChildren();
  for (const [key, action] of [["Shift", "Run"], ...(uvState().owned ? [["F", "UV torch"]] : []), ...(retrieved ? [["L", "Medical Note"]] : [])]) {
    const line = document.createElement("div");
    const label = document.createElement("span");
    label.textContent = key;
    line.append(label, document.createTextNode(" - " + action));
    held.append(line);
  }
}
export function closeInspection() {
  field.blur();
  $("#sheet").classList.remove("large");
  overlay.hidden = true;
  ref = "";
  index = 0;
  readingLetter = reverse = false;
  copy.textContent = "";
  stock.querySelector("span").textContent = "";
  article.querySelector("header").textContent = "";
  stock.querySelector("canvas").width = 0;
  field.value = "";
}
function award(id) {
  if (!shift.discover(id)) return;
  notice.querySelector("span").textContent = shift.secretCount + "/2 secrets found";
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (notice.hidden = true), 8000);
  discoverySound();
}
function display() {
  drawer.hidden = true;
  article.hidden = $("#sheet").hidden = false;
  const list = readingLetter ? [letter] : folders[ref],
    page = list[index];
  const drawing = isDrawing(page);
  const p = camera
    .getWorldDirection(new T.Vector3())
    .multiplyScalar(0.32)
    .add(camera.position);
  p.y = camera.position.y - 0.19;
  const light = lightAt(p);
  const reveal = drawing && reverse && light.dark && !light.on;
  const brightness = paint(
    stock.querySelector("canvas"),
    ref,
    index,
    page,
    reverse,
    light,
    uvState().enabled,
    reveal,
  );
  if (!readingLetter && index === 0) shift.inspect(ref);
  stock.classList.toggle("folder", !readingLetter);
  stock.querySelector("span").textContent = ref;
  stock.style.setProperty("--level", brightness);
  article.querySelector("header").textContent = readingLetter
    ? "Medical correspondence"
    : ref +
      "   /   " +
      (index + 1) +
      " of " +
      list.length +
      "   ·   " +
      page.title +
      (reverse ? " — Reverse" : "");
  copy.textContent = drawing
    ? reverse
      ? reveal
        ? message
        : "A pencil arrow points down the page."
      : "A child stands alone in a garden. His mother watches through a window of the house behind him."
    : (readingLetter ? "" : pageMetadata(ref, index) + "\n\n") + page.text;
  copy.scrollTop = 0;
  $("#prev").disabled = !index;
  $("#next").disabled = index >= list.length - 1;
  $("#turn").hidden = !drawing;
  article.querySelector("nav").hidden = readingLetter;
  if (reveal) award("drawing");
  if (readingLetter && retrieved) award("letter");
}
// A source change can also affect spill light from an adjoining room.
let pending = false;
for (const channel of channels)
  connect(channel, () => {
    if (overlay.hidden || drawer.hidden === false || pending) return;
    pending = true;
    queueMicrotask(() => {
      pending = false;
      if (!overlay.hidden && drawer.hidden) display();
    });
  });
function take(number) {
  ref = number;
  index = 0;
  reverse = readingLetter = false;
  display();
}
function navigate(step) {
  if (readingLetter || !folders[ref][index + step]) return;
  index += step;
  reverse = false;
  display();
}
function turn() {
  if (!readingLetter && ref === "0248" && isDrawing(folders[ref][index])) {
    reverse = !reverse;
    display();
  }
}
const field = $("#digits"),
  result = $("#lookup-result");
field.oninput = () => {
  field.value = field.value.replace(/[^0-9]/g, "");
  result.textContent = "";
};
$("#lookup").onsubmit = (e) => {
  e.preventDefault();
  const number = field.value;
  if (!/^\d{4}$/.test(number) || !Object.hasOwn(folders, number)) {
    result.textContent =
      number.length < 4
        ? "Enter all four digits."
        : "No folder found for that reference.";
    field.focus();
    field.select();
    return;
  }
  field.blur();
  folderSound();
  take(number);
};
$("#prev").onclick = () => navigate(-1);
$("#next").onclick = () => navigate(1);
$("#turn").onclick = turn;
export function inspect(action) {
  if (action === "Search the loose soil") {
    retrieved = true;
    folded.visible = false;
  }
  const archive = action === "Retrieve archive folder";
  if (
    !archive &&
    !(retrieved && (action === "KeyL" || action === "Search the loose soil"))
  )
    return false;
  overlay.hidden = false;
  showHeld(false);
  if (archive) {
    drawer.hidden = false;
    article.hidden = $("#sheet").hidden = true;
    result.textContent = field.value = "";
    field.focus();
    return true;
  }
  readingLetter = true;
  reverse = false;
  index = 0;
  display();
  return true;
}
export function inspectionKey(e) {
  if (e.repeat) return;
  if (!drawer.hidden) return;
  if (e.code === "Space") {
    e.preventDefault();
    turn();
  }
  if (e.code === "ArrowRight") navigate(1);
  if (e.code === "ArrowLeft") navigate(-1);
  if (e.code === "KeyF" && toggleUV()) display();
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.code)) {
    e.preventDefault();
    copy.scrollBy(
      0,
      (e.code.endsWith("Down") ? 1 : -1) *
        (e.code.startsWith("Page") ? copy.clientHeight * 0.85 : 60),
    );
  }
}
