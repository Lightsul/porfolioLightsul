import { describe, expect, it } from 'vitest';
import { content } from '../src/content';
import { externalLink, picture } from '../src/render/parts';
import type { Locale } from '../src/content/types';

const locales: Locale[] = ['fr', 'en'];

function slugsOfGroup(locale: Locale, group: string): string[] {
  return content[locale].projects
    .filter((project) => project.group === group)
    .map((project) => project.slug);
}

describe('contenu', () => {
  it('fr et en ont les mêmes projets dans le même ordre', () => {
    const frenchSlugs = content.fr.projects.map((project) => project.slug);
    const englishSlugs = content.en.projects.map((project) => project.slug);

    expect(englishSlugs).toEqual(frenchSlugs);
  });

  it('fr et en ont les mêmes groupes et les mêmes démos', () => {
    const describeProjects = (locale: Locale) =>
      content[locale].projects.map((project) => [project.group, project.demo]);

    expect(describeProjects('en')).toEqual(describeProjects('fr'));
  });

  it("fr et en ont le même nombre d'entrées de parcours et d'éléments « Hors du code »", () => {
    expect(content.en.timeline.length).toBe(content.fr.timeline.length);
    expect(content.en.outside.length).toBe(content.fr.outside.length);
  });

  it("les groupes de l'accueil", () => {
    expect(slugsOfGroup('fr', 'now')).toEqual(['esteban', 'hack4impact']);
    expect(slugsOfGroup('fr', 'hackathon')).toEqual(['nova', 'loyers']);
    expect(slugsOfGroup('fr', 'other')).toEqual(['robot-inf1900', 'kiosque-polyphoto', 'gestes']);
  });

  it.each(locales)(
    'chaque démo a 4 étapes de reçu, 3 questions NOVA, 2 options de loyers, 4 collations (%s)',
    (locale) => {
      const { demos } = content[locale].ui;

      expect(demos.receipt.steps).toHaveLength(4);
      expect(demos.receipt.titles).toHaveLength(4);
      expect(demos.receipt.buttons).toHaveLength(4);
      expect(demos.nova.questions).toHaveLength(3);
      expect(demos.rents.options).toHaveLength(2);
      expect(demos.kiosk.items).toHaveLength(4);
    },
  );

  it('aucun chiffre interne de Moisson Montréal', () => {
    const text = JSON.stringify(content);

    expect(text).not.toMatch(/\$\s?\d|\d+\s?\$|\/\s?kg|par kg|per kg/i);
  });

  it('aucune numérotation « 01 — » dans les titres', () => {
    for (const locale of locales) {
      for (const project of content[locale].projects) {
        expect(project.title).not.toMatch(/^\d{2}\s?[—-]/);
      }
    }
  });
});

describe('parts', () => {
  it('picture() rend un emplacement si la clé est inconnue', () => {
    const result = picture({ key: 'absente', alt: 'x' }, '100vw', 'Photo à venir').value;

    expect(result).toContain('Photo à venir');
    expect(result).not.toContain('<img');
  });

  it('picture() rend les variantes AVIF et WebP d’une image connue', () => {
    const result = picture(
      { key: 'portrait', alt: 'Portrait' },
      '50vw',
      'Photo à venir',
      'eager',
    ).value;

    expect(result).toContain('/images/portrait-800.avif 800w');
    expect(result).toContain('/images/portrait-1600.webp 1600w');
    expect(result).toContain('loading="eager"');
  });

  it('externalLink() ajoute rel="noopener noreferrer"', () => {
    const result = externalLink('https://example.com', 'Exemple').value;

    expect(result).toContain('target="_blank"');
    expect(result).toContain('rel="noopener noreferrer"');
  });
});
