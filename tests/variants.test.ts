import { mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hasFreshVariants } from '../scripts/variants';

let folder: string;
let original: string;

function writeAt(path: string, time: Date): void {
  writeFileSync(path, 'x');
  utimesSync(path, time, time);
}

function writeVariants(time: Date): void {
  for (const width of [640, 1280]) {
    writeAt(join(folder, `a-${width}.avif`), time);
    writeAt(join(folder, `a-${width}.webp`), time);
  }
}

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'variantes-'));
  original = join(folder, 'a.jpg');
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

describe('variantes de la galerie', () => {
  it('garde des variantes plus récentes que l’original', () => {
    writeAt(original, new Date('2026-01-01'));
    writeVariants(new Date('2026-02-01'));

    expect(hasFreshVariants(original, folder, 'a', [640, 1280])).toBe(true);
  });

  it('réencode un original remplacé sous le même nom', () => {
    writeVariants(new Date('2026-02-01'));
    writeAt(original, new Date('2026-03-01'));

    expect(hasFreshVariants(original, folder, 'a', [640, 1280])).toBe(false);
  });

  it('réencode si une variante manque', () => {
    writeAt(original, new Date('2026-01-01'));
    writeVariants(new Date('2026-02-01'));
    rmSync(join(folder, 'a-1280.webp'));

    expect(hasFreshVariants(original, folder, 'a', [640, 1280])).toBe(false);
  });
});
