import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import nextConfig from '../next.config';
import robots from '../src/app/robots';
import sitemap from '../src/app/sitemap';
import { EMAIL, gigawork, links, projects, site, UPDATED } from '../src/content';
import { siteJsonLd } from '../src/lib/jsonld';
import { buildLlmsTxt } from '../src/lib/llms';
import { SITE_URL } from '../src/lib/site-url';
import { findBanned } from './helpers/banned';

type Node = Record<string, unknown> & { '@type': string; '@id': string };

afterEach(() => vi.unstubAllEnvs());

describe('one address', () => {
  it('is an https origin without a slash at the end', () => {
    expect(new URL(SITE_URL).origin).toBe(SITE_URL);
    expect(SITE_URL).toMatch(/^https:/);
  });
  it('in production every vercel.app address leads to it, the real one does not', async () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const [rule, ...others] = await nextConfig.redirects!();
    expect(others).toEqual([]);
    expect(rule).toMatchObject({ source: '/:path*', destination: `${SITE_URL}/:path*`, permanent: true });
    const host = new RegExp(`^${rule.has![0].value}$`);
    expect('some-copy.vercel.app').toMatch(host);
    expect(new URL(SITE_URL).host).not.toMatch(host);
    expect('localhost').not.toMatch(host);
  });
  it('previews and local builds stay where they are', async () => {
    for (const env of ['preview', '']) {
      vi.stubEnv('VERCEL_ENV', env);
      expect(await nextConfig.redirects!()).toEqual([]);
    }
  });
});

describe('JSON-LD', () => {
  const ld = siteJsonLd() as { '@context': string; '@graph': Node[] };
  const one = (type: string) => {
    const found = ld['@graph'].filter((n) => n['@type'] === type);
    expect(found, type).toHaveLength(1);
    return found[0];
  };
  const person = one('ProfilePage').mainEntity as Node;

  it('is a profile page of one person on one site', () => {
    expect(ld['@context']).toBe('https://schema.org');
    expect(one('WebSite')).toMatchObject({ name: site.name, url: SITE_URL });
    expect(one('ProfilePage')).toMatchObject({ url: SITE_URL, dateModified: `${UPDATED}T00:00:00Z` });
    expect(person).toMatchObject({
      '@type': 'Person',
      name: site.name,
      jobTitle: site.role,
      email: EMAIL,
      url: SITE_URL,
      image: `${SITE_URL}${site.photo}`,
      address: { addressLocality: 'Warsaw', addressCountry: 'PL' },
      sameAs: [links.linkedin.href, links.github.href, links.telegram.href],
    });
    expect(`${person.givenName} ${person.familyName}`).toBe(site.name);
  });
  it('gives every date a time and a zone, Google warns about a bare day', () => {
    const page = one('ProfilePage');
    for (const key of ['dateCreated', 'dateModified']) expect(page[key], key).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  });
  it('lists my projects, each one made by me', () => {
    const works = ld['@graph'].filter((n) => n['@type'] === 'CreativeWork');
    expect(works.map((w) => w.name)).toEqual([gigawork.name.label, ...projects.map((p) => p.name.label)]);
    for (const w of works) expect(w.creator).toEqual({ '@id': person['@id'] });
  });
  it('every reference inside the graph points at something', () => {
    const ids = [person, ...ld['@graph']].map((n) => n['@id']);
    expect(new Set(ids).size).toBe(ids.length);
    const refs = [...JSON.stringify(ld).matchAll(/\{"@id":"([^"]+)"\}/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThan(5);
    for (const r of refs) expect(ids).toContain(r);
  });
  it('has no forbidden words', () => {
    expect(findBanned(JSON.stringify(ld))).toBe(false);
  });
});

describe('robots and sitemap', () => {
  it('nobody is turned away, search and AI bots are named', () => {
    const { rules, sitemap: map } = robots();
    const text = JSON.stringify(rules);
    for (const bot of ['"*"', 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot']) expect(text).toContain(bot);
    expect(text).not.toMatch(/disallow/i);
    expect(map).toBe(`${SITE_URL}/sitemap.xml`);
  });
  it('one page with a real date and the photo', () => {
    expect(sitemap()).toEqual([{ url: SITE_URL, lastModified: UPDATED, images: [`${SITE_URL}${site.photo}`] }]);
    expect(UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(UPDATED).getTime()).toBeLessThanOrEqual(Date.now());
  });
});

describe('llms.txt', () => {
  it('matches the committed public/llms.txt', () => {
    expect(readFileSync('public/llms.txt', 'utf8')).toBe(buildLlmsTxt());
  });
  it('has no forbidden words and carries "More" text', () => {
    const t = buildLlmsTxt();
    expect(findBanned(t)).toBe(false);
    expect(t).toContain('five Claude Code skills');
    expect(t).toContain(site.headline[0]);
    expect(t).toContain(SITE_URL);
  });
  it('writes every address as a markdown link, a bare one is not a link to a crawler', () => {
    const t = buildLlmsTxt();
    const bare = [...t.matchAll(/https?:\/\/[^\s)]+/g)].filter((m) => t.slice(m.index - 2, m.index) !== '](');
    expect(bare.map((m) => m[0])).toEqual([]);
    for (const l of [links.call, links.linkedin, links.github, links.telegram, gigawork.go, ...projects.map((p) => p.go)]) expect(t).toContain(`](${l.href})`);
  });
});
