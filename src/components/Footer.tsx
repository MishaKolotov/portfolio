import { site } from '../content';

export function Footer() {
  return (
    <footer className="tail">
      <p>{site.place}</p>
      <p>{site.sources}</p>
    </footer>
  );
}
