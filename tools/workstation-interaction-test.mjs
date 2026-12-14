import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome',headless:true}); const p=await b.newPage(); const errors=[]; p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:5188/'); await p.waitForFunction(()=>window.office,null,{timeout:120000});
const r=await p.evaluate(()=>{
  const o=window.office,c=o.camera; const screen=o.screen.position.toArray();
  c.position.set(7.03,1.58,-1.15); c.lookAt(o.screen.position); const atDesk=o.canUse();
  c.position.set(-2.06,1.58,3.35); c.lookAt(-2.06,1.053,2.403); const oldDesk=o.canUse();
  c.position.set(11.36,1.58,-4.05); c.lookAt(11.36,0.793,-4.93); const pickup=o.facingUV();
  return {screen,atDesk,oldDesk,pickup};
});
console.log(JSON.stringify({r,errors}));
assert.ok(Math.abs(r.screen[0]-7.03)<0.001 && Math.abs(r.screen[2]+2.187)<0.001);
assert.equal(r.atDesk,true); assert.equal(r.oldDesk,false); assert.equal(r.pickup,true); assert.deepEqual(errors,[]);
await b.close();
