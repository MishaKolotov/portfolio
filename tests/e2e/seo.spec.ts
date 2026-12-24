import { test, expect } from '@playwright/test';
import { site } from '../../src/content';
import { SITE_URL } from '../../src/lib/site-url';

test('head: title, description, canonical, og, twitter', async ({ page, request }) => {
  await page.goto('/');
  expect(await page.title()).toBe(site.title);
  const attr = async (selector: string, name = 'content') => (await page.locator(selector).getAttribute(name))!;
  expect(await attr('meta[name=description]')).toBe(site.description);
  expect(await attr('meta[name=robots]')).toBe('index, follow, max-image-preview:large');
  expect(await attr('meta[name=author]')).toBe(site.name);
  expect(await attr('link[rel=alternate][type="text/plain"]', 'href')).toBe(`${SITE_URL}/llms.txt`);
  await expect(page.locator('link[rel=canonical]')).toHaveCount(1);
  const image = new URL(await attr('meta[property="og:image"]'));
  for (const url of [await attr('link[rel=canonical]', 'href'), image.href, await attr('meta[property="og:url"]')]) expect(new URL(url).origin).toBe(SITE_URL);
  expect(await attr('meta[property="og:type"]')).toBe('profile');
  expect(await attr('meta[name="twitter:card"]')).toBe('summary_large_image');
  expect(await attr('meta[property="og:image:width"]')).toBe('1200');
  expect(await attr('meta[property="og:image:height"]')).toBe('630');
  expect(await attr('meta[property="og:image:alt"]')).toContain('Mikhail Kolatau');
  const picture = await request.get(image.pathname + image.search);
  expect(picture.status()).toBe(200);
  /* Messengers skip big previews. */
  expect((await picture.body()).length).toBeLessThan(300_000);
});

test('JSON-LD parses, and it says only what the page says', async ({ page }) => {
  await page.goto('/');
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const graph = JSON.parse(raw!)['@graph'] as Record<string, any>[];
  const profile = graph.find((n) => n['@type'] === 'ProfilePage')!;
  expect(profile.mainEntity['@type']).toBe('Person');
  const words = await page.locator('main').evaluate((m) => m.textContent!.replace(/\s+/g, ' '));
  expect(words).toContain(profile.mainEntity.description);
  for (const work of graph.filter((n) => n['@type'] === 'CreativeWork')) {
    expect(words).toContain(work.name);
    expect(words).toContain(work.description);
  }
});

test('the photo of the markup is the one on the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.facts img')).toHaveAttribute('src', site.photo);
});

test('icons for search engines that do not read SVG', async ({ page }) => {
  await page.goto('/');
  const icons = await page.$$eval('link[rel=icon]', (all) => all.map((l) => new URL((l as HTMLLinkElement).href).pathname));
  expect(icons).toEqual(expect.arrayContaining(['/favicon.ico', '/icon.png', '/icon.svg']));
});

for (const path of ['/sitemap.xml', '/robots.txt', '/llms.txt', '/icon.svg', '/icon.png', '/favicon.ico', '/apple-icon.png', site.photo]) {
  test(`${path} returns 200`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
  });
}

test('robots allows all and lists the sitemap', async ({ request }) => {
  const t = await (await request.get('/robots.txt')).text();
  expect(t).toMatch(/User-Agent: \*\nAllow: \/\n/);
  expect(t).toMatch(/User-Agent: OAI-SearchBot\n/);
  expect(t).not.toMatch(/Disallow/i);
  expect(t).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});

test('sitemap has the date and the photo', async ({ request }) => {
  const t = await (await request.get('/sitemap.xml')).text();
  expect(t).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  expect(t).toContain(`<image:loc>${SITE_URL}${site.photo}</image:loc>`);
});

test('unknown path is 404 with a link to /, and stays out of search', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found');
  for (const m of await page.locator('meta[name=robots]').all()) await expect(m).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
});
