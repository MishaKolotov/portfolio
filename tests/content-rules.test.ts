import { describe, expect, it } from 'vitest';
import * as content from '../src/content';
import { about, experience, facts, gigawork, links, nav, projects, site, smallProjects, stack } from '../src/content';
import type { Link } from '../src/content.types';
import { findBanned } from './helpers/banned';
import { hasPhoneShape } from './helpers/phone';

const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const linksIn = (v: unknown): Pick<Link, 'href' | 'newTab'>[] => {
  if (Array.isArray(v)) return v.flatMap(linksIn);
  if (!v || typeof v !== 'object') return [];
  const own = 'href' in v && typeof v.href === 'string' ? [v as Link] : [];
  return [...own, ...Object.values(v).flatMap(linksIn)];
};

const all = strings(content);
const everything = all.join('\n');
const role = (id: string) => experience.find((r) => r.id === id)!;
const project = (id: string) => projects.find((p) => p.id === id)!;
const group = (name: string) => stack.find((g) => g.name === name)!;
const skills = stack.flatMap((g) => [...g.main.map((s) => s.name), ...(g.more ?? [])]);

describe('what the page says about me', () => {
  it('full-stack comes first: in the title, the role, the short list and the stack', () => {
    expect(site.role).toBe('Senior Full-Stack AI Engineer');
    expect(site.title).toMatch(/^Mikhail Kolatau/);
    expect(facts.map((f) => f.title)).toEqual(['My own AI product', 'Full-stack at work', 'OpenAI AI Lab', '10 years']);
    expect(stack.map((g) => g.name)).toEqual(['Backend and data', 'AI / LLM', 'Architecture and delivery', 'Frontend', 'Testing']);
  });
  it('the title and the description fit a search result', () => {
    expect(site.title.length).toBeLessThanOrEqual(60);
    expect(site.description.length).toBeLessThanOrEqual(160);
    for (const word of ['full-stack', 'AI', 'Warsaw', 'Node.js', 'Postgres']) expect(site.description).toContain(word);
  });
  it('available now: no notice period, no job shown as current', () => {
    expect(site.open.join(' ')).toContain('can start right away');
    for (const r of experience) expect(r.dates ?? '', r.id).not.toMatch(/now|present/i);
  });
  it('work rights are stated as they are: Poland, B2B, no sponsorship', () => {
    for (const text of [site.terms, strings(about.cells).join(' ')]) {
      expect(text).toContain('Authorised to work in Poland');
      expect(text).toContain('B2B');
      expect(text).toContain('no sponsorship needed');
    }
  });
  it('the lead is about building things, not about a bot that is still looking for a job', () => {
    expect(site.lead).not.toMatch(/job.search|finds? jobs/i);
  });
  it('nothing private: no banned words, no phone number', () => {
    expect(findBanned(JSON.stringify(content))).toBe(false);
    for (const s of all) expect(hasPhoneShape(s), s).toBe(false);
  });
  it('plain punctuation: no dashes', () => {
    for (const s of all) expect(s).not.toMatch(/[–—]| - /);
  });
});

describe('experience and stack, only what really happened', () => {
  it('OpenAI is a finished contract', () => {
    const r = role('openai');
    expect([r.from, r.to]).toEqual(['2026-08', '2026-10']);
    expect(r.note).toContain('Contract through Digis');
  });
  it('Oreamnos is never "in production", the backend is merged to staging', () => {
    const texts = strings(role('oreamnos'));
    expect(texts.join('\n')).not.toMatch(/in production/i);
    expect(texts.some((s) => s.includes('the backend') && s.includes('merged to staging'))).toBe(true);
    expect(texts.join('\n')).toContain('part of the backend');
  });
  it('the stack says where the backend comes from', () => {
    expect(group('Backend and data').note).toContain('Node.js and Postgres run in production in my own products');
    expect(group('Backend and data').note).toContain('Spring Boot (merged to staging) and PHP');
  });
  it('Python and RAG are from my own projects, and it shows', () => {
    const at = (name: string) => stack.flatMap((g) => g.main).find((s) => s.name === name)?.at;
    expect(at('Python')).toBe('GigaMixer, Bandcogs');
    expect(at('RAG')).toBe('the first version of Bandcogs');
    for (const r of experience) expect(strings(r).join('\n'), r.id).not.toMatch(/\bRAG\b|Python/);
  });
  it('no skill I did not use at work or in a product', () => {
    expect(skills.join('\n')).not.toMatch(/Bedrock|Vertex|NestJS|Prisma|AWS|Azure|Kubernetes|LangChain|Express|MSW/);
  });
  it('unfinished and study projects say so', () => {
    expect(project('bandcogs').state).toContain('no users yet');
    expect(project('split-brain').note).toContain('not production experience');
    expect(project('split-brain').note).toContain('in Russian');
    expect(strings(project('bandcamp-daily')).join(' ')).toContain('the number is optimistic');
    expect(gigawork.scorer.text).toContain('a bit optimistic');
  });
});

describe('numbers and links hold together', () => {
  it('the scorer: old < shipped < total', () => {
    const { total, shipped, old } = gigawork.scorer;
    expect(old.passes).toBeLessThan(shipped.passes);
    expect(shipped.passes).toBeLessThan(total);
    expect(gigawork.scorer.text).toContain(String(shipped.passes));
    expect(gigawork.scorer.text).toContain(String(old.passes));
  });
  it('the waste bar: text and label come from the same numbers', () => {
    const { part, whole, text, label } = gigawork.waste;
    const en = (n: number) => n.toLocaleString('en');
    for (const s of [text, label]) expect(s).toContain(`${en(part)} of ${en(whole)}`);
    expect(label).toContain(`${Math.round((100 * part) / whole)} percent`);
  });
  it('links inside the page point at something that exists', () => {
    const ids = new Set(['#experience', '#projects', '#stack', '#contact', `#${gigawork.id}`, ...[...experience, ...projects].map((x) => `#${x.id}`)]);
    const inside = [...nav, ...facts, ...stack.flatMap((g) => g.main)].flatMap((l) => (l.href ? [l.href] : []));
    expect(inside.length).toBeGreaterThan(20);
    for (const href of inside) expect(ids, href).toContain(href);
  });
  it('other sites open in a new tab over https', () => {
    const found = linksIn(content);
    expect(found.length).toBeGreaterThan(40);
    for (const l of found) {
      if (l.newTab) expect(l.href).toMatch(/^(https:\/\/|\/[\w.]+\.pdf$)/);
      else expect(l.href).toMatch(/^(#|mailto:|https:\/\/)/);
    }
    for (const p of smallProjects) if (p.href) expect(p.href).toMatch(/^https:\/\//);
  });
  it('nothing is missing', () => {
    expect(experience).toHaveLength(7);
    expect(projects).toHaveLength(5);
    expect(smallProjects).toHaveLength(7);
    expect(Object.keys(links)).toHaveLength(7);
  });
});
