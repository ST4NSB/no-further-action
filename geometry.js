import { occupy } from "./occlusion.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const scene = new T.Scene(),
  solids = [];
let seed = 789;
export const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
export function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
import { scanned } from "./materials.js";
export function surface(color, style, scale = 1) {
  if (style !== "tile") return scanned(color, style, scale);
  const map = texture(512, 512, (c, w, h) => {
    c.fillStyle = "#eeeae0";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) {
      c.fillStyle = rand() < 0.4 ? "#5e574b" : "#b8b2a1";
      c.fillRect(rand() * w, rand() * h, rand() * 1.65, rand() * 2.3);
    }
  });
  return new T.MeshStandardMaterial({
    color,
    map,
    bumpMap: map,
    bumpScale: 0.001,
  });
}
export const glow = (color, intensity = 1) =>
  new T.MeshBasicMaterial({
    color: new T.Color(color).multiplyScalar(intensity),
  });
export function aged(color, roughness = 0.54, strength = 0.65) {
  const mat = new T.MeshStandardMaterial({ color, roughness });
  mat.userData.finish = strength;
  return mat;
}
const materials = new Map(),
  buckets = new Map();
let frame = new T.Matrix4();
export function group(x, y, z, a, fn) {
  const prev = frame;
  frame = prev
    .clone()
    .multiply(new T.Matrix4().makeRotationY(a).setPosition(x, y, z));
  fn();
  frame = prev;
}
// A pivot at the current group origin for small animated, non-occluding details.
export function dynamicPivot(x, y, z) {
  const pivot = new T.Group();
  pivot.matrixAutoUpdate = false;
  pivot.matrix.copy(frame).multiply(new T.Matrix4().makeTranslation(x, y, z));
  scene.add(pivot);
  return pivot;
}
export function block(x, z, w, d) {
  let b = new T.Box3()
    .setFromCenterAndSize(new T.Vector3(x, 0, z), new T.Vector3(w, 1, d))
    .applyMatrix4(frame);
  solids.push([b.min.x, b.max.x, b.min.z, b.max.z]);
}
export function place(g, m, x, y, z, rx = 0, ry = 0, rz = 0) {
  if (!m.isMaterial) {
    if (!materials.has(m))
      materials.set(
        m,
        new T.MeshStandardMaterial({ color: m, roughness: 0.65 }),
      );
    m = materials.get(m);
  }
  const solid = g.type === "BoxGeometry" || g.type === "RoundedBoxGeometry";
  const face = g.constructor === T.BoxGeometry ? g.parameters : null;
  if (face && m.isMeshStandardMaterial && !m.transparent && !m.userData.plaster) {
    const { width: w, height: h, depth: d } = face;
    const dim = new T.BufferAttribute(
      new Float32Array(g.attributes.position.count * 2),
      2,
    );
    for (let i = 0; i < dim.count; i++)
      dim.setXY(i, i < 8 ? d : w, i >= 8 && i < 16 ? d : h);
    g.setAttribute("faceDims", dim);
    m.userData.rolled = true;
  }
  // Project plaster in metres so corners and short returns share the wall scale.
  if (face && m.userData.plaster) {
    const {position, normal, uv} = g.attributes;
    for (let i=0; i<position.count; i++) {
      const pt = new T.Vector3().fromBufferAttribute(position,i)
        .applyEuler(new T.Euler(rx,ry,rz,"ZYX")).add(new T.Vector3(x,y,z)).applyMatrix4(frame);
      uv.setXY(i, (pt.x+pt.z)/2.4, (normal.getY(i) ? pt.z : pt.y)/2.4);
    }
  }
  g.rotateX(rx);
  g.rotateY(ry);
  g.rotateZ(rz);
  g.translate(x, y, z);
  g.applyMatrix4(frame);
  if (!m.transparent && !m.isMeshBasicMaterial && solid) occupy(g);
  if (!buckets.has(m)) buckets.set(m, []);
  buckets.get(m).push(g);
}
export function box(m, x, y, z, w, h, d, r = 0, rx = 0, ry = 0, rz = 0) {
  place(
    r
      ? new RoundedBoxGeometry(w, h, d, r > 0.025 ? 3 : r > 0.007 ? 2 : 1, r)
      : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
    rx,
    ry,
    rz,
  );
}
export function cyl(m, x, y, z, r, h, rx = 0, rz = 0, b = r) {
  place(
    new T.CylinderGeometry(r, b, h, r > 0.05 ? 40 : r > 0.016 ? 24 : r > 0.006 ? 14 : 10),
    m,
    x,
    y,
    z,
    rx,
    0,
    rz,
  );
}
export function cord(m, r, ...p) {
  place(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(p.map((a) => new T.Vector3(...a))),
      Math.min(32, Math.max(10, (p.length - 1) * 4)),
      r,
      r > 0.006 ? 10 : 6,
      false,
    ),
    m,
    0,
    0,
    0,
  );
}
export function print(s, bg, fg, size = 40) {
  return new T.MeshStandardMaterial({
    map: texture(512, 128, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = fg;
      c.font = "bold " + size + "px Arial";
      c.textAlign = "center";
      c.fillText(s, 256, 64 + size * 0.35, 473);
    }),
  });
}
const shadow = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: texture(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#090507bb");
    g.addColorStop(0.55, "#09051066");
    g.addColorStop(1, "#09051000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }),
});
export function contact(x, y, z, w, d) {
  place(new T.PlaneGeometry(w, d), shadow, x, y + 0.002, z, -Math.PI / 2);
}
// Preserve shared vertices in the static batches. RoundedBoxGeometry
// expands the BoxGeometry index. Restore it per face to keep UV seams intact.
const layouts = new Map();
function rolledLayout(g) {
  const count = g.attributes.position.count;
  if (!layouts.has(count)) {
    const segments = Math.round(Math.sqrt(count / 36));
    const ref = new T.BoxGeometry(1, 1, 1, segments, segments, segments);
    const source = new Uint32Array(ref.attributes.position.count);
    ref.index.array.forEach((v, i) => (source[v] = i));
    layouts.set(count, { source, indices: ref.index.array });
  }
  return layouts.get(count);
}
function pack(parts, m) {
  let vertices = 0,
    tri = 0;
  const chunks = parts.map((g) => {
    const layout =
      g instanceof RoundedBoxGeometry && !g.index ? rolledLayout(g) : null;
    const indices = layout?.indices || g.index?.array;
    const count = layout?.source.length || g.attributes.position.count;
    vertices += count;
    tri += indices?.length || count;
    return { g, count, indices, source: layout?.source };
  });
  const result = new T.BufferGeometry();
  const index = vertices > 65534 ? new Uint32Array(tri) : new Uint16Array(tri);
  let vertex = 0,
    offset = 0;
  for (const { indices, count } of chunks) {
    for (let j = 0; j < (indices?.length || count); j++)
      index[offset++] = vertex + (indices ? indices[j] : j);
    vertex += count;
  }
  result.setIndex(new T.BufferAttribute(index, 1));
  for (const name of [
    "position",
    "normal",
    "uv",
    ...(m.userData.rolled ? ["faceDims"] : []),
  ]) {
    const width = name === "position" || name === "normal" ? 3 : 2;
    const dest = new Float32Array(vertices * width);
    let pos = 0;
    for (const { g, count, source } of chunks) {
      const array = g.attributes[name]?.array;
      if (!array) pos += count * width;
      else if (!source) {
        dest.set(array, pos);
        pos += array.length;
      } else
        for (const i of source)
          for (let k = 0; k < width; k++) dest[pos++] = array[i * width + k];
    }
    result.setAttribute(name, new T.BufferAttribute(dest, width));
  }
  return result;
}
export function batch() {
  for (let [m, gs] of buckets) {
    const groups = new Map();
    const total = gs.reduce(
        (n, g) => n + (g.index?.count || g.attributes.position.count),
        0,
      );
    const split = !m.transparent && total > 105000;
    const deep = split && total > 270000;
    for (const g of gs) {
      const region = split
        ? Math.floor((g.attributes.position.getX(0) + 8) / 6) * 10 + (deep ? Math.floor((g.attributes.position.getZ(0)+6)/4) : 0)
        : 0;
      if (!groups.has(region)) groups.set(region, []);
      groups.get(region).push(g);
    }
    for (const parts of groups.values()) {
      const mesh = new T.Mesh(pack(parts, m), m);
      mesh.castShadow = !m.transparent && !m.isMeshBasicMaterial;
      mesh.receiveShadow = true;
      mesh.renderOrder = m.userData.layer ?? 0;
      mesh.userData.fine = parts.every((g) => {
        if (!g.boundingBox) g.computeBoundingBox();
        const { min, max } = g.boundingBox;
        return Math.max(max.x - min.x, max.y - min.y, max.z - min.z) < 0.17;
      });
      mesh.geometry.computeBoundingBox();
      mesh.userData.staticBox = mesh.geometry.boundingBox;
      scene.add(mesh);
    }
  }
  buckets.clear();
}

const drop = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: texture(192, 192, (c) => {
    c.shadowColor = "rgba(0,0,0,.92)";
    c.shadowBlur = 8;
    c.fillStyle = "#0c080544";
    c.fillRect(13, 13, 166, 166);
  }),
});
export function contactRect(x, y, z, w, h, vertical = false, angle = 0) {
  place(
    new T.PlaneGeometry(w * 1.16, h * 1.16),
    drop,
    x,
    y,
    z,
    vertical ? 0 : -Math.PI / 2,
    0,
    angle,
  );
}
