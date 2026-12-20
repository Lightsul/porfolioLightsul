import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { content } from '../content';
import type { Locale, SiteContent } from '../content/types';

interface LocaleContextValue {
  locale: Locale;
  toggle: () => void;
  t: SiteContent;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

/** FR par défaut ; EN si le navigateur le préfère. Aucun stockage (vie privée). */
function initialLocale(): Locale {
  if (typeof navigator === 'undefined') return 'fr';
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  const first = langs.find((l) => /^(fr|en)\b/i.test(l));
  return first?.toLowerCase().startsWith('en') ? 'en' : 'fr';
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const t = content[locale];

  useEffect(() => {
    document.documentElement.lang = locale === 'fr' ? 'fr-CA' : 'en-CA';
  }, [locale]);

  const toggle = useCallback(() => setLocale((l) => (l === 'fr' ? 'en' : 'fr')), []);
  const value = useMemo(() => ({ locale, toggle, t }), [locale, toggle, t]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale doit être utilisé dans <LocaleProvider>');
  return ctx;
}
