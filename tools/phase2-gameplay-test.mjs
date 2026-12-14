import { page, browser } from '../head.mjs';
import assert from 'node:assert/strict';
const p = page;
try {
 await p.goto('http://127.0.0.1:5173/');
 await p.waitForFunction(() => window.office, null, {timeout:120000});
 await p.click('main button'); await p.waitForFunction(() => document.pointerLockElement);
 assert.equal(await p.locator('#objective').textContent(), 'Turn on the office lights.');
 await p.screenshot({path:'qa-phase2-objective.png'});
 assert.equal(await p.evaluate(() => office.computer.shift.submit('0246','approve')), false);
 const folder = async ref => {
  await p.evaluate(() => { office.camera.position.set(16.2,1.58,-4.29); office.camera.lookAt(16.07,1.13,-5.2); office.render(); });
  assert.equal(await p.evaluate(() => office.documentTarget()), 'Retrieve archive folder');
  if (!await p.evaluate(() => !!document.pointerLockElement)) { await p.mouse.click(550,325); await p.waitForFunction(() => document.pointerLockElement); }
  await p.mouse.down(); await p.mouse.up(); await p.waitForSelector('#digits:visible');
  await p.fill('#digits',ref); await p.press('#digits','Enter'); await p.waitForSelector('#copy:visible');
  assert.equal(await p.evaluate(ref => office.computer.shift.isInspected(ref),ref),true);
  await p.click('#close-doc'); await p.waitForFunction(() => office.state === 'walk');
 };
 await folder('0248');
 assert.equal(await p.evaluate(() => office.computer.shift.submit('0246','approve')),false);
 await folder('0246');
 assert.equal(await p.evaluate(() => office.computer.shift.submit('0246','approve')),true);
 assert.equal(await p.evaluate(() => office.computer.shift.time),'2004-10-22T22:40');
 await folder('0247');
 assert.equal(await p.evaluate(() => office.computer.shift.submit('0247','return','Other')),true);
 assert.equal(await p.evaluate(() => office.computer.shift.time),'2004-10-23T00:20');
 assert.equal(await p.evaluate(() => office.computer.shift.submit('0248','approve')),true);
 assert.equal(await p.evaluate(() => office.computer.shift.time),'2004-10-23T02:00');
 await p.evaluate(() => { office.camera.position.set(0,1.58,4.7); office.camera.lookAt(0,1.3,5.9); office.render(); });
 await p.waitForTimeout(300); await p.screenshot({path:'qa-phase2-completed.png'});
 await p.mouse.down(); await p.mouse.up(); await p.waitForSelector('#ending.visible'); await p.waitForTimeout(1100);
 assert.match(await p.locator('#ending').innerText(),/Secrets discovered: 0\/2/);
 await p.screenshot({path:'qa-phase2-ending.png'});
 await p.getByText('Reveal hint 1').first().click();
 assert.equal(await p.getByText('Reveal hint 2').count(),1);
 await p.getByText('Reveal hint 2').click();
 assert.equal(await p.evaluate(() => office.computer.shift.secretCount),0);
 await p.click('#return-menu'); await p.waitForFunction(() => window.office && office.state === 'menu',null,{timeout:120000});
 assert.equal(await p.evaluate(() => office.computer.shift.completed),0);
 assert.equal(await p.evaluate(() => office.computer.shift.isInspected('0248')),false);
 console.log('Phase 2 gameplay checks passed');
} finally { await browser.close(); }
