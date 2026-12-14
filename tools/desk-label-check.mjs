import { chromium } from 'playwright';
const b=await chromium.launch({channel:'chrome',headless:true}); const p=await b.newPage({viewport:{width:1100,height:650}});
await p.goto('http://127.0.0.1:5188/'); await p.waitForFunction(()=>window.office,null,{timeout:120000});
await p.evaluate(()=>{ document.querySelector('main').hidden=true; office.setLights(['office']); office.camera.position.set(11.76,1.58,-3.65); office.camera.lookAt(12.0,1.1,-5.05); office.render(); });
await p.screenshot({path:'qa-desk-label-check.jpg'}); await b.close();
