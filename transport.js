import { compatible } from "./pipeline.js";
import { channels, connect, roomAt, powered } from "./circuits.js";
import * as T from "three";

// Each independently switched source group occupies one 96-slice slab.
const depth = 96 * channels.length;
import { bakedLighting } from "./lightData.js";
const bytes = new Uint8Array((await bakedLighting)[1]);
if (bytes.length !== 224 * 144 * depth * 3)
  throw Error("Invalid irradiance volume");
// Combine the seven source slabs only on a switch change. Exact integer
// energy avoids drift after repeated toggles. Keep just one volume on GPU.
const size = 224 * 144 * 96 * 3;
const energy = compatible ? null : new Uint32Array(size);
const combined = bytes.slice(0, size);
if (energy) for (let i = 0; i < size; i++) energy[i] = combined[i] ** 2;
export const transport = new T.Data3DTexture(combined, 224, 144, 96);
channels.forEach((name, k) => {
  if (!k) return;
  const slab = bytes.subarray(k * size, (k + 1) * size);
  let active = false;
  connect(name, (on) => {
    if (active === on) return;
    active = on;
    // On constrained devices recompute only affected components from the
    // enabled sources. Avoid a 35 MiB accumulator without rounding drift.
    const sources = energy ? null : channels.flatMap((id, index) =>
      powered(id) ? [index * size] : [],
    );
    const sign = on ? 1 : -1;
    for (let i = 0; i < size; i++) {
      const c = slab[i];
      if (!c) continue;
      let sum = 0;
      if (energy) sum = energy[i] += sign * c * c;
      else for (let j = 0; j < sources.length; j++) {
        const value = bytes[sources[j] + i];
        sum += value * value;
      }
      combined[i] = Math.min(255, Math.round(Math.sqrt(sum)));
    }
    transport.needsUpdate = true;
  });
});
transport.internalFormat = "RGB8";
transport.format = T.RGBFormat;
transport.minFilter = transport.magFilter = T.LinearFilter;
transport.needsUpdate = true;

// Document inspection samples the same enabled probe data as world surfaces.
// Average the six directions at the held page, including spill through doors.
export function lightAt({ x, y, z }) {
  const axis = (value, n) => Math.max(0, Math.min(n - 1, value * 8 - 0.5));
  const grid = [axis(x + 8, 224), axis(y, 24), axis(z + 6, 96)];
  let luminance = 0;

  for (let face = 0; face < 6; face++) {
    const rgb = [0, 0, 0];
    for (let corner = 0; corner < 8; corner++) {
      let weight = 1;
      const [i, j, h] = grid.map((v, a) => {
        const f = v - Math.floor(v),
          upper = corner & (1 << a);
        weight *= upper ? f : 1 - f;
        return upper ? Math.ceil(v) : Math.floor(v);
      });
      const pos = 3 * (i + 224 * (j + 24 * face + 144 * h));
      for (let c = 0; c < 3; c++) rgb[c] += (weight * combined[pos + c]) / 510;
    }
    luminance +=
      (0.2126 * rgb[0] ** 2 + 0.7152 * rgb[1] ** 2 + 0.0722 * rgb[2] ** 2) / 6;
  }
  const room = roomAt(x, z);
  return { room, on: powered(room), luminance, dark: luminance < 0.008 };
}

export const sampling = `
uniform highp sampler3D transport;
vec3 lobe(vec3 q,float face){
 vec3 c=texture(transport,vec3(q.x,(q.y+face)/6.,q.z)).rgb;
 return .25*c*c;
}
vec3 irradianceAt(vec3 world,vec3 n){
 vec3 q=(world+vec3(8.,0.,6.))/vec3(28.,3.,12.);
 const vec3 pad=.5/vec3(224.,24.,96.);
 q=clamp(q,pad,1.-pad);
 vec3 w=n*n;
 return w.x*lobe(q,step(n.x,0.))+w.y*lobe(q,2.+step(n.y,0.))+w.z*lobe(q,4.+step(n.z,0.));
}
`;

