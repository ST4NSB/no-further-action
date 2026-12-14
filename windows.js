import { quality } from "./graphics.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { scene, box, group, cord, cyl } from "./geometry.js";
import { scans } from "./materials.js";
import { street } from "./street.js";
// Projected reflection coordinates remain valid when the camera rotates in
// place. Render overscan and reuse it while all four view corners fit.
let revision = 0;
export function invalidateGlass() {
  revision++;
}
function cacheReflection(pane) {
  const capture = pane.onBeforeRender;
  const previous = new T.PerspectiveCamera();
  let stamp = -1;
  const normal = new T.Vector3(),
    delta = new T.Vector3();
  pane.onBeforeRender = function (renderer, scene, camera, ...args) {
    normal.set(0, 0, 1).applyQuaternion(pane.quaternion);
    const gap = Math.abs(
      delta.subVectors(camera.position, pane.position).dot(normal),
    );
    const reuse = quality("reflection", [1, 1.2, 1.5, 2]);
    const tolerance = Math.min(0.057, gap * 0.008) * reuse;
    if (
      stamp === revision &&
      previous.aspect === camera.aspect &&
      previous.position.distanceToSquared(camera.position) <
        Math.max(0.000001, tolerance * tolerance) &&
      previous.quaternion.angleTo(camera.quaternion) < 0.084 * reuse
    )
      return;
    previous.copy(camera, false);
    previous.projectionMatrix.elements[0] *= 0.78;
    previous.projectionMatrix.elements[5] *= 0.78;
    previous.projectionMatrixInverse.copy(previous.projectionMatrix).invert();
    capture.call(this, renderer, scene, previous, ...args);
    stamp = revision;
  };
}
export function skyline() {
  street();
  const pane = new Reflector(new T.PlaneGeometry(12, 2.02), {
    textureWidth: 768,
    textureHeight: 448,
    multisample: 0,
    clipBias: 0.001,
  });
  pane.rotation.y = Math.PI / 2;
  pane.position.set(-8.023, 1.755, 0);
  pane.material.transparent = true;
  pane.material.depthWrite = false;
  // Keep the reflection in projected space and dirt on the physical glass.
  pane.material.uniforms.residue = { value: scans.age[0] };
  pane.material.vertexShader =
    "varying vec3 worldPoint;\n" +
    pane.material.vertexShader.replace(
      "vUv = textureMatrix",
      "worldPoint=(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix",
    );
  pane.material.fragmentShader =
    "uniform sampler2D residue;varying vec3 worldPoint;\n" +
    pane.material.fragmentShader.replace(
      /gl_FragColor = vec4\( blendOverlay.*;/,
      `
 vec2 glass=worldPoint.zy;
 vec2 edge=abs(fract(glass*.5+vec2(0.,-.375))-.5);
 float border=smoothstep(.372,.49,max(edge.x,edge.y));
 float streak=texture2D(residue,glass*vec2(2.43,.34)).r;
 float dust=texture2D(residue,glass*2.39).r;
 float smudge=clamp(.74-.74*streak-.57*dust,0.,1.)*(.28+border);
 float glancing=pow(1.-abs(normalize(cameraPosition-worldPoint).x),3.);
 gl_FragColor=vec4(min(base.rgb,vec3(1.45))+vec3(.045,.048,.052)*smudge, .083+.46*glancing+smudge*.051);
 `,
    );
  pane.layers.set(1);
  cacheReflection(pane);
  scene.add(pane);
  group(-8, 0, 0, Math.PI / 2, () => {
    for (let x = -6; x <= 6; x += 2) {
      for (let side of [-1, 1]) {
        box(0x191c1e, x + side * 0.05, 1.74, 0, 0.018, 2, 0.079, 0.003);
        box(0x989689, x + side * 0.034, 1.74, 0.097, 0.012, 2, 0.014, 0.002);
      }
      if (x === 6) break;
      for (let y of [0.794, 2.692]) {
        box(0x373936, x + 1, y, 0, 1.91, 0.039, 0.08, 0.005);
        box(0x121314, x + 1, y + 0.022, 0, 1.91, 0.01, 0.054);
      }
      cord(
        0xc8be9f,
        0.002,
        [x + 0.112, 2.71, 0.172],
        [x + 0.11, 1.55, 0.177],
        [x + 0.114, 1.27, 0.172],
        [x + 0.129, 1.55, 0.172],
        [x + 0.13, 2.71, 0.172],
      );
      cyl(0xb2ab96, x + 0.12, 1.28, 0.173, 0.011, 0.061, 0, 0, 0.016);
    }
  });
}

export function partitionGlass(spans) {
  // One shared render target per side of the glazed wall, including the
  // openings between offices. Layer 1 keeps the reflections non-recursive.
  for (const side of [1, -1]) {
    const geometry = mergeGeometries(
      spans.map(([left, right]) =>
        new T.PlaneGeometry(right - left, 2.28).translate(
          side * (left + right) * 0.5,
          0,
          0,
        ),
      ),
    );
    const wall = new Reflector(geometry, {
      textureWidth: 576,
      textureHeight: 320,
      clipBias: 0.001,
      multisample: 0,
    });
    wall.position.set(0, 1.21, -2.65 + side * 0.008);
    if (side < 0) wall.rotation.y = Math.PI;
    wall.layers.set(1);
    wall.camera.layers.enable(4);
    wall.material.transparent = true;
    wall.material.depthWrite = false;
    wall.material.uniforms.film = { value: scans.age[0] };
    wall.material.vertexShader =
      "varying vec3 surface;\n" +
      wall.material.vertexShader.replace(
        "vUv = textureMatrix",
        "surface=(modelMatrix*vec4(position,1.)).xyz;vUv = textureMatrix",
      );
    wall.material.fragmentShader =
      "varying vec3 surface;uniform sampler2D film;\n" +
      wall.material.fragmentShader.replace(
        /gl_FragColor = vec4\( blendOverlay.*;/,
        `
 float facing=abs(normalize(cameraPosition-surface).z);
 float f=.083+.44*pow(1.-facing,3.);
 float grime=texture2D(film,surface.xy*vec2(.73,.38)).r;
 gl_FragColor=vec4(min(base.rgb,vec3(1.6))+vec3(.008,.015,.014)*grime,f+.042*grime);
 `,
      );
    const draw = wall.onBeforeRender;
    wall.onBeforeRender = function (renderer, scene, camera, ...args) {
      if ((camera.position.z - wall.position.z) * side > 0)
        draw.call(this, renderer, scene, camera, ...args);
    };
    cacheReflection(wall);
    scene.add(wall);
  }
}
