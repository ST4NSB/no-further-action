import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(() => window.office,null,{timeout:120000});
 await p.click('#start-game'); await p.waitForFunction(() => document.pointerLockElement);
 await p.evaluate(() => {office.camera.position.set(7.03,1.58,-1.15); office.camera.rotation.set(-0.47,0,0); office.render();});
 await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => office.state === 'pc');
 await p.evaluate(() => office.computer.click(40,100));
 assert.equal(await p.evaluate(() => office.computer.info.app),'Email');
 await p.evaluate(() => office.render(true)); await p.screenshot({path:'qa-phase4-induction.png'});
 await p.evaluate(() => office.computer.click(700,205)); await p.evaluate(() => office.render(true)); await p.screenshot({path:'qa-phase4-daily.png'});
 await p.evaluate(() => office.computer.click(40,205)); await p.evaluate(() => office.computer.click(700,205)); await p.evaluate(() => office.render(true)); await p.screenshot({path:'qa-phase4-reply.png'});
 await p.evaluate(() => {office.computer.click(769,24); office.computer.click(49,56); office.computer.click(160,122);});
 await p.keyboard.type('0261'); await p.keyboard.press('Enter'); await p.evaluate(() => office.render(true)); await p.screenshot({path:'qa-phase4-record.png'});
 await p.click('#leave'); await p.waitForFunction(() => office.state === 'walk');
 await p.evaluate(() => {office.camera.position.set(16.2,1.58,-4.29); office.camera.lookAt(16.07,1.13,-5.2); office.setLights(['storage']); office.render();});
 await p.mouse.down(); await p.mouse.up(); await p.waitForSelector('#digits:visible'); await p.fill('#digits','0248'); await p.press('#digits','Enter');
 await p.waitForSelector('#copy:visible'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
 assert.match(await p.locator('#copy').innerText(),/You said something about your mother/);
 await p.evaluate(() => office.render(true)); await p.screenshot({path:'qa-phase4-interview.png'});
 await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); assert.match(await p.locator('#copy').innerText(),/There's too much light/);
 await p.click('#close-doc'); await p.waitForFunction(() => office.state === 'walk');
 await p.evaluate(() => {office.camera.position.set(14.47,1.58,-2.74); office.camera.rotation.set(-0.78,1.92,0); office.render();});
 await p.evaluate(() => office.render(true)); await p.screenshot({path:'qa-phase4-archive.png'});
 console.log('Phase 4 email and physical interview checks passed');
} finally { await browser.close(); }
