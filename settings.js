const defaults = { volume: 1, sensitivity: 1 };
let saved = {};
try { saved = JSON.parse(localStorage.getItem('office.settings') || '{}'); } catch {}
const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;
export const settings = {
  volume: clamp(saved.volume ?? defaults.volume, 0, 1, 1),
  sensitivity: clamp(saved.sensitivity ?? defaults.sensitivity, 0.5, 2, 1),
};
export function setSetting(key, value) {
  if (key === 'volume') settings.volume = clamp(value, 0, 1, 1);
  else if (key === 'sensitivity') settings.sensitivity = clamp(value, 0.5, 2, 1);
  else return;
  try { localStorage.setItem('office.settings', JSON.stringify(settings)); } catch {}
}
