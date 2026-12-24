import { test, expect } from '@playwright/test';
import { site } from '../../src/content';

test('home responds, says who I am and what I do', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${site.name}, ${site.role}`);
  await expect(page.locator('.headline')).toHaveText(site.headline.join(' '));
  await expect(page.locator('.headline')).toBeInViewport();
  await page.waitForLoadState('load');
  expect(errors).toEqual([]);
});

test('my face is on the first screen', async ({ page }) => {
  await page.goto('/');
  const face = page.locator('.hero img');
  await expect(face).toHaveAttribute('src', site.face);
  await expect(face).toHaveAttribute('alt', new RegExp(site.name));
  await expect(face).toBeInViewport({ ratio: 1 });
  expect(await face.evaluate((e: HTMLImageElement) => e.decode().then(() => e.naturalWidth))).toBeGreaterThan(200);
});
