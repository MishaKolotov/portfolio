import { experience, experienceIntro } from '../content';
import type { Role } from '../content.types';
import { formatSpan } from '../lib/months';
import { A, BigLink, Dots, More, Tags } from './ui';

function Job({ role }: { role: Role }) {
  const { org, product } = role;
  return (
    <article className="job" id={role.id} data-pose={role.id}>
      <div className="job-in">
        <h3>{typeof org === 'string' ? org : <BigLink to={org} />}</h3>
        <p className="role">
          <b>{role.title}</b> {role.dates ?? formatSpan(role.from, role.to)}. {role.note}
          {product ? (
            <>
              The product:{' '}
              <A to={product} className="lnk">
                {product.label}
              </A>
            </>
          ) : null}
        </p>
        <p className="say">{role.say}</p>
        {role.bullets ? <Dots items={role.bullets} /> : null}
        {role.more ? (
          <More label={role.moreLabel}>
            <Dots items={role.more} />
          </More>
        ) : null}
        <Tags items={role.tags} />
      </div>
    </article>
  );
}

export function Experience() {
  return (
    <section className="exp" id="experience" aria-labelledby="exp-title">
      <div className="exp-head">
        <h2 id="exp-title">Experience</h2>
        <p>{experienceIntro}</p>
      </div>
      {experience.map((r) => (
        <Job key={r.id} role={r} />
      ))}
    </section>
  );
}
