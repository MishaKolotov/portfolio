// Tells Bing, Yandex and the other IndexNow search engines that the page has changed. Google does not take part.
// Run it after a deploy that changed the words: npm run indexnow. The key is public by design: it is a file on the
// site (public/<key>.txt), and that is how a search engine knows the request comes from the owner.
import { readdirSync } from 'node:fs';
import { SITE_URL } from '../src/lib/site-url.ts';

const key = readdirSync(new URL('../public/', import.meta.url)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, 32);
if (!key) throw new Error('no key file in public/');

const keyLocation = `${SITE_URL}/${key}.txt`;
const live = await fetch(keyLocation);
if (!live.ok || (await live.text()).trim() !== key) throw new Error(`the key is not live yet at ${keyLocation}, deploy first`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE_URL).host, key, keyLocation, urlList: [`${SITE_URL}/`] }),
});
console.log(`IndexNow answered ${res.status} ${res.statusText}`, await res.text());
process.exit(res.ok ? 0 : 1);
