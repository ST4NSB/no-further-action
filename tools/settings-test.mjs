import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:'chrome', headless:true});
const page = await browser.newPage();
const errors=[]; page.on('pageerror', e => errors.push(e.message));
await page.goto('http://127.0.0.1:5188/');
await page.waitForFunction(() => window.office, null, {timeout:120000});
await page.click('#settings-toggle');
await page.locator('#volume').fill('0.4');
await page.locator('#sensitivity').fill('1.5');
assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('office.settings'))), {volume:0.4,sensitivity:1.5});
await page.reload();
await page.waitForFunction(() => window.office, null, {timeout:120000});
assert.equal(await page.locator('#volume').inputValue(), '0.4');
assert.equal(await page.locator('#sensitivity').inputValue(), '1.5');
assert.deepEqual(errors, []);
await browser.close();
console.log('Settings persistence checks passed');


