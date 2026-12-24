import type { CSSProperties } from 'react';
import { gigawork as g } from '../content';
import { Scorer } from './Scorer';
import { A, Arrow, BigLink, Dots, More, Tags } from './ui';

export function GigaWork() {
  const share = { '--share': `${((100 * g.waste.part) / g.waste.whole).toFixed(1)}%` } as CSSProperties;
  return (
    <article className="giga lit" id={g.id}>
      <div className="col">
        <p className="state">{g.state}</p>
        <h3>
          <BigLink to={g.name} />
        </h3>
        <p className="say">{g.say}</p>
        <p>{g.text}</p>
        <div className="waste">
          <div role="img" aria-label={g.waste.label} style={share} />
          <p>{g.waste.text}</p>
        </div>
        <More label={g.moreLabel}>
          <Dots items={g.more} />
        </More>
        <Tags items={g.tags} />
        <A to={g.go} className="btn glass">
          {g.go.label}
          <Arrow />
        </A>
      </div>
      <Scorer {...g.scorer} plus={g.plus} />
      <ol className="path" aria-label="The way of one posting through the system">
        {g.path.map((s) => (
          <li key={s.title}>
            <strong>{s.title}</strong>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
