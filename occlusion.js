import * as T from "three";
// Density field in 5 cm cells, with room for filtering outside the walls.
const w = 576,
  h = 80,
  d = 256;
const density = new Uint8Array(w * h * d);
export function occupy(geometry) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  if (
    max.y > 2.91 ||
    max.y - min.y < 0.024 ||
    max.z - min.z < 0.02 ||
    max.x - min.x < 0.02
  )
    return;
  const x0 = Math.round((min.x + 8.4) * 20),
    x1 = Math.round((max.x + 8.4) * 20);
  for (
    let z = Math.round((min.z + 6.4) * 20);
    z < Math.round((max.z + 6.4) * 20);
    z++
  ) {
    for (
      let y = Math.round((min.y + 0.5) * 20);
      y < Math.round((max.y + 0.5) * 20);
      y++
    ) {
      const offset = (z * h + y) * w;
      density.fill(255, offset + x0, offset + x1);
    }
  }
}
// Symmetric exponential kernels at two radii approximate blocked indirect light.
function blur(a, amount) {
  for (const [stride, n] of [
    [1, w],
    [w, h],
    [w * h, d],
  ]) {
    const span = stride * n;
    for (let base = 0; base < a.length; base += span)
      for (let k = base; k < base + stride; k++) {
        let v = 0;
        for (let j = k; j < k + span; j += stride) {
          v += amount * (a[j] - v);
          a[j] = v;
        }
        v = 0;
        for (let j = k + span - stride; j >= k; j -= stride) {
          v += amount * (a[j] - v);
          a[j] = v;
        }
      }
  }
}
export function bake() {
  const data = new Uint8Array(density.length * 2);
  blur(density, 0.46);
  for (let i = 0; i < density.length; i++) data[2 * i] = density[i];
  blur(density, 0.227);
  for (let i = 0; i < density.length; i++) data[2 * i + 1] = density[i];
  const field = new T.Data3DTexture(data, w, h, d);
  field.format = T.RGFormat;
  field.minFilter = field.magFilter = T.LinearFilter;
  field.needsUpdate = true;
  return field;
}
