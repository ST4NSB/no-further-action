import { renderer, compatible } from "./pipeline.js";
import { graphics, quality } from "./graphics.js";
import { scaleScans } from "./materials.js";
import { rainCount } from "./weather.js";
import { vesselShader } from "./cooler.js";
import { illuminate } from "./panelLight.js";
import { rainMap, glazing } from "./rain.js";
import { invalidateGlass } from "./windows.js";
import { shadows } from "./penumbra.js";
import {
  transport,
  sampling,
  shade,
  edgeNormals,
  localReflections,
} from "./transport.js";
import { patina, finishWear } from "./wear.js";
import { bake } from "./occlusion.js";
import * as T from "three";
import { FXAAShader } from "three/addons/shaders/FXAAShader.js";
import { power, powered, supply, wire, roomShader } from "./circuits.js";
import { scene } from "./geometry.js";
export const camera = new T.PerspectiveCamera(64, 1, 0.045, 235);
camera.layers.enable(1);
camera.layers.enable(2);
camera.rotation.order = "YXZ";
const gl = renderer.getContext();
renderer.debug.onShaderError = (context, program) => {
  throw Error(context.getProgramInfoLog(program) || "Shader compilation failed");
};
export const view = renderer.domElement;
document.body.prepend(view);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
scene.background = new T.Color(0x1f2938);
scene.fog = new T.FogExp2(0x244061, 0.02);
let refreshProbe;
export function toggleLights(name = "office") {
  invalidateGlass();
  supply(name, !powered(name));
  probeDirty = true;
  return powered(name);
}
let probeDirty = false;
const sun = new T.DirectionalLight(0x8db5df, 0.156);
sun.position.set(-16, 3.55, 5);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -10,
  right: 10,
  bottom: -5,
  top: 5,
  near: 0.1,
  far: 35,
});
sun.shadow.mapSize.set(4096, 2048);
sun.shadow.bias = -0.00009;
sun.shadow.normalBias = 0.006;
const key = new T.SpotLight(0xe0ffdd, 2.84, 5, 1.26, 0.84);
key.position.set(-2, 2.85, 1.69);
key.target.position.set(-2, 0, 2.45);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.normalBias = 0.003;
key.shadow.bias = -0.0002;
scene.add(key, key.target);
const kitchen = new T.SpotLight(0xffedc4, 1.54, 3.8, 1.24, 0.8);
kitchen.position.set(14, 2.73, 4.5);
kitchen.target.position.set(12.55, 0.9, 5.2);
kitchen.castShadow = true;
kitchen.shadow.mapSize.set(1024, 1024);
kitchen.shadow.normalBias = 0.002;
kitchen.shadow.bias = -0.0002;
scene.add(kitchen, kitchen.target);
// Aged fixtures in the meeting and records rooms. These also shade small details on the table.
function downlight(x, z, color, intensity, aimX, aimZ) {
  const lamp = new T.SpotLight(color, intensity, 5.3, 1.16, 0.83);
  lamp.position.set(x, 2.77, z);
  lamp.target.position.set(aimX, 0.6, aimZ);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.camera.near = 0.08;
  lamp.shadow.bias = -0.0001;
  lamp.shadow.normalBias = 0.0021;
  scene.add(lamp, lamp.target);
  return lamp;
}
const meeting = downlight(-6, -4.5, 0xeaffca, 2.45, -5, -4.22);
const archive = downlight(14, -4.5, 0xc8e4ff, 2.4, 15.2, -4.9);
wire("office", key);
wire("kitchen", kitchen);
wire("conference", meeting);
wire("storage", archive);
scene.add(sun, new T.HemisphereLight(0x7192ab, 0x443746, 0.027));
const spill = new T.SpotLight(0xff9b58, 1.83, 8, 1.08, 0.72);
spill.position.set(-8.14, 1.21, 3.98);
spill.target.position.set(-4, 1.86, 1.64);
spill.castShadow = true;
spill.shadow.mapSize.set(1024, 1024);
spill.shadow.normalBias = 0.003;
spill.shadow.bias = -0.00015;
spill.shadow.camera.near = 0.04;
scene.add(spill, spill.target);
// Apply the same directional irradiance and penumbra model to all PBR surfaces.
export function lighting() {
  const done = new Set();
  const field = bake();
  // Share the same GPU programs across painted, textured and solid props.
  // A neutral texel preserves untextured albedo and roughness.
  const neutral = new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  neutral.needsUpdate = true;
  scene.traverse((o) => {
    const m = o.material;
    if (!m?.isMeshStandardMaterial || done.has(m)) return;
    done.add(m);
    const rolled = !m.transparent && !m.userData.worn && !m.userData.floor;
    if (rolled) {
      m.defaultAttributeValues = {faceDims:[0,0]};
      m.map ??= neutral;
      if (m.bumpMap || m.normalMap) m.roughnessMap ??= neutral;
    }
    const finish = rolled && !m.bumpMap && !m.normalMap && !m.emissiveMap;
    m.customProgramCacheKey = () =>
      m.userData.worn ? "plaster" : m.userData.floor ? "floor" :
      m.userData.ior ? "vessel" : rolled ? "edges" : "office";
    m.onBeforeCompile = (s) => {
      const varyings =
        "varying vec3 wp;\n" + (rolled ? "varying vec2 vFaceUV,vDims;\n" : "");
      s.vertexShader =
        varyings +
        (rolled ? "attribute vec2 faceDims;\n" : "") +
        s.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;" +
            (rolled ? "vFaceUV=uv;vDims=faceDims;" : ""),
        );
      s.uniforms.density = { value: field };
      s.uniforms.circuits = { value: power };
      s.uniforms.transport = { value: transport };
      s.fragmentShader =
        "uniform highp sampler3D density;\n" +
        varyings +
        roomShader +
        "\n#define ceiling roomPower(wp.xz)\n" +
        sampling +
        s.fragmentShader.replace("#include <lights_fragment_end>", shade);
      s.fragmentShader = s.fragmentShader.replace(
        "#include <shadowmap_pars_fragment>",
        shadows,
      );
      s.fragmentShader = s.fragmentShader.replace(
        "#include <envmap_physical_pars_fragment>",
        localReflections,
      );
      if (rolled)
        s.fragmentShader = s.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          edgeNormals,
        );
      illuminate(s);
      s.uniforms.shadowSamples = shadowSamples;
      if (m.userData.ior) vesselShader(s, m.userData.ior);
      // A single invalid HDR fragment poisons an entire 128 px bloom tile.
      // Keep the material's diffuse response if an edge-on specular sample
      // is singular. Limit energy before the GPU builds the half-float mips.
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        if(any(greaterThanEqual(floatBitsToUint(abs(outgoingLight)),uvec3(0x7f800000u))))
          outgoingLight=diffuseColor.rgb*(.012+.085*ceiling);
        outgoingLight=clamp(outgoingLight,vec3(0.),vec3(48.));
        #include <opaque_fragment>`,
      );
      // Low-pile carpet tiles catch the light differently along the nap.
      if (m.userData.floor)
        s.fragmentShader = s.fragmentShader.replace(
          "#include <map_fragment>",
          `#include <map_fragment>
       vec2 grid=wp.xz/.61;
       vec2 distToJoint=.5-abs(fract(grid)-.5);
       float tile=fract(sin(dot(floor(grid),vec2(99.1,71.3)))*4167.52);
       vec3 viewDir=normalize(cameraPosition-wp);
       float nap=tile>.5?abs(viewDir.x):abs(viewDir.z);
       float joint=1.-smoothstep(.0,.004,min(distToJoint.x,distToJoint.y));
       joint*=clamp(.004/max(.0001,max(fwidth(grid.x),fwidth(grid.y))),0.,1.);
       diffuseColor.rgb*=1.08+.085*tile+.14*nap-.26*joint;
       `,
        );
      if (m.normalMap && rolled) {
        s.uniforms.napStrength = {value: m.userData.fabric ? 1 : 0};
        s.fragmentShader = "uniform float napStrength;\n"+s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
       float sheen=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
       outgoingLight+=napStrength*sheen*(.25*reflectedLight.indirectDiffuse+vec3(.005,.007,.008)*(.02+.98*ceiling));
       #include <opaque_fragment>`,
        );
      }
      if (m.userData.worn) patina(s);
      else if (finish) finishWear(s, m.userData.finish || 0);
    };
  });
}
// Reuse a single cube and refresh it only when a source changes.
function installProbe() {
  const cube = new T.WebGLCubeRenderTarget(384, {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  // Match the PMREM layout during capture so the same physical programs
  // are used with and without specular feedback. No sampler reads from an
  // attachment while the cube camera writes its six faces.
  const black = new T.DataTexture(new Uint8Array(768 * 1024 * 4), 768, 1024);
  black.mapping = T.CubeUVReflectionMapping;
  black.needsUpdate = true;

  const probe = new T.CubeCamera(0.08, 60, cube);
  probe.layers.enable(4);
  probe.position.set(-0.42, 1.53, 0.92);
  refreshProbe = () => {
    scene.environment = black;
    scene.environmentIntensity = 0;
    probe.update(renderer, scene);
    scene.environment = cube.texture;
    scene.environmentIntensity = 0.56;
    probeDirty = false;
  };
  probeDirty = true;
}
export function reflections() {
  // Three generates a half-float PMREM for cube environments.
  if (!compatible) installProbe();
  else refreshProbe = () => { probeDirty = false; };
  // Retain full detail for the player, shadow depth and washroom mirror.
  // Omit batches consisting entirely of tiny parts from faint glass reflections.
  for (const item of scene.children) {
    if (item.userData.fine) item.layers.set(2);
    if (item.userData.restroom) item.camera.layers.enable(2);
  }
  scene.environmentIntensity = 0.56;
  for (const pane of scene.children.filter(item => item.isReflector)) {
    const target = pane.getRenderTarget();
    if (compatible) {
      target.texture.type = T.UnsignedByteType;
      target.samples = 0;
    }
    panes.push({pane, target, width: target.width, height: target.height,
      bounds: new T.Box3().setFromObject(pane)});
  }
  installBatchCulling();
}

// Test tight world boxes for the static, already transformed batches.
// A secondary camera builds its own list, so always restore visibility.
function installBatchCulling() {
  const batches=scene.children.filter(o=>o.userData.staticBox);
  const views=new T.Frustum(), vp=new T.Matrix4();
  const doors=[
    [9.2,15.3,1.2,6,12.58,1.2],
    [15.3,20,1.2,6,17.35,1.2],
    [13,20,-6,-1.2,16.3,-1.2],
  ].map(([x0,x1,z0,z1,x,z])=>({
    room:new T.Box3(new T.Vector3(x0-.16,-1,z0-.16),new T.Vector3(x1+.16,4,z1+.16)),
    opening:new T.Box3(new T.Vector3(x-.75,0,z-.12),new T.Vector3(x+.75,2.4,z+.12))
  }));
  scene.onBeforeRender=(renderer,scene,eye)=>{
    if(renderer.shadowMap.needsUpdate)return;
    views.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
    const closed=doors.find(d=>d.room.containsPoint(eye.position)&&!views.intersectsBox(d.opening));
    for(const mesh of batches){
      const bounds=mesh.userData.staticBox;
      mesh.visible=views.intersectsBox(bounds)&&(!closed||closed.room.intersectsBox(bounds));
    }
  };
  scene.onAfterRender=()=>{for(const mesh of batches)mesh.visible=true;};
}
const target = new T.WebGLRenderTarget(1, 1, {
  generateMipmaps: true,
  minFilter: T.LinearMipMapLinearFilter,
  type: compatible ? T.UnsignedByteType : T.HalfFloatType,
  depthTexture: new T.DepthTexture(1, 1),
});
const post = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const size = new T.Vector2();
// Integrate in-scattered street and fluorescent light along each view ray.
// All distances are metres. The two shadow maps are shared with direct lighting.
const air = `
 uniform mat4 worldFromView,streetMatrix,moonMatrix;
 uniform sampler2D streetDepth,moonDepth;
 ${roomShader}
 uniform float reading;
 uniform int airSteps, aoSteps, veilEnd, glassSamples;
 float transmitted(sampler2D depths,vec4 projected){
 vec3 st=projected.xyz/projected.w;
 if(projected.w<=0.||any(lessThan(st,vec3(0.)))||any(greaterThan(st,vec3(1.))))return 0.;
 float blocker=dot(textureLod(depths,st.xy,0.),vec4(.99609375,.0038909912,.000015199,.0000000596));
 return step(st.z-.0004,blocker);
 }
 vec3 atmosphere(vec3 endpoint,float jitter){
 vec3 eye=worldFromView[3].xyz;
 vec3 segment=mat3(worldFromView)*endpoint; if(segment.x<-.001)segment*=clamp((-8.05-eye.x)/segment.x,0.,1.);
 float lengthRay=length(segment);
 vec3 energy=vec3(0.);
 vec4 startMoon=moonMatrix*vec4(eye,1.),endMoon=moonMatrix*vec4(segment,0.);
 vec4 startStreet=streetMatrix*vec4(eye,1.),endStreet=streetMatrix*vec4(segment,0.);
 float phase=pow(max(0.,dot(normalize(segment),normalize(vec3(-16.,3.55,5.)))),5.);
 for(int i=0;i<airSteps;i++){
 float t=(float(i)+jitter)/float(airSteps);
 vec3 at=eye+t*segment;
 float moon=transmitted(moonDepth,startMoon+t*endMoon);
 float beam=transmitted(streetDepth,startStreet+t*endStreet);
 vec3 d=at-vec3(-8.14,1.21,3.98);
 float cone=smoothstep(.48,.965,dot(normalize(d),normalize(vec3(4.14,.65,-2.34))));
 float warm=beam*cone/(1.+dot(d,d)*.34);
 energy+=vec3(.31,.53,.91)*moon*(.00085+.0024*phase);
 energy+=vec3(1.,.51,.19)*warm*.014;
 vec3 bulb=at-vec3(6.48,1.16,-2.36);
 energy+=circuits[1]*vec3(1.,.54,.18)*smoothstep(.0,.08,-bulb.y)*.038/(1.+130.*dot(bulb,bulb));
 vec2 cell=floor(at.xz/vec2(4.,3.));
 vec3 dist=vec3(at.xz-cell*vec2(4.,3.)-vec2(2.,1.5),at.y-2.95);
 float activeLamp=(cell.x==0.&&cell.y>=0.||cell.x== -2.&&cell.y==0.||cell.x== -1.&&cell.y== -1.)?0.:1.;
 energy+=roomPower(at.xz)*activeLamp*vec3(.75,1.,.83)*.016*exp(-2.3*dot(dist,dist));
 }
 return energy*lengthRay/float(airSteps);
 }
 `;
const fx = new T.ShaderMaterial({
  transparent: true,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    worldFromView: { value: camera.matrixWorld },
    streetMatrix: { value: spill.shadow.matrix },
    moonMatrix: { value: sun.shadow.matrix },
    circuits: { value: power },
    reading: { value: 0 },
    airSteps: { value: 12 },
    aoSteps: { value: 12 },
    veilEnd: { value: 7 },
    glassSamples: { value: 6 },
    sampleWeight: { value: 1 },
    streetDepth: { value: null },
    moonDepth: { value: null },
    rain: { value: rainMap() },
    weatherTime: { value: 0 },
    src: { value: target.texture },
    dep: { value: target.depthTexture },
    size: { value: size },
    lens: { value: camera.projectionMatrixInverse },
  },
  vertexShader:
    "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
  fragmentShader:
    air +
    `varying vec2 v;
 uniform sampler2D src,dep;
 uniform mat4 lens;
 uniform vec2 size;
 uniform float sampleWeight;
 ${glazing}
 vec3 pos(vec2 u){vec4 p=lens*vec4(u*2.-1.,texture2D(dep,u).r*2.-1.,1.);return p.xyz/p.w;}
 void main(){
 vec3 p=pos(v),n=normalize(cross(dFdx(p),dFdy(p)));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float a=grain*6.28+2.4*(1./sampleWeight-1.),occ=0.;
 vec3 c=texture2D(src,v).rgb,halo=vec3(0.);
 vec3 bounce=vec3(0.);
 vec3 mist=reading>.5?vec3(0.):atmosphere(p,grain);
 for(int i=0;i<aoSteps;i++){
 float t=(float(i)+.5)/float(aoSteps);
 vec2 dir=vec2(cos(a),sin(a))/size;
 vec3 q=pos(v+dir*(1.+t*t*min(110.,size.y*.36/-p.z)))-p;
 float d=length(q);
 // Reduce self-shadowing on shallow slopes and reject distant silhouettes.
 occ+=max(0.,dot(n,q)/max(.0001,d)-.15)*(1.-smoothstep(.025,.31,d));
 halo+=max(vec3(0.),min(vec3(5.),textureLod(src,v+dir*t*t*68.,2.).rgb)-.68);
 // Gather diffuse colour from visible neighbouring surfaces.
 float facing=max(0.,dot(n,q)/max(.001,d));
 vec3 adjacent=textureLod(src,v+dir*(1.+t*t*min(110.,size.y*.36/-p.z)),2.).rgb;
 bounce+=min(vec3(.32),adjacent)*facing*(1.-smoothstep(.03,.46,d));
 a+=2.4;
 }
 float normalization=12./max(1.,float(aoSteps));
 occ*=normalization;
 halo*=normalization;
 bounce*=normalization;
 // Frost distant detail only beyond the exterior window wall.
 vec3 worldPos=(worldFromView*vec4(p,1.)).xyz;
 if(worldPos.x < -8.18){
 c=windowView(worldPos,v,c);
 }
 vec3 scatter=textureLod(src,v,5.).rgb;
 c=c*exp(-occ*.313)+halo*.01067+max(vec3(0.),scatter-.39)*.07;
 if(reading<.5) c+=textureLod(src,v,6.).rgb*.014;
 if(reading<.5){
 c+=mist+sqrt(max(c,vec3(0.)))*bounce*.0413;
 vec3 veil=vec3(0.);
 for(int j=2;j<=veilEnd;j++){
 float level=float(j);
 vec2 dx=vec2(exp2(level)*.46,0.)/size;
 vec2 dy=vec2(0.,exp2(level)*.46)/size;
 vec3 blur=.25*(textureLod(src,v+dx,level).rgb+textureLod(src,v-dx,level).rgb+textureLod(src,v+dy,level).rgb+textureLod(src,v-dy,level).rgb);
 veil+=max(blur-.14,vec3(0.))*.01;
 }
 c+=veil*vec3(1.05,1.,.88);
 }
 
 c+=reading>.5?vec3(0.):.032*sqrt(max(c,vec3(0.)))*roomPower(worldPos.xz);
 c*=1.65-.26*dot(v-.5,v-.5);
 c=(c*(2.46*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(max(c,vec3(0.)),vec3(.46));

 gl_FragColor=vec4(c*.986+vec3(.009,.012,.017)+(grain-.5)*.007,sampleWeight);
 }`,
});
post.add(new T.Mesh(new T.PlaneGeometry(2, 2), fx));
const aaScene = new T.Scene(),
  aaTarget = new T.WebGLRenderTarget(1, 1);
const aa = new T.ShaderMaterial({
  ...FXAAShader,
  // The antialiasing pass has no mip chain. Use explicit LOD in its edge search.
  fragmentShader: FXAAShader.fragmentShader
    .replace(
      "return texture( tex2D, uv );",
      "return textureLod( tex2D, uv, 0.0 );",
    )
    // Use a single exit for ANGLE on Direct3D.
    .replace(
      /if \( ShouldSkipPixel\( luminance \) \) \{[^}]*\}/,
      "if (!ShouldSkipPixel(luminance)) {",
    )
    .replace("return Sample( tex2D, uv );", "} return Sample( tex2D, uv );")
    .replace(
      "gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );",
      `
 vec2 axis=vUv-.5;
 float radius=dot(axis,axis);
 vec2 uv=.5+axis;
 vec3 image=ApplyFXAA(tDiffuse,resolution.xy,uv).rgb;
 vec3 avg=.25*(texture2D(tDiffuse,uv+vec2(resolution.x,0.)).rgb+texture2D(tDiffuse,uv-vec2(resolution.x,0.)).rgb+texture2D(tDiffuse,uv+vec2(0.,resolution.y)).rgb+texture2D(tDiffuse,uv-vec2(0.,resolution.y)).rgb);
 image+=.22*clamp(image-avg,vec3(-.12),vec3(.12));
 gl_FragColor=vec4(image*(1.-radius*radius*.14),1.);
 `,
    ),
});
aa.uniforms.tDiffuse.value = aaTarget.texture;
aaScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), aa));
const panes = [], shadowSamples = { value: 12 };
const shadowLights = [sun, key, kitchen, meeting, archive, spill];
let appliedScale, lastTextures;
export function applyGraphics() {
  const divisor = quality("shadows", [1, 2, 4, 8]);
  if (4096 / divisor > Math.min(renderer.capabilities.maxTextureSize, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)))
    throw Error("Selected shadow resolution exceeds the GPU limit");
  shadowSamples.value = quality("shadows", [12, 8, 4, 2]);
  for (const light of shadowLights) {
    const shadow = light.shadow;
    const width = (light === sun ? 4096 : 1024) / divisor;
    if (shadow.mapSize.x === width) continue;
    shadow.map?.dispose();
    shadow.map = null;
    shadow.mapSize.set(width, light === sun ? width / 2 : width);
    renderer.shadowMap.needsUpdate = true;
    probeDirty = true;
  }
  const ratio = quality("reflection", [1, .75, .5, .375]);
  for (const {target, width, height} of panes)
    target.setSize(width * ratio, height * ratio);
  rainCount(quality("rain", [12500, 8500, 5000, 2500]));
  fx.uniforms.glassSamples.value = quality("rain", [6, 4, 3, 2]);
  fx.uniforms.airSteps.value = quality("post", [12, 8, 5, 3]);
  fx.uniforms.veilEnd.value = quality("post", [7, 5, 3, 1]);
  fx.uniforms.aoSteps.value = quality("ao", [12, 8, 4, 0]);
  if (lastTextures !== graphics.textures) {
    scaleScans(quality("textures", [1, 2, 4]));
    lastTextures = graphics.textures;
    probeDirty = true;
  }
  invalidateGlass();
  if (appliedScale !== graphics.scale) resize();
}
export function resize(scale = graphics.scale) {
  appliedScale = scale;
  invalidateGlass();
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    (scale / 100) * Math.min(
      Math.max(1.4, devicePixelRatio),
      1920 / innerWidth,
      1200 / innerHeight,
    ),
  );
  renderer.setSize(innerWidth, innerHeight);
  renderer.getDrawingBufferSize(size);
  target.setSize(size.x, size.y);
  aaTarget.setSize(size.x, size.y);
  aa.uniforms.resolution.value.set(1 / size.x, 1 / size.y);
}
// Rotated subpixel pattern. Only accumulate when the view is stationary.
// A new input immediately replaces the prior image, avoiding temporal trails.
const pattern = [
  [0.375, 0.125],
  [-0.125, 0.375],
  [-0.375, -0.125],
  [0.125, -0.375],
];
let remaining = 0,
  checkPixels = false;
