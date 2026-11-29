import { useEffect } from 'react';
import SceneGate from './canvas/SceneGate.jsx';
import Nav from './sections/Nav.jsx';
import Hero from './sections/Hero.jsx';
import Marquee from './sections/Marquee.jsx';
import About from './sections/About.jsx';
import Stack from './sections/Stack.jsx';
import Experience from './sections/Experience.jsx';
import Work from './sections/Work.jsx';
import Archive from './sections/Archive.jsx';
import Video from './sections/Video.jsx';
import Contact from './sections/Contact.jsx';
import Footer from './sections/Footer.jsx';
import { useLenis } from './lib/useLenis.js';
import { useScrollProgressDriver } from './lib/useScrollProgress.js';
import { ScrollTrigger } from './lib/motion.js';

export default function App() {
  useLenis();
  useScrollProgressDriver();

  useEffect(() => {
    // Reveals stay visible until JS is definitely in charge, so a failed
    // chunk leaves a readable page rather than a blank one.
    document.documentElement.classList.add('js-ready');

    // Start/end positions measured before the webfont resolves are wrong,
    // which is the usual cause of animations firing at the wrong place.
    const refresh = () => ScrollTrigger.refresh();
    Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 1200)),
    ]).then(refresh);

    window.addEventListener('load', refresh, { once: true });
    return () => window.removeEventListener('load', refresh);
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SceneGate />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Stack />
        <Experience />
        <Work />
        <Archive />
        <Video />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
