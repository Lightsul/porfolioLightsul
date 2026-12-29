import { basename, extname } from 'node:path';
import { photoIdFromFile } from '../photo-id';

export interface MetaEntry {
  file: string;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
}

export interface GalleryChanges {
  added: number;
  edited: number;
  removed: number;
  reordered: boolean;
}

// Les seuls fichiers que l'outil a le droit de commiter
export const GALLERY_PATHS = ['public/photos', 'src/content/photos.generated.json'];

// Les formats que sharp lit dans le pipeline (pas de HEIC ni de RAW)
const acceptedExtensions = ['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp'];

export function isAcceptedExtension(fileName: string): boolean {
  return acceptedExtensions.includes(extname(fileName).toLowerCase());
}

// Le nom envoyé par le navigateur peut contenir un chemin : on garde seulement le nom
export function safeOriginalName(fileName: string): string {
  return basename(fileName);
}

function isFilled(text: unknown): boolean {
  return typeof text === 'string' && text.trim() !== '';
}

// Le corps de la requête vient du navigateur : on ne fait pas confiance à sa forme
function hasAllTexts(entry: MetaEntry): boolean {
  const texts = [entry.title?.fr, entry.title?.en, entry.alt?.fr, entry.alt?.en];

  return texts.every(isFilled);
}

export function validateEntries(entries: MetaEntry[], existingFiles: string[]): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  entries.forEach((entry, index) => {
    const where = `Photo ${index + 1} (${entry.file})`;
    const id = photoIdFromFile(entry.file);

    if (!hasAllTexts(entry)) {
      errors.push(`${where} : les titres et descriptions FR et EN sont obligatoires.`);
    }

    if (!isAcceptedExtension(entry.file)) {
      errors.push(`${where} : format refusé (JPEG, PNG, TIFF ou WebP seulement).`);
    } else if (!existingFiles.includes(entry.file)) {
      errors.push(`${where} : fichier introuvable dans photos-src/.`);
    }

    if (seenIds.has(id)) {
      errors.push(`${where} : une autre photo donne l'identifiant « ${id} », renomme le fichier.`);
    }

    seenIds.add(id);
  });

  return errors;
}

function sameTexts(first: MetaEntry, second: MetaEntry): boolean {
  return (
    first.file === second.file &&
    JSON.stringify(first.title) === JSON.stringify(second.title) &&
    JSON.stringify(first.alt) === JSON.stringify(second.alt)
  );
}

export function describeChanges(before: MetaEntry[], after: MetaEntry[]): GalleryChanges {
  const beforeById = new Map(before.map((entry) => [photoIdFromFile(entry.file), entry]));
  const afterIds = after.map((entry) => photoIdFromFile(entry.file));
  const keptBefore = [...beforeById.keys()].filter((id) => afterIds.includes(id));
  const keptAfter = afterIds.filter((id) => beforeById.has(id));
  let edited = 0;

  for (const entry of after) {
    const previous = beforeById.get(photoIdFromFile(entry.file));

    if (previous && !sameTexts(previous, entry)) {
      edited += 1;
    }
  }

  return {
    added: after.length - keptAfter.length,
    edited,
    removed: before.length - keptBefore.length,
    reordered: keptBefore.join('/') !== keptAfter.join('/'),
  };
}

function withCount(count: number, word: string): string {
  if (count === 1) {
    return `1 ${word}`;
  }

  return `${count} ${word}s`;
}

export function commitMessage(changes: GalleryChanges): string | null {
  const parts: string[] = [];

  if (changes.added === 1) {
    parts.push('1 photo ajoutée');
  }

  if (changes.added > 1) {
    parts.push(`${changes.added} photos ajoutées`);
  }

  if (changes.edited > 0) {
    parts.push(withCount(changes.edited, 'modifiée'));
  }

  if (changes.removed > 0) {
    parts.push(withCount(changes.removed, 'supprimée'));
  }

  if (changes.reordered) {
    parts.push('ordre changé');
  }

  if (parts.length === 0) {
    return null;
  }

  return `feat: galerie, ${parts.join(', ')}`;
}

function isGalleryPath(path: string): boolean {
  return GALLERY_PATHS.some((galleryPath) => {
    return path === galleryPath || path.startsWith(`${galleryPath}/`);
  });
}

export function onlyGalleryFiles(paths: string[]): boolean {
  return paths.every(isGalleryPath);
}
