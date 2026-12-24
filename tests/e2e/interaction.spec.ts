import { test, expect, type Page } from '@playwright/test';

const lit = (page: Page) => page.locator('.panes .a, .panes .b').count();

test('the scorer switches between the two results', async ({ page }) => {
  await page.goto('/');
  const old = page.getByRole('button', { name: 'Old one, re-run' });
  const shipped = page.getByRole('button', { name: 'Scorer I shipped' });
  await old.click();
  await expect(page.locator('.tally b')).toHaveText('35');
  await expect(old).toHaveAttribute('aria-pressed', 'true');
  expect(await lit(page)).toBe(35);
  await shipped.click();
  await expect(page.locator('.tally b')).toHaveText('47');
  await expect(old).toHaveAttribute('aria-pressed', 'false');
  expect(await lit(page)).toBe(47);
});

test('the top bar follows the section on screen', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'no section links on a phone');
  await page.goto('/');
  await expect(page.locator('.menu [aria-current]')).toHaveCount(0);
  for (const name of ['Projects', 'Contact']) {
    await page.locator('.menu').getByRole('link', { name }).click();
    await expect(page.locator('.menu [aria-current]')).toHaveText(name);
  }
  await expect(page).toHaveURL(/#contact$/);
});

test('the e-mail can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.locator('.copy')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('mishakolotov1@gmail.com');
  await expect(page.locator('.copy')).toHaveText('Copy');
});

test('the coil starts, and the label finds its pane', async ({ page }, info) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'no WebGL2 here');
  await expect(page.locator('.stage canvas')).toHaveClass(/is-live/);
  if (info.project.name === 'mobile') return;
  await expect(page.locator('.open.fly')).toHaveClass(/is-live/);
  const box = (await page.locator('.open.fly').boundingBox())!;
  expect(box.x).toBeGreaterThan(600);
  expect(box.x + box.width).toBeLessThanOrEqual(1440);
  expect(box.y).toBeGreaterThan(72);
});

test('the page stands without WebGL', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto('/');
  await expect(page.locator('.open.fly')).toHaveClass(/is-still/);
  if (info.project.name === 'desktop') await expect(page.locator('.open.fly')).toBeVisible();
  await expect(page.locator('canvas.is-live')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a lost WebGL context leaves the page as if there was none', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'no WebGL2 here');
  const canvas = page.locator('.stage canvas');
  await expect(canvas).toHaveClass(/is-live/);
  await canvas.evaluate((c) => (c as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(canvas).not.toHaveClass(/is-live/);
  await expect(page.locator('.open.fly')).toHaveClass(/is-still/);
});

test('with reduced motion the coil rests, and moves again after a scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const seen = window as unknown as { draws: number };
    seen.draws = 0;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      seen.draws++;
      return draw.apply(this, args);
    };
  });
  await page.goto('/');
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'no WebGL2 here');
  await expect(page.locator('.stage canvas')).toHaveClass(/is-live/);
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  const resting = async () => {
    const before = await draws();
    await page.waitForTimeout(400);
    return (await draws()) === before;
  };
  await expect.poll(resting, { timeout: 12_000 }).toBe(true);
  const still = await draws();
  await page.locator('#lumigo').scrollIntoViewIfNeeded();
  await expect.poll(draws).toBeGreaterThan(still);
  await expect.poll(resting, { timeout: 12_000 }).toBe(true);
});
