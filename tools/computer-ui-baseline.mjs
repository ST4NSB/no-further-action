import { chromium } from 'playwright';
const b = await chromium.launch({channel:'chrome',headless:true});
const p = await b.newPage({viewport:{width:1100,height:650}});
await p.goto('http://127.0.0.1:5188/');
await p.waitForFunction(()=>window.office,null,{timeout:120000});
await p.evaluate(()=>{
  document.querySelector('main').hidden=true;
  office.setLights(['office','crt']);
  office.computer.click(40,55);
  const s=office.screen.position;
  office.camera.position.set(s.x,s.y,s.z+0.48);
  office.camera.rotation.set(0,0,0);
  office.render(true);
});
await p.screenshot({path:'qa-computer-ui-before.png'});
await b.close();
