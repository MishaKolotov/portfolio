import type { ComponentProps, ReactNode } from 'react';
import type { Link, Profile } from '../content.types';

/** The small arrow next to links. */
export function Arrow() {
  return (
    <svg className="ar" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.2 11.8 11.8 4.2M5.6 4.2h6.2v6.2" />
    </svg>
  );
}

type LinkTo = { to: Pick<Link, 'href' | 'newTab'> & Partial<Pick<Profile, 'handle'>> } & Omit<ComponentProps<'a'>, 'href'>;

/** A link from content. The ones that open in a new tab say so to screen readers, my profiles say rel="me" to machines. */
export function A({ to, children, ...rest }: LinkTo) {
  if (!to.newTab) {
    return (
      <a href={to.href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <a href={to.href} target="_blank" rel={to.handle ? 'me noopener' : 'noopener'} {...rest}>
      {children}
      <span className="vh"> (opens in new tab)</span>
    </a>
  );
}

/** The big name of a company or a project: light passes through the letters. */
export function BigLink({ to }: { to: Link }) {
  return (
    <A to={to} className="big">
      <span>{to.label}</span>
      <Arrow />
    </A>
  );
}

export function Dots({ items }: { items: readonly string[] }) {
  return (
    <ul className="dots">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function Tags({ items }: { items: readonly string[] }) {
  return (
    <ul className="tags">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function More({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <details className="more">
      <summary>{label}</summary>
      {children}
    </details>
  );
}
