import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/useMedia';

/** Jauge de batterie fine qui se remplit au scroll (clin d'œil à l'interface Esteban). scaleX uniquement. */
export function BatteryGauge({ progress, label }: { progress: MotionValue<number>; label: string }) {
  const scale = useTransform(progress, [0.05, 0.55], [0.08, 1], { clamp: true });
  const pct = useTransform(scale, (v) => `${Math.round(v * 100)}%`);
  return (
    <div aria-hidden="true" className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-3 rounded-full bg-ink/70 px-4 py-2.5 backdrop-blur-md">
      <span className="mono-label text-paper/70">{label}</span>
      <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-paper/15">
        <motion.span style={{ scaleX: scale }} className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-ember via-amber to-amber" />
      </span>
      <motion.span className="mono-label w-10 text-right text-amber tabular-nums">{pct}</motion.span>
      <span className="relative h-3 w-5 rounded-[2px] border border-paper/50 after:absolute after:top-1/2 after:-right-[3px] after:h-1.5 after:w-[2px] after:-translate-y-1/2 after:bg-paper/50" />
    </div>
  );
}

/** Cycle de vie d'un reçu (Hack4Impact) : machine à états dont l'état actif avance. */
export function ReceiptStateMachine({ states }: { states: readonly string[] }) {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % states.length), 1400);
    return () => window.clearInterval(id);
  }, [reduced, visible, states.length]);

  const shown = reduced ? states.length - 1 : active;

  return (
    <div ref={ref} aria-hidden="true" className="placeholder-surface relative flex h-full w-full items-center justify-center p-6">
      <ol className="flex w-full max-w-sm flex-col gap-2.5">
        {states.map((s, i) => {
          const done = i < shown;
          const current = i === shown;
          return (
            <li key={s} className="flex items-center gap-3">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[0.65rem] transition-colors duration-500 ${
                  current ? 'border-amber bg-amber text-ink' : done ? 'border-amber/60 text-amber' : 'border-paper/20 text-paper/40'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span
                className={`flex-1 rounded-md border px-3 py-2 font-mono text-[0.72rem] transition-colors duration-500 ${
                  current ? 'border-amber/70 bg-amber/10 text-paper' : done ? 'border-line text-paper/70' : 'border-line text-paper/35'
                }`}
              >
                {s}
              </span>
            </li>
          );
        })}
      </ol>
      <span className="mono-label absolute top-4 right-4 hidden text-muted sm:block">state_machine.cs</span>
    </div>
  );
}

const TRACK =
  'M 60 230 L 60 110 Q 60 60 110 60 L 210 60 Q 250 60 250 100 L 250 130 Q 250 160 280 160 L 320 160 Q 350 160 350 190 L 350 220 Q 350 250 320 250 L 90 250 Q 60 250 60 230 Z';

/** Tracé du parcours du robot qui se dessine au scroll, avec le robot (un point) qui le suit. */
export function RobotPath({ progress, label }: { progress: MotionValue<number>; label: string }) {
  const reduced = usePrefersReducedMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const draw = useTransform(progress, [0.1, 0.7], [0, 1], { clamp: true });
  const x = useMotionValue(60);
  const y = useMotionValue(230);

  const place = (v: number) => {
    const p = pathRef.current;
    if (!p) return;
    const pt = p.getPointAtLength(v * p.getTotalLength());
    x.set(pt.x);
    y.set(pt.y);
  };
  useMotionValueEvent(draw, 'change', (v) => {
    if (!reduced) place(v);
  });
  useEffect(() => {
    if (reduced) place(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <div aria-hidden="true" className="placeholder-surface relative h-full w-full">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full">
        {/* grille */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(237,232,224,0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#grid)" />
        {/* piste */}
        <path d={TRACK} fill="none" stroke="rgba(237,232,224,0.12)" strokeWidth="10" strokeLinejoin="round" />
        <motion.path
          ref={pathRef}
          d={TRACK}
          fill="none"
          stroke="#E8A33D"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: reduced ? 1 : draw }}
        />
        {/* obstacles */}
        <rect x="140" y="120" width="34" height="34" rx="3" fill="none" stroke="#C2410C" strokeWidth="1.5" strokeDasharray="4 3" />
        <rect x="290" y="80" width="26" height="26" rx="3" fill="none" stroke="#C2410C" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* robot */}
        <motion.g style={{ x, y }}>
          <circle r="11" fill="#E8A33D" opacity="0.18" />
          <circle r="5" fill="#E8A33D" />
        </motion.g>
      </svg>
      <span className="mono-label absolute bottom-4 left-4 text-muted">{label}</span>
      <span className="mono-label absolute top-4 right-4 text-muted">AVR · C++</span>
    </div>
  );
}

/** Progression du scroll pour une carte (0 quand elle entre, 1 quand elle sort). */
export function useCardProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return { ref, progress: scrollYProgress };
}
