import {
  about, agents, contact, experience, facts, gigawork, links, projects, projectsIntro, site, smallProjects, stack, UPDATED,
} from '../content';
import type { Link, Role } from '../content.types';
import { formatSpan } from './months';
import { SITE_URL } from './site-url';

const list = (items: readonly string[] = []): string[] => items.map((t) => `- ${t}`);
/** A bare address is not a link to a crawler, so every one is written the markdown way. */
const md = (label: string, href: string): string => `[${label}](${href})`;
const link = (l: Link): string => md(l.label, l.href);

function role(r: Role): string[] {
  const org = typeof r.org === 'string' ? r.org : r.org.label;
  return [
    `### ${org}${r.product ? ` (${r.product.label})` : ''} · ${r.title}`,
    [`${r.dates ?? formatSpan(r.from, r.to)}.`, r.note].filter(Boolean).join(' '),
    '',
    r.say,
    ...list(r.bullets),
    ...list(r.more),
    `Stack: ${r.tags.join(', ')}`,
    '',
  ];
}

/** The page as plain text, for language models: public/llms.txt. */
export function buildLlmsTxt(): string {
  return [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `The same words as on ${md(new URL(SITE_URL).host, SITE_URL)}, as plain text. Last changed on ${UPDATED}.`,
    '',
    `${site.role}. ${site.place}.`,
    '',
    site.headline.join(' '),
    '',
    site.lead,
    '',
    `${site.open.join(' ')}.`,
    site.terms,
    '',
    ...facts.map((f) => `- ${f.title}: ${f.text}`),
    '',
    '## Contact',
    '',
    `- ${md('Book a call', links.call.href)}`,
    `- E-mail: ${links.mail.label}`,
    ...[links.linkedin, links.github, links.telegram].map((l) => `- ${link(l)}`),
    `- ${md('CV', `${SITE_URL}${links.cv.href}`)}`,
    '',
    contact.text,
    '',
    '## Experience',
    '',
    ...experience.flatMap(role),
    '## Projects',
    '',
    projectsIntro,
    '',
    `### ${gigawork.name.label} · ${gigawork.state}`,
    gigawork.say,
    gigawork.text,
    `${gigawork.waste.text}.`,
    ...gigawork.path.map((s) => `- ${s.title}: ${s.text}`),
    ...list(gigawork.more),
    `- ${gigawork.scorer.text}`,
    `- ${gigawork.plus.figure} ${gigawork.plus.text}.`,
    `Stack: ${gigawork.tags.join(', ')}`,
    link(gigawork.go),
    '',
    ...projects.flatMap((p) => [
      `### ${p.name.label} · ${p.state}`,
      p.text,
      ...list(p.bullets),
      ...list(p.more),
      ...(p.note ? [p.note] : []),
      `Stack: ${p.tags.join(', ')}`,
      link(p.go),
      '',
    ]),
    '### More projects',
    '',
    ...smallProjects.map((p) => `- ${p.href ? md(p.name, p.href) : p.name} (${p.state}): ${p.text}`),
    '',
    '## Skills and stack',
    '',
    ...stack.flatMap((g) => [`- ${g.name}: ${[...g.main.map((s) => s.name), ...(g.more ?? [])].join(', ')}`, ...(g.note ? [`  ${g.note}`] : [])]),
    '',
    `## ${agents.title}`,
    '',
    agents.text,
    '',
    ...agents.steps.map((s, i) => `${i + 1}. ${s.name}: ${s.text}`),
    '',
    ...agents.loops.map((l) => `- ${l.n} ${l.unit}. ${l.text}`),
    '',
    ...agents.stores.map((s) => `- ${s.name} (${s.n} ${s.unit}): ${s.text}`),
    '',
    ...agents.guards.map((g) => `- ${g.title}: ${g.text}`),
    '',
    `## ${about.title}`,
    '',
    ...about.story.map((t) => t.replace('{studio}', link(links.studio))),
    '',
    ...about.cells.map((c) => `- ${c.term}: ${c.text}`),
    '',
  ].join('\n').replaceAll('\u00a0', ' ');
}
