import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { hasPhoneShape } from '../helpers/phone';

const CV = '/Mikhail_Kolatau_CV.pdf';

const PDFTOTEXT = (process.env.PATH ?? '').split(path.delimiter).map((dir) => path.join(dir, 'pdftotext')).find((f) => existsSync(f));

/** Text of a PDF: pdftotext where it is installed, PDFKit on a Mac. */
function pdfText(file: string): string | null {
  if (PDFTOTEXT) return execFileSync(PDFTOTEXT, [file, '-'], { encoding: 'utf8' });
  if (process.platform !== 'darwin') return null;
  const script = `ObjC.import('PDFKit'); function run(a) { return $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0])).string.js; }`;
  return execFileSync('osascript', ['-l', 'JavaScript', '-e', script, file], { encoding: 'utf8' });
}

test.describe('CV download', () => {
  test('both CV links point to the PDF', async ({ page }) => {
    await page.goto('/');
    const links = page.getByRole('link', { name: 'Download CV' });
    await expect(links).toHaveCount(2);
    for (const a of await links.all()) await expect(a).toHaveAttribute('href', CV);
  });

  test('PDF is served and has no phone number', async ({ request }) => {
    const res = await request.get(CV);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    const dir = mkdtempSync(path.join(tmpdir(), 'cv-'));
    const file = path.join(dir, 'cv.pdf');
    writeFileSync(file, await res.body());
    const text = pdfText(file);
    test.skip(text === null, 'no PDF reader here: install poppler (pdftotext)');
    expect(text).toContain('Kolatau');
    expect(hasPhoneShape(text!)).toBe(false);
  });
});
