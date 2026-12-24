import { about, links } from '../content';
import { A } from './ui';

/** `{studio}` in the text becomes the link to the studio site. */
function Paragraph({ text }: { text: string }) {
  const [before, after] = text.split('{studio}');
  if (after === undefined) return <p>{text}</p>;
  return (
    <p>
      {before}
      <A to={links.studio} className="lnk">
        {links.studio.label}
      </A>
      {after}
    </p>
  );
}

export function About() {
  return (
    <section className="me">
      <div className="head">
        <h2>{about.title}</h2>
        <div className="story">
          {about.story.map((t) => (
            <Paragraph key={t} text={t} />
          ))}
        </div>
      </div>
      <dl className="cells">
        {about.cells.map((c) => (
          <div key={c.term}>
            <dt>{c.term}</dt>
            <dd>{c.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
