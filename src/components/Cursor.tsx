import { useEffect, useState, type RefObject } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMedia';

/**
 * Point AF qui suit la souris au-dessus de la galerie. Desktop uniquement :
 * absent sur écran tactile (pointer: coarse) et en mouvement réduit. Le curseur natif reste visible.
 */
export function Cursor({ area }: { area: RefObject<HTMLElement | null> }) {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [inside, setInside] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const el = area.current;
    if (!enabled || !el) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setLocked(!!(e.target as Element | null)?.closest('[data-photo]'));
    };
    const enter = () => setInside(true);
    const leave = () => setInside(false);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [enabled, area, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-40"
      style={{ x: sx, y: sy }}
      animate={{ opacity: inside ? 1 : 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className={`h-[46px] w-[46px] -translate-x-1/2 -translate-y-1/2 border-2 ${locked ? 'border-amber' : 'border-paper/80'}`}
        animate={{ scale: locked ? 0.66 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      >
        <span className={`absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full ${locked ? 'bg-amber' : 'bg-paper'}`} />
      </motion.div>
    </motion.div>
  );
}
