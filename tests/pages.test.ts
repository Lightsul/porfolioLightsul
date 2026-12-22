import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { listPages } from '../src/render/routes';

const distFolder = join(new URL('..', import.meta.url).pathname, 'dist');
const siteUrl = (process.env.VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '');
const pages = listPages(siteUrl);

function fileFor(pagePath: string): string {
  if (pagePath.endsWith('.html')) {
    return join(distFolder, pagePath);
  }

  return join(distFolder, pagePath, 'index.html');
}

describe.skipIf(!existsSync(distFolder))('pages construites', () => {
  it('chaque page listée existe dans dist/', () => {
    const missing = pages.filter((page) => !existsSync(fileFor(page.path)));

    expect(missing.map((page) => page.path)).toEqual([]);
  });

  it('le sitemap contient exactement les pages du sitemap', () => {
    const sitemap = readFileSync(join(distFolder, 'sitemap.xml'), 'utf8');
    const found = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const expected = pages.filter((page) => page.inSitemap).map((page) => siteUrl + page.path);

    expect(found.sort()).toEqual(expected.sort());
  });

  it('robots.txt pointe vers le sitemap', () => {
    const robots = readFileSync(join(distFolder, 'robots.txt'), 'utf8');

    expect(robots).toContain(`Sitemap: ${siteUrl}/sitemap.xml`);
  });
});
