import { projects, projectsIntro, smallProjects } from '../content';
import type { Project, SmallProject } from '../content.types';
import { PICTURES } from './art';
import { GigaWork } from './GigaWork';
import { A, Arrow, BigLink, Dots, More, Tags } from './ui';

function Card({ project: p }: { project: Project }) {
  const Picture = PICTURES[p.id];
  return (
    <article id={p.id} className={`card lit w${p.width}`}>
      <div className="shot">
        <Picture />
      </div>
      <div className="col">
        <p className={p.wip ? 'state wip' : 'state'}>{p.state}</p>
        <h3>
          <BigLink to={p.name} />
        </h3>
        <p>{p.text}</p>
        <Dots items={p.bullets} />
        {p.more ? (
          <More label={p.moreLabel}>
            <Dots items={p.more} />
          </More>
        ) : null}
        {p.note ? <p className="note">{p.note}</p> : null}
        <Tags items={p.tags} />
        <A to={p.go} className="go">
          <span className="lnk">{p.go.label}</span>
          <Arrow />
        </A>
      </div>
    </article>
  );
}

function Row({ project: p }: { project: SmallProject }) {
  if (!p.href) {
    return (
      <div className="row">
        <strong>{p.name}</strong>
        <span>{p.text}</span>
        <em>{p.state}</em>
      </div>
    );
  }
  return (
    <A to={{ href: p.href, newTab: true }} className="row">
      <strong>{p.name}</strong> <span>{p.text}</span>{' '}
      <em>
        {p.state}
        <Arrow />
      </em>
    </A>
  );
}

export function Projects() {
  return (
    <section className="work" id="projects" aria-labelledby="projects-title">
      <div className="head">
        <h2 id="projects-title">Projects</h2>
        <p>{projectsIntro}</p>
      </div>
      <GigaWork />
      <div className="bento">
        {projects.map((p) => (
          <Card key={p.id} project={p} />
        ))}
      </div>
      <div className="rest">
        <h3>More projects</h3>
        <div className="rows">
          <div className="beam" aria-hidden="true" />
          <ul>
            {smallProjects.map((p) => (
              <li key={p.name}>
                <Row project={p} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
