import * as T from "three";

// Water left on the outside of the glass. Store signed normals, coverage and
// the thin film from a runnel separately, so the lens can filter small drops.
export function rainMap() {
  const size = 1536,
    data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) data[i] = data[i + 1] = 128;
  let seed = 341;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pixel = (x, y) =>
    4 * (((x + size) % size) + size * ((y + size) % size));
  function bead(x, y, w, h, lean) {
    for (let j = Math.floor(y - h); j <= y + h; j++) {
      const v = (j - y) / h,
        mid = x + lean * v,
        r = w * (1 - 0.18 * v);
      for (let i = Math.floor(mid - r); i <= mid + r; i++) {
        const u = (i - mid) / r,
          d = u * u + v * v;
        if (d >= 1) continue;
        const n = pixel(i, j);
        data[n] = 128 + u * 125;
        data[n + 1] = 128 + v * 116;
        data[n + 2] = Math.min(255, (1 - d) * w * 285);
      }
    }
  }
  for (let i = 0; i < 11500; i++) {
    const w = 0.47 + 3.12 * rand() ** 5;
    bead(
      rand() * size,
      rand() * size,
      w,
      w * (0.9 + 0.43 * rand()),
      w * (rand() - 0.5) * 0.54,
    );
  }
  for (let i = 0; i < 64; i++) {
    let x = rand() * size,
      y = rand() * size;
    const len = 30 + rand() ** 2 * 510,
      r = 1 + rand() * 2.9;
    bead(x, y, r, r * 1.67, 0.17 * r);
    let slope = 0;
    for (let j = 0; j < len; j++) {
      slope = slope * 0.94 + (rand() - 0.49) * 0.095;
      x += slope;
      const w = 0.8 + r * (0.55 + 0.12 * Math.sin(j / 11)) * (1 - j / len);
      for (let k = Math.floor(x - w); k <= x + w; k++) {
        const n = pixel(k, Math.floor(y + j)),
          dx = (k - x) / w;
        data[n + 3] = Math.min(
          255,
          255 * Math.max(0, 1 - dx * dx) ** 0.55 * (1 - j / len),
        );
      }
      if (rand() < 0.072) bead(x, y + j, rand() * 1.25, 1.52, 0);
    }
  }
  const map = new T.DataTexture(data, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
export const glazing = `
uniform sampler2D rain;
uniform float weatherTime;
vec3 windowView(vec3 wp,vec2 screen,vec3 sharp){
 vec3 eye=worldFromView[3].xyz;
 vec3 ray=wp-eye;
 vec2 pane=(eye+ray*((-8.023-eye.x)/ray.x)).zy;
 vec2 edge=abs(fract(pane*.5-vec2(0.,.375))-.5);
 float rim=smoothstep(.33,.51,max(edge.x,edge.y));
 vec2 coord=pane*.725+floor(pane.x*.5)*vec2(.13,.317);
 vec4 still=texture2D(rain,coord);
 float paneId=floor(pane.x*.5);
 vec2 moving=coord*1.35+vec2(paneId*.173,weatherTime*(.028+.004*mod(abs(paneId),4.)));
 vec4 sliding=texture2D(rain,moving);
 float run=smoothstep(.08,.38,max(sliding.a,sliding.b));
 vec4 drop=mix(still,sliding,run*.68);
 drop.a=max(still.a*.68,sliding.a*.45);
 vec2 slope=drop.rg-128./255.;
 vec2 shift=vec2(dot(worldFromView[0].zy,slope),dot(worldFromView[1].zy,slope));
 float distant=smoothstep(18.,74.,length(ray));
 float blur=2.1+1.18*distant+rim*.58;
 float lod=clamp(log2(size.y/900.)+blur,1.1,3.8);
 // A small disc of confusion beyond the glass, preserving the indoor edges.
 vec2 radius=exp2(lod)*.53/size;
 vec3 filtered=textureLod(src,screen,lod-.65).rgb*2.;
 for(int i=0;i<6;i++){
 float a=float(i)*1.0472+.33;
 filtered+=textureLod(src,screen+vec2(cos(a),sin(a))*radius,lod-.75).rgb;
 }
 vec3 city=mix(sharp,filtered*.125,.95+distant*.05);
 vec3 light=textureLod(src,screen,5.).rgb;
 vec3 refracted=textureLod(src,screen+shift*vec2(size.y/size.x,1.)*.056,2.1).rgb;
 float spec=1.-smoothstep(.0,.21,length(slope-vec2(-.105,-.23)));
 float rainLight=.027+.64*dot(light,vec3(.3,.6,.1));
 vec3 bead=.57*refracted+rainLight*vec3(.88,.96,1.)*(spec*4.+max(0.,slope.y)*1.27);
 city=mix(city,bead,drop.b*.9);
 city=mix(city,.79*sharp+.42*light,drop.a*.46);
 return city*(.965-.12*rim)+vec3(.002,.003,.004)*rim;
}
`;
