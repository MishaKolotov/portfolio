import { EMAIL, gigawork, links, projects, site, UPDATED } from '../content';
import { SITE_URL } from './site-url';

const id = (name: string): string => `${SITE_URL}/#${name}`;

/** schema.org wants a moment here, not a bare day: Google warns without a time and a zone. */
const moment = (day: string): string => `${day}T00:00:00Z`;

/** What search engines and language models read about me: the site, this page, the person and my projects as one graph. */
export function siteJsonLd(): object {
  const person = {
    '@type': 'Person',
    '@id': id('person'),
    name: site.name,
    givenName: 'Mikhail',
    familyName: 'Kolatau',
    alternateName: site.otherNames,
    jobTitle: site.role,
    description: site.lead,
    url: SITE_URL,
    image: `${SITE_URL}${site.photo}`,
    email: EMAIL,
    address: { '@type': 'PostalAddress', addressLocality: 'Warsaw', addressCountry: 'PL' },
    knowsLanguage: ['en', 'ru', 'pl'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Belarusian State University of Informatics and Radioelectronics', alternateName: 'BSUIR' },
    knowsAbout: [
      'Full-stack development', 'Backend development', 'Node.js', 'TypeScript', 'PostgreSQL', 'Python', 'Spring Boot',
      'Large language models', 'LLM evaluation', 'AI agents', 'Retrieval-augmented generation', 'React', 'Next.js', 'Angular',
    ],
    sameAs: [links.linkedin.href, links.github.href, links.telegram.href],
  };
  const works = [
    { anchor: gigawork.id, name: gigawork.name.label, description: gigawork.say, url: gigawork.go.href, tags: gigawork.tags },
    ...projects.map((p) => ({ anchor: p.id, name: p.name.label, description: p.text, url: p.go.href, tags: p.tags })),
  ].map((w) => ({
    '@type': 'CreativeWork',
    '@id': id(w.anchor),
    name: w.name,
    description: w.description,
    url: w.url,
    keywords: w.tags.join(', '),
    creator: { '@id': id('person') },
  }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': id('website'), name: site.name, alternateName: new URL(SITE_URL).host, url: SITE_URL, inLanguage: 'en' },
      {
        '@type': 'ProfilePage',
        '@id': id('page'),
        url: SITE_URL,
        name: site.title,
        description: site.description,
        inLanguage: 'en',
        dateCreated: moment('2026-11-16'),
        dateModified: moment(UPDATED),
        isPartOf: { '@id': id('website') },
        mainEntity: person,
      },
      ...works,
    ],
  };
}
