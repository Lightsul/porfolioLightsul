import { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/useMedia';
import type { Stat } from '../content/types';
import { useLocale } from '../i18n/LocaleProvider';

function Counter({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduced = usePrefersReducedMotion();
  const { locale } = useLocale();
  // Valeur finale par défaut : lisible sans animation, et pour les lecteurs d'écran.
  const from = stat.raw ? Math.max(stat.value - 30, 0) : 0;
  const [display, setDisplay] = useState(() => (reduced ? stat.value : from));

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(from, stat.value, {
      duration: stat.raw ? 1.6 : 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduced, stat.value, stat.raw, from]);

  const fmt = (n: number) => (stat.raw ? String(n) : n.toLocaleString(locale === 'fr' ? 'fr-CA' : 'en-CA'));

  return (
    <span ref={ref} className="tabular-nums" aria-hidden="true">
      {fmt(display)}
    </span>
  );
}

export function Stats({ stats }: { stats: readonly Stat[] }) {
  return (
    <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-10">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse">
          <dt className="mt-2 text-sm text-paper/70">
            {s.label}
            {s.detail ? <span className="mono-label mt-1 block text-[0.62rem] leading-relaxed text-muted normal-case">{s.detail}</span> : null}
          </dt>
          <dd className="display text-[clamp(3.2rem,7vw,5.5rem)] text-paper">
            <span className="sr-only">{s.value}</span>
            <Counter stat={s} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
