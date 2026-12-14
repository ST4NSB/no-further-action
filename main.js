import "./lightData.js";
import { touch, installTouch, suspended } from "./mobile.js";
import { updateWeather } from "./weather.js";
import { inspect, closeInspection, inspectionKey, facingDocument, showHeld } from "./inspection.js";
import { uvPickupAt, collectUV, toggleUV, updateUV, uvState } from "./uv.js";
import { graphicsMenu, graphics } from "./graphics.js";
import { settings, setSetting } from "./settings.js";
import { updateVolume, reviewSound, torchSound } from "./sound.js";
import { layers } from "./panelLight.js";
import { transport, lightAt } from "./transport.js";
import { powered, channels } from "./circuits.js";
import { switchAt } from "./switch.js";
import { audio, ambience, clickSound } from "./sound.js";
import * as T from "three";
import {
  camera,
  view,
  applyGraphics,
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
import { shift } from "./records.js";
import { keys, velocity, move, look, collides } from "./player.js";
const $ = (s) => document.querySelector(s);
const menu = $("main"),
  start = $("main button"),
  dot = $("#dot"),
  hint = $("#hint"),
  leave = $("#leave");
const settingsPanel = $("#settings");
const menuActions = $("#menu-actions");
function showSettings(show) { settingsPanel.hidden = !show; menuActions.hidden = show; }
$("#settings-toggle").onclick = () => showSettings(true);
$("#settings-back").onclick = () => showSettings(false);
for (const name of ["volume", "sensitivity"]) {
  const input = $("#" + name);
  input.value = settings[name];
  const update = () => { $("#" + name + "-value").textContent = Math.round(settings[name] * 100) + "%"; };
  update();
  input.oninput = () => { setSetting(name, input.value); update(); if (name === "volume") updateVolume(); };
}
build(screen);
lighting();
reflections();
applyGraphics();
graphicsMenu(() => {
  try { applyGraphics(); }
  catch { $("#failure").hidden = false; return; }
  dirty = true;
  nextFrame = 0;
});
camera.position.set(0.02, 1.58, 4.88);
camera.rotation.set(-0.141, 0.98, 0);
const ray = new T.Raycaster(),
  center = new T.Vector2();
let state = "menu",
  last = performance.now(),
  dirty = true,
  transition,
  hadPointerLock = false;
let objectiveStage = 0;
const objective = $("#objective");
function updateObjective() {
  objective.textContent = shift.canLeave ? "You may now leave the office." : objectiveStage >= 3
    ? `Complete your assigned case reviews. (${shift.completed}/3)`
    : ["Turn on the office lights.", "Go to your workstation — Desk 05.", "Switch on your computer."][objectiveStage];
}
shift.subscribe(updateObjective);
shift.subscribe(reviewSound);
updateObjective();
function facingExit() {
  if (!shift.canLeave) return false;
  camera.updateMatrixWorld();
  ray.setFromCamera(center, camera);
  const p = new T.Vector3();
  return !!ray.ray.intersectBox(new T.Box3(new T.Vector3(-0.65, 0, 5.75), new T.Vector3(0.65, 2.26, 6.05)), p) && p.distanceTo(ray.ray.origin) < 1.85;
}
function endShift() {
  state = "ending";
  keys.clear(); velocity.set(0, 0, 0);
  hint.hidden = dot.hidden = objective.hidden = true;
  showHeld(false); releasePointer();
  $("#secret-total").textContent = `Secrets discovered: ${shift.secretCount}/2`;
  const secrets = [["drawing", "What does the arrow on the child's drawing mean?", "Did the child mention anything about the lighting during the interview?"], ["letter", "What did Michael need the UV torch for?", "Michael may have left something inside the bathroom stall."]];
  const container = $("#ending-secrets");
  container.replaceChildren();
  secrets.forEach(([id, first, second], i) => {
    const section = document.createElement("div"); section.className = "secret";
    const status = document.createElement("p"); status.textContent = `Secret 0${i + 1} — ${shift.hasSecret(id) ? "Discovered" : "Undiscovered"}`; section.append(status);
    if (!shift.hasSecret(id)) {
      const addHint = (label, text, next) => {
        const button = document.createElement("button"); button.textContent = label;
        button.onclick = () => { const p = document.createElement("p"); p.textContent = text; button.replaceWith(p); if (next) addHint("Reveal hint 2", second, false); };
        section.append(button);
      };
      addHint("Reveal hint 1", first, true);
    }
    container.append(section);
  });
  const ending = $("#ending"); ending.hidden = false;
  requestAnimationFrame(() => ending.classList.add("visible"));
}
$("#return-menu").onclick = () => location.reload();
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
  if (name === "office" && powered(name) && objectiveStage === 0) { objectiveStage = 1; updateObjective(); }
  dirty = true;
}
function releasePointer() {
  hadPointerLock = false;
  if (document.pointerLockElement) document.exitPointerLock?.();
}
function requestPointer() {
  if (!touch) view.requestPointerLock?.()?.catch(() => {});
}
function walk(lockPointer = true) {
  audio();
  state = "walk";
  dirty = true;
  showHeld(true);
  menu.hidden = true;
  objective.hidden = false;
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
  objective.hidden = true;
  menu.hidden = false;
  showSettings(false);
  start.innerHTML = "Resume <b>→</b>";
}
start.onclick = () => {
  if (suspended) return;
  if (touch) window.screen.orientation?.lock?.("landscape").catch(() => {});
  walk();
};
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
  objectiveStage = 3; updateObjective();
  computer.start();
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
let draggingComputerScroll = false, consumedScrollClick = false;
view.onmousedown = (e) => {
  consumedScrollClick = false;
  if (state !== "pc" || e.button !== 0) return;
  const p = mouse(e);
  if (p && computer.startScroll(...p)) { draggingComputerScroll = true; consumedScrollClick = true; dirty = true; }
};
window.addEventListener("mouseup", () => { if (draggingComputerScroll) { draggingComputerScroll = false; computer.endScroll(); } });
view.onmousemove = (e) => {
  if (state === "walk" && document.pointerLockElement) {
    look(e);

    dirty = true;
  } else if (state === "pc") {
    let p = mouse(e);
    if (draggingComputerScroll && p && computer.dragScroll(p[1])) dirty = true;
    view.style.cursor = p ? computer.cursor(...p) : "";
  }
};
view.onclick = (e) => { if (!touch) interact(e); };
function interact(e) {
  if (consumedScrollClick) { consumedScrollClick = false; return; }
  if (!touch && state === "walk" && !document.pointerLockElement) {
    requestPointer();
    return;
  }
  const wall = state === "walk" && facingSwitch();
  const target = state === "walk" && documentTarget();
  if (state === "walk" && facingExit()) endShift();
  else if (wall) flip(wall);
  else if (state === "walk" && facingUV()) {
    if (collectUV()) {
      const notice = $("#torch-notice");
      notice.hidden = false;
      setTimeout(() => (notice.hidden = true), 6000);
    }
    showHeld(true); clickSound(); dirty = true;
  }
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
  if (suspended || e.target.closest?.("#typing")) return;
  if (state === "menu" && !settingsPanel.hidden && e.key === "Escape") { e.preventDefault(); showSettings(false); return; }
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
    if (e.code === "KeyF" && !e.repeat) { if (toggleUV()) { torchSound(uvState().enabled); dirty = true; } }
    keys.add(e.code);
  }
};
window.onkeyup = (e) => keys.delete(e.code);
view.onwheel = (e) => {
  if (state === "pc") {
    computer.scroll(e.deltaY, mouse(e)?.[0] ?? 800);
    dirty = true;
  }
};
const syncTouch = touch && installTouch({
  state: () => state,
  change: () => { dirty = true; },
  interact: () => { if (state === "walk") interact(); },
  pause, note: () => examine("KeyL"),
  torch: () => { if (toggleUV()) { torchSound(uvState().enabled); dirty = true; } },
  leave: () => exitPC(false),
});
let weatherFrame = 0, nextFrame = 0;
function tick(t) {
  if (suspended || (touch && document.hidden)) {
    last = t;
    requestAnimationFrame(tick);
    return;
  }
  updateWeather(t * 0.001);
  if (!document.hidden && t >= weatherFrame) {
    // The simulation clock always runs. Only schedule weather-only redraws
    // when the west window wall can contribute pixels.
    dirty ||= camera.layers.isEnabled(4);
    weatherFrame = t + 1000/30;
  }
  const dt = Math.min(0.25, (t - last) / 1000);
  last = t;
  if (state === "walk") {
    // Keep collision steps short even when a frame takes longer than 50 ms.
    const steps = Math.max(1, Math.ceil(dt / 0.05));
    for (let i = 0; i < steps; i++) dirty = move(dt / steps) || dirty;
    if (objectiveStage < 2 && Math.hypot(camera.position.x - screen.position.x, camera.position.z - screen.position.z) < 2.2) { objectiveStage = 2; updateObjective(); }
    if (dirty) {
      updateUV();
      const wall = facingSwitch();
      // facingSwitch prepared the centre ray for all three tests.
      const pickup = uvPickupAt(ray);
      const target = facingDocument(ray.ray);
      const exit = facingExit();
      const hidden = !exit && !wall && !pickup && !target && !canUse();
      if (hint.hidden !== hidden) hint.hidden = hidden;
      const prompt = hidden ? "" : exit ? "Leave office" : wall
        ? `Click to turn ${wall === "storage" ? "archive" : wall} lights ${powered(wall) ? "off" : "on"}`
        : pickup ? "Click to collect UV torch" : target ? "Click to " + target.toLowerCase() : powered("crt")
          ? "Click to use computer"
          : "Click to turn on computer";
      if (hint.textContent !== prompt) hint.textContent = prompt;
    }
  }
  if (state === "in" || state === "out") {
    animate(dt);
    dirty = true;
  }
  if (state === "pc" && computer.tick()) dirty = true;
  if (touch) syncTouch();
  // Gate only drawing. Input, movement and timers still run every animation frame.
  requestAnimationFrame(tick);
  if (graphics.fps) {
    if (t + 0.5 < nextFrame) return;
    const interval = 1000 / graphics.fps;
    nextFrame = (t - nextFrame >= interval ? t : nextFrame) + interval;
  }
  if (touch && state === "pc") return;
  if (dirty) {
    if (state === "inspect") updateUV();
    ambience(camera.position,camera.rotation.y);
    render(state === "pc");
    dirty = false;
  } else if (state === "walk" || state === "menu") refine();
}
// Warm the other directions before Start Game. First-use shader compilation
// and texture uploads otherwise block the first fast turn away from the desk.
const initialYaw = camera.rotation.y;
for (const offset of [Math.PI, Math.PI / 2, -Math.PI / 2]) {
  camera.rotation.y = initialYaw + offset;
  render();
}
camera.rotation.y = initialYaw;
tick(performance.now());
start.disabled = false;
start.innerHTML = "Start Game <b>→</b>";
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
