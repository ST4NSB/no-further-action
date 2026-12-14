import * as T from "three";
import wood0 from "./materials/oak_veneer_01_Diffuse.jpg";
import wood1 from "./materials/oak_veneer_01_nor_gl.jpg";
import wood2 from "./materials/oak_veneer_01_Rough.jpg";
import rug0 from "./materials/dirty_carpet_Diffuse.jpg";
import rug1 from "./materials/dirty_carpet_nor_gl.jpg";
import rug2 from "./materials/dirty_carpet_Rough.jpg";
import paint0 from "./materials/painted_plaster_wall_Diffuse.jpg";
import paint1 from "./materials/painted_plaster_wall_nor_gl.jpg";
import paint2 from "./materials/painted_plaster_wall_Rough.jpg";
import cloth0 from "./materials/denim_fabric_04_Diffuse.jpg";
import cloth1 from "./materials/denim_fabric_04_nor_gl.jpg";
import cloth2 from "./materials/denim_fabric_04_Rough.jpg";
import brick0 from "./materials/red_brick_Diffuse.jpg";
import age0 from "./materials/grey_plaster_02_Diffuse.jpg";
import cracks0 from "./materials/worn_cracked_plaster_Diffuse.jpg";

import card0 from "./materials/Paper005_1K-JPG_Color.jpg";
import card1 from "./materials/Paper005_1K-JPG_NormalGL.jpg";
import card2 from "./materials/Paper005_1K-JPG_Roughness.jpg";
import cork0 from "./materials/Cork003_1K-JPG_Color.jpg";
import cork1 from "./materials/Cork003_1K-JPG_NormalGL.jpg";
import cork2 from "./materials/Cork003_1K-JPG_Roughness.jpg";
const loader = new T.TextureLoader();
const files = {
  card: [card0, card1, card2],
  cork: [cork0, cork1, cork2],
  wood: [wood0, wood1, wood2],
  rug: [rug0, rug1, rug2],
  paint: [paint0, paint1, paint2],
  cloth: [cloth0, cloth1, cloth2],
  brick: [brick0],
  age: [age0],
  cracks: [cracks0],
};
export const scans = {};
const originals = new Map(), copies = [];
let divisor = 1;
// Release all GPU references before changing dimensions of shared sources.
export function scaleScans(factor) {
  if (factor === divisor) return;
  divisor = factor;
  for (const texture of copies) texture.dispose();
  for (const [texture, image] of originals) {
    if (factor === 1) texture.image = image;
    else {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, image.width / factor);
      canvas.height = Math.max(1, image.height / factor);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      texture.image = canvas;
    }
  }
  for (const texture of copies) texture.needsUpdate = true;
}
await Promise.all(
  Object.entries(files).map(async ([name, urls]) => {
    scans[name] = await Promise.all(
      urls.map(async (url, i) => {
        const map = await loader.loadAsync(url);
        if (!i) map.colorSpace = T.SRGBColorSpace;
        map.wrapS = map.wrapT = T.RepeatWrapping;
        originals.set(map, map.image);
        copies.push(map);
        map.anisotropy = 4;
        return map;
      }),
    );
  }),
);

export function scanned(color, style, scale) {
  const [id, tint, u, v, strength, rough] = {
    cork: ["cork", color, 5, 2.7, 0.7, 0.98],
    oak: ["wood", 0xdec8ae, 0.78, 1.3, 0.14, 0.73],
    paint: ["paint", color, 1, 1, 0.14, 0.96],
    rug: ["rug", 0xd3dfed, scale, 6, 0.53, 1],
    weave: ["cloth", scale === 1 ? 0x969da4 : 0xadb4b5, scale, scale, 0.44, 1],
  }[style];
  const [map, normalMap, roughnessMap] = scans[id].map((tex) => {
    const t = tex.clone();
    copies.push(t);
    t.repeat.set(u, v);
    if (id === "wood") {
      t.rotation = Math.PI / 2;
      t.center.set(0.5, 0.5);
    }
    t.needsUpdate = true;
    return t;
  });
  const material = new T.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new T.Vector2(strength, strength),
    roughnessMap,
    roughness: rough,
    color: tint,
  });
  material.userData.plaster = style === "paint";
  material.userData.floor = style === "rug";
  material.userData.fabric = style === "weave";
  return material;
}
