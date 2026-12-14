import * as T from "three";
import { scene } from "./geometry.js";
import { weatherTime } from "./weather.js";
import { scans } from "./materials.js";

// World-space shading for the block outside. Sources are fixed to the lamp posts.
// Kind 1 brick, 2 glass, 5 luminous, 7 tower, 8 foliage, 10 damp soil.
// Coordinate axes of a shop/office pane, constant across its triangles.
const paneData = `
flat varying vec3 rightAxis;
flat varying vec2 dimensions;
flat varying vec3 center;
`;
const vertex =
  paneData +
  `
attribute float kind;
varying vec3 P,N,tint;
varying vec2 coord;
flat varying float k;
void main(){
 P=(instanceMatrix*vec4(position,1.)).xyz;
 N=normalize(mat3(instanceMatrix)*normal);
 rightAxis=normalize(instanceMatrix[0].xyz);
 dimensions=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
 center=instanceMatrix[3].xyz;
 coord=uv;tint=instanceColor;k=kind;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const fragment =
  paneData +
  `
varying vec3 P,N,tint;
varying vec2 coord;
flat varying float k;
uniform sampler2D brick,ground,concrete;
uniform float weatherTime;
uniform vec3 posts[16];
float hash(vec2 p){return fract(sin(dot(p,vec2(119.,337.)))*42573.37);}
void main(){
 vec2 uv=abs(N.x)>.6?P.zy:abs(N.z)>.6?P.xy:P.xz;
 vec3 v=cameraPosition-P;
 float d=length(v);
 v/=d;
 float height=P.y+18.;
 vec3 albedo=tint;
 float dirt=texture2D(concrete,uv*.19).r;
 float grit=texture2D(ground,P.xz*.19).r;
 vec3 ambient=vec3(.047,.079,.139)*(.55+.42*N.y+.18*N.x);
 if(k==1.)albedo*=texture2D(brick,uv/2.95).rgb*2.7;
 float ripple=texture2D(ground,P.xz*vec2(.31,1.56)).r;
 float pool=0.;
 if(k==10.){
   // Broad pedestrian paving with inset border courses along both facades.
   vec2 paving=P.xz/vec2(1.5,1.18);
   vec2 joint=abs(fract(paving+.5)-.5);
   float seam=min(joint.x,joint.y);
   float band=1.-smoothstep(.17,.24,abs(abs(P.x+20.)-7.5));
   float slab=hash(floor(paving));
   float hollow=texture2D(concrete,P.xz*.083).r+.53*texture2D(concrete,P.zx*.26).g;
   pool=smoothstep(.35,.52,hollow+.045*sin(P.z*1.6+P.x));
   albedo=vec3(.27,.266,.241)*(.73+.14*slab+grit*.84+dirt*.66);
   albedo*=mix(.48,1.,smoothstep(.002,.021,seam))*(1.-.41*band);
   vec2 cell=P.xz*1.7;
   float id=hash(floor(cell));
   float t=fract(weatherTime*1.8+id*81.);
   float ring=length(fract(cell)-.25-.5*vec2(id,fract(id*37.)))-.31*t;
   ripple=.1+pool*(1.-smoothstep(.0,.046,abs(ring)))*(1.-t);
   albedo=mix(albedo,vec3(.024,.043,.074)+.155*ripple,pool*.43);
 }

 vec3 light=ambient;
 vec3 spec=vec3(0.);
 if(height<15.){
 vec3 wetN=normalize(vec3(grit-.096,.91,texture2D(ground,P.zx*.26).r-.10));
 for(int i=0;i<16;i++){
 vec3 toLamp=posts[i]-P;
 float len=length(toLamp);
 vec3 l=toLamp/len;
 vec3 sodium=i==1||i==8?vec3(.72,.88,1.):vec3(1.,.47,.15);
 float power=28./(1.+len*len)*(1.-smoothstep(8.,16.,len));
 light+=sodium*power*(.15+.85*max(0.,dot(N,l)))*smoothstep(-.55,.43,l.y);
 if(k==10.){
 vec3 halfVector=normalize(v+l);
 // Reflections stretch along the line of sight. Break them up with
 // short, crosswise ripples, and lift the specular response in puddles.
 vec2 across=normalize(vec2(v.z,-v.x)+.0001);
 float lateral=dot(halfVector.xz,across)+.13*(ripple-.09);
 float longitudinal=dot(halfVector.xz,vec2(-across.y,across.x))+.415*(grit-.094);
 float streak=exp(-lateral*lateral*570.-longitudinal*longitudinal*11.);
 float shine=pow(max(0.,dot(wetN,halfVector)),107.);
 spec+=sodium*power*(shine*.58+streak*(.78+pool*3.1))*(.018+.35*pool)*(.46+5.*ripple);
 }
 }
 }
 vec3 rgb=light*albedo*(.62+.69*dirt)+spec;

 if(k==2.){
 // Trace into a shallow virtual room. Desks and vertical shades sit
 // at different depths from the rear wall, so they shift with the view.
 float id=hash(floor(center.xz*12.)+floor(center.y*5.));
 vec2 ray=-vec2(dot(rightAxis,v),v.y)/max(.18,abs(dot(N,v)));
 vec2 origin=(coord-.5)*dimensions;
 vec2 extent=dimensions*.5+vec2(.31+id*.86,.52);
 vec2 limit=(extent-sign(ray)*origin)/max(abs(ray),vec2(.002));
 float rear=2.2+id*2.7;
 float t=min(rear,min(limit.x,limit.y));
 vec2 wall=origin+ray*t;
 vec2 st=.5+.5*wall/extent;
 float ceiling=step(extent.y-.002,wall.y);
 float side=step(abs(abs(wall.x)-extent.x),.002);
 float da=length((st-vec2(.35+.37*id,.88))*vec2(1.,.75));
 float source=exp(-da*da*5.);
 float lamp=ceiling*step(.23,fract(t*.57))*step(.69,fract(t*.57))*step(abs(fract(.54*wall.x+id)-.5),.33);
 float panels=step(.024,fract(wall.x*.86+id));
 float stripe=smoothstep(.15,.55,st.y);
 float interior=(.09+.54*source+.09*stripe)*mix(.56,1.,panels)*mix(1.,.53,side);
 vec2 desk=origin+ray*.68;
 float shelf=floor(desk.x*2.8+id*4.);
 float shape=hash(vec2(shelf,id));
 float shade=smoothstep(-.84,-.79,desk.y+.72*step(.53,shape)*shape);
 interior*=.13+.87*shade;
 // A few warmed table lamps or fluorescent strips beyond the glass.
 vec2 bulb=origin+ray*1.24-vec2(id*1.6-.81,.15-id*.44);
 float task=step(.77,id)*exp(-9.*dot(bulb,bulb));
 float edge=1.-smoothstep(.398,.512,max(abs(coord.x-.5),abs(coord.y-.5)));
 float fall=smoothstep(.025,.56,coord.y);
 float angle=hash(center.zy);
 float curtain=mix(.13,1.,smoothstep(.025,.049,coord.x-.29*step(.49,angle)*id));
 curtain*=1.-.77*step(.78,angle)*step(.81,fract(coord.x*7.+angle));
 float blind=step(angle,.64)*step(1.-id*.93,coord.y);
 float slats=1.-blind*(.46+.2*sin(coord.y*131.));
 rgb=tint*edge*curtain*slats*(interior+lamp*1.95+task*1.33)*(.51+.49*fall);
 rgb+=vec3(.011,.018,.032)*(.22+dirt*2.)*pow(max(0.,1.-abs(dot(N,v))),.55);
 }
 if(k==5.)rgb=tint*7.;
 if(k==8.){
 float edge=length(coord-.5);
 if(edge>.27+hash(floor(uv*17.))*.31)discard;
 rgb*=.6+hash(floor(uv*12.));
 }
 if(k==9.){
 // Illuminated shop fascias, narrow fluorescent signs and exposed lettering.
 float bar=step(.16,coord.y)*step(coord.y,.83);
 float letter=step(.13,fract(coord.x*17.))*step(.27,hash(floor(coord*vec2(67.,6.))+center.xz));
 rgb=tint*(.08+bar*letter*.81);
 }
 if(k==7.){
 vec2 grid=uv/vec2(1.63,3.3);
 vec2 a=fract(grid);
 float r=hash(floor(grid));
 float aperture=step(.13,a.x)*step(.19,a.y)*step(a.y,.8)*step(a.x,.89);
 rgb=vec3(.003,.005,.009)+aperture*tint*step(.64,r)*(.14+1.9*r)*(.28+.7*hash(floor(grid.yx)))*(.36+a.y*.64);
 }
 // Layers of cooler air above street level and warm suspended mist
 // within the lamp pools. Emissive sources carry further than the masonry.
 float path=max(0.,d*(1.-clamp((cameraPosition.x+8.)/max(.01,cameraPosition.x-P.x),0.,1.)));
 float mist=1.-exp(-.021*path-.000145*path*path-.013*path*exp(-max(0.,height)*.11));
 vec3 haze=mix(vec3(.047,.031,.023),vec3(.013,.023,.039),smoothstep(0.,15.,height));
 haze+=vec3(.013,.011,.009)*exp(-abs(height-18.)*.145)*smoothstep(24.,85.,d);
 if(k==2.||k==5.||k==7.||k==9.)mist=1.-pow(1.-mist,.69);
 if(k==10.||k==8.) haze=mix(haze,vec3(.009,.015,.022),.67);
 rgb=mix(rgb,haze,mist);
 rgb*=mix(.71,.91,smoothstep(4.,25.,height));
 gl_FragColor=vec4(rgb,1.);
}`;

export function street() {
  let seed = 547;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pieces = [],
    posts = [];
  const transform = new T.Object3D();
  let base = new T.Matrix4();
  function local(x, y, z, angle, fn) {
    const saved = base;
    base = base
      .clone()
      .multiply(new T.Matrix4().makeRotationY(angle).setPosition(x, y, z));
    fn();
    base = saved;
  }
  function b(color, x, y, z, w, h, d, k = 0, tilt = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.z = tilt;
    transform.updateMatrix();
    pieces.push([
      base.clone().multiply(transform.matrix),
      new T.Color(color),
      k,
    ]);
  }
  const iron = 0x32353a,
    stone = 0xb9ae9d,
    trim = 0x675e56;
  function lamp(x, z, sign) {
    const xx = x + sign * 1.48;
    posts.push(new T.Vector3(xx, -11.45, z));
    b(iron, x, 3.36, z, 0.114, 6.72, 0.114);
    b(iron, x, 0.46, z, 0.27, 0.92, 0.27);
    b(iron, x + sign * 0.71, 6.72, z, 1.56, 0.092, 0.084);
    b(iron, x + sign * 0.37, 6.36, z, 1.02, 0.052, 0.054, 0, sign * 0.67);
    b(iron, xx, 6.7, z, 0.78, 0.19, 0.38);
    b(0xffc270, xx, 6.56, z, 0.24, 0.14, 0.23, 5);
    b(
      posts.length === 2 || posts.length === 9 ? 0xdcf8ff : 0xffb862,
      xx,
      6.58,
      z,
      0.69,
      0.07,
      0.29,
      5,
    );
  }
  function grounds() {
    // Damp planted ground around the existing buildings; keep the lamp posts.
    b(0x5c664f, -81, -0.16, 0, 180, 0.32, 188, 10);
    for (const side of [-1, 1]) {
      for (const z of [-29, -15, 5, 21]) lamp(-20 + side * 7.96, z, -side);
      for (const x of [-35, -49]) lamp(x, -5 + side * 6.54, 1);
    }
  }
  function building(x, z, angle, columns, levels, variant) {
    local(x, 0, z, angle, () => {
      const pitch = variant === 1 ? 2.16 : 2.79,
        w = columns * pitch,
        h = levels * 3.33 + 4;
      const tint = [0xa88a73, 0x93918a, 0xe2c4ac][variant];
      b(tint, 0, h / 2, -7, w, h, 14, variant === 1 ? 4 : 1);
      for (let j = 0; j <= columns; j++) {
        const u = j * pitch - w / 2;
        b(
          variant === 1 ? stone : tint,
          u,
          h / 2,
          0.095,
          0.34,
          h,
          0.36,
          variant === 1 ? 4 : 1,
        );
        if (j === columns) break;
        const mid = u + pitch * 0.5;
        b(iron, mid, 1.81, 0.06, pitch - 0.24, 3.44, 0.14);
        for (let s of [-1, 1]) {
          b(
            random() < 0.45 ? 0xe09b55 : 0x1d2630,
            mid + s * pitch * 0.219,
            1.83,
            0.148,
            pitch * 0.395,
            2.8,
            0.028,
            2,
          );
          b(
            trim,
            mid + s * pitch * 0.22,
            1.58,
            0.2,
            pitch * 0.42,
            0.067,
            0.117,
          );
        }
        b(
          j % 4 === 0 ? 0x224440 : 0x522722,
          mid,
          3.15,
          0.42,
          pitch - 0.1,
          0.25,
          0.94,
        );
        if (j % 5 === 1 || j % 7 === 4) {
          b(iron, mid, 3.57, 0.14, pitch - 0.31, 0.57, 0.24);
          b(
            j % 5 === 1 ? 0xcc521c : 0x5ca7a9,
            mid,
            3.57,
            0.28,
            pitch - 0.36,
            0.53,
            0.06,
            9,
          );
        }
        for (let f = 0; f < levels; f++) {
          const y = 5.59 + f * 3.33;
          const ww = variant === 1 ? pitch - 0.36 : 1.55;
          const hh = variant === 1 ? 2.4 : 2.06;
          b(iron, mid, y, 0.063, ww + 0.19, hh + 0.14, 0.147);
          const row = Math.sin(f * 13.7 + x * 23.1 + z * 0.81);
          const warm = random() < (variant === 1 ? 0.4 : 0.72) + 0.23 * row;
          const lit = random() < (variant === 1 ? 0.29 : 0.22) + 0.175 * row;
          const c = new T.Color(
            lit ? (warm ? 0xffcc89 : 0xc2e4ff) : 0x243343,
          ).multiplyScalar(
            lit ? 0.16 + random() ** 1.46 * 1.25 : 0.34 + random() * 0.45,
          );
          b(c, mid, y, 0.147, ww, hh, 0.029, 2);
          b(iron, mid, y, 0.185, 0.054, hh, 0.072);
          b(iron, mid, y + 0.16, 0.186, ww, 0.056, 0.075);
          if (random() < 0.45) {
            let length = hh * (0.08 + random() * 0.54);
            b(
              lit ? 0xb5a587 : 0x444650,
              mid,
              y + hh / 2 - length / 2,
              0.17,
              ww,
              length,
              0.017,
            );
          }
          b(stone, mid, y - hh / 2 - 0.116, 0.173, ww + 0.39, 0.135, 0.43);
          if (variant !== 1)
            b(trim, mid, y + hh / 2 + 0.116, 0.145, ww + 0.31, 0.19, 0.32);
          if (random() < 0.16) {
            b(
              0xbbbab4,
              mid + 0.32,
              y - hh / 2 + 0.205,
              0.437,
              0.693,
              0.437,
              0.61,
            );
            for (let j = 0; j < 6; j++)
              b(
                0x393e42,
                mid + 0.32,
                y - hh / 2 + 0.05 + j * 0.054,
                0.75,
                0.6,
                0.027,
                0.02,
              );
          }
        }
      }
      for (let y of [3.83, 4.09, h - 0.46, h - 0.185, h + 0.124])
        b(stone, 0, y, 0.165, w + 0.33, 0.155, 0.62);
      for (let i = 0; i < w; i += 4)
        b(trim, i - w / 2 + 1, h + 0.59, -1 - random() * 5, 1.94, 1.17, 2.04);
      // External steel stairs and balconies
      if (variant === 0) {
        for (let f = 0; f < Math.min(levels, 8); f++) {
          const y = 4.46 + f * 3.33;
          for (let j = 0; j < 17; j++) {
            b(iron, 0.21 * j - 1.68, y + 0.49, 1.42, 0.03, 1, 0.04);
            b(
              iron,
              1.62 - j * 0.198,
              y - 3.23 + j * 0.197,
              0.86,
              0.206,
              0.047,
              0.75,
            );
          }
          b(iron, 0, y, 0.75, 3.82, 0.122, 1.52);
          b(iron, 0, y + 1, 1.42, 3.71, 0.075, 0.075);
          b(iron, 0, y - 0.75, 1.26, 4.62, 0.052, 0.052, 0, -0.78);
        }
      }
    });
  }
  local(0, -18, 0, 0, () => {
    grounds();
    building(-32, 14.9, Math.PI / 2, 8, 7, 0);
    building(-32, -22.6, Math.PI / 2, 8, 11, 1);
    building(-45.8, 3.93, Math.PI, 10, 7, 2);
    building(-45.8, -13.93, 0, 10, 11, 2);
    building(-32, 39.1, Math.PI / 2, 9, 13, 2);
    building(-32, -45, Math.PI / 2, 9, 5, 0);
    building(-8, 24, -Math.PI / 2, 8, 9, 2);
    building(-8, -24, -Math.PI / 2, 8, 10, 0);
    streetFurniture();
    // Close the vista beyond the cross street. Multiple setbacks leave a
    // softly luminous skyline visible without an abrupt road/sky seam.
    for (let i = 0; i < 6; i++) {
      const x = -107 - 14 * i,
        z = -5 + Math.sin(i * 1.35) * 8;
      const h = 21 + 11 * i;
      b(i % 2 ? 0xa9d2dc : 0xf9bd77, x, h / 2, z, 12, h, 21, 7);
      b(iron, x, h + 1, z, 7, 2, 11);
      b(iron, x, h + 5, z, 0.19, 9, 0.19);
      b(0xef3718, x, h + 9.5, z, 0.36, 0.33, 0.36, 5);
    }
    // Deep fire escape returns and a pair of roof-mounted utility structures.
    for (const [x, z, y] of [
      [-39, 10.2, 27.31],
      [-42, -17, 40.63],
    ]) {
      b(iron, x, y + 1.1, z, 5.1, 2.2, 4.1);
      for (let j = 0; j < 3; j++) {
        b(stone, x - 1.6 + j * 1.6, y + 2.7, z, 1.3, 1, 1.5);
        for (let l = 0; l < 5; l++)
          b(
            trim,
            x - 0.94 + j * 1.6,
            y + 2.43 + l * 0.14,
            z,
            0.03,
            0.095,
            1.42,
          );
      }
      for (let j = 0; j < 3; j++) {
        const d = 4 + j * 1.24;
        b(trim, x + 3.4 + j * 0.63, y + d / 2, z + 2, 0.065, d, 0.065);
        b(iron, x + 3.4 + j * 0.63, y + d - 0.28, z + 2, 0.07, 0.07, 1.62);
      }
    }
    for (let i = 0; i < 136; i++) {
      const x = -94 - random() * 70,
        y = 20 + random() * 79,
        tz = random() * 260 - 130,
        z = Math.abs(tz + 5) < 21 ? (tz < -5 ? -29 : 19) : tz;
      b(
        random() < 0.5 ? 0x8c795b : 0x758693,
        x,
        y / 2,
        z,
        12 + random() * 12,
        y,
        12 + random() * 10,
        7,
      );
      b(iron, x, y + 0.94, z, 8, 1.9, 7);
      if (i % 3 === 0) {
        b(iron, x, y + 4, z, 0.23, 8, 0.23);
        b(0xff3527, x, y + 8, z, 0.28, 0.36, 0.28, 5);
      }
    }
    for (let s of [-1, 1])
      for (let i = 0; i < 16; i++) {
        let h = 16 + random() * 46;
        b(
          0xa69274,
          -26 + Math.sin(i) * 28,
          h * 0.5,
          s * (66 + 6 * i),
          17,
          h,
          14,
          7,
        );
      }
  });

  function streetFurniture() {
    // Tree pits, iron benches, litter bins and bare upper branches
    for (const [x, z] of [
      [-29.4, -20],
      [-29.3, -12.1],
      [-29.1, 9],
      [-29.2, 21],
      [-10.6, 4],
      [-10.6, -14],
      [-38, 2.4],
      [-46, -12.1],
    ]) {
      b(0x221f19, x, 0.17, z, 1.61, 0.14, 1.66);
      for (let j = 0; j < 7; j++)
        b(0x55514b, x - 0.68 + 0.22 * j, 0.253, z, 0.064, 0.03, 1.51);
      const bark = 0x342d25;
      b(bark, x, 1.68, z, 0.238, 3.3, 0.235);
      function branch(px, py, pz, angle, lean, length, radius, depth) {
        const dx = Math.cos(angle) * Math.sin(lean) * length;
        const dz = -Math.sin(angle) * Math.sin(lean) * length;
        const dy = Math.cos(lean) * length;
        local(px, py, pz, angle, () =>
          b(
            bark,
            Math.sin(lean) * length * 0.5,
            dy * 0.5,
            0,
            radius,
            length,
            radius,
            0,
            -lean,
          ),
        );
        if (depth > 0)
          for (let i = 0; i < 3; i++)
            branch(
              px + dx,
              py + dy,
              pz + dz,
              angle + 2.1 * i + random() * 0.8,
              lean * 0.66 + random() * 0.77,
              length * (0.53 + 0.31 * random()),
              radius * 0.59,
              depth - 1,
            );
        else if (random() > 0.19)
          b(
            random() > 0.4 ? 0x64431f : 0x604e2d,
            px + dx,
            py + dy,
            pz + dz,
            0.26 + random() * 0.38,
            0.24 + random() * 0.32,
            0.25 + random() * 0.33,
            8,
            random(),
          );
      }
      for (let i = 0; i < 5; i++)
        branch(
          x,
          2.5 + i * 0.17,
          z,
          i * 1.26,
          0.15 + random() * 0.96,
          1.46 + random(),
          0.116,
          3,
        );
    }
    for (let z of [6.8, -19, 16.3, -28]) {
      b(iron, -28.55, 0.61, z, 0.58, 0.93, 0.58);
      b(trim, -28.55, 1.01, z, 0.65, 0.13, 0.65);
      for (let i = 0; i < 7; i++)
        b(0x56493a, -28.81 + i * 0.082, 0.647, z + 2, 0.067, 0.06, 2.2);
      for (let i = 0; i < 3; i++)
        b(0x665643, -28.86, 0.75 + 0.125 * i, z + 2, 0.06, 0.09, 2.2);
      for (let t of [1.12, 2.88])
        b(iron, -28.56, 0.39, z + t, 0.56, 0.45, 0.11);
    }
    // Continue the view corridor beyond the detailed block.
    for (let s of [-1, 1]) {
      for (let x of [-91, -99]) {
        let z = -5 + s * 6.5;
        b(iron, x, 3.33, z, 0.13, 6.66, 0.13);
        b(0xffbb60, x, 6.66, z, 0.48, 0.23, 0.22, 5);
      }
      b(0x9b7962, -75, 18, -5 + 18 * s, 29, 36, 17, 7);
    }
    for (let x of [-63, -77]) for (let s of [-1, 1]) lamp(x, -5 + s * 6.54, 1);
  }
  const g = new T.BoxGeometry();
  const m = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      ground: { value: scans.rug[0] }, weatherTime,
      brick: { value: scans.brick[0] },
      concrete: { value: scans.age[0] },
      posts: { value: posts },
    },
  });
  const mesh = new T.InstancedMesh(g, m, pieces.length);
  g.setAttribute(
    "kind",
    new T.InstancedBufferAttribute(
      new Float32Array(pieces.map((p) => p[2])),
      1,
    ),
  );
  pieces.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, color);
  });
  mesh.layers.set(4);
  scene.add(mesh);
  // Clusters of wet ground cover with irregular edges between the lamps.
  const shrub=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.ShaderMaterial({
      vertexShader:`
      varying vec3 leafColor;
      void main(){
        vec4 P=instanceMatrix*vec4(position,1.);
        float d=distance(cameraPosition,P.xyz);
        float sky=.26+.74*max(0.,normal.y);
        leafColor=mix(instanceColor*sky,vec3(.016,.023,.026),1.-exp(-.022*d));
        gl_Position=projectionMatrix*viewMatrix*P;
      }`,
      fragmentShader:`varying vec3 leafColor;void main(){gl_FragColor=vec4(leafColor,1.);}`
    }),36);
  // Low plantings confined to the edges of the promenade.
  for(let i=0;i<36;i++){
    const patch=Math.floor(i/6);
    transform.position.set((patch%2?-29.4:-10.6)+random()*.52,-17.91,
      [-19,-3,14][Math.floor(patch/2)]+(i%6)*.47);
    const r=.29+.26*random();
    transform.scale.set(r,.17+r*.59,r*.89);
    transform.rotation.set(0,i,0);
    transform.updateMatrix();
    shrub.setMatrixAt(i,transform.matrix);
    shrub.setColorAt(i,new T.Color([0x26301c,0x29351c,0x49351e,0x242817][i%4]));
  }
  shrub.layers.set(4);
  scene.add(shrub);
  // Depth-tested scattering around each bulb. A single batch faces the camera.
  const haze = new T.InstancedMesh(
    new T.PlaneGeometry(6.6, 6.6),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
 varying vec2 offset;
 varying vec3 tint;
 void main(){
 vec4 p=viewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
 offset=uv*2.-1.;
 tint=instanceColor*exp(-.022*max(0.,-p.z-20.));
 p.xyz+=vec3(position.xy,.49);
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `
 varying vec2 offset;
 varying vec3 tint;
 void main(){
 float r=dot(offset,offset);
 float halo=.014*(1.-smoothstep(.15,1.,r))/(.015+r);
 gl_FragColor=vec4(tint,halo);
 }`,
    }),
    posts.length,
  );
  posts.forEach((v, i) => {
    haze.setMatrixAt(i, new T.Matrix4().setPosition(v));
    haze.setColorAt(i, new T.Color(i === 1 || i === 8 ? 0xa9d7ff : 0xffa456));
  });
  haze.layers.set(4);
  scene.add(haze);
}
