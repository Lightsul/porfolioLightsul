import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { assembleEmail } from '../src/lib/email';

const ROOT = new URL('..', import.meta.url).pathname;
const walk = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
        d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)],
      )
    : [];

/** sharp plutôt qu'exifr : exifr ne lit pas le WebP et rate l'EXIF des AVIF. Une image illisible fait échouer le test. */
const hasMetadata = async (image: string | Buffer) => {
  const m = await sharp(image).metadata();
  return Boolean(m.exif ?? m.xmp ?? m.iptc);
};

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
    const images = walk(join(ROOT, 'public')).filter((f) =>
      /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i.test(f),
    );
    expect(images.length).toBeGreaterThan(0);
    const leaks: string[] = [];
    // TIFF : sharp n'y expose pas toujours l'EXIF, et ce n'est pas un format web.
    for (const f of images) if (/\.tiff?$/i.test(f) || (await hasMetadata(f))) leaks.push(f);
    expect(leaks).toEqual([]);
  });
});

describe('courriel', () => {
  it('assembleEmail reconstitue une adresse valide', () => {
    expect(assembleEmail()).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
  });

  it("l'adresse complète n'apparaît dans aucun fichier source ni dans dist/", () => {
    const address = assembleEmail();
    const files = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'dist'))].filter((f) =>
      /\.(html|js|css|ts|tsx|json|txt|xml)$/.test(f),
    );
    const hits = files.filter((f) => readFileSync(f, 'utf8').includes(address));
    expect(hits).toEqual([]);
  });
});

describe('build de production compatible avec la CSP stricte', () => {
  const dist = join(ROOT, 'dist');
  const html = walk(dist).filter((f) => f.endsWith('.html'));

  it.skipIf(!existsSync(dist))(
    'aucun script inline, aucun style inline, aucun attribut on*',
    () => {
      for (const f of html) {
        const src = readFileSync(f, 'utf8');
        expect(src, f).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
        expect(src, f).not.toMatch(/<style[\s>]/i);
        expect(src, f).not.toMatch(/\sstyle=/i);
        expect(src, f).not.toMatch(/\son[a-z]+=/i);
      }
    },
  );

  it.skipIf(!existsSync(dist))('aucune police ni ressource en data: URI dans le CSS', () => {
    for (const f of walk(dist).filter((x) => x.endsWith('.css'))) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/url\(["']?data:(font|application)/i);
    }
  });

  it.skipIf(!existsSync(dist))("aucune URL vers un domaine tiers n'est chargée par le HTML", () => {
    for (const f of html) {
      const src = readFileSync(f, 'utf8');
      // rel="canonical" n'est pas une ressource chargée : on l'exclut.
      const loads = [...src.matchAll(/<(?:script|link)\b[^>]*>/gi)]
        .map((m) => m[0])
        .filter((tag) => !/rel="(canonical|alternate)"/i.test(tag))
        .map((tag) => /(?:src|href)="(https?:[^"]+)"/i.exec(tag)?.[1])
        .filter(Boolean);
      expect(loads, f).toEqual([]);
    }
  });
});

describe('headers de sécurité', () => {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'staticwebapp.config.json'), 'utf8')) as {
    globalHeaders: Record<string, string>;
    trailingSlash?: string;
    navigationFallback?: unknown;
    responseOverrides: Record<string, { rewrite: string }>;
  };
  const h = cfg.globalHeaders;

  it('CSP stricte sans unsafe-inline ni unsafe-eval', () => {
    const csp = h['Content-Security-Policy'] ?? '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toMatch(/unsafe-(inline|eval)/);
  });

  it('tous les headers attendus sont présents', () => {
    for (const k of [
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Cross-Origin-Opener-Policy',
      'Cross-Origin-Resource-Policy',
      'X-Frame-Options',
    ]) {
      expect(h[k], k).toBeTruthy();
    }
  });

  it('vraies 404 et adresses avec barre finale', () => {
    expect(cfg).not.toHaveProperty('navigationFallback');
    expect(cfg.trailingSlash).toBe('always');
    expect(cfg.responseOverrides['404']?.rewrite).toBe('/404.html');
  });
});
