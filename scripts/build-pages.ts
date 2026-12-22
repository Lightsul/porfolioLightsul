import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { listPages, type Assets } from '../src/render/routes';

const distFolder = 'dist';
const entryName = 'src/client/main.ts';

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

const assets = readAssets();

for (const page of listPages()) {
  const outputFile = outputFileFor(page.path);

  mkdirSync(dirname(outputFile), { recursive: true });
  writeFileSync(outputFile, page.render(assets));
}

// Le manifeste ne sert qu'au build
rmSync(join(distFolder, '.vite'), { recursive: true, force: true });
