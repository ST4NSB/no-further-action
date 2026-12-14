// Slab order is shared with the offline baker. Zero is unswitched exterior light.
export const channels = [
  "night",
  "office",
  "conference",
  "kitchen",
  "storage",
  "bathroom",
  "crt",
];
const rooms = [
  ["conference", -8, -1.4, -6, -2.65],
  ["kitchen", 9.2, 15.3, 1.2, 6],
  ["storage", 13, 20, -6, -1.2],
  ["bathroom", 15.3, 20, 1.2, 6],
];
export function roomAt(x, z) {
  return (
    rooms.find(([, l, r, a, b]) => x >= l && x <= r && z >= a && z <= b)?.[0] ??
    "office"
  );
}
export const power = new Float32Array(channels.length);
power[0] = 1;
export const powered = (name) => !!power[channels.indexOf(name)];
const listeners = new Map(channels.map((name) => [name, []]));
export function connect(name, fn) {
  listeners.get(name).push(fn);
  fn(powered(name));
}
export function supply(name, on) {
  if (name === "night" || !listeners.has(name))
    throw Error("Invalid circuit " + name);
  power[channels.indexOf(name)] = Number(on);
  for (const fn of listeners.get(name)) fn(on);
}
export function wire(name, light) {
  const intensity = light.intensity;
  connect(name, (on) => (light.intensity = on ? intensity : 0));
}
export const roomShader = `
uniform float circuits[${channels.length}];
float roomPower(vec2 p){
 ${rooms.map(([name, l, r, a, b]) => `if(p.x>=${l.toFixed(3)} && p.x<=${r.toFixed(3)} && p.y>=${a.toFixed(3)} && p.y<=${b.toFixed(3)}) return circuits[${channels.indexOf(name)}];`).join("\n")}
 return circuits[1];
}
`;
