import { inspect, closeInspection, inspectionKey, facingDocument, showHeld } from "./inspection.js";
import { uvPickupAt, collectUV, toggleUV, updateUV, uvState } from "./uv.js";
import { settings, setSetting } from "./settings.js";
import { updateVolume } from "./sound.js";
import { layers } from "./panelLight.js";
import { transport, lightAt } from "./transport.js";
import { powered, channels } from "./circuits.js";
import { switchAt } from "./switch.js";
import { audio, ambience, clickSound } from "./sound.js";
import * as T from "three";
import {
  camera,
  view,
  lighting,
  toggleLights,
  reflections,
  render,
  refine,
  validateHDR,
  resize,
} from "./render.js";
import { build } from "./office.js";
import { screen, computer } from "./computer.js";
import { keys, velocity, move, look, collides } from "./player.js";
const $ = (s) => document.querySelector(s);
const menu = $("main"),
  start = $("main button"),
  dot = $("#dot"),
  hint = $("#hint"),
  leave = $("#leave");
const settingsPanel = $("#settings");
$("#settings-toggle").onclick = () => { settingsPanel.hidden = !settingsPanel.hidden; };
for (const name of ["volume", "sensitivity"]) {
  const input = $("#" + name);
  input.value = settings[name];
  input.oninput = () => { setSetting(name, input.value); if (name === "volume") updateVolume(); };
}
build(screen);
lighting();
reflections();
camera.position.set(0.02, 1.58, 4.88);
camera.rotation.set(-0.141, 0.98, 0);
const ray = new T.Raycaster(),
  center = new T.Vector2();
let state = "menu",
  last = performance.now(),
  dirty = true,
  transition,
  hadPointerLock = false;
