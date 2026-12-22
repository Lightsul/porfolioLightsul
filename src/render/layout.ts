import { content } from '../content';
import { links } from '../content/links';
import type { Locale } from '../content/types';
import { html, type SafeHtml } from './html';
import { externalLink } from './parts';
import type { Assets } from './routes';

export type NavKey = 'home' | 'projects' | 'gallery' | 'timeline' | null;

export interface PageShell {
  locale: Locale;
  path: string;
  alternatePath: string;
  title: string;
  description: string;
  nav: NavKey;
  // Faux pour la 404 : servie à des adresses quelconques, elle n'a ni canonique ni langues
  indexable: boolean;
  body: SafeHtml;
}

const siteName = 'Edwin Yang';

export function localePath(locale: Locale, path: string): string {
  if (locale === 'en') {
    return `/en${path}`;
  }

  return path;
}

function renderPageLinks(shell: PageShell, siteUrl: string): SafeHtml {
  const currentUrl = siteUrl + shell.path;
  const frenchUrl = siteUrl + (shell.locale === 'fr' ? shell.path : shell.alternatePath);
  const englishUrl = siteUrl + (shell.locale === 'en' ? shell.path : shell.alternatePath);

  return html`<link rel="canonical" href="${currentUrl}" />
    <link rel="alternate" hreflang="fr" href="${frenchUrl}" />
    <link rel="alternate" hreflang="en" href="${englishUrl}" />
    <meta property="og:url" content="${currentUrl}" />`;
}

function renderHead(shell: PageShell, assets: Assets, siteUrl: string): SafeHtml {
  const pageLinks = shell.indexable ? renderPageLinks(shell, siteUrl) : '';
  const styleLinks = assets.styles.map((href) => html`<link rel="stylesheet" href="${href}" />`);
  const scriptTags = assets.scripts.map(
    (src) => html`<script type="module" src="${src}"></script>`,
  );

  return html`<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${shell.title}</title>
    <meta name="description" content="${shell.description}" />
    ${pageLinks}
    <meta property="og:title" content="${shell.title}" />
    <meta property="og:description" content="${shell.description}" />
    <meta property="og:image" content="${siteUrl}/og.jpg" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="theme-color" content="#FFFFFF" />
    ${styleLinks} ${scriptTags}
  </head>`;
}

function renderNavLink(href: string, label: string, isCurrent: boolean): SafeHtml {
  if (isCurrent) {
    return html`<a href="${href}" aria-current="page">${label}</a>`;
  }

  return html`<a href="${href}">${label}</a>`;
}

function renderLanguageLink(shell: PageShell): SafeHtml {
  // La 404 n'a pas de page équivalente dans l'autre langue
  if (!shell.indexable) {
    return html``;
  }

  const { nav } = content[shell.locale].ui;
  const otherLocale = shell.locale === 'fr' ? 'en' : 'fr';

  return html`<a
    class="language-link"
    href="${shell.alternatePath}"
    hreflang="${otherLocale}"
    lang="${otherLocale}"
    >${nav.otherLanguage}</a
  >`;
}

function renderHeader(shell: PageShell): SafeHtml {
  const { nav } = content[shell.locale].ui;
  const locale = shell.locale;

  return html`<header class="site-header">
    <a class="site-name" href="${localePath(locale, '/')}">${siteName}</a>
    <nav class="site-nav" aria-label="${nav.label}">
      ${renderNavLink(localePath(locale, '/'), nav.home, shell.nav === 'home')}
      ${renderNavLink(localePath(locale, '/projets/'), nav.projects, shell.nav === 'projects')}
      ${renderNavLink(localePath(locale, '/galerie/'), nav.gallery, shell.nav === 'gallery')}
      ${renderNavLink(localePath(locale, '/parcours/'), nav.timeline, shell.nav === 'timeline')}
      ${renderNavLink(localePath(locale, '/') + '#contact', nav.contact, false)}
    </nav>
    ${renderLanguageLink(shell)}
  </header>`;
}

function renderFooter(shell: PageShell): SafeHtml {
  const { nav } = content[shell.locale].ui;
  const locale = shell.locale;

  return html`<footer class="site-footer">
    <span class="footer-name">${siteName}</span>
    <a href="${localePath(locale, '/projets/')}">${nav.projects}</a>
    <a href="${localePath(locale, '/galerie/')}">${nav.gallery}</a>
    <a href="${localePath(locale, '/parcours/')}">${nav.timeline}</a>
    <a href="${localePath(locale, '/') + '#contact'}">${nav.contact}</a>
    ${externalLink(links.github, 'GitHub')} ${externalLink(links.linkedin, 'LinkedIn')}
    ${renderLanguageLink(shell)}
  </footer>`;
}

export function renderLayout(shell: PageShell, assets: Assets, siteUrl: string): string {
  const { nav } = content[shell.locale].ui;

  return html`<!doctype html>
    <html lang="${shell.locale}">
      ${renderHead(shell, assets, siteUrl)}
      <body>
        <a class="skip-link" href="#contenu">${nav.skip}</a>
        ${renderHeader(shell)}
        <main id="contenu">${shell.body}</main>
        ${renderFooter(shell)}
      </body>
    </html>`.value;
}
