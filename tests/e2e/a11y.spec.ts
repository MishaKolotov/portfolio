import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('accessibility', () => {
  test('axe: no wcag2a, wcag2aa, wcag22aa violations, with everything unfolded', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.$$eval('details', (all) => all.forEach((d) => (d.open = true)));
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });

  test('reduced transparency: the glass surfaces become solid', async ({ page }) => {
    await page.goto('/');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    const surfaces = await page.evaluate(() =>
      [getComputedStyle(document.querySelector('.bar')!, '::before'), getComputedStyle(document.querySelector('.facts')!)].map((s) => ({
        background: s.backgroundColor,
        filter: s.backdropFilter,
      })),
    );
    for (const s of surfaces) {
      expect(s.background).toMatch(/^rgb\(/);
      expect(s.filter).toBe('none');
    }
  });

  test('reduced motion: nothing moves by itself, the scorer shows its result at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('.score').scrollIntoViewIfNeeded();
    await expect(page.locator('.tally b')).toHaveText('47');
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation).length)).toBe(0);
  });

  test('keyboard: skip link first, Book a call within 8 stops', async ({ page }) => {
    await page.goto('/');
    const stops: string[] = [];
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      stops.push(
        await page.evaluate(() => {
          const a = document.activeElement as HTMLElement;
          return `${a.className}|${(a.textContent || '').trim()}`;
        }),
      );
    }
    expect(stops[0]).toContain('skip');
    expect(stops.some((s) => /book a call/i.test(s))).toBe(true);
  });

  test('motion can be paused by hand', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Pause motion' });
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.page')).toHaveClass(/is-paused/);
    await button.click();
    await expect(page.locator('.page')).not.toHaveClass(/is-paused/);
  });
});
