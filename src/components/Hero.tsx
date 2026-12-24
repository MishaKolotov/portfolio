import { experience, links, site } from '../content';
import { CalmButton } from './CalmButton';
import { A, Arrow } from './ui';

export function Hero() {
  const clients = experience.filter((r) => typeof r.org !== 'string');
  return (
    <section className="hero" id="top" data-pose="hero">
      {/* Points at the empty pane of the coil. On a phone the line above the role does this job. */}
      <p className="open fly">
        <i />
        <span>
          {site.open[0]}
          <br />
          {site.open[1]}
        </span>
      </p>
      <div className="hero-copy">
        <div className="by">
          <img className="face" src={site.face} width={277} height={332} alt={`${site.name}, portrait`} />
          <div>
            {/* The heading says who this is. The line under it is the big one, but it is a slogan. */}
            <h1 className="who">
              <span>
                {site.name}
                <i className="vh">, </i>
              </span>
              {site.role}
            </h1>
            <p className="open flow">
              <i />
              {site.open.join(' ')}
            </p>
          </div>
        </div>
        <p className="headline">
          <span>{site.headline[0]}</span> <span>{site.headline[1]}</span> <span className="two">{site.headline[2]}</span>
        </p>
        <p className="lead">{site.lead}</p>
        <div className="cta">
          <A to={links.call} className="btn sun">
            {links.call.label}
            <Arrow />
          </A>
          <A to={links.cv} className="btn glass">
            {links.cv.label} (PDF)
          </A>
        </div>
        <nav className="with" aria-label="Worked with">
          <span>Worked with</span>
          {clients.map((r) => (
            <a key={r.id} className="lnk" href={`#${r.id}`} data-hi={r.id}>
              {typeof r.org === 'string' ? r.org : r.org.label}
            </a>
          ))}
        </nav>
      </div>
      <p className="foot-line">{site.terms}</p>
      <CalmButton />
    </section>
  );
}
