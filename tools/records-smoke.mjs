import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:'chrome', headless:true});
const page = await browser.newPage();
const errors=[]; page.on('pageerror', e => errors.push(e.message));
await page.goto('http://127.0.0.1:'+(process.env.PORT||5188));
await page.waitForFunction(() => window.office, null, {timeout:120000});
const result = await page.evaluate(() => {
  const pc=window.office.computer;
  pc.click(40,55); // Records
  pc.click(60,245); // locked second case
  const blocked = pc.shift.submit('0247','approve');
  pc.click(60,200); pc.click(280,483); // approve first
  pc.click(60,245); pc.click(420,483); pc.click(270,317); // return second
  return {app:pc.info.app, completed:pc.shift.completed, blocked, first:pc.shift.getReview('0246'), second:pc.shift.getReview('0247'), checkpoint:JSON.parse(localStorage.getItem('office.reviewCheckpoint.v1'))};
});
assert.equal(result.blocked,false);
assert.equal(result.completed,2);
assert.equal(result.first.decision,'approve');
assert.equal(result.second.decision,'return');
assert.equal(result.checkpoint,null);
await page.reload();
await page.waitForFunction(() => window.office, null, {timeout:120000});
assert.equal(await page.evaluate(() => window.office.computer.shift.completed),0);
assert.deepEqual(errors,[]);
console.log('Fresh shift and review checks passed');
await browser.close();
