import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { listPages, type Assets, type PageEntry } from '../src/render/routes';

const distFolder = 'dist';
const entryName = 'src/client/main.ts';
// Ce script tourne hors de Vite : il lit lui-même la variable d'environnement
const siteUrl = (process.env.VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '');

interface ManifestEntry {
  file: string;
  css?: string[];
}

function readAssets(): Assets {
  const manifestPath = join(distFolder, '.vite', 'manifest.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Record<string, ManifestEntry>;
  const entry = manifest[entryName];

  if (!entry) {
    throw new Error(`Entrée ${entryName} absente du manifeste Vite`);
  }

  return {
    scripts: [`/${entry.file}`],
    styles: (entry.css ?? []).map((file) => `/${file}`),
  };
}

function outputFileFor(pagePath: string): string {
  if (pagePath.endsWith('.html')) {
    return join(distFolder, pagePath);
  }

  return join(distFolder, pagePath, 'index.html');
}

function buildSitemap(pages: PageEntry[]): string {
  const urls = pages
    .filter((page) => page.inSitemap)
    .map((page) => `  <url><loc>${siteUrl}${page.path}</loc></url>`);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

function buildRobots(): string {
  return ['User-agent: *', 'Allow: /', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n');
}

const assets = readAssets();
const pages = listPages(siteUrl);

for (const page of pages) {
  const outputFile = outputFileFor(page.path);

  mkdirSync(dirname(outputFile), { recursive: true });
  writeFileSync(outputFile, page.render(assets));
}

writeFileSync(join(distFolder, 'sitemap.xml'), buildSitemap(pages));
writeFileSync(join(distFolder, 'robots.txt'), buildRobots());

// Le manifeste ne sert qu'au build
rmSync(join(distFolder, '.vite'), { recursive: true, force: true });
