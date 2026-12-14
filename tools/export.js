// Build the actual static scene in a disposable browser. The baker receives
// world-space triangles and linear diffuse reflectance, never browser state.
import { scene } from "../geometry.js";
import { build } from "../office.js";
import { screen } from "../computer.js";
import * as T from "three";
build(screen);
scene.updateMatrixWorld(true);
const c = document
  .createElement("canvas")
  .getContext("2d", { willReadFrequently: true });
c.canvas.width = c.canvas.height = 16;
function reflectance(m) {
  const rgb = m.color.clone();
  if (m.map?.image) {
    c.drawImage(m.map.image, 0, 0, 16, 16);
    const a = c.getImageData(0, 0, 16, 16).data;
    let r = 0,
      g = 0,
      b = 0;
    for (let i = 0; i < a.length; i += 4) {
      r += a[i];
      g += a[i + 1];
      b += a[i + 2];
    }
    rgb.multiply(
      new T.Color(r / 65280, g / 65280, b / 65280).convertSRGBToLinear(),
    );
  }
  return rgb.multiplyScalar(1 - m.metalness).toArray();
}
const triangles = [];
const a = new T.Vector3(),
  b = new T.Vector3(),
  d = new T.Vector3(),
  ab = new T.Vector3(),
  ad = new T.Vector3();
scene.traverse((o) => {
  const m = o.material;
  if (
    !o.isMesh ||
    o.isInstancedMesh ||
    !m?.isMeshStandardMaterial ||
    m.transparent
  )
    return;
  const rgb = reflectance(m);
  const g = o.geometry,
    p = g.attributes.position;
  const get = (v, i) =>
    v
      .fromBufferAttribute(p, g.index ? g.index.getX(i) : i)
      .applyMatrix4(o.matrixWorld);
  for (let i = 0; i < (g.index?.count || p.count); i += 3) {
    get(a, i);
    get(b, i + 1);
    get(d, i + 2);
    if (Math.min(a.y, b.y, d.y) > 2.88 && Math.max(a.y, b.y, d.y) < 2.98)
      continue;
    if (ab.subVectors(b, a).cross(ad.subVectors(d, a)).lengthSq() < 1e-8)
      continue;
    triangles.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z, ...rgb);
  }
});
await fetch("/mesh", { method: "POST", body: new Float32Array(triangles) });
window.done = true;
