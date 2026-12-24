import type { CSSProperties } from 'react';
import { agents } from '../content';

export function Agents() {
  const last = agents.steps.length - 1;
  return (
    <section className="agents">
      <div className="head">
        <h2>{agents.title}</h2>
        <p>{agents.text}</p>
      </div>

      <h3 className="sub">{agents.flowTitle}</h3>
      <ol className="flow">
        {agents.steps.map((s, i) => (
          <li key={s.name} style={{ '--i': i / last } as CSSProperties}>
            <h4>{s.name}</h4>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <ul className="loops">
        {agents.loops.map((l) => (
          <li key={l.unit}>
            <b>{l.n}</b>
            <p>
              <strong>{l.unit}.</strong> {l.text}
            </p>
          </li>
        ))}
      </ul>

      <h3 className="sub">
        {agents.storesTitle} <small>{agents.storesNote}</small>
      </h3>
      <ul className="stores">
        {agents.stores.map((s) => (
          <li key={s.name}>
            <h4>{s.name}</h4>
            <p className="n">
              <b>{s.n}</b> {s.unit}
            </p>
            <p>{s.text}</p>
          </li>
        ))}
      </ul>

      <h3 className="sub">{agents.guardsTitle}</h3>
      <ul className="guards">
        {agents.guards.map((g) => (
          <li key={g.title}>
            <h4>{g.title}</h4>
            <p>{g.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
