import {
  Group,
  MeshStandardMaterial,
  DoubleSide,
  Mesh,
  SphereGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  PlaneGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  BoxGeometry,
  MathUtils,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Only the bathroom reflector sees layer 3. Combine parts per joint and
// material so following the player's pose only moves two transforms.
export function reflectedEmployee(scene, mirror) {
  const body = new Group(),
    head = new Group();
  scene.add(body);
  body.add(head);
  const cloth = (color, roughness = 0.72) =>
    new MeshStandardMaterial({ color, roughness, side: DoubleSide });
  const skin = cloth(13208946, 0.55),
    shadow = cloth(9657932),
    hair = cloth(3680288),
    iris = cloth(4733227),
    lip = cloth(9591121),
    white = cloth(13549225),
    shirt = cloth(9612995),
    seam = cloth(6520729),
    collar = cloth(12045789),
    trousers = cloth(3488066),
    dark = cloth(2301467);
  function mesh(parent, g, m, x = 0, y = 0, z = 0) {
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    o.layers.set(3);
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  const sphere = new SphereGeometry(1, 24, 16);
  function oval(parent, m, x, y, z, w, h, d) {
    const o = mesh(parent, sphere, m, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function line(parent, m, r, ...points) {
    return mesh(
      parent,
      new TubeGeometry(
        new CatmullRomCurve3(points.map((p) => new Vector3(...p))),
        14,
        r,
        6,
        false,
      ),
      m,
    );
  }
  function loft(parent, m, rows, relief = () => 0) {
    const g = new PlaneGeometry(1, 1, 64, rows.length - 1),
      p = g.attributes.position;
    rows.forEach(([y, w, d, offset = 0], j) => {
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64 - 0.5) * Math.PI * 2,
          x = Math.sin(a) * w;
        p.setXYZ(
          j * 65 + i,
          x,
          y,
          offset + d * Math.cos(a) + (Math.abs(a) < 1.5 ? relief(x, y) : 0),
        );
      }
    });
    g.computeVertexNormals();
    return mesh(parent, g, m);
  }
  const face = [
    [0.116, 3e-3, 6e-3, -0.012],
    [0.107, 0.046, 0.057, -0.012],
    [0.09, 0.067, 0.083, -0.012],
    [0.063, 0.078, 0.099, -0.012],
    [0.031, 0.08, 0.102, -0.012],
    [0.016, 0.078, 0.102, -0.012],
    [8e-3, 0.076, 0.101, -0.012],
    [0, 0.075, 0.1, -0.012],
    [-9e-3, 0.074, 0.099, -0.011],
    [-0.018, 0.073, 0.098, -0.01],
    [-0.028, 0.071, 0.096, -0.01],
    [-0.035, 0.069, 0.094, -0.01],
    [-0.04, 0.068, 0.093, -9e-3],
    [-0.048, 0.066, 0.09, -6e-3],
    [-0.057, 0.064, 0.086, -3e-3],
    [-0.067, 0.061, 0.08, 1e-3],
    [-0.079, 0.054, 0.072, 7e-3],
    [-0.091, 0.044, 0.058, 0.022],
    [-0.101, 0.031, 0.039, 0.037],
    [-0.109, 0.014, 0.019, 0.052],
    [-0.11, 1e-3, 5e-3, 0.053],
  ];
  const bell = (x, y) => Math.exp(-x * x - y * y);
  loft(head, skin, face, (x, y) => {
    const u = Math.abs(x);
    return (
      0.024 * bell(x / 0.011, (y + 0.029) / 0.017) +
      9e-3 * bell(x / 0.012, y / 0.026) -
      9e-3 * bell((u - 0.031) / 0.02, y / 0.012) +
      5e-3 * bell((u - 0.031) / 0.023, (y - 0.015) / 9e-3) +
      7e-3 * bell((u - 0.043) / 0.022, (y + 0.024) / 0.017) +
      4e-3 * bell(x / 0.024, (y + 0.054) / 0.014)
    );
  });
  for (const s of [-1, 1]) {
    oval(head, skin, s * 0.075, -0.014, -6e-3, 0.012, 0.032, 0.018).rotation.z =
      -s * 0.18;
    oval(head, shadow, s * 0.082, -0.012, 3e-3, 5e-3, 0.019, 9e-3);
    oval(head, skin, s * 0.01, -0.035, 0.096, 8e-3, 6e-3, 8e-3);
    oval(head, shadow, s * 8e-3, -0.038, 0.102, 4e-3, 19e-4, 2e-3);
    const eye = oval(head, white, s * 0.03, 0, 0.074, 0.015, 5e-3, 6e-3);
    eye.rotation.y = s * 0.44;
    oval(head, iris, s * 0.03, 0, 0.08, 5e-3, 5e-3, 2e-3);
    oval(head, dark, s * 0.03, 0, 0.081, 27e-4, 3e-3, 2e-3);
    line(
      head,
      shadow,
      14e-4,
      [s * 0.015, -1e-3, 0.085],
      [s * 0.029, 5e-3, 0.081],
      [s * 0.045, 1e-3, 0.068],
    );
    line(
      head,
      hair,
      26e-4,
      [s * 0.014, 0.014, 0.093],
      [s * 0.034, 0.017, 0.085],
      [s * 0.052, 0.012, 0.067],
    );
    oval(head, hair, s * 0.073, 0.034, -0.012, 0.01, 0.044, 0.057);
    line(
      head,
      lip,
      28e-4,
      [0, -0.055, 0.088],
      [s * 7e-3, -0.054, 0.087],
      [s * 0.024, -0.056, 0.079],
    );
    line(
      head,
      shadow,
      1e-3,
      [0, -0.057, 0.089],
      [s * 0.014, -0.057, 0.085],
      [s * 0.024, -0.056, 0.079],
    );
    oval(body, shirt, s * 0.216, -0.368, 0, 0.071, 0.193, 0.085).rotation.z =
      s * 0.16;
    oval(
      body,
      shirt,
      s * 0.251,
      -0.623,
      0.024,
      0.056,
      0.152,
      0.064,
    ).rotation.x = -0.19;
    oval(body, collar, s * 0.253, -0.755, 0.052, 0.054, 0.044, 0.058);
    oval(body, skin, s * 0.252, -0.85, 0.071, 0.036, 0.091, 0.045);
    oval(body, trousers, s * 0.105, -1.15, 0, 0.099, 0.48, 0.125);
    oval(body, dark, s * 0.105, -1.532, 0.052, 0.082, 0.048, 0.161);
    const flap = new BufferGeometry();
    flap.setAttribute(
      "position",
      new Float32BufferAttribute(
        [
          s * 0.056,
          -0.125,
          0.035,
          s * 0.114,
          -0.19,
          0.103,
          s * 0.057,
          -0.252,
          0.133,
          s * 9e-3,
          -0.197,
          0.119,
        ],
        3,
      ),
    );
    flap.setIndex([0, 1, 2, 0, 2, 3]);
    flap.computeVertexNormals();
    mesh(body, flap, collar);
    line(
      body,
      seam,
      16e-4,
      [s * 0.075, -0.172, 0.042],
      [s * 0.15, -0.188, 0.065],
      [s * 0.222, -0.21, 0.044],
    );
  }
  oval(head, lip, 0, -0.061, 0.085, 0.014, 3e-3, 3e-3);
  oval(head, hair, 0, 0.076, -0.023, 0.085, 0.052, 0.119).rotation.z = -0.09;
  oval(head, hair, 0, 0.022, -0.072, 0.081, 0.092, 0.052);
  for (let i = 0; i < 19; i++) {
    const u = i / 18;
    line(
      head,
      i % 3 ? hair : iris,
      38e-4,
      [-0.072, 0.04 + u * 0.026, 0.035],
      [-0.036, 0.068 + u * 0.024, 0.083],
      [0.031, 0.061 + u * 0.032, 0.086],
      [0.068, 0.044 + u * 0.026, 0.042],
    );
  }
  oval(body, skin, 0, -0.124, -0.01, 0.058, 0.088, 0.062);
  loft(
    body,
    shirt,
    [
      [-0.146, 0.074, 0.072],
      [-0.176, 0.168, 0.104],
      [-0.202, 0.222, 0.12],
      [-0.254, 0.235, 0.133],
      [-0.348, 0.218, 0.14],
      [-0.455, 0.192, 0.13],
      [-0.554, 0.18, 0.124],
      [-0.633, 0.186, 0.129],
      [-0.655, 0.181, 0.126],
      [-0.701, 0.183, 0.127],
      [-0.733, 0.169, 0.119],
    ],
    (x, y) =>
      3e-3 * Math.sin(x * 63 + y * 16) +
      4e-3 * Math.sin(102 * y + x * 21) * Math.min(1, Math.abs(x * 6)),
  );
  line(
    body,
    collar,
    4e-3,
    [0, -0.194, 0.118],
    [0, -0.337, 0.142],
    [0, -0.541, 0.126],
    [0, -0.725, 0.124],
  );
  for (let i = 0; i < 6; i++)
    oval(
      body,
      white,
      0,
      -0.242 - i * 0.085,
      [0.135, 0.145, 0.14, 0.132, 0.13, 0.133][i],
      5e-3,
      5e-3,
      3e-3,
    );
  mesh(
    body,
    new BoxGeometry(0.091, 0.102, 5e-3),
    shirt,
    0.1,
    -0.344,
    0.125,
  ).rotation.y = 0.34;
  oval(body, trousers, 0, -0.82, 0, 0.189, 0.147, 0.13);
  loft(body, dark, [
    [-0.712, 0.179, 0.127],
    [-0.749, 0.182, 0.13],
  ]);
  mesh(body, new BoxGeometry(0.06, 0.035, 0.01), seam, 0, -0.731, 0.13);
  for (const parent of [head, body]) {
    const groups = new Map();
    for (const child of [...parent.children]) {
      if (!child.isMesh) continue;
      child.updateMatrix();
      const g = child.geometry.clone().applyMatrix4(child.matrix);
      g.deleteAttribute("uv");
      if (!groups.has(child.material)) groups.set(child.material, []);
      groups.get(child.material).push(g);
      parent.remove(child);
    }
    for (const [m, parts] of groups) mesh(parent, mergeGeometries(parts), m);
  }
  mirror.camera.layers.enable(3);
  const capture = mirror.onBeforeRender;
  mirror.onBeforeRender = function (renderer, world, camera, ...args) {
    body.position.copy(camera.position);
    body.rotation.y = camera.rotation.y + Math.PI;
    body.translateZ(-0.08);
    head.rotation.x = -MathUtils.clamp(camera.rotation.x, -0.8, 0.82);
    body.updateMatrixWorld(true);
    capture.call(this, renderer, world, camera, ...args);
  };
}
