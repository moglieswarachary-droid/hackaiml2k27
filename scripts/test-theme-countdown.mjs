import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const b = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));

  await p.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(500);
  const darkText = await p.textContent('body');
  assert.ok(darkText.includes('Countdown to Jan 28'), '3D Countdown to Jan 28 visible');
  assert.ok(darkText.includes('JAN 27 – 28, 2027'), 'Jan 27-28 dates visible');
  await p.screenshot({ path: 'C:\\Users\\mogli\\.gemini\\antigravity\\brain\\512d78f5-db66-4c2b-9ab9-2edab1f4976b\\scratch\\desktop-dark-v3.png' });

  // Toggle Light Mode
  await p.click('button[aria-label="Switch to Light Mode"]');
  await p.waitForTimeout(300);
  const isLight = await p.evaluate(() => document.documentElement.classList.contains('theme-light'));
  assert.equal(isLight, true, 'Light mode class applied');
  await p.screenshot({ path: 'C:\\Users\\mogli\\.gemini\\antigravity\\brain\\512d78f5-db66-4c2b-9ab9-2edab1f4976b\\scratch\\desktop-light-v3.png' });

  // Check Schedule page
  await p.goto('http://localhost:5173/schedule', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(400);
  const schedText = await p.textContent('body');
  assert.ok(schedText.includes('27 Jan 2027') && schedText.includes('28 Jan 2027'), 'Schedule shows Jan 27 & 28, 2027');

  assert.equal(errs.length, 0);
  console.log('✓ LIGHT/DARK MODE, JAN 27-28 SCHEDULE, AND 3D COUNTDOWN VERIFIED!');
  await b.close();
})();
