import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage(); const errors=[]; page.on('pageerror', e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5188/'); await page.waitForFunction(()=>window.office,null,{timeout:120000});
const r=await page.evaluate(()=>{
  const o=window.office, cam=o.camera;
  const before=o.toggleUV();
  cam.position.set(11.36,1.58,-4.05); cam.lookAt(11.36,0.793,-4.93);
  const pickupAim = o.facingUV();
  o.collectUV(); o.toggleUV();
  cam.position.set(16.1,1.34,4.35); cam.lookAt(16.702,1.34,4.65); o.updateUV();
  const visible=o.uvState().noteVisible;
  cam.lookAt(15,1.34,4.35); o.updateUV(); const away=o.uvState().noteVisible;
  o.toggleUV(); const off=o.uvState().noteVisible;
  cam.position.set(-4.5,1.58,-3.35); cam.rotation.set(0,0,0);
  o.keys.add('KeyW'); o.keys.add('Space'); let max=0;
  for(let i=0;i<55;i++){o.move(0.016); max=Math.max(max,cam.position.y);}
  o.keys.clear();
  return {before,pickupAim,visible,away,off,max,z:cam.position.z};
});
console.log(JSON.stringify({r,errors}));
assert.equal(r.before,false); assert.equal(r.pickupAim,true); assert.equal(r.visible,true); assert.equal(r.away,false); assert.equal(r.off,false); assert.ok(r.max < 1.65); assert.ok(r.z > -3.8); assert.deepEqual(errors,[]);
await browser.close();
