import { basename, extname } from 'node:path';

// L'identifiant vient seulement du nom de fichier : changer l'ordre ne renomme rien.
export function photoIdFromFile(file: string): string {
  const name = basename(file, extname(file));
  const withoutAccents = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  return withoutAccents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
