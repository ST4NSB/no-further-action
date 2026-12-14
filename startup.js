import { graphicsMenu, graphics } from "./graphics.js";
import { settings, setSetting } from "./settings.js";
import { prepare, compatible, checkSelection } from "./pipeline.js";

const $ = (s) => document.querySelector(s);
const settingsPanel = $("#settings");
let game;
const menuActions = $("#menu-actions");
function showSettings(show) {
  settingsPanel.hidden = !show;
  menuActions.hidden = show;
}
$("#settings-toggle").onclick = () => showSettings(true);
$("#settings-back").onclick = () => showSettings(false);
for (const name of ["volume", "sensitivity"]) {
  const input = $("#" + name);
  input.value = settings[name];
  const update = () => {
    $("#" + name + "-value").textContent =
      Math.round(settings[name] * 100) + "%";
  };
  update();
  input.oninput = () => {
    setSetting(name, input.value);
    update();
    if (name === "volume") game?.updateVolume();
  };
}

graphicsMenu(() => {
  if (!game) return true;
  try {
    checkSelection();
  } catch (error) {
    alert(error.message);
    return false;
  }
  if (compatible !== (graphics.renderer === "Compatible")) {
    if (
      !confirm(
        "Changing renderer restarts the game and clears this session. Restart now?",
      )
    )
      return false;
    queueMicrotask(() => location.reload());
  } else game.changeGraphics();
  return true;
});
document.addEventListener("keydown", (event) => {
  if (!game && event.key === "Escape") showSettings(false);
});
const start = $("#start-game");
start.textContent = "Load office";
start.disabled = $("#settings-toggle").disabled = false;
start.onclick = async () => {
  start.disabled = $("#settings-toggle").disabled = true;
  start.textContent = "Loading office…";
  try {
    prepare();
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    game = await import("./main.js");
    $("#settings-toggle").disabled = false;
  } catch (error) {
    console.error(error);
    $("#failure p").textContent = error.message || "Unable to load the office.";
    $("#failure").hidden = false;
  }
};
