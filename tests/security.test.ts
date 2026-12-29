import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { assembleEmail } from '../src/lib/email';

const ROOT = new URL('..', import.meta.url).pathname;

function walk(folder: string): string[] {
  if (!existsSync(folder)) {
    return [];
  }

  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return walk(join(folder, entry.name));
    }

    return [join(folder, entry.name)];
  });
}

// sharp plutôt qu'exifr : exifr ne lit pas le WebP et rate l'EXIF des AVIF.
// Une image illisible fait échouer le test.
async function hasMetadata(image: string | Buffer): Promise<boolean> {
  const metadata = await sharp(image).metadata();

  return Boolean(metadata.exif ?? metadata.xmp ?? metadata.iptc);
}

describe('vie privée des photos', () => {
  it.each(['jpeg', 'png', 'webp', 'avif'] as const)(
    'le contrôle détecte le GPS dans un fichier %s',
    async (format) => {
      const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: 'red' } })
        .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '45/1 30/1 0/1' } })
        .toFormat(format)
        .toBuffer();
      expect(await hasMetadata(image)).toBe(true);
    },
  );

  it('aucune image de public/ ne contient de métadonnées (GPS, EXIF, XMP, IPTC)', async () => {
    const images = walk(join(ROOT, 'public')).filter((file) =>
      /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i.test(file),
    );
    const leaks: string[] = [];

    expect(images.length).toBeGreaterThan(0);

    for (const file of images) {
      // TIFF : sharp n'y expose pas toujours l'EXIF, et ce n'est pas un format web.
      const isTiff = /\.tiff?$/i.test(file);

      if (isTiff || (await hasMetadata(file))) {
        leaks.push(file);
      }
    }

    expect(leaks).toEqual([]);
  });
});

describe('courriel', () => {
  it('assembleEmail reconstitue une adresse valide', () => {
    expect(assembleEmail()).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
  });

  it("l'adresse complète n'apparaît dans aucun fichier source ni dans dist/", () => {
    const address = assembleEmail();
    const files = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'dist'))].filter((file) =>
      /\.(html|js|css|ts|tsx|json|txt|xml)$/.test(file),
    );
    const hits = files.filter((file) => readFileSync(file, 'utf8').includes(address));
    expect(hits).toEqual([]);
  });
});

describe('build de production compatible avec la CSP stricte', () => {
  const dist = join(ROOT, 'dist');
  const html = walk(dist).filter((file) => file.endsWith('.html'));

  it.skipIf(!existsSync(dist))(
    'aucun script inline, aucun style inline, aucun attribut on*',
    () => {
      for (const file of html) {
        const src = readFileSync(file, 'utf8');
        expect(src, file).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
        expect(src, file).not.toMatch(/<style[\s>]/i);
        expect(src, file).not.toMatch(/\sstyle=/i);
        expect(src, file).not.toMatch(/\son[a-z]+=/i);
      }
    },
  );

  it.skipIf(!existsSync(dist))('aucune police ni ressource en data: URI dans le CSS', () => {
    for (const file of walk(dist).filter((file) => file.endsWith('.css'))) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/url\(["']?data:(font|application)/i);
    }
  });

  it.skipIf(!existsSync(dist))("aucune URL vers un domaine tiers n'est chargée par le HTML", () => {
    for (const file of html) {
      const src = readFileSync(file, 'utf8');
      // rel="canonical" n'est pas une ressource chargée : on l'exclut.
      const loads = [...src.matchAll(/<(?:script|link)\b[^>]*>/gi)]
        .map((match) => match[0])
        .filter((tag) => !/rel="(canonical|alternate)"/i.test(tag))
        .map((tag) => /(?:src|href)="(https?:[^"]+)"/i.exec(tag)?.[1])
        .filter(Boolean);
      expect(loads, file).toEqual([]);
    }
  });

  it.skipIf(!existsSync(dist))("l'outil admin n'est pas dans dist", () => {
    const textFiles = walk(dist).filter((file) => /\.(html|js|css|json|txt|xml)$/.test(file));

    for (const file of textFiles) {
      const text = readFileSync(file, 'utf8');

      expect(text, file).not.toContain('jeton-admin');
      expect(text, file).not.toContain('/api/enregistrer');
    }
  });
});

describe('headers de sécurité', () => {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as {
    trailingSlash: boolean;
    outputDirectory: string;
    rewrites?: unknown;
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  const allPagesRule = cfg.headers.find((rule) => rule.source === '/(.*)');
  const headers = Object.fromEntries(
    (allPagesRule?.headers ?? []).map((header) => [header.key, header.value]),
  );

  it('CSP stricte sans unsafe-inline ni unsafe-eval', () => {
    const csp = headers['Content-Security-Policy'] ?? '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toMatch(/unsafe-(inline|eval)/);
  });

  it('tous les headers attendus sont présents', () => {
    for (const name of [
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Cross-Origin-Opener-Policy',
      'Cross-Origin-Resource-Policy',
      'X-Frame-Options',
    ]) {
      expect(headers[name], name).toBeTruthy();
    }
  });

  it('vraies 404 et adresses avec barre finale', () => {
    // Vercel sert dist/404.html tout seul ; une réécriture globale le masquerait
    expect(cfg).not.toHaveProperty('rewrites');
    expect(cfg.trailingSlash).toBe(true);
    expect(cfg.outputDirectory).toBe('dist');
  });
});
