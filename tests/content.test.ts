import { describe, expect, it } from 'vitest';
import { content } from '../src/content';

describe('contenu', () => {
  for (const locale of ['fr', 'en'] as const) {
    const c = content[locale];

    it(`${locale} : les projets vedettes ont une étude de cas`, () => {
      for (const p of c.projects.filter((x) => x.featured)) expect(p.caseStudy, p.slug).toBeDefined();
    });

    it(`${locale} : les projets sont numérotés de 1 à n`, () => {
      expect(c.projects.map((p) => p.index)).toEqual(c.projects.map((_, i) => i + 1));
    });

    it(`${locale} : aucune barre de pourcentage dans les compétences`, () => {
      for (const g of c.skills) for (const s of g.skills) expect(s).not.toMatch(/\d+\s*%/);
    });
  }

  it('fr et en décrivent les mêmes projets, dans le même ordre', () => {
    expect(content.en.projects.map((p) => p.slug)).toEqual(content.fr.projects.map((p) => p.slug));
    expect(content.en.experience.length).toBe(content.fr.experience.length);
    expect(content.en.skills.map((s) => s.level)).toEqual(content.fr.skills.map((s) => s.level));
  });

  it('aucun chiffre interne de Moisson Montréal (prix, tarifs) dans le contenu', () => {
    const text = JSON.stringify(content);
    expect(text).not.toMatch(/\$\s?\d|\d+\s?\$|\/\s?kg|par kg|per kg/i);
  });
});
