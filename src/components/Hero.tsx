import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMedia';
import { hasSeenIntro } from '../lib/storage';
import { siteImages } from '../content';
import { Picture } from './Picture';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Ligne révélée par masque (translateY dans un conteneur overflow-hidden). */
function MaskLine({ children, delay, className = '' }: { children: React.ReactNode; delay: number; className?: string }) {
  return (
    <span className={`-mt-[0.1em] block overflow-hidden pt-[0.16em] pb-[0.02em] ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '110%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const { t } = useLocale();
  const h = t.copy.hero;
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  // Si l'intro iris joue, on attend qu'elle s'ouvre avant de révéler le texte.
  const [base] = useState(() => (hasSeenIntro() || reduced ? 0.15 : 1.25));

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, fine && !reduced ? 120 : 0]);
  const greetingY = useTransform(scrollYProgress, [0, 1], [0, fine && !reduced ? -60 : 0]);
  const cutout = siteImages.portrait?.cutout ?? false;

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="gutter relative mx-auto flex max-w-[1440px] flex-col pt-24 pb-14 md:block md:h-[100svh] md:max-h-[1100px] md:min-h-[740px] md:pt-0 md:pb-0">
        {/* Halo ambre */}
        <div
          aria-hidden="true"
          className="hero-halo pointer-events-none absolute top-[6%] left-1/2 aspect-square w-[130vw] -translate-x-1/2 md:top-[8%] md:w-[min(92vh,980px)]"
        />

        {/* Badge disponibilité */}
        <motion.p
          className="relative z-30 order-1 mb-6 inline-flex items-center gap-3 self-start rounded-full border border-line bg-ink-2/70 px-4 py-2 text-sm text-paper/90 backdrop-blur md:absolute md:top-[52%] md:left-[clamp(1rem,4vw,3.5rem)] md:mb-0"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: base + 0.6 }}
        >
          <span aria-hidden="true" className="pulse-dot inline-block h-2 w-2 rounded-full bg-amber" />
          {h.status}
        </motion.p>

        {/* « Bonjour, » */}
        <motion.p
          aria-hidden="true"
          style={{ y: greetingY }}
          className="serif-italic pointer-events-none relative z-20 order-2 text-center text-[clamp(5.2rem,24vw,9rem)] leading-[0.9] text-paper md:absolute md:inset-x-0 md:top-[11%] md:text-[clamp(7rem,15vw,15.5rem)]"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: EASE, delay: base }}
        >
          {h.greeting}
        </motion.p>

        {/* Portrait */}
        <motion.div
          style={{ y: portraitY }}
          className="relative z-10 order-3 mx-auto -mt-[14vw] aspect-[2705/4607] w-[min(78vw,400px)] md:absolute md:bottom-0 md:left-1/2 md:mt-0 md:h-[86%] md:w-auto md:-translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: base * 0.6 }}
        >
          <Picture
            image={{ key: 'portrait', expected: 'portrait.webp', alt: h.portraitAlt }}
            dir="/images"
            sizes="(min-width: 768px) 40vw, 78vw"
            priority
            className="block h-full w-full"
            imgClassName={`h-full w-full object-cover ${cutout ? 'portrait-cutout' : 'portrait-blend'}`}
          />
        </motion.div>

        {/* Nom (h1) */}
        <h1
          id="hero-title"
          className="display relative z-30 order-4 -mt-10 text-[clamp(3.6rem,17vw,6rem)] text-paper md:absolute md:bottom-[7%] md:left-[clamp(1rem,4vw,3.5rem)] md:mt-0 md:text-[clamp(4.5rem,9.4vw,10rem)]"
        >
          <MaskLine delay={base + 0.15}>{h.iAm}</MaskLine>
          <MaskLine delay={base + 0.28}>
            {h.name[0]} {h.name[1]}
          </MaskLine>
        </h1>

        {/* Sous-titre */}
        <motion.p
          className="relative z-30 order-6 mt-6 max-w-[18rem] text-sm leading-relaxed text-paper/75 md:absolute md:top-[46%] md:right-[clamp(1rem,4vw,3.5rem)] md:mt-0 md:text-right"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: base + 0.7 }}
        >
          {h.subtitle.map((line, i) => (
            <span key={line} className={`block ${i === 0 ? 'text-paper' : ''}`}>
              {line}
            </span>
          ))}
        </motion.p>

        {/* Rôle */}
        <p className="display relative z-30 order-5 mt-3 text-[clamp(1.9rem,8.4vw,3rem)] text-amber md:absolute md:right-[clamp(1rem,4vw,3.5rem)] md:bottom-[7%] md:mt-0 md:text-right md:text-[clamp(2.2rem,4.4vw,4.75rem)] md:text-paper">
          {h.role.map((line, i) => (
            <MaskLine key={line} delay={base + 0.35 + i * 0.1}>
              {line}
            </MaskLine>
          ))}
        </p>
      </div>
    </section>
  );
}
