import assert from 'node:assert/strict';
import { launchChromium, loadPlaywright, openPage } from './browser-harness.mts';

const playwright = await loadPlaywright();
if (!playwright) throw new Error('Playwright is unavailable: set MASHHAD_PLAYWRIGHT');
const browser = await launchChromium(playwright.chromium);
try {
  for (const width of [240, 800]) {
    const { page, errors } = await openPage(browser, { viewport: { width, height: 600 } });
    try {
      await page.goto(new URL('../examples/navigation.html', import.meta.url).href);
      const previous = page.locator('[data-action="previous"]');
      const next = page.locator('[data-action="next"]');
      const progress = page.locator('.mashhad-progress');
      assert(await previous.isDisabled());
      assert.equal(await progress.textContent(), '1 / 3');
      await next.click();
      assert.equal(await progress.getAttribute('aria-label'), 'Step 2 of 3');
      assert.equal(await next.getAttribute('aria-label'), 'Final step');
      assert.equal(await next.getAttribute('title'), 'Final step');
      await next.click();
      assert(await next.isDisabled());
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'stage');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await progress.textContent(), '2 / 3');
      await page.locator('input').focus();
      await page.keyboard.press('ArrowLeft');
      assert.equal(await progress.textContent(), '2 / 3');
      const navBox = await page.locator('.mashhad-controls').boundingBox();
      const progressBox = await progress.boundingBox();
      assert(navBox && progressBox);
      assert(Math.abs(navBox.x + navBox.width / 2 - progressBox.x - progressBox.width / 2) < 2);
      assert(navBox.x >= 0 && navBox.x + navBox.width <= width);
      await page.locator('[data-action="reset"]').click();
      assert.equal(await progress.textContent(), '1 / 3');
      assert.equal(await next.getAttribute('aria-label'), 'Next step');
      const invalid = await page.evaluate(() => {
        try {
          window.eval(`Mashhad.mount(document.querySelector('#stage'), {}, { mode: 'animation', navigation: {} })`);
          return false;
        } catch { return true; }
      });
      assert(invalid);
      assert(await next.isVisible());
      await page.evaluate(() => window.eval('player.destroy(); player.updateNavigation()'));
      assert.equal(await page.locator('.mashhad-controls').count(), 0);
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
console.log('Interactive navigation browser checks passed');
