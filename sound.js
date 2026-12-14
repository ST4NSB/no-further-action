import { settings } from "./settings.js";
// Quiet room tone and footfalls generated locally, after the first gesture.
let ctx, air, noise, hum, master, rainGain;
export function updateVolume() { if (master) master.gain.value = settings.volume; }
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
  ctx = new AudioContext();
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
  for (let i = 0; i < rainSamples.length; i++) rainSamples[i] = Math.random() * 2 - 1;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.018;
  rainGain.connect(master);
  for (const [rate, cutoff, level] of [[0.83, 480, 0.65], [1.13, 1350, 0.16]]) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = rainBuffer; source.loop = true; source.playbackRate.value = rate;
    filter.type = "lowpass"; filter.frequency.value = cutoff; gain.gain.value = level;
    source.connect(filter).connect(gain).connect(rainGain); source.start();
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
export function ambience(p) {
  if (!ctx) return;
  const near = Math.exp(-0.6 * Math.hypot(p.x - 7.03, p.z + 2.35));
  air.filter.frequency.setTargetAtTime(310 + near * 510, ctx.currentTime, 0.25);
  hum.gain.setTargetAtTime(0.004 + 0.005 * near, ctx.currentTime, 0.3);
  const windowNear = Math.exp(-Math.max(0, p.x + 8) * 0.48);
  rainGain.gain.setTargetAtTime(0.018 + 0.038 * windowNear, ctx.currentTime, 0.6);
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
  for (const [hz, delay, peak] of [[523.25, 0, 0.044], [783.99, 0.14, 0.032]]) {
    const tone = ctx.createOscillator(), envelope = ctx.createGain();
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
