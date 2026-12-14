import { powered, roomAt } from "./circuits.js";
import { settings } from "./settings.js";
// Quiet room tone and footfalls generated locally, after the first gesture.
let ctx,
  air,
  noise,
  hum,
  master,
  rainGain,
  rainFilter,
  rainPan,
  fan,
  fanPan,
  duct,
  early;
let lastToggle = -1;
function target(param, value, time = 0.24) {
  param.setTargetAtTime(value, ctx.currentTime, time);
}
export function updateVolume() {
  if (master) master.gain.value = settings.volume;
}
function source(rate, volume, cutoff, loop) {
  const sample = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  sample.buffer = noise;
  sample.loop = loop;
  sample.playbackRate.value = rate;
  filter.frequency.value = cutoff;
  gain.gain.value = volume;
  sample.connect(filter).connect(gain).connect(master);
  sample.start(0, Math.random() * 1.5);
  return { sample, filter, gain };
}
export function audio() {
  if (ctx) {
    ctx.resume();
    return;
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  ctx = new Context();
  if (ctx.state === "suspended") ctx.resume();
  master = ctx.createGain();
  master.connect(ctx.destination);
  updateVolume();
  for (let i = 0; i < 9; i++)
    fetch("./steps/" + i + ".ogg")
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((b) => steps.push(b))
      .catch(console.warn);
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  let a = noise.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  air = source(0.82, 0.036, 335, true);
  // Two long, differently paced noise beds avoid an obvious short loop.
  const rainBuffer = ctx.createBuffer(1, ctx.sampleRate * 23, ctx.sampleRate);
  const rainSamples = rainBuffer.getChannelData(0);
  for (let i = 0; i < rainSamples.length; i++)
    rainSamples[i] = Math.random() * 2 - 1;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.018;
  rainFilter = ctx.createBiquadFilter();
  rainPan = ctx.createStereoPanner();
  rainGain.connect(rainFilter).connect(rainPan).connect(master);
  // Random short pane impacts embedded in a long wrapping buffer. The
  // differently pitched rain beds share the samples, not their loop period.
  for (let i = 0; i < 2900; i++) {
    const at = Math.floor(Math.random() * rainSamples.length),
      hz = 880 + Math.random() * 1350;
    const strength = 0.16 + Math.random() ** 5 * 1.8;
    for (let j = 0; j < ctx.sampleRate * 0.036; j++) {
      const t = j / ctx.sampleRate;
      rainSamples[(at + j) % rainSamples.length] +=
        strength *
        (Math.random() * 2 - 1 + 0.15 * Math.sin(t * hz * 6.283)) *
        Math.exp(-t * 250);
    }
  }
  // Low duct resonance, slowly varying with blower load.
  duct = source(0.73, 0.022, 173, true);
  duct.filter.type = "bandpass";
  duct.filter.Q.value = 2.1;
  const drift = ctx.createOscillator(),
    depth = ctx.createGain();
  drift.frequency.value = 0.061;
  depth.gain.value = 13;
  drift.connect(depth).connect(duct.filter.frequency);
  drift.start();
  fan = source(0.68, 0.0001, 113, true);
  fan.filter.type = "bandpass";
  fan.filter.Q.value = 4.4;
  fanPan = ctx.createStereoPanner();
  fan.gain.disconnect();
  fan.gain.connect(fanPan).connect(master);
  const reflection = ctx.createDelay(0.1);
  reflection.delayTime.value = 0.032;
  early = ctx.createGain();
  early.gain.value = 0.04;
  // Single short reflection. No feedback loop.
  air.gain.connect(reflection);
  fan.gain.connect(reflection);
  reflection.connect(early).connect(master);
  for (const [rate, cutoff, level] of [
    [0.83, 730, 0.69],
    [1.13, 3200, 0.34],
  ]) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    source.buffer = rainBuffer;
    source.loop = true;
    source.playbackRate.value = rate;
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(rainGain);
    source.start();
  }
  hum = ctx.createGain();
  hum.connect(master);
  hum.gain.value = 0.006;
  for (let hz of [60, 120.13, 239.9]) {
    let tone = ctx.createOscillator();
    tone.frequency.value = hz;
    tone.connect(hum);
    tone.start();
  }
  document.addEventListener("visibilitychange", () =>
    document.hidden ? ctx.suspend() : ctx.resume(),
  );
}
export function ambience(p, yaw = 0) {
  if (!ctx) return;
  const room = roomAt(p.x, p.z);
  const near = powered("crt")
    ? Math.exp(-0.6 * Math.hypot(p.x - 7.03, p.z + 2.35))
    : 0;
  const windowNear = Math.exp(-Math.max(0, p.x + 8) * 0.29);
  const fanDistance = Math.hypot(p.x - 14.7, p.z - 5.3);
  const pan = (x, z) =>
    (x * Math.cos(yaw) - z * Math.sin(yaw)) / Math.max(1, Math.hypot(x, z));
  target(air.filter.frequency, room === "bathroom" ? 510 : 330 + near * 510);
  target(
    early.gain,
    room === "bathroom" ? 0.19 : room === "kitchen" ? 0.11 : 0.035,
  );
  target(hum.gain, 0.0021 + (powered(room) ? 0.003 : 0) + 0.003 * near);
  target(
    duct.gain.gain,
    0.052 + 0.012 * Math.sin(0.53 * p.z + 0.25 * p.x),
    0.65,
  );
  target(
    fan.gain.gain,
    0.087 * Math.exp(-0.56 * fanDistance) * (room === "kitchen" ? 1 : 0.16),
  );
  target(fanPan.pan, 0.78 * pan(14.7 - p.x, 5.3 - p.z));
  target(rainPan.pan, 0.57 * pan(-8 - p.x, 0) * (0.15 + 0.85 * windowNear));
  target(rainFilter.frequency, 980 + 2300 * windowNear, 0.44);
  target(rainGain.gain, 0.034 + 0.043 * windowNear, 0.45);
}

