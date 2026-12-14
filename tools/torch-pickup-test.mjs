import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.goto('http://127.0.0.1:5173/');await p.waitForFunction(()=>window.office,null,{timeout:120000});
 const footer=await p.locator('main footer').innerText();assert.ok(!footer.includes('UV torch')&&!footer.includes('Medical note'));
 await p.click('#start-game');await p.waitForFunction(()=>document.pointerLockElement);
 await p.evaluate(()=>{office.setLights(['office']);office.camera.position.set(11.08,1.58,-4.04);office.camera.lookAt(11.36,.793,-4.93);office.render();});
 await p.mouse.down();await p.mouse.up();
 assert.ok(await p.locator('#torch-notice').isVisible());assert.match(await p.locator('#torch-notice').innerText(),/Press F to turn it on or off/);
 assert.match(await p.locator('#held').innerText(),/F\s*-\s*UV torch/);assert.equal(await p.evaluate(()=>office.computer.shift.secretCount),0);
 await p.keyboard.press('f');assert.equal(await p.evaluate(()=>office.uvState().enabled),true);
 await p.waitForSelector('#torch-notice',{state:'hidden',timeout:8000});console.log('UV torch pickup notice, held hint and F toggle passed.');
} finally {await browser.close();}
