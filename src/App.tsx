import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router';
import { MotionConfig } from 'motion/react';
import { LocaleProvider, useLocale } from './i18n/LocaleProvider';
import { SmoothScroll } from './lib/smooth-scroll';
import { Nav } from './components/Nav';
import { IrisIntro } from './components/IrisIntro';
import { Contact } from './components/Contact';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ProjectPage from './pages/ProjectPage';

function DocumentTitle() {
  const { t } = useLocale();
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '');
    const project = t.projects.find((p) => p.caseStudy && path === `/projets/${p.slug}`);
    if (path === '') document.title = t.copy.meta.title;
    else if (project) document.title = `${project.title} — Edwin Yang`;
    else if (path === '/projets/ce-site') document.title = `${t.siteCaseStudy.title} — Edwin Yang`;
    else document.title = `${t.copy.notFound.title} — Edwin Yang`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.copy.meta.description);
  }, [t, pathname]);
  return null;
}

function Shell() {
  const { t } = useLocale();
  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[110] -translate-y-24 rounded-full bg-amber px-4 py-2 text-sm font-medium text-ink transition-transform focus:translate-y-0"
      >
        {t.copy.nav.skip}
      </a>
      <DocumentTitle />
      <IrisIntro />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projets/:slug" element={<ProjectPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Contact />
      <div aria-hidden="true" className="film-grain" />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LocaleProvider>
        <MotionConfig reducedMotion="user">
          <SmoothScroll>
            <Shell />
          </SmoothScroll>
        </MotionConfig>
      </LocaleProvider>
    </BrowserRouter>
  );
}
