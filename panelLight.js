import { connect, roomAt } from "./circuits.js";
import * as T from "three";
import {
  panels,
  depthResolution,
  depthSlope,
  sourceHeight,
} from "./fixtures.js";

const response = await fetch(new URL("./shadows.bin", import.meta.url));
if (!response.ok) throw Error("Missing panel shadows");
const samples = new Uint16Array(
  await new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer(),
);
if (samples.length !== panels.length * depthResolution ** 2)
  throw Error("Invalid panel depth array");
export const layers = new T.DataArrayTexture(
  samples,
  depthResolution,
  depthResolution,
  panels.length,
);
layers.format = T.RedIntegerFormat;
layers.type = T.UnsignedShortType;
layers.internalFormat = "R16UI";
layers.minFilter = layers.magFilter = T.NearestFilter;
layers.needsUpdate = true;
const fixtures = panels.map(([x, z]) => new T.Vector3(x, sourceHeight, z));
const colors = panels.map(([x, z, intensity, tint]) => {
  const color = new T.Color();
  connect(roomAt(x, z), (on) =>
    color.set(tint).multiplyScalar(on ? intensity : 0),
  );
  return color;
});

// Estimate penumbra width from blocker distance. Compare with the local
// receiver plane at each texel, including for desks seen at a grazing angle.
const functions = `
uniform highp usampler2DArray panelDepth;
uniform int fixtureCount;
uniform vec3 fixturePosition[${panels.length}],fixtureEnergy[${panels.length}];
const float depthSize=${depthResolution}.;
const float slope=${depthSlope};
float panelGap(int layer,vec2 pixel,vec3 N,float plane){
 vec2 cell=clamp(floor(pixel),vec2(0.),vec2(depthSize-1.));
 float z=float(texelFetch(panelDepth,ivec3(cell,layer),0).r)*.0001;
 vec2 slopeXZ=((cell+.5)/depthSize-.5)*(2.*slope);
 float depth=plane/min(-.012,dot(slopeXZ,N.xz)-N.y);
 return depth-z-.0035;
}
float panelVisibility(int layer,vec3 point,vec3 n){
 float plane=dot(n,point);
 if(plane>=-.01)return 0.;
 vec2 center=depthSize*(.5+point.xz/(2.*slope*-point.y));
 float sum=0.,gap=0.;
 const vec2 corners[4]=vec2[](vec2(1.,.34),vec2(-.34,1.),vec2(-1.,-.34),vec2(.34,-1.));
 for(int k=0;k<4;k++){
 float delta=panelGap(layer,center+corners[k]*1.33,n,plane);
 sum+=step(0.,delta);
 gap+=max(delta,0.);
 }
 if(sum==0.)return 1.;
 gap/=sum;
 float radius=clamp(15.*gap/max(.25,-point.y-gap),1.,7.);
 if(sum==4.&&radius<1.6)return 0.;
 float blocked=0.;
 vec2 dir=vec2(1.,0.);
 for(int k=0;k<12;k++){
 vec2 tap=dir*sqrt((float(k)+.5)/12.)*radius*vec2(1.42,.77);
 blocked+=step(0.,panelGap(layer,center+tap,n,plane));
 dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 return 1.-(blocked+sum)*.0625;
}
`;
const lighting = `
 {
 vec3 faceNormal=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
 for(int layer=0;layer<fixtureCount;layer++){
 if(fixtureEnergy[layer].r==0.)continue;
 vec3 delta=fixturePosition[layer]-wp;
 float d2=dot(delta,delta);
 if(d2>=18.49||delta.y<.065||dot(faceNormal,delta)<.012)continue;
 vec3 L=delta*inversesqrt(d2);
 float cone=smoothstep(.37,.69,L.y);
 if(cone<=0.)continue;
 float visible=panelVisibility(layer,-delta,faceNormal);
 float range=1.-pow2(d2/18.49);
 directLight.color=fixtureEnergy[layer]*(visible*range*range*cone*(.62+.38*L.y)/(d2+.18));
 directLight.direction=mat3(viewMatrix)*L;
 directLight.visible=true;
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
 }
`;
export function illuminate(shader) {
  shader.uniforms.fixtureCount = { value: panels.length };
  shader.uniforms.shadowSamples = { value: 12 };
  shader.uniforms.panelDepth = { value: layers };
  shader.uniforms.fixturePosition = { value: fixtures };
  shader.uniforms.fixtureEnergy = { value: colors };
  shader.fragmentShader =
    functions +
    shader.fragmentShader.replace(
      "#include <lights_fragment_begin>",
      "#include <lights_fragment_begin>\n" + lighting,
    );
}
