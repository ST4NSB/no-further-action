import * as T from "three";
import { aged, block, box, contact, cyl, place, print } from "./geometry.js";

// Keep the local wall visible through the vessel. Blend in a bent ray from
// the existing filtered room probe, avoiding a second opaque scene render.
export function vesselShader(shader, ior) {
  shader.uniforms.mediumIOR = { value: ior };
  shader.fragmentShader =
    "uniform float mediumIOR;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 #ifdef ENVMAP_TYPE_CUBE_UV
 vec3 eye=normalize(vViewPosition);
 float angle=clamp(dot(eye,normal),0.,1.);
 vec3 ray=inverseTransformDirection(refract(-eye,normal,1./mediumIOR),viewMatrix);
 vec3 through=textureCubeUV(envMap,envMapRotation*ray,material.roughness).rgb*envMapIntensity;
 float rim=pow(1.-angle,4.);
 outgoingLight+=min(through,vec3(.75))*sqrt(diffuseColor.rgb)*.64;
 diffuseColor.a=mix(diffuseColor.a,.93,rim);
 // Preserve the reflection when alpha blending the transmitted background.
 outgoingLight+=(reflectedLight.indirectSpecular+reflectedLight.directSpecular)*(1./diffuseColor.a-1.);
 #endif
 #include <opaque_fragment>`,
    );
}
function layer(profile, color, opacity, roughness, ior, layer) {
  const mat = new T.MeshStandardMaterial({
    color,
    opacity,
    roughness,
    transparent: true,
    depthWrite: false,
  });
  if (ior === 1.333) mat.side = T.DoubleSide;
  Object.assign(mat.userData, { layer, ior });
  place(
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      64,
    ),
    mat,
    0,
    0,
    0,
  );
}
function jug() {
  const side = [
    [0.052, 0.953],
    [0.052, 0.978],
    [0.06, 0.986],
    [0.121, 1.008],
    [0.144, 1.03],
    [0.156, 1.055],
  ];
  for (const h of [1.078, 1.128, 1.345, 1.398]) {
    for (const [dr, dy] of [
      [0, -0.015],
      [0.008, -0.009],
      [0.011, 0],
      [0.008, 0.009],
      [0, 0.015],
    ])
      side.push([0.156 + dr, h + dy]);
  }
  side.push(
    [0.153, 1.428],
    [0.146, 1.44],
    [0.134, 1.446],
    [0.108, 1.446],
    [0.099, 1.44],
    [0.091, 1.425],
    [0, 1.417],
  );
  // Reverse winding on the inside wall. Draw far wall, liquid, near wall in order.
  const inside = side.map(([r, y]) => [
    Math.max(0, r - 0.0025),
    y - (y > 1.42 || !r ? 0.0025 : 0),
  ]);
  layer([...inside].reverse(), 0x5099d1, 0.22, 0.21, 1.57, 1);
  const liquid = [
    [0, 0.958],
    ...inside.filter(([, y]) => y < 1.28),
    [0.1535, 1.283],
    [0.151, 1.28],
    [0.145, 1.279],
    [0, 1.279],
  ];
  layer(liquid, 0x459ad3, 0.58, 0.085, 1.333, 2);
  layer(side, 0x428dd2, 0.39, 0.17, 1.57, 3);
}

export function cooler() {
  block(0, 0, 0.41, 0.42);
  contact(0, 0, 0, 0.93, 0.91);
  const body = aged(0xe4ddc9, 0.43, 0.48),
    trim = aged(0xbab5a5, 0.39, 0.62);
  const gasket = 0x343431;
  const steel = new T.MeshStandardMaterial({
    color: 0xb8b8b2,
    metalness: 0.86,
    roughness: 0.31,
  });
  box(gasket, 0, 0.024, 0, 0.36, 0.048, 0.36, 0.009);
  box(body, 0, 0.28, 0, 0.38, 0.49, 0.38, 0.018);
  box(trim, 0, 0.526, 0, 0.372, 0.008, 0.372, 0.004);
  box(body, 0, 0.667, -0.043, 0.38, 0.28, 0.294, 0.014);
  box(trim, 0, 0.667, 0.107, 0.316, 0.28, 0.016, 0.006);
  for (const s of [-1, 1]) {
    box(body, s * 0.17, 0.667, 0.136, 0.04, 0.282, 0.108, 0.011);
    const x = s * 0.078;
    cyl(gasket, x, 0.746, 0.127, 0.032, 0.024, Math.PI / 2);
    cyl(body, x, 0.746, 0.18, 0.022, 0.096, Math.PI / 2);
    cyl(body, x, 0.739, 0.223, 0.026, 0.057);
    cyl(trim, x, 0.708, 0.223, 0.017, 0.019);
    cyl(gasket, x, 0.7, 0.223, 0.011, 0.006);
    cyl(steel, x, 0.77, 0.223, 0.013, 0.012);
    const lever = aged(s > 0 ? 0xc3382a : 0x2064ad, 0.31, 0.34);
    box(lever, x, 0.776, 0.245, 0.042, 0.014, 0.078, 0.006, 0.22);
    box(lever, x, 0.769, 0.279, 0.05, 0.019, 0.02, 0.005, 0.22);
  }
  box(body, 0, 0.861, 0, 0.38, 0.116, 0.38, 0.014);
  box(trim, 0, 0.92, 0, 0.373, 0.007, 0.373, 0.003);
  box(body, 0, 0.93, 0, 0.38, 0.02, 0.38, 0.009);
  cyl(trim, 0, 0.944, 0, 0.111, 0.013);
  cyl(gasket, 0, 0.953, 0, 0.088, 0.012);
  cyl(0x28598a, 0, 0.964, 0, 0.064, 0.021);
  jug();
  box(trim, 0, 0.537, 0.196, 0.327, 0.026, 0.173, 0.009);
  box(gasket, 0, 0.55, 0.204, 0.301, 0.005, 0.141, 0.002);
  for (let i = -9; i <= 9; i++)
    box(steel, i * 0.015, 0.554, 0.205, 0.007, 0.005, 0.134, 0.002);
  box(gasket, 0, 0.166, 0.19, 0.281, 0.127, 0.004, 0.002);
  for (let i = -4; i <= 4; i++)
    box(trim, 0, 0.166 + i * 0.013, 0.195, 0.276, 0.007, 0.012, 0.002, 0.32);
  for (const x of [-0.154, 0.154])
    cyl(steel, x, 0.166, 0.191, 0.004, 0.003, Math.PI / 2);
  place(
    new T.PlaneGeometry(0.123, 0.032),
    print("Clearwater", "#e0dcce", "#2c597a", 55),
    0,
    0.87,
    0.191,
  );
}