export function validateHDR() {
  checkPixels = true;
  try {
    render();
    while (refine()) {}
  } finally {
    checkPixels = false;
  }
}
export function render(reading = false) {
  const scale = reading ? 100 : graphics.scale;
  if (scale !== appliedScale) resize(scale);
  remaining = reading || graphics.aa !== "FXAA + refine" ? 0 : pattern.length;
  fx.uniforms.sampleWeight.value = 1;
  draw(reading);
}
export function refine() {
  if (!remaining) return false;
  const i = pattern.length - remaining--,
    [x, y] = pattern[i];
  const matrix = camera.projectionMatrix;
  matrix.elements[8] += (2 * x) / size.x;
  matrix.elements[9] += (2 * y) / size.y;
  camera.projectionMatrixInverse.copy(matrix).invert();
  fx.uniforms.sampleWeight.value = 1 / (i + 2);
  draw(false);
  camera.updateProjectionMatrix();
  return true;
}
// The outdoor batch spans the entire block. Its own bounding sphere
// intersects nearly every view, even when facing the opposite wall.
const paneBounds = new T.Box3(new T.Vector3(-8.1,.72,-6),new T.Vector3(-7.95,2.8,6));
const frustum = new T.Frustum(), clip = new T.Matrix4();
function draw(reading) {
  camera.updateMatrixWorld();
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(clip);
  if(frustum.intersectsBox(paneBounds)) camera.layers.enable(4);
  else camera.layers.disable(4);
  fx.uniforms.weatherTime.value = performance.now() * 0.001;
  if (probeDirty) refreshProbe();
  // Glass caches already track pose and circuit revisions.
  // Three tests a broad bounding sphere. A flat pane outside the frustum
  // can otherwise trigger an entire reflection pass with no visible pixels.
  for (const {pane, bounds} of panes)
    pane.visible = frustum.intersectsBox(bounds) &&
      (!pane.userData.restroom || (camera.position.x > 14.1 && camera.position.z > -0.95));
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  if (import.meta.env.DEV && checkPixels && !compatible) {
    const data = new Uint16Array(size.x * size.y * 4);
    renderer.readRenderTargetPixels(target, 0, 0, size.x, size.y, data);
    let bad = 0;
    for (let i = 0; i < data.length; i++) {
      if ((data[i] & 31744) === 31744) {
        bad++;
      }
    }
    if (bad) throw Error("Non-finite HDR components: " + bad);
  }
  fx.uniforms.moonDepth.value = sun.shadow.map.texture;
  fx.uniforms.streetDepth.value = spill.shadow.map.texture;
  fx.uniforms.reading.value = reading ? 1 : 0;
  if (reading || graphics.aa === "Off") {
    renderer.setRenderTarget(null);
    renderer.render(post, ortho);
    return;
  }
  renderer.setRenderTarget(aaTarget);
  renderer.autoClear = fx.uniforms.sampleWeight.value === 1;
  renderer.render(post, ortho);
  renderer.autoClear = true;
  renderer.setRenderTarget(null);
  renderer.render(aaScene, ortho);
}
