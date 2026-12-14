import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
await p.addInitScript(() => {window.textCalls=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){if(this.canvas.width===1600)window.textCalls.push({t:String(t),x,y});return fill.call(this,t,x,y,...args);};});
try {
 await p.goto('http://127.0.0.1:5173/');await p.waitForFunction(()=>window.office,null,{timeout:120000});await p.click('#start-game');await p.waitForFunction(()=>document.pointerLockElement);
 const atDesk=()=>p.evaluate(()=>{office.camera.position.set(7.03,1.58,-1.15);office.camera.rotation.set(-.47,0,0);office.render();});
 await atDesk();await p.mouse.down();await p.mouse.up();await p.waitForFunction(()=>office.state==='pc');
 assert.equal(await p.evaluate(()=>office.computer.info.app),'Email');
 assert.ok(await p.evaluate(()=>{window.textCalls=[];office.computer.refresh();return textCalls.some(x=>x.t==='Records review responsibilities'&&x.x===346&&x.y===147)&&textCalls.some(x=>x.t==='Thread: 1 of 2');}));
 await p.evaluate(()=>{office.computer.click(769,24);office.computer.click(49,56);});assert.equal(await p.evaluate(()=>office.computer.info.app),'Records');
 await p.click('#leave');await p.waitForFunction(()=>office.state==='walk');await atDesk();await p.mouse.down();await p.mouse.up();await p.waitForFunction(()=>office.state==='pc');
 assert.equal(await p.evaluate(()=>office.computer.info.app),'Records');
 console.log('First boot opens the first instructions message; later visits preserve the active app.');
} finally {await browser.close();}
