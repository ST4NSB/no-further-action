import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.goto('http://127.0.0.1:5173/');
 await p.waitForFunction(() => window.office, null, {timeout:120000});
 await p.click('main button'); await p.waitForFunction(() => document.pointerLockElement);
 await p.evaluate(() => { office.camera.position.set(7.03,1.58,-1.15); office.camera.rotation.set(-0.47,0,0); office.render(); });
 await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => office.state === 'pc');
 await p.evaluate(() => office.computer.click(769,24));
 await p.evaluate(() => office.computer.click(49,56));
 assert.equal(await p.evaluate(() => office.computer.info.app), 'Records');
 await p.evaluate(() => office.computer.click(280,483));
 assert.equal(await p.evaluate(() => office.computer.shift.completed),0);
 await p.click('#leave'); await p.waitForFunction(() => office.state === 'walk');
 await p.evaluate(() => { office.camera.position.set(16.2,1.58,-4.29); office.camera.lookAt(16.07,1.13,-5.2); office.render(); });
 await p.mouse.down(); await p.mouse.up(); await p.waitForSelector('#digits:visible');
 await p.fill('#digits','0246'); await p.press('#digits','Enter'); await p.waitForSelector('#copy:visible');
 await p.click('#close-doc'); await p.waitForFunction(() => office.state === 'walk');
 await p.evaluate(() => { office.camera.position.set(7.03,1.58,-1.15); office.camera.rotation.set(-0.47,0,0); office.render(); });
 await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => office.state === 'pc');
 assert.equal(await p.evaluate(() => office.computer.info.app), 'Records');
 await p.evaluate(() => office.computer.click(280,483));
 assert.equal(await p.evaluate(() => office.computer.shift.completed),1);
 console.log('Records refresh after inspection passed');
} finally { await browser.close(); }
