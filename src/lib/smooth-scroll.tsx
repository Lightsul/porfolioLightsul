import Lenis from 'lenis';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMedia';

const LenisContext = createContext<Lenis | null>(null);

/** Défilement doux (Lenis), désactivé si l'utilisateur préfère moins de mouvement. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({ autoRaf: true, lerp: 0.11, anchors: { offset: -72 } });
    // Publié au prochain frame (abonnement à un système externe, pas un setState synchrone).
    const frame = requestAnimationFrame(() => setLenis(instance));
    return () => {
      cancelAnimationFrame(frame);
      instance.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export function useLenis() {
  return useContext(LenisContext);
}

/** Défile vers une ancre, avec Lenis si actif. */
export function scrollToId(lenis: Lenis | null, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -72 });
  else el.scrollIntoView({ block: 'start' });
}
