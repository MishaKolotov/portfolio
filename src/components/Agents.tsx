import { agents } from '../content';

export function Agents() {
  return (
    <section className="agents">
      <div className="head">
        <h2>{agents.title}</h2>
        <p>{agents.text}</p>
      </div>
      <ol className="rules">
        {agents.rules.map((r) => (
          <li key={r.title}>
            <h3>{r.title}</h3>
            <p>{r.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
