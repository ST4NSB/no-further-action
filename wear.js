import * as T from "three";
import { scans } from "./materials.js";
import { texture, place, box, group, cyl } from "./geometry.js";

// Mix old paint, exposed render and fine crazing in metres. The masks follow the
// skirting, door jamb, window returns and the frequently handled light switch.
export function patina(shader) {
  shader.uniforms.scuffs = { value: scans.age[0] };
  shader.uniforms.flakes = { value: scans.cracks[0] };
  shader.fragmentShader =
    "uniform sampler2D scuffs,flakes;\n" +
    shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
 vec2 wallUV=vec2(wp.x+wp.z,wp.y);
 vec3 old=texture2D(scuffs,wallUV*vec2(.71,.41)).rgb;
 float spot=texture2D(scuffs,wallUV*vec2(.24,1.15)).r;
 float fracture=texture2D(flakes,wallUV*1.14).r;
 float grit=texture2D(scuffs,wallUV*2.7).g;
 float distress=clamp(.65-old.r+.29*(.4-spot)+.37*(.4-grit),0.,1.);
 float skirting=exp(-max(0.,wp.y-.12)*4.7);
 float ceilingStain=exp(-max(0.,2.97-wp.y)*6.);
 float corner=exp(-4.*abs(13.85-abs(wp.x-6.)))+exp(-4.*abs(5.89-abs(wp.z)));
 float jamb=exp(-12.*abs(.64-abs(wp.x)))*step(5.8,wp.z)*step(wp.y,2.25);
 float switches=1.-smoothstep(.03,.34,length((wp.xy-vec2(-.91,1.31))*vec2(1.,.8))+abs(wp.z-5.94));
 float chairRub=exp(-abs(wp.y-.81)*8.);
 float worn=skirting*.77+corner*.45+ceilingStain*.31+jamb*.93+switches*.72+chairRub*.19;
 worn*=.29;
 if(wp.x>15.3 && wp.z>1.2 && wp.y>1.53){
   float run=texture2D(scuffs,wallUV*vec2(2.4,.32)).r;
   float damp=exp(-abs(wp.y-1.54)*(3.+6.*run))+.35*corner;
   diffuseColor.rgb*=1.-vec3(.15,.21,.27)*damp*clamp(.24+distress+.55*(.5-run),0.,1.);
 }
 float chip=smoothstep(.72,.79,distress+.33*worn+.18*(.29-fracture));
 vec3 base=diffuseColor.rgb;
 diffuseColor.rgb*=1.045-.125*distress-clamp(worn,0.,1.)*(.09+.37*distress);
 diffuseColor.rgb=mix(diffuseColor.rgb,base*(old*.83+vec3(.29,.24,.21)),chip*.24);
 diffuseColor.rgb*=1.-.13*(1.-smoothstep(.03,.12,fracture))*clamp(worn*.81,0.,1.);
 `,
    );
}
let key = 396;
const jitter = () =>
  (key = (Math.imul(key, 1664525) + 1013904223) >>> 0) / 4294967296;
// A hairline crack splits into smaller branches. The offset pale edge catches light.
function split() {
  return new T.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
    roughness: 1,
    map: texture(512, 1024, (c) => {
      function branch(x, y, angle, n, thickness) {
        for (let i = 0; i < n; i++) {
          let a = angle + (jitter() - 0.5) * 1.45,
            l = 3 + jitter() * 10;
          let nx = x + Math.sin(a) * l,
            ny = y + Math.cos(a) * l;
          for (let side of [1, 0]) {
            c.strokeStyle = side ? "#fce9d48c" : "#403528c0";
            c.lineWidth = thickness * (0.17 + 0.83 * (1 - i / n));
            c.beginPath();
            c.moveTo(x + side * 2, y);
            c.lineTo(nx + side * 2, ny);
            c.stroke();
          }
          if (thickness > 1.3 && jitter() < 0.062)
            branch(
              x,
              y,
              angle + (jitter() < 0.5 ? 1 : -1) * 0.86,
              16 + 18 * jitter(),
              thickness * 0.46,
            );
          x = nx;
          y = ny;
          angle = angle * 0.946 + (jitter() - 0.5) * 0.24;
        }
      }
      branch(238, 0, 0.24, 127, 3.8);
    }),
  });
}
const fissures = [split(), split(), split()];
const scratches = new T.MeshStandardMaterial({
  transparent: true,
  depthWrite: false,
  map: texture(768, 220, (c) => {
    for (let i = 0; i < 78; i++) {
      const x = jitter() * 649,
        y = 65 + jitter() * 78;
      c.strokeStyle = i % 4 ? "#251f1938" : "#e2dac797";
      c.lineWidth = 0.46 + jitter() * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + jitter() * 94, y - 2 - jitter() * 13);
      c.stroke();
    }
  }),
});
function peel(x, y, w, h) {
  function torn(scale) {
    let outline = new T.Shape();
    for (let i = 0; i < 56; i++) {
      let a = (i * 2 * Math.PI) / 56;
      const r =
        scale *
        (0.82 +
          0.13 * Math.cos(a * 4) +
          0.09 * Math.sin(a * 7) +
          0.25 * jitter());
      const u = w * r * Math.sin(a),
        v = h * r * Math.cos(a);
      if (!i) outline.moveTo(u, v);
      else outline.lineTo(u, v);
    }
    outline.closePath();
    return new T.ShapeGeometry(outline);
  }
  place(torn(1.09), 0xe0d4b8, x, y, 0.0008);
  place(torn(1), 0x897864, x, y, 0.0013);
  for (let i = 0; i < 14; i++) {
    const dx = (jitter() - 0.5) * w * 2.6,
      dy = (jitter() - 0.5) * h * 2.3;
    place(torn(0.025 + jitter() * 0.136), 0x605748, x + dx, y + dy, 0.0016);
  }
}
export function wear() {
  for (let [x, z, r, width] of [
    [0, 5.938, Math.PI, 15.5],
    [0, -5.938, 0, 15.5],
    [19.938, 0, -Math.PI / 2, 11.7],
    [-7.908, 0, Math.PI / 2, 11.7],
    [-1.328, -4.32, Math.PI / 2, 3.15],
    [3.578, -4.32, -Math.PI / 2, 3.15],
    [-1.472, -4.32, -Math.PI / 2, 3.15],
    [3.722, -4.32, Math.PI / 2, 3.15],
  ]) {
    group(x, 0, z, r, () => {
      const window = x === -7.908;
      if (!window)
        for (let i = 0; i < Math.floor(width / 9); i++) {
          const height = 0.39 + jitter() * 0.68;
          place(
            new T.PlaneGeometry(height * 0.55, height),
            fissures[i % 3],
            (jitter() - 0.5) * (width - 0.8),
            2.988 - height * 0.5,
            0.002,
          );
        }
      for (let i = 0; i < width * 0.38; i++) {
        const u = (jitter() - 0.5) * (width - 0.3);
        if (i % 3 === 0)
          peel(
            u,
            0.162 + jitter() * 0.137,
            0.017 + jitter() * 0.055,
            0.006 + jitter() * 0.021,
          );
        place(
          new T.PlaneGeometry(0.17 + jitter() * 0.46, 0.09 + jitter() * 0.051),
          scratches,
          u,
          window
            ? 0.21 + jitter() * 0.39
            : i % 2
              ? 0.27
              : 0.77 + jitter() * 0.14,
          0.003,
          0,
          0,
          jitter() * 0.26 - 0.13,
        );
      }
      for (let i = 0; i < width - 1; i += 3.14) {
        const px = -width / 2 + i + 1.02;
        if (z > 5 && Math.abs(px) < 0.74) continue;
        box(0xb9af99, px, 0.31, 0.012, 0.09, 0.147, 0.021, 0.005);
        for (let y of [0.278, 0.339]) {
          box(0x928879, px, y, 0.024, 0.052, 0.049, 0.008, 0.004);
          for (let dx of [-0.01, 0.01])
            box(0x241e1a, px + dx, y + 0.005, 0.029, 0.004, 0.014, 0.002);
          cyl(0x231f18, px, y - 0.01, 0.029, 0.0036, 0.003, Math.PI / 2);
        }
      }
      box(0x544f47, 0, 0.071, 0.016, width, 0.142, 0.028, 0.004);
      box(0x373432, 0, 0.144, 0.016, width, 0.007, 0.031);
    });
  }
  group(0, 0, 5.938, Math.PI, () => {
    peel(0.681, 0.86, 0.011, 0.021);
  });
}

// Smudged enamel, worn melamine and plastic. Project in world units so small
// details and full cupboard doors have the same grain size.
export function finishWear(shader, strength) {
  shader.uniforms.scuffs = { value: scans.age[0] };
  shader.uniforms.wearAmount = { value: strength };
  shader.fragmentShader =
    "uniform sampler2D scuffs;uniform float wearAmount;\n" +
    shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
 float dirtMask=0.,dust=0.;
 if(wearAmount>0.){
 vec2 local=vec2(wp.x+wp.z,wp.y+.67*wp.z);
 float grime=texture2D(scuffs,local*1.95).r;
 dust=texture2D(scuffs,local*9.1).g;
 dirtMask=clamp(.65-grime-.22*dust,0.,.75);
 float nick=(1.-smoothstep(.05,.18,dust))*(1.-smoothstep(.12,.29,grime));
 diffuseColor.rgb*=1.-wearAmount*(vec3(.31,.38,.55)*dirtMask+.16*nick);
 }
 `,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
 if(wearAmount>0.) roughnessFactor=clamp(roughnessFactor+wearAmount*(.35*dirtMask+.136*dust-.119),.18,1.);
 `,
      );
}
