import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const OUT_DIR = 'C:\\Users\\mogli\\.gemini\\antigravity\\brain\\512d78f5-db66-4c2b-9ab9-2edab1f4976b\\scratch';
fs.mkdirSync(OUT_DIR, { recursive: true });

async function audit() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });

  const routes = [
    '/',
    '/about',
    '/tracks',
    '/problems',
    '/schedule',
    '/prizes',
    '/sponsors',
    '/committee',
    '/faq',
    '/contact',
    '/register',
    '/login',
  ];

  const viewports = [
    { name: 'mobile-360', width: 360, height: 800 },
    { name: 'mobile-390', width: 390, height: 844 },
    { name: 'mobile-430', width: 430, height: 932 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'laptop-1024', width: 1024, height: 768 },
    { name: 'desktop-1440', width: 1440, height: 900 },
    { name: 'desktop-1920', width: 1920, height: 1080 },
  ];

  const report = {
    consoleErrors: [],
    pageErrors: [],
    overflows: [],
    contrastOrLayoutFindings: [],
    navCheck: null,
    registerFlow: null,
  };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      report.consoleErrors.push({ url: page.url(), text: msg.text() });
    }
  });
  page.on('pageerror', (err) => {
    report.pageErrors.push({ url: page.url(), text: err.message });
  });

  // 1. Check every route across viewports
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const r of routes) {
      await page.goto(`${BASE_URL}${r}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const h1 = document.querySelector('h1');
        const h1Rect = h1 ? h1.getBoundingClientRect() : null;
        const header = document.querySelector('header');
        const headerRect = header ? header.getBoundingClientRect() : null;
        const navLinks = Array.from(document.querySelectorAll('header nav a'));
        const wrappedNav = navLinks.some((a) => a.getBoundingClientRect().height > 30);

        // Check for low-contrast or accidentally dark-on-dark badges
        const darkTextOnDark = [];
        document.querySelectorAll('*').forEach((el) => {
          const cs = getComputedStyle(el);
          if (
            cs.color === 'rgb(16, 17, 20)' &&
            (cs.backgroundColor === 'rgba(0, 0, 0, 0)' || cs.backgroundColor === 'rgb(22, 24, 29)')
          ) {
            const parentBg = el.parentElement ? getComputedStyle(el.parentElement).backgroundColor : '';
            if (parentBg.includes('16, 17, 20') || parentBg.includes('22, 24, 29')) {
              darkTextOnDark.push(el.textContent?.trim().slice(0, 40));
            }
          }
        });

        return {
          scrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          overflowPx: doc.scrollWidth - window.innerWidth,
          h1Top: h1Rect?.top ?? null,
          headerHeight: headerRect?.height ?? null,
          wrappedNav,
          darkTextOnDark: darkTextOnDark.slice(0, 5),
        };
      });

      if (metrics.overflowPx > 0) {
        report.overflows.push({ viewport: vp.name, route: r, overflowPx: metrics.overflowPx });
      }
      if (metrics.darkTextOnDark.length > 0) {
        report.contrastOrLayoutFindings.push({
          viewport: vp.name,
          route: r,
          issue: 'darkTextOnDark',
          samples: metrics.darkTextOnDark,
        });
      }
      if (vp.name === 'desktop-1440' && r === '/') {
        const zeroOneChecks = await page.evaluate(() => {
          const bodyText = document.body.innerText;
          const headerText = document.querySelector('header')?.innerText || '';
          const mapsLink = document.querySelector(
            'a[href*="Kuppam+Engineering+College+AK+Block"]'
          );
          return {
            hasZeroOne: bodyText.includes('ZERO-ONE'),
            hasBeyondBinary: bodyText.includes('BEYOND THE BINARY'),
            hasOldBrand:
              bodyText.includes('THE INNOVATION LAB') ||
              bodyText.includes('[OFFICIAL HACKATHON NAME]'),
            headerHasSignIn: headerText.toLowerCase().includes('sign in'),
            headerHasRegister: headerText.toLowerCase().includes('register now'),
            hasAkBlock: bodyText.includes('AK BLOCK'),
            hasMapsLink: Boolean(mapsLink),
            hasGoldTier: bodyText.includes('GOLD PARTNERS'),
            hasSilverTier: bodyText.includes('SILVER PARTNERS'),
            hasBronzeTier: bodyText.includes('BRONZE PARTNERS'),
            hasAssociateTier: bodyText.includes('ASSOCIATE PARTNERS'),
          };
        });
        report.zeroOneChecks = zeroOneChecks;
        report.navCheck = {
          headerHeight: metrics.headerHeight,
          wrappedNav: metrics.wrappedNav,
          h1Top: metrics.h1Top,
        };
        await page.screenshot({ path: path.join(OUT_DIR, 'desktop-home.png'), fullPage: false });
      }
      if (vp.name === 'mobile-390' && r === '/') {
        await page.screenshot({ path: path.join(OUT_DIR, 'mobile-home.png'), fullPage: false });
      }
    }
  }

  // 2. Test Registration Flow step navigation & validation at 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/register`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  await page.click('button:has-text("Continue")');
  await page.waitForTimeout(200);
  const step2Heading = await page.textContent('form h2');
  await page.click('button:has-text("Continue")');
  await page.waitForTimeout(200);
  const step2ValidationText = await page.textContent('form');
  report.registerFlow = {
    step2Heading,
    blockedEmptyStep2: step2ValidationText?.includes('Please complete all required') || false,
  };

  // 3. Test Admin login & Dashboard + ID Card view
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  await page.fill('input[type="email"]', 'admin@kec-hackathon.local');
  await page.fill('input[type="password"]', 'KEC@Admin2026!');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);
  const afterLoginUrl = page.url();
  const loginErr = await page.textContent('form').catch(() => '');
  report.adminLogin = { afterLoginUrl, hasError: loginErr?.includes('Invalid') || loginErr?.includes('Too many') || false };
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop-admin.png'), fullPage: false });

  await browser.close();
  console.log(JSON.stringify(report, null, 2));
}

audit().catch((err) => {
  console.error(err);
  process.exit(1);
});
