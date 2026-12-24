import { test, expect } from '@playwright/test';

const CAL = 'https://calendar.app.google/jp7854e7MJPsHjSCA';

test.describe('structure', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('one h1 and heading levels never skip', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
    const levels = await page.$$eval('h1,h2,h3,h4', (els) => els.map((e) => Number(e.tagName[1])));
    let prev = 0;
    for (const l of levels) {
      expect(l).toBeLessThanOrEqual(prev + 1);
      prev = l;
    }
  });

  test('landmarks and skip link', async ({ page }) => {
    await expect(page.locator('main#main')).toHaveCount(1);
    await expect(page.locator('header nav')).toHaveAttribute('aria-label', 'Sections');
    await expect(page.locator('footer')).toHaveCount(1);
    await expect(page.locator('main footer')).toHaveCount(0);
    await expect(page.locator('a.skip')).toHaveAttribute('href', '#main');
  });

  test('ids are unique, in-page anchors resolve', async ({ page }) => {
    const ids = await page.$$eval('[id]', (els) => els.map((e) => e.id));
    expect(ids.length).toBe(new Set(ids).size);
    const hrefs = await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')!.slice(1)));
    expect(hrefs.length).toBeGreaterThan(20);
    for (const h of hrefs) expect(ids, h).toContain(h);
  });

  test('Book a call: top bar, first screen, last screen', async ({ page }) => {
    const links = page.locator('a:has-text("Book a")');
    await expect(links).toHaveCount(3);
    for (const a of await links.all()) {
      await expect(a).toHaveAttribute('href', CAL);
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('rel', 'noopener');
    }
  });

  test('my profiles are marked as mine, other sites are not', async ({ page }) => {
    const mine = await page.$$eval('a[rel~=me]', (as) => as.map((a) => new URL((a as HTMLAnchorElement).href).host));
    expect(mine).toEqual(['linkedin.com', 'github.com', 't.me']);
  });

  test('links to other sites announce a new tab', async ({ page }) => {
    const texts = await page.$$eval('a[target=_blank]', (as) => as.map((a) => a.textContent ?? ''));
    expect(texts.length).toBeGreaterThan(20);
    for (const t of texts) expect(t).toContain('(opens in new tab)');
    const silent = await page.$$eval('a[href^="http"]:not([target=_blank])', (as) => as.map((a) => a.getAttribute('href')));
    expect(silent).toEqual([]);
  });

  test('all the details are folded on load', async ({ page }) => {
    expect(await page.locator('details').count()).toBeGreaterThan(8);
    await expect(page.locator('details[open]')).toHaveCount(0);
  });
});

test('works without JavaScript', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(baseURL!);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.headline')).toBeVisible();
  await expect(page.locator('h2')).toHaveCount(6);
  /* Buttons that would do nothing are not there. */
  await expect(page.locator('button:visible')).toHaveCount(0);
  await expect(page.locator('.open:visible')).toHaveCount(1);
  await expect(page.locator('.tally b')).toHaveText('47');
  await page.locator('summary').first().click();
  await expect(page.locator('details').first()).toHaveJSProperty('open', true);
  await ctx.close();
});
