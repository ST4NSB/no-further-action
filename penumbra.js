import { ShaderChunk } from "three";

// Soft shadows from each static depth map. Estimate the distance between
// receiver and blocker at the center, then filter the transition with a disc.
// Projective depth differences scale with receiver distance for perspective
// lights. The directional map uses an orthographic depth range instead.
const filter = `
uniform int shadowSamples;
float blockerDepth(sampler2D tex,vec2 uv){
 return unpackRGBAToDepth(textureLod(tex,uv,0.));
}
float getShadow(sampler2D tex, vec2 dimensions, float intensity, float bias, float radius, vec4 projection){
 vec3 p=projection.xyz/projection.w;
 if(projection.w<=0.||any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;
 p.z+=bias;
 vec2 pixel=radius/dimensions;
 float gap=max(0.,p.z-blockerDepth(tex,p.xy));
 float spread=smoothstep(.0,1.,gap*(dimensions.x>dimensions.y?95.:projection.w*44.));
 vec2 axis=pixel*mix(.92,dimensions.x>dimensions.y?2.65:4.15,spread);
 vec2 dir=vec2(1.,0.);
 float sum=0.;
 for(int i=0;i<shadowSamples;i++){
   vec2 tap=dir*sqrt((float(i)+.5)/float(shadowSamples))*axis;
   sum+=step(p.z+bias*spread,blockerDepth(tex,p.xy+tap));
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 return mix(1.,sum/float(shadowSamples),intensity);
}
`;
const chunk = ShaderChunk.shadowmap_pars_fragment;
const start = chunk.indexOf("float getShadow("),
  end = chunk.indexOf("vec2 cubeToUV(", start);
if (start < 0 || end < 0) throw Error("Three shadow shader layout changed");
export const shadows = chunk.slice(0, start) + filter + chunk.slice(end);
