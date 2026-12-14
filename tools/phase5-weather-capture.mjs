import { page as p, browser } from '../head.mjs';
import { mkdirSync } from 'node:fs';
try {
 mkdirSync('.dev/weather-frames', { recursive: true });
 await p.goto('http://127.0.0.1:5173/'); await p.waitForFunction(() => window.office,null,{timeout:120000});
 await p.click('#start-game'); await p.waitForFunction(() => document.pointerLockElement);
 await p.evaluate(() => { office.camera.position.set(-7.45,1.58,2.77); office.camera.lookAt(-30,1.5,2.77); document.querySelector('#objective').hidden=true; document.querySelector('#held').hidden=true; office.render(); });
 for (let i=0;i<30;i++) { await p.waitForTimeout(140); await p.screenshot({path:`.dev/weather-frames/${String(i).padStart(3,'0')}.png`}); }
 console.log('Captured 30 weather frames');
} finally { await browser.close(); }
