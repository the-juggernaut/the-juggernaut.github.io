import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

// Use the same checks against a local server or the deployed Pages site.
const base = process.argv[2] || 'http://127.0.0.1:8000/';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const width of [320, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      colorScheme: width === 320 ? 'dark' : 'light',
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.url());
    });
    async function checkLayout() {
      await page.evaluate(() => document.fonts.ready);
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        page.url(),
      );
    }

    // Cover both sky states without waiting for the local clock to change.
    const day = width === 320;
    await page.clock.setFixedTime(new Date(day ? '2026-01-01T06:00Z' : '2026-01-01T16:00Z'));
    await page.goto(base);
    await checkLayout();
    const toggle = page.getByRole('switch');
    const initial = await toggle.getAttribute('aria-checked');
    await toggle.click();
    await page.click('.pages a[href="./work/"]');
    await page.waitForSelector('#days i');
    await checkLayout();
    assert.notEqual(await toggle.getAttribute('aria-checked'), initial);
    await page.focus('.history');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#days i.active').count(), 1);
    await page.click('footer a[href="../interests/"]');
    await page.waitForSelector('#orb-link');
    await checkLayout();
    assert.equal(await page.innerText('#motion'), 'play');

    // Inspect the orb itself so the test is independent of random bird positions.
    for (let i = 0; i < 2; i++) {
      const painted = await page.evaluate(
        (color) => {
          const canvas = document.querySelector('#sky');
          const ctx = canvas.getContext('2d');
          const rect = document.querySelector('#orb-link').getBoundingClientRect();
          const scale = canvas.width / canvas.clientWidth;
          const { data } = ctx.getImageData(
            rect.x * scale,
            rect.y * scale,
            rect.width * scale,
            rect.height * scale,
          );
          const hex = getComputedStyle(document.documentElement).getPropertyValue(color).trim();
          const expected = parseInt(hex.slice(1), 16);
          for (let i = 0; i < data.length; i += 4) {
            if (
              data[i + 3] === 255 &&
              ((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]) === expected
            )
              return true;
          }
          return false;
        },
        day ? '--accent' : '--moon',
      );
      assert(painted, 'Sky artwork must use the active theme color');
      const blackPixels = await page.evaluate(() => {
        const canvas = document.querySelector('#sky');
        const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > 128 && !data[i] && !data[i + 1] && !data[i + 2]) return true;
        }
        return false;
      });
      assert(!blackPixels, 'No sky artwork should fall back to canvas black');
      await toggle.click();
    }
    await page.click('#orb-link');
    await page.waitForSelector('#repo-preview:popover-open');
    await page.keyboard.press('Escape');
    await page.click('#motion');
    assert.equal(await page.innerText('#motion'), 'pause');
    assert.deepEqual(errors, []);
    console.log('Passed', width, base);
    await page.close();
  }
} finally {
  await browser.close();
}
