import { describe, expect, it } from 'vitest';
import { content } from '../src/content';
import { listPages } from '../src/render/routes';

const siteUrl = 'https://exemple.test';
const assets = { scripts: ['/assets/main.js'], styles: ['/assets/main.css'] };

const projectSlugs = content.fr.projects.map((project) => project.slug);

const frenchPaths = [
  '/',
  '/projets/',
  ...projectSlugs.map((slug) => `/projets/${slug}/`),
  '/projets/ce-site/',
  '/galerie/',
  '/parcours/',
];

function findPage(path: string) {
  const page = listPages(siteUrl).find((entry) => entry.path === path);

  if (!page) {
    throw new Error(`Page absente : ${path}`);
  }

  return page;
}

describe('listPages', () => {
  it('toutes les pages dans les deux langues + la 404', () => {
    const englishPaths = frenchPaths.map((path) => `/en${path}`);
    const expectedPaths = [...frenchPaths, ...englishPaths, '/404.html'].sort();
    const paths = listPages(siteUrl)
      .map((page) => page.path)
      .sort();

    expect(paths).toEqual(expectedPaths);
    expect(findPage('/404.html').inSitemap).toBe(false);
  });

  it('chaque page pointe vers sa jumelle', () => {
    for (const path of frenchPaths) {
      expect(findPage(path).alternatePath).toBe(`/en${path}`);
      expect(findPage(`/en${path}`).alternatePath).toBe(path);
    }
  });
});

describe('rendu', () => {
  it('une seule balise script, externe', () => {
    const page = findPage('/').render(assets);
    const scripts = page.match(/<script/g) ?? [];

    expect(scripts).toHaveLength(1);
    expect(page).toMatch(/<script[^>]*\ssrc=/);
  });

  it('lang et hreflang', () => {
    const page = findPage('/en/').render(assets);

    expect(page).toContain('<html lang="en">');
    expect(page).toContain(`<link rel="canonical" href="${siteUrl}/en/" />`);
    expect(page).toContain(`<link rel="alternate" hreflang="fr" href="${siteUrl}/" />`);
    expect(page).toContain(`<link rel="alternate" hreflang="en" href="${siteUrl}/en/" />`);
  });

  it('la 404 ne déclare ni canonique ni langues', () => {
    const notFound = findPage('/404.html').render(assets);
    const home = findPage('/').render(assets);

    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toContain('og:url');
    expect(notFound).not.toContain('rel="alternate"');
    expect(home).toContain('rel="canonical"');
    expect(home).toContain('og:url');
    expect(home).toContain('rel="alternate"');
  });
});
