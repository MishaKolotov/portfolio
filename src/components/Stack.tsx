import { stack, stackIntro } from '../content';
import type { Skill } from '../content.types';
import { More } from './ui';

function Chip({ skill }: { skill: Skill }) {
  if (!skill.href) return <span className="chip">{skill.name}</span>;
  return (
    <a className="chip" href={skill.href} data-at={skill.at}>
      {skill.name}
    </a>
  );
}

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title">
      <div className="head">
        <h2 id="stack-title">Skills and stack</h2>
        <p>{stackIntro}</p>
      </div>
      <div className="skills">
        {stack.map((g) => (
          <div key={g.name}>
            <h3>{g.name}</h3>
            <div className="right">
              <ul className="chips">
                {g.main.map((s) => (
                  <li key={s.name}>
                    <Chip skill={s} />
                  </li>
                ))}
              </ul>
              {g.note ? <p className="note">{g.note}</p> : null}
              {g.more ? (
                <More
                  label={
                    <>
                      {g.more.length} more<span className="vh"> {g.name} skills</span>
                    </>
                  }
                >
                  <ul className="chips">
                    {g.more.map((name) => (
                      <li key={name}>
                        <Chip skill={{ name }} />
                      </li>
                    ))}
                  </ul>
                </More>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
