import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const b = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));

  // 1. Submit a contact enquiry on /contact
  await p.goto('http://localhost:5173/contact', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(300);
  await p.fill('input[placeholder="Your Full Name"]', 'Test Enquirer');
  await p.fill('input[placeholder="Email Address"]', 'enquirer@example.com');
  await p.fill('input[placeholder="Subject"]', 'Accommodation Query');
  await p.fill('textarea', 'Can you confirm AK BLOCK check-in timing?');
  await p.click('button:has-text("Submit Enquiry")');
  await p.waitForTimeout(400);

  // 2. Test Ctrl+Shift+A shortcut to /admin -> Admin Gate login
  await p.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(300);
  await p.keyboard.press('Control+Shift+A');
  await p.waitForTimeout(400);
  assert.ok(p.url().endsWith('/admin'), 'Ctrl+Shift+A should navigate to /admin');

  await p.fill('input[type="email"]', 'admin@kec-hackathon.local');
  await p.fill('input[type="password"]', 'KEC@Admin2026!');
  await p.click('button:has-text("Enter Control Centre")');
  await p.waitForTimeout(800);

  // 3. Open Contact & Mails tab and send manual reply
  await p.click('button:has-text("Contact & Mails")');
  await p.waitForTimeout(400);
  await p.click('button:has-text("Send Manual Reply")');
  await p.waitForTimeout(200);
  await p.fill('textarea[placeholder="Write your message..."]', 'Check-in starts at 8:30 AM at AK BLOCK.');
  await p.click('button:has-text("Send Email")');
  await p.waitForTimeout(500);
  const mailsText = await p.textContent('main');
  assert.ok(mailsText.includes('RESOLVED'), 'Enquiry should be marked RESOLVED after manual reply');

  // 4. Open Certificates tab
  await p.click('button:has-text("Certificates")');
  await p.waitForTimeout(300);
  assert.ok((await p.textContent('main')).includes('Issue Certificate'));

  // 5. Open Config & Security tab
  await p.click('button:has-text("Config & Security")');
  await p.waitForTimeout(300);
  assert.ok((await p.textContent('main')).includes('Update Admin Password'));

  assert.equal(errs.length, 0, 'Zero page errors expected');
  console.log('✓ ALL ADMIN, SHORTCUT (Ctrl+Shift+A), CERTIFICATES, AND MANUAL MAIL REPLY TESTS PASSED!');
  await b.close();
})();
