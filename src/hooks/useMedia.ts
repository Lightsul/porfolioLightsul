import { useSyncExternalStore } from 'react';

/** Abonnement à une media query, sûr côté rendu. */
export function useMedia(query: string, fallback = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => fallback,
  );
}

export const usePrefersReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
/** Souris ou trackpad : curseur personnalisé et parallaxe autorisés. */
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');
