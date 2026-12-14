import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(() => window.office,null,{timeout:120000});
 await p.click('#start-game'); await p.waitForFunction(() => document.pointerLockElement);
 const pose = async (position,target) => p.evaluate(({position,target}) => { office.camera.position.set(...position); office.camera.lookAt(...target); window.dispatchEvent(new Event('resize')); office.render(); },{position,target});
 const player=[-7.25,1.58,-3.85];
 for (const target of [[-7.39,1.35,-5.36],[-7.39,.7,-5.36],[-7.39,.25,-5.16]]) {
  await pose(player,target); assert.equal(await p.evaluate(() => office.documentTarget()),'');
 }
 await pose(player,[-7.39,.433,-5.36]);
 assert.equal(await p.evaluate(() => office.documentTarget()),'Search the loose soil');
 await p.waitForTimeout(200); await p.screenshot({path:'qa-phase5-soil.png'});
 assert.equal(await p.evaluate(() => office.computer.shift.secretCount),0);
 await p.mouse.down(); await p.mouse.up(); await p.waitForSelector('#copy:visible');
 assert.match(await p.locator('#copy').textContent(),/MED-0187/);
 assert.equal(await p.evaluate(() => office.computer.shift.secretCount),1);
 await p.screenshot({path:'qa-phase5-letter.png'});
 await p.click('#close-doc'); await p.waitForFunction(() => office.state === 'walk');
 assert.match(await p.locator('#held').innerText(),/Medical Note/);
 assert.equal(await p.evaluate(() => office.documentTarget()),'');
 await p.keyboard.press('l'); await p.waitForSelector('#copy:visible');
 assert.equal(await p.evaluate(() => office.computer.shift.secretCount),1);
 await p.click('#close-doc'); await p.waitForFunction(() => office.state === 'walk');
 await pose([-7.45,1.58,2.77],[-30,1.5,2.77]);
 await p.screenshot({path:'qa-phase5-weather.png'});
 const before=await p.evaluate(() => office.computer.shift.time);
 await p.waitForTimeout(1200); assert.equal(await p.evaluate(() => office.computer.shift.time),before);
 const fps=await p.evaluate(async () => { const t=performance.now(); for(let i=0;i<30;i++){office.camera.rotation.y+=.04; office.render(); await new Promise(requestAnimationFrame);} return Math.round(30000/(performance.now()-t)); });
 console.log('30-frame render diagnostic:',fps,'fps');
 await p.evaluate(() => office.setLights(['kitchen','office']));
 await pose([10.4,1.58,3.55],[10.36,1.86,1.295]); await p.screenshot({path:'qa-phase5-quote.png'});
 await pose([-1.85,1.58,3.54],[-1.85,1,2.5]); await p.screenshot({path:'qa-phase5-cables.png'});
 await pose([0,1.58,4.7],[0,2.49,5.91]); await p.screenshot({path:'qa-phase5-exit.png'});
 console.log('Soil targeting, first display, reopen, secret and clock checks passed');
} finally { await browser.close(); }
