import { stick, velocity, keys, look } from "./player.js";
import { computer } from "./computer.js";
import { hasNote } from "./inspection.js";
import { uvState } from "./uv.js";
import { clickSound, audio } from "./sound.js";

export const touch = document.documentElement.classList.contains("touch");
const $ = (id) => document.getElementById(id);
export let suspended = false;

// Each surface owns its pointer, so lifting the looking thumb never stops motion.
function drag(element, start, move, end) {
  let pointer = null;
  element.onpointerdown = (e) => {
    if (pointer !== null || suspended) return;
    pointer = e.pointerId;
    element.setPointerCapture(pointer);
    start(e);
  };
  element.onpointermove = (e) => {
    if (pointer === e.pointerId) move(e);
  };
  element.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    pointer = null;
    end(e);
  };
  const cancel = () => {
    if (pointer !== null) {
      pointer = null;
      end(null);
    }
  };
  element.onlostpointercapture = element.onpointercancel = (e) => {
    if (pointer === e.pointerId) cancel();
  };
  return cancel;
}

export function installTouch({
  state,
  change,
  interact,
  pause,
  note,
  torch,
  leave,
}) {
  const pad = $("pad"),
    terminal = $("terminal"),
    stickBase = $("stick"),
    run = $("sprint");
  const monitor = $("monitor"),
    canvas = computer.canvas,
    form = $("typing"),
    input = form.querySelector("input");
  monitor.append(canvas);
  // Use the visual viewport for text entry only. A keyboard doesn't rotate the game.
  window.visualViewport?.addEventListener("resize", () => {
    $("drawer").style.setProperty(
      "--visible-height",
      Math.max(70, window.visualViewport.height - 16) + "px",
    );
  });
  $("sensitivity").parentElement.firstChild.textContent = "Look sensitivity ";
  $("torch-notice").lastChild.textContent = "Tap UV to turn it on or off.";
  $("close-doc").textContent = "Close";
  $("turn").textContent = "Flip";
  $("sheet").onclick = () => $("sheet").classList.toggle("large");
  function steer(e) {
    const r = stickBase.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2,
      z = e.clientY - r.top - r.height / 2;
    const radius = r.width * 0.35,
      length = Math.max(radius, Math.hypot(x, z));
    stick.x = x / length;
    stick.z = z / length;
    stickBase.firstElementChild.style.transform =
      "translate(" + stick.x * radius + "px," + stick.z * radius + "px)";
  }
  const stop = drag(stickBase, steer, steer, () => {
    stick.x = stick.z = 0;
    stickBase.firstElementChild.style.transform = "";
  });
  let last;
  const stopLook = drag(
    $("look"),
    (e) => (last = e),
    (e) => {
      const scale = 1250 / innerWidth;
      look({
        movementX: (e.clientX - last.clientX) * scale,
        movementY: (e.clientY - last.clientY) * scale,
      });
      last = e;
      change();
    },
    () => (last = null),
  );
  run.onclick = () =>
    run.setAttribute("aria-pressed", (stick.run = !stick.run));
  $("use").onclick = interact;
  $("pause").onclick = pause;
  $("uv").onclick = torch;
  $("note").onclick = note;
  $("pc-back").onpointerup = leave;
  // A swipe may suppress compatibility mouse clicks on the next tap.
  $("zoom").onpointerup = () => {
    const large = monitor.classList.toggle("large");
    $("zoom").textContent = large ? "Fit" : "Zoom";
    monitor.scrollTop = monitor.scrollLeft = 0;
  };
  function dismiss() {
    input.blur();
    form.hidden = true;
  }
  $("dismiss").onclick = dismiss;
  input.oninput = () => {
    if (computer.info.app === "Notes") {
      for (const key of input.value) computer.key({ key, preventDefault() {} });
      input.value = "";
    } else {
      computer.textValue(input.value);
      computer.refresh();
    }
  };
  input.onbeforeinput = (e) => {
    if (
      computer.info.app === "Notes" &&
      e.inputType === "deleteContentBackward"
    )
      computer.key({ key: "Backspace", preventDefault() {} });
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    computer.key({ key: "Enter", preventDefault() {} });
    dismiss();
  };
  let origin, previous, moved;
  const stopPC = drag(
    canvas,
    (e) => {
      origin = previous = e;
      moved = false;
    },
    (e) => {
      if (
        !moved &&
        Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) < 6
      )
        return;
      moved = true;
      if (monitor.classList.contains("large")) {
        monitor.scrollBy(
          previous.clientX - e.clientX,
          previous.clientY - e.clientY,
        );
      } else {
        const r = canvas.getBoundingClientRect();
        computer.scroll(
          ((previous.clientY - e.clientY) * 600) / r.height,
          ((origin.clientX - r.left) * 800) / r.width,
        );
      }
      previous = e;
    },
    (e) => {
      if (!e || moved) return;
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) * 800) / r.width,
        y = ((e.clientY - r.top) * 600) / r.height;
      const typing = computer.cursor(x, y) === "text";
      dismiss();
      clickSound();
      computer.click(x, y);
      if (typing) {
        form.hidden = false;
        input.value = computer.textValue();
        input.maxLength = computer.info.app === "Records" ? 20 : 256;
        input.focus({ preventScroll: true });
        input.select();
      }
    },
  );
  function reset() {
    stop();
    stopLook();
    stopPC();
    keys.clear();
    velocity.set(0, 0, 0);
    stick.run = false;
    run.setAttribute("aria-pressed", "false");
  }
  const portrait = matchMedia("(orientation: portrait)");
  function orientation() {
    reset();
    if (portrait.matches) {
      document.activeElement?.blur();
      suspended = true;
    } else if (state() === "menu") suspended = false;
    $("rotate").hidden = !suspended;
    $("rotate").querySelector("p").textContent = portrait.matches
      ? "Please rotate your device to play."
      : "Paused";
    $("continue").hidden = portrait.matches;
    change();
  }
  $("continue").onclick = () => {
    if (portrait.matches) return;
    suspended = false;
    $("rotate").hidden = true;
    audio();
    change();
  };
  portrait.addEventListener("change", orientation);
  window.addEventListener("orientationchange", reset);
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("resize", orientation);
  window.addEventListener("pagehide", reset);
  orientation();
  let current;
  return () => {
    const mode = state();
    if (current !== mode) {
      current = mode;
      reset();
      pad.hidden = mode !== "walk";
      terminal.hidden = mode !== "pc";
      if (terminal.hidden) dismiss();
      if (mode === "walk") monitor.classList.remove("large");
      if (mode === "pc") $("zoom").textContent = "Zoom";
    }
    if (mode === "walk") {
      const uv = uvState();
      if ($("uv").hidden === uv.owned) $("uv").hidden = !uv.owned;
      if ($("uv").ariaPressed !== String(uv.enabled))
        $("uv").setAttribute("aria-pressed", uv.enabled);
      if ($("note").hidden === hasNote()) $("note").hidden = !hasNote();
      const hint = $("hint");
      if ($("use").hidden !== hint.hidden) $("use").hidden = hint.hidden;
      const action = "Interact · " + hint.textContent.replace(/^Click to /, "");
      if ($("use").textContent !== action) $("use").textContent = action;
    }
  };
}
