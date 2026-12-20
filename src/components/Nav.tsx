import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale } from '../i18n/LocaleProvider';
import { scrollToId, useLenis } from '../lib/smooth-scroll';

const SECTIONS = ['projets', 'parcours', 'photo', 'contact'] as const;

export function Nav() {
  const { t, locale, toggle } = useLocale();
  const lenis = useLenis();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const onHome = pathname === '/';

  const labels: Record<(typeof SECTIONS)[number], string> = {
    projets: t.copy.nav.projects,
    parcours: t.copy.nav.experience,
    photo: t.copy.nav.photo,
    contact: t.copy.nav.contact,
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Section active (pour aria-current)
  useEffect(() => {
    if (!onHome) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e: MouseEvent, id: string) => {
    setOpen(false);
    if (onHome) {
      e.preventDefault();
      scrollToId(lenis, id);
      history.replaceState(null, '', `#${id}`);
    } else {
      e.preventDefault();
      navigate(`/#${id}`);
    }
  };

  return (
    <header
      className={`gutter fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open ? 'border-b border-line bg-ink/80 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav aria-label={t.copy.nav.label} className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 md:h-20">
        <Link
          to="/"
          aria-label={t.copy.nav.home}
          className="serif-italic text-[1.9rem] leading-none text-paper"
          onClick={() => {
            setOpen(false);
            window.scrollTo(0, 0);
          }}
        >
          Edwin<span className="text-amber">.</span>
        </Link>

        <ul className="hidden items-center gap-9 md:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`/#${id}`}
                onClick={(e) => go(e, id)}
                aria-current={active === id ? 'true' : undefined}
                className={`text-sm transition-colors hover:text-paper ${active === id ? 'text-paper' : 'text-paper/65'}`}
              >
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={t.copy.nav.switchTo}
            className="mono-label rounded-full border border-line px-3 py-2 text-paper/80 transition-colors hover:border-paper/40 hover:text-paper"
          >
            <span className={locale === 'fr' ? 'text-amber' : ''}>FR</span>
            <span className="mx-1 opacity-40">/</span>
            <span className={locale === 'en' ? 'text-amber' : ''}>EN</span>
          </button>
          <a
            href="/#contact"
            onClick={(e) => go(e, 'contact')}
            className="hidden rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-transform hover:scale-[1.03] sm:inline-block"
          >
            {t.copy.nav.cta}
          </a>
          <button
            type="button"
            className="relative h-10 w-10 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.copy.nav.close : t.copy.nav.menu}
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true" className={`absolute left-2 h-px w-6 bg-paper transition-transform duration-300 ${open ? 'top-5 rotate-45' : 'top-4'}`} />
            <span aria-hidden="true" className={`absolute left-2 h-px w-6 bg-paper transition-transform duration-300 ${open ? 'top-5 -rotate-45' : 'top-6'}`} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="md:hidden"
          >
            <ul className="flex flex-col gap-1 pt-4 pb-8">
              {SECTIONS.map((id, i) => (
                <li key={id}>
                  <a href={`/#${id}`} onClick={(e) => go(e, id)} className="display flex items-baseline gap-4 py-2 text-5xl text-paper">
                    <span className="mono-label text-amber">0{i + 1}</span>
                    {labels[id]}
                  </a>
                </li>
              ))}
              <li className="pt-4">
                <a href="/#contact" onClick={(e) => go(e, 'contact')} className="inline-block rounded-full bg-paper px-5 py-3 text-sm font-medium text-ink">
                  {t.copy.nav.cta}
                </a>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
