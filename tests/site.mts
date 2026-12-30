import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { launchChromium, openPage } from './browser-harness.mts';

const root = new URL('../build/site/', import.meta.url);
const browser = await launchChromium(chromium);
try {
  for (const width of [360, 1440]) {
    const { page, errors } = await openPage(browser, { viewport: { width, height: 900 } });
    page.on('requestfailed', request => errors.push(request.url()));
    await page.goto(new URL('index.html', root).href);
    await page.evaluate(async () => { await document.fonts.ready; });
    assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
    assert.equal(await page.locator('#portfolio').getAttribute('href'), 'https://mouadh.info/ar/');
    assert.equal(await page.locator('#taylor').getAttribute('href'),'taylor-lab/');
    assert.equal(await page.locator('#oscillations').getAttribute('href'),'oscillations/');
    assert.equal(await page.locator('#rc-circuit').getAttribute('href'),'rc-circuit/');
    assert.equal(await page.locator('#monty-hall').getAttribute('href'),'monty-hall/');
    for(const id of ['history-1962','french-story','rain-shadow'])assert.equal(await page.locator('#'+id).getAttribute('href'),id+'/');
    assert.equal(await page.locator('footer [hreflang="en"]').getAttribute('href'), 'https://mouadh.info/cv/');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const links = await page.locator('a[href]').evaluateAll(nodes =>
      nodes.map(node => (node as HTMLAnchorElement).href));
    assert.equal(await page.locator('a[href*=".html"]').count(), 0);
    for (const href of links) {
      if (!href.startsWith('file:')) continue;
      assert.ok(href.startsWith(root.href), `Link outside Pages artifact: ${href}`);
      await access(new URL(href));
    }
    await page.locator('#language').click();
    await page.locator('html[lang="en"][dir="ltr"]').waitFor();
    assert.equal(await page.locator('#portfolio').getAttribute('href'), 'https://mouadh.info/');
    assert.equal(await page.locator('#taylor').getAttribute('href'),'taylor-lab-en/');
    assert.equal(await page.locator('#oscillations').getAttribute('href'),'oscillations/?lang=en');
    assert.equal(await page.locator('#rc-circuit').getAttribute('href'),'rc-circuit/?lang=en');
    assert.equal(await page.locator('#monty-hall').getAttribute('href'),'monty-hall/?lang=en');
    for(const id of ['history-1962','french-story','rain-shadow'])assert.equal(await page.locator('#'+id).getAttribute('href'),id+'/?lang=en');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.locator('#language').click();
    await page.locator('html[lang="ar"][dir="rtl"]').waitFor();
    assert.deepEqual(errors, []);
    await page.close();
  }
  {
    const { page, errors } = await openPage(browser);
    await page.goto(new URL('demo/index.html', root).href);
    await page.getByRole('button', { name: 'Next step' }).click({timeout:5000});
    assert.equal(await page.locator('#content').textContent(), 'Plot an orbit');
    assert.deepEqual(errors, []);
    await page.close();
  }
  for (const scene of ['interactive', 'animation', 'guided', 'navigation', 'step-sequence']) {
    const { page, errors } = await openPage(browser);
    page.on('requestfailed', request => errors.push(request.url()));
    page.on('pageerror', error => errors.push(error.message));
    const route = scene === 'navigation' ? 'demo' : scene;
    for (const file of [`examples/${scene}.html`, `${route}/index.html`]) {
      await page.goto(new URL(file, root).href);
      assert.equal(await page.evaluate(() => typeof window.Mashhad?.mount), 'function');
    }
    assert.deepEqual(errors, [], scene);
    await page.close();
  }
  console.log('Checked the offline Pages artifact and five playable scenes.');
} finally {
  await browser.close();
}
