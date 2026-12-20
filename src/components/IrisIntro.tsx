import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import { usePrefersReducedMotion } from '../hooks/useMedia';
import { hasSeenIntro, markIntroSeen } from '../lib/storage';

const BLADES = 6;
const DURATION = 1.2;

/**
 * Diaphragme à 6 lames qui s'ouvre au premier chargement de la session.
 * Chaque lame est un demi-plan tourné de 60° ; les translater vers l'extérieur ouvre
 * une ouverture hexagonale, et une légère rotation de l'ensemble donne l'effet « iris ».
 * Uniquement des transforms et de l'opacité.
 */
export function IrisIntro() {
  const { t } = useLocale();
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(() => !hasSeenIntro());
  const [opening, setOpening] = useState(false);

  const close = useCallback(() => {
    markIntroSeen();
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      markIntroSeen();
      return;
    }
    const start = window.setTimeout(() => setOpening(true), 250);
    const end = window.setTimeout(close, 250 + DURATION * 1000 + 150);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, reduced, close]);

  return (
    <AnimatePresence>
      {visible && !reduced ? (
        <motion.div
          key="iris"
          className="fixed inset-0 z-[100] overflow-hidden"
          aria-label={t.copy.intro.label}
          role="presentation"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.svg
            aria-hidden="true"
            viewBox="-100 -100 200 200"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            initial={{ rotate: 0, scale: 1 }}
            animate={opening ? { rotate: 50, scale: 1.08 } : {}}
            transition={{ duration: DURATION, ease: [0.7, 0, 0.2, 1] }}
          >
            <defs>
              <radialGradient id="iris-glow">
                <stop offset="0" stopColor="#E8A33D" stopOpacity="0.9" />
                <stop offset="0.6" stopColor="#E8A33D" stopOpacity="0.15" />
                <stop offset="1" stopColor="#E8A33D" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle r="22" fill="url(#iris-glow)" />
            {Array.from({ length: BLADES }, (_, i) => (
              <g key={i} transform={`rotate(${i * (360 / BLADES)})`}>
                <motion.g
                  initial={{ x: 7 }}
                  animate={opening ? { x: 260 } : { x: 7 }}
                  transition={{ duration: DURATION, ease: [0.7, 0, 0.2, 1] }}
                >
                  <rect x="0" y="-420" width="460" height="840" fill={i % 2 ? '#0d0d0f' : '#101013'} />
                  <line x1="0" y1="-420" x2="0" y2="420" stroke="#E8A33D" strokeOpacity="0.28" strokeWidth="0.35" />
                </motion.g>
              </g>
            ))}
          </motion.svg>

          <button
            type="button"
            onClick={close}
            className="mono-label absolute right-5 bottom-5 rounded-full border border-paper/20 bg-ink/60 px-4 py-2 text-paper/80 hover:text-paper"
          >
            {t.copy.intro.skip} →
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
