import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(() => window.office, null, {timeout:120000});
 assert.equal(await p.title(),'No Further Action - Demo Game');
 assert.equal(await p.locator('h1').textContent(),'No Further Action');
 await p.screenshot({path:'qa-phase3-after-main.png'});
 assert.equal(await p.locator('#quit-game').count(),0);
 assert.match(await p.locator('footer').innerText(),/F11 for fullscreen/);
 await p.click('#settings-toggle'); assert.equal(await p.locator('#menu-actions').isVisible(),false);
 await p.screenshot({path:'qa-phase3-after-settings.png'});
 await p.locator('#volume').fill('0.4'); await p.locator('#sensitivity').fill('1.5');
 assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('office.settings'))),{volume:0.4,sensitivity:1.5});
 await p.click('#settings-back'); await p.click('#start-game'); await p.waitForFunction(() => document.pointerLockElement);
 await p.keyboard.press('Escape'); await p.waitForFunction(() => office.state === 'menu');
 await p.screenshot({path:'qa-phase3-after-pause.png'});
 await p.click('#settings-toggle'); assert.equal(await p.locator('#volume').inputValue(),'0.4');
 await p.keyboard.press('Escape'); assert.equal(await p.locator('#settings').isVisible(),false);
 await p.click('#start-game'); await p.waitForFunction(() => office.state === 'walk');
 await p.evaluate(() => {office.computer.shift.inspect('0246'); office.computer.shift.submit('0246','approve'); office.computer.shift.discover('letter');});
 await p.keyboard.press('Escape'); await p.waitForFunction(() => office.state === 'menu');
 await p.click('#new-game'); await p.waitForFunction(() => window.office && office.state === 'menu',null,{timeout:120000});
 assert.equal(await p.locator('#volume').inputValue(),'0.4'); assert.equal(await p.locator('#sensitivity').inputValue(),'1.5');
 assert.deepEqual(await p.evaluate(() => ({completed:office.computer.shift.completed, time:office.computer.shift.time, inspected:office.computer.shift.isInspected('0246'), secrets:office.computer.shift.secretCount, lights:office.lightsOn, crt:office.powered('crt'), uv:(({owned,enabled}) => ({owned,enabled}))(office.uvState())})),{completed:0,time:'2004-10-22T21:00',inspected:false,secrets:0,lights:false,crt:false,uv:{owned:false,enabled:false}});
 await p.setViewportSize({width:800,height:600}); await p.screenshot({path:'qa-phase3-after-small.png'});
 assert.equal(await p.locator('#start-game').isVisible(),true);
 console.log('Phase 3 menu, settings and fresh shift checks passed');
} finally { await browser.close(); }
