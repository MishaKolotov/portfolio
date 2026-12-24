import { links, nav, site } from '../content';
import { A } from './ui';

/** The coil seen from its opening: eleven months of the year, and the empty pane on top. */
const PANES = ['#ff6a2b', '#ff843d', '#ff9e4e', '#ffb668', '#ffca8f', '#ffdfb6', '#ede2cf', '#cad3db', '#a6c5e7', '#83b6f3', '#5fa8ff'];

function Mark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="16.2" y="1.6" width="7.6" height="4.8" rx="1.4" fill="none" stroke="#ffd9a8" strokeWidth="1.2" strokeDasharray="2 1.4" />
      {PANES.map((fill, i) => (
        <rect key={fill} x="16" y="1.4" width="8" height="5.2" rx="1.5" fill={fill} transform={`rotate(${(i + 1) * 30} 20 20)`} />
      ))}
    </svg>
  );
}

export function Header() {
  return (
    <header className="bar">
      <a className="brand" href="#top">
        <Mark />
        {site.name}
      </a>
      <nav className="menu" aria-label="Sections">
        {nav.map((n) => (
          <a key={n.href} href={n.href} data-sec={n.href.slice(1)}>
            {n.label}
          </a>
        ))}
        <span className="trace" aria-hidden="true" />
        <A to={links.call} className="btn sun">
          Book a call
        </A>
      </nav>
    </header>
  );
}
