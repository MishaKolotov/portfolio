// Draws the pictures that cannot be plain code, all in src/app/: the link preview (opengraph-image.jpg) and the
// icons made from icon.svg (apple-icon.png, icon.png and favicon.ico, search engines do not read the SVG).
// The preview is the first screen of the site itself, so it needs the site running:
// npm run build && npm run start -- -p 3100, then npm run build:images.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { site } from '../src/content.ts';

const address = process.argv[2] ?? 'http://localhost:3100';
const app = (file: string): string => fileURLToPath(new URL(`../src/app/${file}`, import.meta.url));

/** The first screen laid out for 1200 by 630: photo, name and headline, large enough to read in a chat. */
const CARD = `
  .bar, .lead, .cta, .with, .calm, .who, .foot-line { display: none !important; }
  .hero ~ *, .flight ~ *, .tail { visibility: hidden !important; }
  .work, .work::before, .work::after { background: none !important; }
  .flight { height: 630px; overflow: hidden; }
  .stage canvas { width: 1330px !important; max-width: none; }
  .hero { min-height: 630px !important; height: 630px; padding: 0 64px !important; display: grid; align-content: center; }
  .headline { font-size: 72px !important; }
  .hero-copy { gap: 44px !important; margin: 0 !important; }
  .card-me { display: flex; align-items: center; gap: 26px; }
  .card-me img { width: 132px; height: 132px; border-radius: 28px; object-view-box: inset(10% 25% 31.7% 31.3%); box-shadow: 0 0 0 2px rgba(255, 200, 140, .5); }
  .card-me b { display: block; font-size: 40px; font-weight: 640; font-stretch: 112%; letter-spacing: -.03em; line-height: 1.15; }
  .card-me span { font-size: 27px; font-weight: 560; color: var(--pearl); }
`;

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });

const card = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await card.goto(address, { waitUntil: 'load' });
await card.addStyleTag({ content: CARD });
await card.evaluate(async (me) => {
  const box = document.createElement('div');
  box.className = 'card-me';
  const photo = Object.assign(new Image(), { src: me.photo });
  const words = document.createElement('p');
  words.append(Object.assign(document.createElement('b'), { textContent: me.name }), Object.assign(document.createElement('span'), { textContent: me.role }));
  box.append(photo, words);
  document.querySelector('.hero-copy')!.prepend(box);
  await photo.decode();
}, site);
await card.locator('.stage canvas.is-live').waitFor();
await card.waitForTimeout(1500);
await card.screenshot({ path: app('opengraph-image.jpg'), type: 'jpeg', quality: 86 });

const svg = readFileSync(app('icon.svg'), 'utf8');
async function icon(size: number, source = svg): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body { margin: 0 } svg { display: block; width: ${size}px; height: ${size}px }</style>${source}`);
  const png = await page.screenshot({ omitBackground: true });
  await page.close();
  return png;
}

/** An .ico file is a table of contents with the PNGs after it. */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const table = Buffer.alloc(6 + 16 * images.length);
  table.writeUInt16LE(1, 2);
  table.writeUInt16LE(images.length, 4);
  let offset = table.length;
  images.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    table.writeUInt8(size, at);
    table.writeUInt8(size, at + 1);
    table.writeUInt16LE(1, at + 4);
    table.writeUInt16LE(32, at + 6);
    table.writeUInt32LE(png.length, at + 8);
    table.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([table, ...images.map((x) => x.png)]);
}

writeFileSync(app('apple-icon.png'), await icon(180, svg.replace(' rx="15"', ''))); // iOS rounds the corners itself
writeFileSync(app('icon.png'), await icon(96));
writeFileSync(app('favicon.ico'), ico(await Promise.all([32, 48].map(async (size) => ({ size, png: await icon(size) })))));

await browser.close();
console.log('wrote opengraph-image.jpg, apple-icon.png, icon.png and favicon.ico to src/app/');
