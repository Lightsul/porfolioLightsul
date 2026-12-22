import { content } from '../content';
import type { DemoId, Locale } from '../content/types';
import { renderDemo } from './demos';
import { html, type SafeHtml } from './html';
import { localePath, renderLayout, type NavKey } from './layout';
import { renderHome } from './pages/home';
import { renderNotFoundBody } from './pages/not-found';

export interface Assets {
  scripts: string[];
  styles: string[];
}

export interface PageEntry {
  path: string;
  locale: Locale;
  alternatePath: string;
  inSitemap: boolean;
  render(assets: Assets): string;
}

const locales: Locale[] = ['fr', 'en'];

// Provisoire : les sept démos à la suite, la vraie page des projets arrive à la tâche 8
function renderAllDemos(locale: Locale): SafeHtml {
  const { demos } = content[locale].ui;
  const ids: DemoId[] = ['car', 'receipt', 'nova', 'rents', 'robot', 'kiosk', 'hand'];

  return html`${ids.map((id) => renderDemo(id, demos))}`;
}

function renderSimpleBody(
  locale: Locale,
  frenchPath: string,
  title: string,
  nav: NavKey,
): SafeHtml {
  if (nav === 'home') {
    return renderHome(locale);
  }

  if (frenchPath === '/projets/') {
    return html`<h1>${title}</h1>
      <div class="demos-preview">${renderAllDemos(locale)}</div>`;
  }

  return html`<h1>${title}</h1>`;
}

// Pour l'instant ces pages n'ont qu'un titre, les vraies arrivent plus tard
function createSimplePage(
  locale: Locale,
  frenchPath: string,
  title: string,
  nav: NavKey,
  siteUrl: string,
): PageEntry {
  const path = localePath(locale, frenchPath);
  const alternateLocale = locale === 'fr' ? 'en' : 'fr';
  const alternatePath = localePath(alternateLocale, frenchPath);

  return {
    path,
    locale,
    alternatePath,
    inSitemap: true,
    render(assets) {
      const { meta } = content[locale].ui;
      const shell = {
        locale,
        path,
        alternatePath,
        title: nav === 'home' ? title : `${title} | Edwin Yang`,
        description: meta.description,
        nav,
        indexable: true,
        body: renderSimpleBody(locale, frenchPath, title, nav),
      };

      return renderLayout(shell, assets, siteUrl);
    },
  };
}

function createNotFoundPage(siteUrl: string): PageEntry {
  const path = '/404.html';
  const { ui } = content.fr;

  return {
    path,
    locale: 'fr',
    alternatePath: path,
    inSitemap: false,
    render(assets) {
      const shell = {
        locale: 'fr' as const,
        path,
        alternatePath: path,
        title: `${ui.notFound.title} | Edwin Yang`,
        description: ui.notFound.body,
        nav: null,
        indexable: false,
        body: renderNotFoundBody(),
      };

      return renderLayout(shell, assets, siteUrl);
    },
  };
}

function createPagesForLocale(locale: Locale, siteUrl: string): PageEntry[] {
  const { ui, projects } = content[locale];
  const pages = [
    createSimplePage(locale, '/', ui.meta.title, 'home', siteUrl),
    createSimplePage(locale, '/projets/', ui.projectsPage.title, 'projects', siteUrl),
  ];

  for (const project of projects) {
    pages.push(
      createSimplePage(locale, `/projets/${project.slug}/`, project.title, 'projects', siteUrl),
    );
  }

  pages.push(
    createSimplePage(locale, '/projets/ce-site/', ui.siteCase.title, 'projects', siteUrl),
    createSimplePage(locale, '/galerie/', ui.gallery.title, 'gallery', siteUrl),
    createSimplePage(locale, '/parcours/', ui.timeline.title, 'timeline', siteUrl),
  );

  return pages;
}

export function listPages(siteUrl: string): PageEntry[] {
  const pages = locales.flatMap((locale) => createPagesForLocale(locale, siteUrl));

  return [...pages, createNotFoundPage(siteUrl)];
}
