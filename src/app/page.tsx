import { About } from '../components/About';
import { Agents } from '../components/Agents';
import { Contact } from '../components/Contact';
import { Experience } from '../components/Experience';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { InShort } from '../components/InShort';
import { PageEffects } from '../components/PageEffects';
import { Projects } from '../components/Projects';
import { Stack } from '../components/Stack';
import { coilSpans } from '../lib/coil-spans';

export default function Home() {
  return (
    <div className="page">
      <Header />
      <main id="main">
        <div className="flight">
          <div className="stage" aria-hidden="true">
            <canvas />
          </div>
          <Hero />
          <InShort />
          <Experience />
        </div>
        <Projects />
        <div className="day">
          <Stack />
          <Agents />
          <About />
        </div>
        <Contact />
      </main>
      <Footer />
      <PageEffects spans={coilSpans()} />
    </div>
  );
}
