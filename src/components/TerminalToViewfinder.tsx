import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import { usePrefersReducedMotion } from '../hooks/useMedia';

/** Repères du viseur : coins, grille des tiers, point AF, ligne d'exposition. */
function ViewfinderMarks({ exposure, focused }: { exposure: string; focused: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* coins de cadrage */}
      {['top-4 left-4 border-t-2 border-l-2', 'top-4 right-4 border-t-2 border-r-2', 'bottom-12 left-4 border-b-2 border-l-2', 'bottom-12 right-4 border-b-2 border-r-2'].map((c) => (
        <span key={c} className={`absolute h-7 w-7 border-paper/80 md:h-10 md:w-10 ${c}`} />
      ))}
      {/* grille des tiers */}
      <span className="absolute inset-y-4 bottom-12 left-1/3 w-px bg-paper/15" />
      <span className="absolute inset-y-4 bottom-12 left-2/3 w-px bg-paper/15" />
      <span className="absolute inset-x-4 top-[calc((100%-4rem)/3+1rem)] h-px bg-paper/15" />
      <span className="absolute inset-x-4 top-[calc((100%-4rem)*2/3+1rem)] h-px bg-paper/15" />
      {/* point AF */}
      <span
        className={`absolute top-[calc(50%-1.5rem)] left-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 border-2 transition-colors duration-300 md:h-12 md:w-12 ${
          focused ? 'border-amber' : 'border-paper/70'
        }`}
      >
        <span className={`absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full ${focused ? 'bg-amber' : 'bg-paper/70'}`} />
      </span>
      {/* infos haut */}
      <span className="mono-label absolute top-5 left-14 text-paper/70 md:left-20">AF-C</span>
      <span className="mono-label absolute top-5 right-14 flex items-center gap-2 text-paper/70 md:right-20">
        <span className="h-1.5 w-1.5 rounded-full bg-ember" /> REC
      </span>
      {/* ligne d'exposition */}
      <span className="absolute inset-x-0 bottom-0 flex h-11 items-center justify-center border-t border-paper/10 bg-ink/60 font-mono text-[0.7rem] tracking-[0.18em] whitespace-pre text-paper md:text-sm">
        {exposure}
      </span>
    </div>
  );
}

function TerminalChrome() {
  return (
    <div aria-hidden="true" className="flex h-10 items-center gap-2 border-b border-line px-4">
      <span className="h-3 w-3 rounded-full bg-[#ff5f57]/80" />
      <span className="h-3 w-3 rounded-full bg-[#febc2e]/80" />
      <span className="h-3 w-3 rounded-full bg-[#28c840]/80" />
      <span className="mono-label ml-3 text-muted">edwin@poly — zsh</span>
    </div>
  );
}

export function TerminalToViewfinder() {
  const { t } = useLocale();
  const c = t.copy.photo;
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.5 });
  const [typed, setTyped] = useState(0);
  const [focused, setFocused] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const terminalOpacity = useTransform(scrollYProgress, [0.28, 0.42], [1, 0]);
  const viewfinderOpacity = useTransform(scrollYProgress, [0.32, 0.46, 0.84, 0.97], [0, 1, 1, 0]);
  const frameScale = useTransform(scrollYProgress, [0.55, 1], [1, 2.6]);
  const taglineOpacity = useTransform(scrollYProgress, [0.6, 0.78], [0, 1]);
  const taglineY = useTransform(scrollYProgress, [0.6, 0.78], [24, 0]);

  // Le texte se tape quand le terminal est visible ; il se complète si on défile vite.
  useEffect(() => {
    if (reduced || !inView || typed >= c.terminal.length) return;
    const id = window.setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 350 : 48);
    return () => window.clearTimeout(id);
  }, [inView, typed, c.terminal.length, reduced]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v > 0.3 && typed < c.terminal.length) setTyped(c.terminal.length);
    setFocused(v > 0.48);
  });

  const titleId = 'photo-title';

  // ---- Mouvement réduit : composition statique, sans défilement collant.
  if (reduced) {
    return (
      <div className="gutter mx-auto max-w-[1440px] pt-24 md:pt-36">
        <p className="mono-label mb-6 text-amber">$ {c.terminal}</p>
        <div className="relative mx-auto aspect-[3/2] w-full max-w-[880px] overflow-hidden rounded-xl border border-line bg-ink-2">
          <ViewfinderMarks exposure={c.viewfinder} focused />
          <h2 id={titleId} className="serif-italic absolute inset-0 flex flex-col items-center justify-center px-6 pb-10 text-center text-[clamp(2rem,5vw,4.25rem)] leading-[1.05] text-paper">
            <span>{c.tagline[0]}</span>
            <span className="text-amber">{c.tagline[1]}</span>
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[280vh]">
      <div ref={stageRef} className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <motion.div
          style={{ scale: frameScale }}
          className="gutter relative w-full max-w-[960px]"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-line sm:aspect-[3/2]">
            {/* Terminal */}
            <motion.div style={{ opacity: terminalOpacity }} className="absolute inset-0 bg-ink-2">
              <TerminalChrome />
              <pre aria-hidden="true" className="p-5 font-mono text-[0.8rem] leading-relaxed text-paper sm:p-7 sm:text-base">
                <span className="text-amber">~</span> <span className="text-muted">❯</span> {c.terminal.slice(0, typed)}
                <span className="caret ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-paper" />
                {typed >= c.terminal.length ? (
                  <span className="mt-3 block text-muted">
                    developing frames… <span className="text-amber">ok</span>
                  </span>
                ) : null}
              </pre>
            </motion.div>

            {/* Viseur */}
            <motion.div style={{ opacity: viewfinderOpacity }} className="absolute inset-0">
              <ViewfinderMarks exposure={c.viewfinder} focused={focused} />
            </motion.div>

            {/* Accroche */}
            <motion.h2
              id={titleId}
              style={{ opacity: taglineOpacity, y: taglineY }}
              className="serif-italic absolute inset-0 flex flex-col items-center justify-center px-8 pb-10 text-center text-[clamp(1.5rem,4.2vw,3.6rem)] leading-[1.05] text-paper"
            >
              <span>{c.tagline[0]}</span>
              <span className="text-amber">{c.tagline[1]}</span>
            </motion.h2>
          </div>
        </motion.div>
        <span className="sr-only">$ {c.terminal}</span>
      </div>
    </div>
  );
}
