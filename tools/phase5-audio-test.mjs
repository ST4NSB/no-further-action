import { page as p, browser } from '../head.mjs';
import assert from 'node:assert/strict';
try {
 await p.addInitScript(() => { window.createdGains=[]; window.createdBuffers=[]; const gain=AudioContext.prototype.createGain, buffer=AudioContext.prototype.createBuffer; AudioContext.prototype.createGain=function(...args){const result=gain.apply(this,args); window.createdGains.push(result); return result;}; AudioContext.prototype.createBuffer=function(...args){const result=buffer.apply(this,args); window.createdBuffers.push(result.duration); return result;}; });
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(() => window.office,null,{timeout:120000});
 await p.click('#start-game'); await p.waitForFunction(() => document.pointerLockElement);
 assert.ok(await p.evaluate(() => createdBuffers.some(duration => duration >= 23)));
 await p.keyboard.press('Escape'); await p.waitForFunction(() => office.state === 'menu'); await p.click('#settings-toggle');
 await p.locator('#volume').fill('0.25');
 assert.ok(await p.evaluate(() => Math.abs(createdGains[0].gain.value - .25) < .001));
 console.log('Rain audio buffer and master-volume wiring passed');
} finally { await browser.close(); }