export const shade = `
 #include <lights_fragment_end>
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 vec3 geometric=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
 vec3 coord=(wp+vec3(8.4,.5,6.4))/vec3(28.8,4.,12.8);
 vec3 bias=geometric/vec3(28.8,4.,12.8);
 float contact=texture(density,coord+bias*.112).r;
 float broad=texture(density,coord+bias*.235).g;
 float visibility=exp(-1.85*contact-1.42*broad);
 vec3 indirect=irradianceAt(wp+geometric*.119,N);
 reflectedLight.indirectDiffuse*=visibility*mix(.18,1.,ceiling);
 reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.027,.027,.028)*ceiling*visibility;
 reflectedLight.indirectDiffuse+=material.diffuseColor*indirect*mix(.48,1.,visibility)*1.96;
 // Narrow spill from the maintained exit luminaire.
 vec3 signDelta=wp-vec3(0.,2.49,5.75);
 reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.009,.058,.024)*exp(-dot(signDelta,signDelta)*8.)*visibility;
 // Diffuse spill on the acoustic tile bordering each fluorescent housing.
 if(wp.y>2.65){
 vec2 bay=floor(wp.xz/vec2(4.,3.));
 vec2 delta=abs(wp.xz-bay*vec2(4.,3.)-vec2(2.,1.5));
 float gap=length(max(delta-vec2(.55,.23),vec2(0.)));
 bool on=!(bay.x==0.&&bay.y>=0.||bay.x== -2.&&bay.y==0.||bay.x== -1.&&bay.y== -1.);
 if(on) reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.89,.95,.91)*ceiling*.17*exp(-gap*4.2)*smoothstep(2.65,2.95,wp.y);
 }
 // Reflect the luminous rectangle in brushed metal, glass and varnish.
 // The footprint grows with both roughness and distance to the light.
 vec3 viewRay=normalize(cameraPosition-wp);
 vec3 R=reflect(-viewRay,N);
 if(R.y>.10 && wp.y<2.8 && material.roughness<.8 && ceiling>.5){
 float distanceToPanel=(2.91-wp.y)/R.y;
 vec2 hit=wp.xz+R.xz*distanceToPanel;
 vec2 bay=floor(hit/vec2(4.,3.));
 bool on=!(bay.x==0.&&bay.y>=0.||bay.x== -2.&&bay.y==0.||bay.x== -1.&&bay.y== -1.);
 if(on&&roomPower(hit)>.5&&hit.x> -8.&&hit.x<20.&&abs(hit.y)<6.){
 vec2 p=abs(hit-bay*vec2(4.,3.)-vec2(2.,1.5));
 float spread=.022+distanceToPanel*material.roughness*material.roughness;
 vec2 delta=max(p-vec2(.55,.23),vec2(0.))/spread;
 float lobe=exp(-dot(delta,delta))/(1.+spread*spread*9.);
 vec3 fresnel=mix(material.specularColor,vec3(1.),pow(clamp(1.-dot(N,viewRay),0.,1.),5.));
 vec3 tint=bay.x>0.?vec3(1.,.91,.79):vec3(.91,1.,.95);
 float open=texture(density,coord+.48*R/vec3(28.8,4.,12.8)).r;
 reflectedLight.indirectSpecular+=tint*fresnel*lobe*1.08*exp(-open*7.)*smoothstep(.1,.35,R.y);
 }
 }
 reflectedLight.indirectSpecular*=visibility*mix(.12,1.,ceiling);
 reflectedLight.directDiffuse*=mix(.69,1.,visibility);
 reflectedLight.directSpecular*=mix(.42,1.,visibility);
`;

// The two face distances are expressed in metres. Recover a view-space
// tangent frame even for rotated and merged parts. Avoid singular derivatives
// on edge-on and subpixel triangles.
export const edgeNormals = `
 #include <normal_fragment_maps>
 vec2 pos2=(vFaceUV-.5)*vDims;
 vec2 edge=.5*vDims-abs(pos2);
 vec2 width=max(fwidth(pos2),vec2(.000001));
 float radius=min(.0045,min(vDims.x,vDims.y)*.19);
 vec2 slope=(1.-smoothstep(vec2(0.),vec2(radius)+width*.52,edge))*sign(pos2);
 slope*=clamp(radius/width,0.,1.);
 vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);
 vec3 across=cross(vy,nonPerturbedNormal),along=cross(nonPerturbedNormal,vx);
 vec3 U=across*dFdx(pos2.x)+along*dFdy(pos2.x);
 vec3 V=across*dFdx(pos2.y)+along*dFdy(pos2.y);
 vec3 bevel=(U*slope.x+V*slope.y)/max(1e-12,length(U));
 normal=normalize(normal+bevel*.91);
 roughnessFactor=clamp(roughnessFactor-.085*length(slope),.09,1.);
`;

// Box projection keeps a ceiling or wall reflection fixed in world space
// when the observer moves away from the specular probe.
export const localReflections =
  T.ShaderChunk.envmap_physical_pars_fragment.replace(
    "reflectVec = inverseTransformDirection( reflectVec, viewMatrix );",
    `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
 vec3 boundary=mix(vec3(-8.,0.,-6.),vec3(20.,3.,6.),step(vec3(0.),reflectVec));
 vec3 distances=abs(boundary-wp)/max(abs(reflectVec),vec3(.00001));
 float t=min(distances.x,min(distances.y,distances.z));
 vec3 projected=wp+t*reflectVec-vec3(-.42,1.53,.92);
 reflectVec=normalize(mix(projected,reflectVec*max(.1,t),smoothstep(.35,.85,roughness)));`,
  );
