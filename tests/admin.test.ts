import { describe, expect, it } from 'vitest';
import { hasValidToken, isAllowedHost } from '../scripts/admin/security';
import {
  commitMessage,
  describeChanges,
  isAcceptedExtension,
  onlyGalleryFiles,
  safeOriginalName,
  validateEntries,
} from '../scripts/admin/gallery';

describe('outil admin : sécurité', () => {
  it('accepte seulement 127.0.0.1 sur le bon port', () => {
    expect(isAllowedHost('127.0.0.1:4300', 4300)).toBe(true);
    expect(isAllowedHost('localhost:4300', 4300)).toBe(false);
    expect(isAllowedHost('evil.example:4300', 4300)).toBe(false);
    expect(isAllowedHost(undefined, 4300)).toBe(false);
  });

  it('exige le bon jeton', () => {
    expect(hasValidToken('abc123', 'abc123')).toBe(true);
    expect(hasValidToken('abc124', 'abc123')).toBe(false);
    expect(hasValidToken('abc', 'abc123')).toBe(false);
    expect(hasValidToken(undefined, 'abc123')).toBe(false);
    expect(hasValidToken(['abc123', 'x'], 'abc123')).toBe(false);
  });
});

describe('outil admin : fichiers', () => {
  it('accepte les formats du pipeline, sans tenir compte de la casse', () => {
    expect(isAcceptedExtension('A.JPG')).toBe(true);
    expect(isAcceptedExtension('a.tiff')).toBe(true);
    expect(isAcceptedExtension('a.heic')).toBe(false);
    expect(isAcceptedExtension('a.cr2')).toBe(false);
  });

  it('garde seulement le nom de base', () => {
    expect(safeOriginalName('../../x.jpg')).toBe('x.jpg');
    expect(safeOriginalName('dossier/Été 2 .JPG')).toBe('Été 2 .JPG');
  });
});

describe('outil admin : validation', () => {
  const entry = (file: string) => ({
    file,
    title: { fr: 'Titre', en: 'Title' },
    alt: { fr: 'Description', en: 'Description' },
  });

  it('valide une galerie complète', () => {
    expect(validateEntries([entry('photo/a.jpg')], ['photo/a.jpg'])).toEqual([]);
  });

  it('refuse un texte vide', () => {
    const missing = { ...entry('photo/a.jpg'), alt: { fr: ' ', en: 'Description' } };

    expect(validateEntries([missing], ['photo/a.jpg'])).toHaveLength(1);
  });

  it('refuse deux noms qui donnent le même identifiant', () => {
    const entries = [entry('photo/DSC 1.jpg'), entry('photo/dsc-1.jpg')];

    expect(validateEntries(entries, ['photo/DSC 1.jpg', 'photo/dsc-1.jpg'])).toHaveLength(1);
  });

  it('refuse un fichier absent ou dans un format refusé', () => {
    expect(validateEntries([entry('photo/a.jpg')], [])).toHaveLength(1);
    expect(validateEntries([entry('photo/a.heic')], ['photo/a.heic'])).toHaveLength(1);
  });
});

describe('outil admin : changements', () => {
  const entry = (file: string, title = 'Titre') => ({
    file,
    title: { fr: title, en: 'Title' },
    alt: { fr: 'Description', en: 'Description' },
  });
  const a = entry('photo/a.jpg');
  const b = entry('photo/b.jpg');

  it('voit un ajout, une modification et une suppression', () => {
    const changes = describeChanges(
      [a, b],
      [entry('photo/a.jpg', 'Nouveau'), entry('photo/c.jpg')],
    );

    expect(changes).toEqual({ added: 1, edited: 1, removed: 1, reordered: false });
  });

  it('voit un changement d’ordre seul', () => {
    expect(describeChanges([a, b], [b, a])).toEqual({
      added: 0,
      edited: 0,
      removed: 0,
      reordered: true,
    });
  });

  it('écrit le message de commit', () => {
    expect(commitMessage({ added: 2, edited: 1, removed: 0, reordered: false })).toBe(
      'feat: galerie, 2 photos ajoutées, 1 modifiée',
    );
    expect(commitMessage({ added: 0, edited: 0, removed: 1, reordered: true })).toBe(
      'feat: galerie, 1 supprimée, ordre changé',
    );
    expect(commitMessage({ added: 0, edited: 0, removed: 0, reordered: false })).toBeNull();
  });

  it('reconnaît les fichiers de la galerie', () => {
    expect(
      onlyGalleryFiles(['public/photos/a-640.webp', 'src/content/photos.generated.json']),
    ).toBe(true);
    expect(onlyGalleryFiles(['public/photos/a-640.webp', 'src/render/layout.ts'])).toBe(false);
  });
});
