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
 // Each glass column has its own release threshold and slide speed.
 vec2 lanes=pane*vec2(8.,1.1);
 float lane=floor(lanes.x);
 float seed=fract(sin(lane*413.72)*1764.3);
 float phase=weatherTime*(.14+.24*seed)+seed*13.;
 float travel=floor(phase)+smoothstep(.21,1.,fract(phase));
 float h=fract(lanes.y+travel)-.17;
 float dx=(fract(lanes.x)-.24-.51*seed+.019*sin(lanes.y*37.+seed*78.))*.137;
 vec2 ellipse=vec2(dx,h*.71)/(.004+.003*seed);
 float beadMask=1.-smoothstep(.53,1.12,length(ellipse));
 float trail=(1.-smoothstep(.001,.004,abs(dx)))*smoothstep(-.003,.009,h)*(1.-smoothstep(.02,.48,h));
 vec4 drop=still;
 drop.b*=1.-.85*trail;
 drop.a=max(drop.a*.62,trail*.86);
 drop.rg=mix(drop.rg,.5+.42*ellipse,beadMask);
 drop.b=max(drop.b,beadMask);
 vec2 slope=drop.rg-128./255.;
 vec2 shift=vec2(dot(worldFromView[0].zy,slope),dot(worldFromView[1].zy,slope));
 float distant=smoothstep(18.,74.,length(ray));
 float blur=1.65+.95*distant+rim*.58;
 float lod=clamp(log2(size.y/900.)+blur,1.1,3.8);
 // A small disc of confusion beyond the glass, preserving the indoor edges.
 vec2 radius=exp2(lod)*.53/size;
 vec3 filtered=textureLod(src,screen,lod-.65).rgb*2.;
 for(int i=0;i<glassSamples;i++){
 float a=float(i)*(6.2832/float(glassSamples))+.33;
 filtered+=textureLod(src,screen+vec2(cos(a),sin(a))*radius,lod-.75).rgb;
 }
 vec3 city=mix(sharp,filtered/(2.+float(glassSamples)),.95+distant*.05);
 vec3 light=textureLod(src,screen,5.).rgb;
 vec3 refracted=textureLod(src,screen+shift*vec2(size.y/size.x,1.)*.037,1.7).rgb;
 float spec=1.-smoothstep(.0,.21,length(slope-vec2(-.105,-.23)));
 float rainLight=.027+.64*dot(light,vec3(.3,.6,.1));
 vec3 bead=.57*refracted+rainLight*vec3(.88,.96,1.)*(spec*4.+max(0.,slope.y)*1.27);
 city=mix(city,bead,drop.b*.9);
 city=mix(city,.79*sharp+.42*light,drop.a*.46);
 return city*(.965-.12*rim)+vec3(.002,.003,.004)*rim;
}
`;
