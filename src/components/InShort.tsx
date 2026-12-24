import { facts, site } from '../content';
import { Arrow } from './ui';

export function InShort() {
  return (
    <section className="short" data-pose="short" aria-label="In short">
      <div className="facts lit">
        <figure>
          <img src={site.photo} width={1280} height={960} alt={site.photoAlt} loading="lazy" decoding="async" />
          <figcaption>{site.photoNote}</figcaption>
        </figure>
        <ul>
          {facts.map((f) => (
            <li key={f.title}>
              <a className="fact" href={f.href} data-hi={f.lights}>
                <strong>
                  <span>{f.title}</span>
                </strong>
                <span>{f.text}</span>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
