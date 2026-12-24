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
