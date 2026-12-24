# mikhailkolatau.eu

Portfolio of Mikhail Kolatau, Senior Full-Stack AI Engineer: <https://mikhailkolatau.eu>. One static page on Next.js 16
and React 19, no UI library.

The coil on the first screen is raw WebGL2, no Three.js. One turn is a year, one pane is a month, 2016 to now, and the
dashed pane is the next role. It flies along with the scroll and lights up the months of the job on screen.

## Where things are

- `src/content.ts` holds the words, numbers and links about me. Button labels and section headings are in the components.
  Change `UPDATED` there when the words change: the sitemap and the markup for search engines print it.
- `src/lib/coil.ts` draws the coil, `src/lib/scenes.ts` ties it to the page, `src/lib/page-effects.ts` has the small pointer and scroll effects.
- `src/components/art/` has the project pictures, plain SVG.
- `src/app/globals.css` is all the CSS.

The page reads the same without JavaScript, without WebGL and with reduced motion. The scene loads after the page does.

## Search engines and AI bots

- `src/lib/jsonld.ts` describes the site, the person and the projects in schema.org terms. A test checks that the page says the same.
- `public/llms.txt` is the whole page as plain text.
- `src/app/robots.ts` lets everyone in, search and AI bots are named one by one.
- `src/lib/site-url.ts` is the one address of the site. In production every `*.vercel.app` address redirects to it, see `next.config.ts`.
- `npm run indexnow` tells Bing, Yandex and the other IndexNow engines that the page has changed. Run it after a deploy that changed the words.

## Run

```bash
npm install
npm run dev
```

## Check

```bash
npm run check
```

Types, unit tests and Playwright on a production build, desktop and phone. The PDF check reads the file with `pdftotext`
(poppler), or with PDFKit on a Mac. `npm run check:links` asks every external link if it is still alive, it needs the network.

The unit tests also guard the content: no private data, no skill that was not used, project numbers that add up.

## Generated files

| Command | Writes | From |
| --- | --- | --- |
| `npm run build:llms` | `public/llms.txt` | `src/content.ts` |
| `npm run build:images` | link preview and icons in `src/app/` | the running site and `icon.svg` |
| `npm run build:cv` | `public/Mikhail_Kolatau_CV.pdf` | a CV outside this repo, `CV_SOURCE_DIR` in `.env.local` |

The output is committed. A test fails when `llms.txt` is behind the content.

## Deploy

Vercel, on every push to `main`.
