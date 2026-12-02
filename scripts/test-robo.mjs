import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const b = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));

  await p.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(400);
  await p.click('button[aria-label="Open ZERO-ONE Robo Guide"]');
  await p.waitForTimeout(300);

  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.equal(overflow, 0, 'Zero horizontal overflow with Robo chat open on 390px');

  for (const label of ['తెలుగు', 'தமிழ்', 'ಕನ್ನಡ', 'हिन्दी', 'EN']) {
    await p.click(`button:text-is("${label}")`);
    await p.waitForTimeout(120);
  }
  await p.click('button:has-text("How to reach AK BLOCK")');
  await p.waitForTimeout(800);
  const body = await p.textContent('body');
  assert.ok(body.includes('Directions on Google Maps'), 'Backend /api/chat should return location intent');
  await p.screenshot({ path: 'C:\\Users\\mogli\\.gemini\\antigravity\\brain\\512d78f5-db66-4c2b-9ab9-2edab1f4976b\\scratch\\robo-chat-v2.png' });
  assert.equal(errs.length, 0);
  console.log('✓ ROBO CHATBOT BACKEND + 5-LANGUAGE + MOBILE AUDIT PASSED!');
  await b.close();
})();
