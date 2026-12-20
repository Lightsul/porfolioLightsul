import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Hero } from '../components/Hero';
import { Vision } from '../components/Vision';
import { Projects } from '../components/Projects';
import { Experience } from '../components/Experience';
import { TerminalToViewfinder } from '../components/TerminalToViewfinder';
import { Gallery } from '../components/Gallery';
import { scrollToId, useLenis } from '../lib/smooth-scroll';

export default function Home() {
  const { hash } = useLocation();
  const lenis = useLenis();

  // Arrivée depuis une autre page avec une ancre (/#projets…)
  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const timer = window.setTimeout(() => scrollToId(lenis, id), 60);
    return () => window.clearTimeout(timer);
  }, [hash, lenis]);

  return (
    <>
      <Hero />
      <Vision />
      <Projects />
      <Experience />
      <section id="photo" aria-labelledby="photo-title">
        <TerminalToViewfinder />
        <Gallery />
      </section>
    </>
  );
}
