import { content } from '../content';
import type { Locale } from '../content/types';
import { html, type SafeHtml } from './html';
import { localePath, renderLayout, type NavKey } from './layout';
import { renderGallery } from './pages/gallery';
import { renderHome } from './pages/home';
import { renderNotFoundBody } from './pages/not-found';
import { renderProject } from './pages/project';
import { renderProjects } from './pages/projects';
import { renderSiteCase } from './pages/site-case';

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

// Pour l'instant ces pages n'ont qu'un titre, les vraies arrivent plus tard
function createSimplePage(
  locale: Locale,
  frenchPath: string,
  title: string,
  nav: NavKey,
  body: SafeHtml,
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
        body,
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

function renderTitleOnly(title: string): SafeHtml {
  return html`<h1>${title}</h1>`;
}

function createPagesForLocale(locale: Locale, siteUrl: string): PageEntry[] {
  const { ui, projects } = content[locale];
  const pages = [
    createSimplePage(locale, '/', ui.meta.title, 'home', renderHome(locale), siteUrl),
    createSimplePage(
      locale,
      '/projets/',
      ui.projectsPage.title,
      'projects',
      renderProjects(locale),
      siteUrl,
    ),
  ];

  for (const project of projects) {
    const body = renderProject(locale, project.slug);
    const path = `/projets/${project.slug}/`;

    pages.push(createSimplePage(locale, path, project.title, 'projects', body, siteUrl));
  }

  pages.push(
    createSimplePage(
      locale,
      '/projets/ce-site/',
      ui.siteCase.title,
      'projects',
      renderSiteCase(locale),
      siteUrl,
    ),
    createSimplePage(
      locale,
      '/galerie/',
      ui.gallery.title,
      'gallery',
      renderGallery(locale),
      siteUrl,
    ),
    createSimplePage(
      locale,
      '/parcours/',
      ui.timeline.title,
      'timeline',
      renderTitleOnly(ui.timeline.title),
      siteUrl,
    ),
  );

  return pages;
}

export function listPages(siteUrl: string): PageEntry[] {
  const pages = locales.flatMap((locale) => createPagesForLocale(locale, siteUrl));

  return [...pages, createNotFoundPage(siteUrl)];
}