function aim(mouse = center) {
  camera.updateMatrixWorld();
  ray.setFromCamera(mouse, camera);
  return ray.intersectObject(screen)[0];
}
function canUse() {
  const p = camera.position;
  return p.z > screen.position.z && Math.abs(p.x - screen.position.x) < 1.02 && aim()?.distance < 2.22;
}
function facingSwitch() {
  camera.updateMatrixWorld();
  ray.setFromCamera(center, camera);
  return switchAt(ray.ray);
}
function documentTarget() {
  camera.updateMatrixWorld();
  ray.setFromCamera(center, camera);
  return facingDocument(ray.ray);
}
function examine(action) {
  dirty = true;
  if (!inspect(action)) return;
  keys.clear();
  velocity.set(0,0,0);
  state = "inspect";
  hint.hidden = dot.hidden = true;
  showHeld(false);
  releasePointer();
}
function closeDocument(lockPointer) {
  closeInspection();
  walk(lockPointer);
}
$("#close-doc").onclick = () => closeDocument(true);
$("#new-game").onclick = () => location.reload();
function facingUV() {
  camera.updateMatrixWorld();
  ray.setFromCamera(center, camera);
  return uvPickupAt(ray);
}
function flip(name = "office") {
  clickSound(true);
  toggleLights(name);
  dirty = true;
}
function releasePointer() {
  hadPointerLock = false;
  if (document.pointerLockElement) document.exitPointerLock();
}
function requestPointer() {
  view.requestPointerLock()?.catch(() => {});
}
function walk(lockPointer = true) {
  audio();
  state = "walk";
  dirty = true;
  showHeld(true);
  menu.hidden = true;
  dot.hidden = false;
  if (lockPointer) requestPointer();
}
function pause() {
  velocity.set(0, 0, 0);
  state = "menu";
  showHeld(false);
  $("#new-game").hidden = false;
  keys.clear();
  hint.hidden = dot.hidden = true;
  menu.hidden = false;
  start.innerHTML = "Resume <b>→</b>";
}
start.onclick = walk;
document.onpointerlockchange = () => {
  const locked = document.pointerLockElement === view;
  if (!locked && hadPointerLock && state === "walk") pause();
  hadPointerLock = locked;
};
window.onblur = () => keys.clear();
window.onresize = () => {
  resize();
  dirty = true;
  if (state === "pc") focusScreen();
};
function focusScreen() {
  camera.position.copy(screen.position);
  camera.position.z +=
    (0.15 / Math.tan((camera.fov * Math.PI) / 360)) *
    Math.max(1.32, 1.53 / camera.aspect);
  camera.rotation.set(0, 0, 0);
}
function enter() {
  if (!powered("crt")) toggleLights("crt");
  velocity.set(0, 0, 0);
  keys.clear();
  state = "in";
  showHeld(false);
  updateUV(true);
  hint.hidden = dot.hidden = true;
  releasePointer();
  transition = {
    pos: camera.position.clone(),
    q: camera.quaternion.clone(),
    t: 0,
  };
}
function exitPC(lockPointer = true) {
  if (state !== "pc") return;
  state = "out";
  leave.hidden = true;
  view.style.cursor = "";
  if (lockPointer) requestPointer();
}
leave.onclick = () => exitPC(true);
function animate(dt) {
  const a = transition;
  a.t = T.MathUtils.clamp(a.t + (state === "in" ? 1 : -1) * dt * 1.35, 0, 1);
  focusScreen();
  const t = T.MathUtils.smootherstep(a.t, 0, 1);
  camera.position.lerp(a.pos, 1 - t);
  camera.quaternion.slerp(a.q, 1 - t);
  if (a.t === 1) {
    state = "pc";
    leave.hidden = false;
  }
  if (a.t === 0) {
    state = "walk";
    showHeld(true);
    dot.hidden = false;
  }
}
function mouse(e) {
  const hit = aim(
    new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ),
  );
  return hit ? [hit.uv.x * 800, (1 - hit.uv.y) * 600] : null;
}
view.onmousemove = (e) => {
  if (state === "walk" && document.pointerLockElement) {
    look(e);

    dirty = true;
  } else if (state === "pc") {
    let p = mouse(e);
    view.style.cursor = p ? computer.cursor(...p) : "";
  }
};
view.onclick = (e) => {
  if (state === "walk" && !document.pointerLockElement) {
    requestPointer();
    return;
  }
  const wall = state === "walk" && facingSwitch();
  const target = state === "walk" && documentTarget();
  if (wall) flip(wall);
  else if (state === "walk" && facingUV()) { collectUV(); showHeld(true); clickSound(); dirty = true; }
  else if (target) examine(target);
  else if (state === "walk" && canUse()) enter();
  else if (state === "pc") {
    let p = mouse(e);
    if (p) {
      clickSound();
      computer.click(...p);
      dirty = true;
    }
  }
};
window.onkeydown = (e) => {
  if (state === "inspect") {
    if (e.key === "Escape") { e.preventDefault(); closeDocument(false); }
    else inspectionKey(e);
    return;
  }
  if (state === "pc") {
    if (e.key === "Escape") { e.preventDefault(); exitPC(false); }
    else {
      if (!e.repeat) clickSound();
      computer.key(e);
      dirty = true;
    }
  } else if (state === "walk") {
    if (e.key === "Escape") { e.preventDefault(); pause(); releasePointer(); return; }
    if (e.code === "KeyL" && !e.repeat) return examine(e.code);
    if (e.code === "KeyF" && !e.repeat) { if (toggleUV()) dirty = true; }
    keys.add(e.code);
  }
};
window.onkeyup = (e) => keys.delete(e.code);
view.onwheel = (e) => {
  if (state === "pc") {
    computer.scroll(e.deltaY);
    dirty = true;
  }
};
function tick(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (state === "walk") {
    dirty = move(dt) || dirty;
    updateUV();
    if (dirty) {
      const wall = facingSwitch();
      const pickup = facingUV();
      const target = documentTarget();
      hint.hidden = !wall && !pickup && !target && !canUse();
      hint.textContent = wall
        ? `Click to turn ${wall === "storage" ? "archive" : wall} lights ${powered(wall) ? "off" : "on"}`
        : pickup ? "Click to collect UV flashlight" : target ? "Click to " + target.toLowerCase() : powered("crt")
          ? "Click to use computer"
          : "Click to turn on computer";
    }
  }
  if (state === "in" || state === "out") {
    animate(dt);
    dirty = true;
  }
  if (state === "pc" && computer.tick()) dirty = true;
  if (dirty) {
    if (state === "inspect") updateUV();
    ambience(camera.position);
    render(state === "pc");
    dirty = false;
  } else if (state === "walk" || state === "menu") refine();
  requestAnimationFrame(tick);
}
tick(performance.now());
start.disabled = false;
start.innerHTML = "Enter office <b>→</b>";
if (import.meta.env.DEV)
  window.office = {
    documentTarget, flip,
    powered,
    lightAt,
    facingSwitch,
    setLights(names) {
      for (const name of channels.slice(1))
        if (names.includes(name) !== powered(name)) toggleLights(name);
    },
    baked: { layers, transport },
    camera,
    render,
    refine,
    validateHDR,
    collides,
    computer, screen, canUse, uvState, collectUV, toggleUV, updateUV, facingUV, move, keys,
    get lightsOn() {
      return powered("office");
    },
    get state() {
      return state;
    },
  };
