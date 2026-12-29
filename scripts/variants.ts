import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Une variante plus ancienne que l'original vient d'une version précédente de la photo
export function hasFreshVariants(
  original: string,
  outputFolder: string,
  id: string,
  widths: number[],
): boolean {
  const originalTime = statSync(original).mtimeMs;

  for (const width of widths) {
    for (const format of ['avif', 'webp']) {
      const variant = join(outputFolder, `${id}-${width}.${format}`);

      if (!existsSync(variant) || statSync(variant).mtimeMs < originalTime) {
        return false;
      }
    }
  }

  return true;
}