function burst(delay, duration, cutoff, peak) {
  const at = ctx.currentTime + delay;
  const { sample, gain } = source(1, 0.00001, cutoff, false);
  gain.gain.setValueAtTime(0.00001, at);
  gain.gain.linearRampToValueAtTime(
    peak,
    at + Math.min(0.025, duration * 0.15),
  );
  gain.gain.exponentialRampToValueAtTime(0.00001, at + duration);
  sample.stop(at + duration + 0.01);
}
export function torchSound(on) {
  if (!ctx || !settings.volume || ctx.currentTime - lastToggle < 0.045) return;
  lastToggle = ctx.currentTime;
  burst(0, 0.032, on ? 2600 : 1780, 0.105);
  burst(0.016, 0.043, 810, 0.067);
}
export function folderSound() {
  if (!ctx || !settings.volume) return;
  burst(0, 0.13, 680, 0.19);
  burst(0.045, 0.46, 375, 0.144);
  burst(0.18, 0.22, 1480, 0.065);
  burst(0.245, 0.32, 3300, 0.039);
}
export function reviewSound({ decision }) {
  if (!ctx || !settings.volume) return;
  const hz = decision === "approve" ? 415.3 : 369.99;
  for (const [pitch, delay] of [
    [hz, 0],
    [hz * 1.12246, 0.088],
  ]) {
    const t = ctx.currentTime + delay,
      tone = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.frequency.value = pitch;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.037, t + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.00001, t + 0.27);
    tone.connect(gain).connect(master);
    tone.start(t);
    tone.stop(t + 0.28);
  }
}

const steps = [];
let foot = 1,
  last;
export function step(speed) {
  if (!ctx || !steps.length || speed < 0.18) return;
  foot *= -1;
  let buf = steps[Math.floor(Math.random() * steps.length)];
  if (buf === last) buf = steps[(steps.indexOf(buf) + 1) % steps.length];
  last = buf;
  const t = ctx.currentTime,
    energy = Math.min(1, speed / 1.6);
  const pan = ctx.createStereoPanner();
  pan.pan.value = foot * 0.13;
  pan.connect(master);
  const damp = ctx.createBiquadFilter();
  damp.frequency.value = 790 + Math.random() * 490;
  damp.Q.value = 0.4;
  damp.connect(pan);
  function sole(delay, pitch, volume) {
    const src = ctx.createBufferSource(),
      gain = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = pitch;
    const at = t + delay;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume * energy, at + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + buf.duration / pitch);
    src.connect(gain).connect(damp);
    src.start(at);
  }
  sole(0, 0.71 + Math.random() * 0.14, 0.25 + Math.random() * 0.09);
  sole(0.061 + Math.random() * 0.033, 1.02 + Math.random() * 0.14, 0.079);
  // Fabric brushing under the trailing toe.
  const { sample, gain } = source(0.83, 0.00001, 2020, false);
  gain.gain.linearRampToValueAtTime(0.013 * energy, t + 0.095);
  gain.gain.exponentialRampToValueAtTime(0.00001, t + 0.255);
  sample.stop(t + 0.26);
}
export function clickSound(switching = false) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const { sample, gain } = source(1, 0.0001, switching ? 1550 : 2440, false);
  gain.gain.linearRampToValueAtTime(switching ? 0.16 : 0.042, t + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
  gain.gain.linearRampToValueAtTime(switching ? 0.085 : 0.017, t + 0.037);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.062);
  sample.stop(t + 0.07);
}

// Two soft, overlapping bell tones through the same master bus as the office.
export function discoverySound() {
  if (!ctx || !settings.volume) return;
  const now = ctx.currentTime;
  for (const [hz, delay, peak] of [
    [523.25, 0, 0.044],
    [783.99, 0.14, 0.032],
  ]) {
    const tone = ctx.createOscillator(),
      envelope = ctx.createGain();
    const start = now + delay;
    tone.frequency.value = hz;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(peak, start + 0.018);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);
    tone.connect(envelope).connect(master);
    tone.start(start);
    tone.stop(start + 0.74);
  }
}
