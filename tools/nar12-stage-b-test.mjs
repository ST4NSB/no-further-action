import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('audit/nar12-final',{recursive:true});
await p.addInitScript(() => {window.textCalls=[]; const original=CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){if(this.canvas.width===1600) window.textCalls.push({t:String(t),x,y}); return original.call(this,t,x,y,...args);};});
const subject=()=>p.evaluate(()=>{window.textCalls=[];office.computer.refresh();return window.textCalls.filter(v=>v.x===346&&v.y===147).at(-1)?.t;});
const save=async name=>{await p.evaluate(()=>office.render(office.state==='pc'));await p.screenshot({path:`audit/nar12-final/${name}.png`});};
try {
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(()=>window.office,null,{timeout:120000});
 assert.equal(await p.title(),'No Further Action - Demo Game'); assert.equal(await p.locator('#demo-subtitle').textContent(),'DEMO'); await save('menu');
 await p.click('#start-game'); await p.waitForFunction(()=>document.pointerLockElement);
 await p.evaluate(()=>{office.camera.position.set(7.03,1.58,-1.15);office.camera.rotation.set(-.47,0,0);office.render();});
 await p.mouse.down();await p.mouse.up();await p.waitForFunction(()=>office.state==='pc');
 await p.evaluate(()=>office.computer.click(40,100));assert.equal(await subject(),'Records review responsibilities');await save('induction');
 await p.evaluate(()=>{window.textCalls=[];office.computer.scroll(9999,800);});
 assert.ok(await p.evaluate(()=>textCalls.some(v=>v.t.includes('Kind regards,')&&v.y>225&&v.y<517)));
 await p.evaluate(()=>office.computer.click(700,205));assert.equal(await subject(),'Daily case reviews');await save('pinned');
 const first=['UV torch','Have you heard from Michael?','Outstanding assignments','Friday','Bathroom lights','The office stapler','Older records'];
 for(let i=0;i<first.length;i++){await p.evaluate(y=>office.computer.click(40,y),146+i*56);assert.equal(await subject(),first[i]); if(first[i]==='Have you heard from Michael?'){await p.evaluate(()=>office.computer.click(700,205));assert.equal(await subject(),'Re: Have you heard from Michael?');} if(first[i]==='Outstanding assignments'){await p.evaluate(()=>office.computer.click(700,205));assert.equal(await subject(),'Michael Bennett');}}
 await save('inbox-first');
 const xy=(x,y)=>[550+(x-400)*.8125,325+(y-300)*.8125];const [x,y]=xy(241,155),[,end]=xy(241,510);
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,end,{steps:10});await p.mouse.up();
 const last=['The office stapler','Older records','Returning case folders'];
 for(let i=0;i<last.length;i++){await p.evaluate(y=>office.computer.click(40,y),374+i*56);assert.equal(await subject(),last[i]);}
 await save('inbox-last');
 await p.evaluate(()=>{office.computer.click(769,24);office.computer.click(49,56);}); await save('records-restriction');
 await p.click('#leave');await p.waitForFunction(()=>office.state==='walk');
 async function folder(ref) {
  await p.evaluate(()=>{office.setLights(['storage']);office.camera.position.set(16.2,1.58,-4.29);office.camera.lookAt(16.07,1.13,-5.2);office.render();});
  await p.mouse.down();await p.mouse.up();await p.waitForSelector('#digits:visible');await p.fill('#digits',ref);await p.press('#digits','Enter');await p.waitForSelector('#copy:visible');
 }
 await folder('0246');assert.match(await p.locator('#copy').textContent(),/Cedar Glen Residence/);await save('new-document');await p.click('#close-doc');await p.waitForFunction(()=>office.state==='walk');
 await folder('0248');for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight');assert.match(await p.locator('#copy').textContent(),/Can you show me what you mean\?/);await save('child-interview');await p.click('#close-doc');await p.waitForFunction(()=>office.state==='walk');
 await folder('0261');for(let i=0;i<2;i++)await p.keyboard.press('ArrowRight');assert.match(await p.locator('#copy').textContent(),/She cut her hand when she was little/);await save('historical-interview');await p.click('#close-doc');await p.waitForFunction(()=>office.state==='walk');
 await p.evaluate(()=>{office.setLights(['office']);office.camera.position.set(11.0,1.58,-4.53);office.camera.lookAt(10.94,.766,-5.48);office.render();});await save('desk-reminder');
 await p.evaluate(()=>{office.camera.position.set(.23,1.10,-3.05);office.camera.lookAt(.23,.823,-3.653);office.render();});await save('director-plaque');
 await p.evaluate(()=>{for(const r of ['0246','0247','0248']){office.computer.shift.inspect(r);office.computer.shift.submit(r,'approve');}office.camera.position.set(0,1.58,4.7);office.camera.lookAt(0,1.3,5.9);office.render();});await p.mouse.down();await p.mouse.up();await p.waitForSelector('#ending.visible');
 await p.waitForTimeout(1100);await p.getByText('Reveal hint 1').first().click();await p.getByText('Reveal hint 2').first().click();await p.getByText('Reveal hint 1').click();await p.getByText('Reveal hint 2').click();
 assert.match(await p.locator('#ending').innerText(),/What does the arrow on the child's drawing mean\?/);assert.match(await p.locator('#ending').innerText(),/What did Michael need the UV torch for\?/);await p.screenshot({path:'audit/nar12-final/ending-hints.png'});
 console.log('Menu, 9 inbox threads, both inbox regions, records, samples of four folders, reminder and ending hints passed');
} finally { await browser.close(); }
