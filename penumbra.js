import { ShaderChunk } from "three";

// Soft shadows from each static depth map. Estimate the distance between
// receiver and blocker using a cross, then filter the transition with a disc.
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
 vec2 pixel=1./dimensions;
 float separation=0.,blockers=0.;
 bool ortho=dimensions.x>2048.;
 vec2 axis=pixel*(ortho?2.:2.6);
 for(int i=0;i<5;i++){
 vec2 d=i==0?vec2(0.):i==1?vec2(axis.x,0.):i==2?vec2(-axis.x,0.):i==3?vec2(0.,axis.y):vec2(0.,-axis.y);
 float delta=p.z-blockerDepth(tex,p.xy+d);
 blockers+=step(0.,delta);
 separation+=max(0.,delta);
 }
 if(blockers<.5)return 1.;
 float gap=separation/blockers;
 float spread=clamp(gap*(ortho?95.:projection.w*44.),0.,1.);
 if(blockers>4.5 && spread>.8)return 1.-intensity;
 float r=mix(.9,ortho?2.65:4.15,smoothstep(0.,1.,spread))*radius;
 float sum=0.;
 vec2 dir=vec2(1.,0.);
 for(int i=0;i<shadowSamples;i++){
 vec2 tap=dir*(sqrt((float(i)+.5)/float(shadowSamples))*r);
 float z=blockerDepth(tex,p.xy+tap*pixel);
 sum+=step(p.z+bias*spread,z);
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
