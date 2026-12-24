import { contact, EMAIL, links } from '../content';
import type { Link } from '../content.types';
import { CopyButton } from './CopyButton';
import { A, Arrow } from './ui';

function Way({ to, kind, value, wide }: { to: Link; kind: string; value: string; wide?: boolean }) {
  return (
    <A to={to} className={`way lit ${wide ? 'x6' : 'x4'}`}>
      <span className="t">
        {kind}
        <Arrow />
      </span>{' '}
      <strong>{value}</strong>
    </A>
  );
}

export function Contact() {
  return (
    <section className="end" id="contact">
      <div className="ring">
        <canvas aria-hidden="true" />
        <div className="ring-in">
          <h2>{contact.title}</h2>
          <p>{contact.text}</p>
          <A to={links.call} className="btn sun">
            {links.call.label}
            <Arrow />
          </A>
        </div>
      </div>
      <div className="ways">
        <div className="way lit x6">
          <span className="t">
            E-mail
            <CopyButton text={EMAIL} />
          </span>
          <a className="big mail" href={links.mail.href}>
            <span>{EMAIL}</span>
          </a>
        </div>
        <Way to={links.cv} kind="PDF" value={links.cv.label} wide />
        {[links.linkedin, links.github, links.telegram].map((p) => (
          <Way key={p.href} to={p} kind={p.label} value={p.handle} />
        ))}
      </div>
    </section>
  );
}
