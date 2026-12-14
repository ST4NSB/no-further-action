import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(() => window.office,null,{timeout:120000});
 await p.click('#start-game'); await p.waitForFunction(() => document.pointerLockElement);
 await p.evaluate(() => {office.camera.position.set(7.03,1.58,-1.15); office.camera.rotation.set(-0.47,0,0); office.render();});
 await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => office.state === 'pc');
 await p.evaluate(() => {office.computer.click(40,100); office.render(true);});
 const before = await p.screenshot();
 const at = (x,y) => [550 + (x-400)*0.8125, 325 + (y-300)*0.8125];
 const [x,y] = at(775,255), [,end] = at(775,495);
 await p.mouse.move(x,y); await p.mouse.down(); await p.mouse.move(x,end,{steps:10}); await p.mouse.up();
 await p.waitForTimeout(100);
 const after = await p.screenshot({path:'qa-email-scrollbar.png'});
 assert.notDeepEqual(before, after, 'Dragging the scrollbar must change the displayed message');
 await p.evaluate(() => {office.computer.click(700,205); office.render(true);});
 assert.equal(await p.evaluate(() => office.computer.info.app), 'Email');
 console.log('Email scrollbar drag and thread navigation passed');
} finally { await browser.close(); }
