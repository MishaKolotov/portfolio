import { test, expect } from '@playwright/test';

test.describe('layout', () => {
  for (const w of [320, 390, 800, 1000, 1440]) {
    test(`no horizontal overflow at ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto('/');
      const [sw, cw] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ]);
      expect(sw).toBeLessThanOrEqual(cw);
    });
  }

  test('nothing covers the links of the first screen on a tablet', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 900 });
    await page.goto('/');
    const covered = await page.evaluate(() =>
      [...document.querySelectorAll('.hero a')].flatMap((a) => {
        const r = a.getBoundingClientRect();
        const free = [r.top + 3, r.bottom - 3].every((y) => a.contains(document.elementFromPoint(r.left + r.width / 2, y)));
        return free ? [] : [a.textContent];
      }),
    );
    expect(covered).toEqual([]);
  });

  test('nothing hides under the pause button', async ({ page }) => {
    await page.goto('/');
    const overlap = await page.evaluate(() => {
      const button = document.querySelector('.calm')!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.foot-line')!);
      return [...range.getClientRects()].some((r) => r.right > button.left && r.bottom > button.top && r.top < button.bottom);
    });
    expect(overlap).toBe(false);
  });

  // Zooming a 1440 px window to 200% leaves 720 CSS pixels.
  test('the top bar fits at 200% zoom', async ({ page }) => {
    await page.setViewportSize({ width: 720, height: 450 });
    await page.goto('/');
    const [right, width] = await page.evaluate(() => [
      Math.max(...[...document.querySelectorAll('.bar, .bar *')].map((e) => e.getBoundingClientRect().right)),
      document.documentElement.clientWidth,
    ]);
    expect(right).toBeLessThanOrEqual(width);
  });

  test('targets are at least 24x24 or spaced by 24px (WCAG 2.5.8, inline exception)', async ({ page }) => {
    await page.goto('/');
    const bad = await page.evaluate(() => {
      const els = [...document.querySelectorAll<HTMLElement>('a, button, summary')].filter((e) => {
        const r = e.getBoundingClientRect();
        const s = getComputedStyle(e);
        // One pixel is the skip link before it gets focus: nobody can point at it.
        return r.width > 1 && r.height > 1 && s.visibility !== 'hidden';
      });
      // Inline exception: a link inside a sentence of running text.
      const isInline = (e: HTMLElement) => {
        if (e.tagName !== 'A') return false;
        if (getComputedStyle(e).display !== 'inline') return false;
        const p = e.parentElement;
        if (!p) return false;
        let own = '';
        p.childNodes.forEach((n) => {
          if (n !== e && n.nodeType === 3) own += n.textContent;
        });
        return own.replace(/\s+/g, ' ').trim().length >= 10;
      };
      const rects = els.map((e) => e.getBoundingClientRect());
      const out: string[] = [];
      els.forEach((e, i) => {
        const r = rects[i];
        if (r.width >= 24 && r.height >= 24) return;
        if (isInline(e)) return;
        // 24px circle centred on the target must not intersect another target's box.
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const clash = els.some((o, j) => {
          if (j === i || o.contains(e) || e.contains(o)) return false;
          const q = rects[j];
          const dx = Math.max(q.left - cx, 0, cx - q.right);
          const dy = Math.max(q.top - cy, 0, cy - q.bottom);
          if (Math.hypot(dx, dy) < 12) return true;
          // Two undersized targets: their 24px circles must not overlap (centre to centre >= 24).
          if (q.width < 24 || q.height < 24) {
            const ox = q.left + q.width / 2;
            const oy = q.top + q.height / 2;
            if (Math.hypot(ox - cx, oy - cy) < 24 && !isInline(o)) return true;
          }
          return false;
        });
        if (clash) out.push(`${e.tagName}.${e.className} "${(e.textContent || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      });
      return out;
    });
    expect(bad).toEqual([]);
  });
});
