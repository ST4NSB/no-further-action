const levels = ["Full", "Medium", "Low", "Minimal"];
const options = {
  renderer: ["Renderer", ["HDR", "Compatible"]],
  scale: ["3D resolution", [100, 90, 80, 70, 60, 50, 40]],
  shadows: ["Shadows", levels],
  reflection: ["Reflections", levels],
  rain: ["Rain & glass", levels],
  ao: ["Ambient occlusion", ["Full", "Medium", "Low", "Off"]],
  post: ["Post-processing", levels],
  textures: ["Surface textures", ["Full", "Half", "Quarter"]],
  aa: ["Anti-aliasing", ["FXAA + refine", "FXAA", "Off"]],
  fps: ["Frame limit", [0, 30, 60, 120]],
};
function preset(scale, level, textures, aa) {
  return {
    renderer: level === 3 ? "Compatible" : "HDR",
    scale,
    shadows: levels[level],
    reflection: levels[level],
    rain: levels[level],
    ao: options.ao[1][level],
    post: levels[level],
    textures,
    aa,
    fps: 0,
  };
}
export const presets = {
  Default: preset(100, 0, "Full", "FXAA + refine"),
  Medium: preset(80, 1, "Full", "FXAA"),
  Low: preset(60, 2, "Half", "FXAA"),
  "Very Low": preset(40, 3, "Quarter", "Off"),
};
const key = "office.graphics.v1";
export const graphics = { ...presets.Default };
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && !saved.renderer)
    saved.renderer = Object.keys(options).every(k => k === "renderer" || saved[k] === presets["Very Low"][k])
      ? "Compatible" : "HDR";
  if (
    saved &&
    Object.entries(options).every(([k, [, values]]) =>
      values.includes(saved[k]),
    )
  )
    for (const k of Object.keys(options)) graphics[k] = saved[k];
} catch {}
if (globalThis.location?.hash === "#retry-very-low") {
  Object.assign(graphics, presets["Very Low"]);
  try { localStorage.setItem(key, JSON.stringify(graphics)); } catch {}
  history.replaceState(null, "", location.pathname + location.search);
}
export function quality(name, values) {
  return values[options[name][1].indexOf(graphics[name])];
}

export function graphicsMenu(apply) {
  const panel = document.querySelector("#graphics");
  const controls = {};
  function select(name, label, values, change) {
    const row = document.createElement("label");
    const control = document.createElement("select");
    control.id = "graphics-" + name;
    for (const value of values) {
      const text =
        name === "scale"
          ? value + "%"
          : name === "fps"
            ? value
              ? value + " FPS"
              : "Unlimited"
            : value;
      control.add(new Option(text, value));
    }
    control.onchange = () => change(values[control.selectedIndex]);
    row.append(label, control);
    panel.append(row);
    return control;
  }
  function sync() {
    picker.value =
      Object.keys(presets).find((p) =>
        Object.keys(options).every((k) => graphics[k] === presets[p][k]),
      ) || "Custom";
    for (const k in controls) controls[k].value = graphics[k];
  }
  function update(patch) {
    const previous = { ...graphics };
    Object.assign(graphics, patch);
    if (apply() === false) Object.assign(graphics, previous);
    sync();
    try {
      localStorage.setItem(key, JSON.stringify(graphics));
    } catch {}
  }
  const picker = select(
    "preset",
    "Quality preset",
    [...Object.keys(presets), "Custom"],
    (p) => update(presets[p]),
  );
  picker.lastChild.disabled = true;
  for (const [k, [label, values]] of Object.entries(options))
    controls[k] = select(k, label, values, (value) => update({ [k]: value }));
  document.querySelector("#graphics-reset").onclick = () =>
    update(presets.Default);
  sync();
}
