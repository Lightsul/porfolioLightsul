import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { devPagesPlugin } from './src/render/dev-plugin';

interface VercelConfig {
  headers: { source: string; headers: { key: string; value: string }[] }[];
}

// Les headers de production (Vercel) sont la source de vérité : `vite preview` réutilise
// ceux de toutes les pages pour tester la CSP stricte en local comme en ligne.
const vercelConfig = JSON.parse(
  readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'),
) as VercelConfig;
const allPagesRule = vercelConfig.headers.find((rule) => rule.source === '/(.*)');
const productionHeaders = Object.fromEntries(
  (allPagesRule?.headers ?? []).map((header) => [header.key, header.value]),
);

export default defineConfig({
  appType: 'mpa',
  plugins: [devPagesPlugin()],
  build: {
    manifest: true,
    rolldownOptions: {
      input: 'src/client/main.ts',
    },
    // Aucun asset en data: URI : les polices doivent venir de 'self' (font-src 'self').
    assetsInlineLimit: 0,
    target: 'es2022',
    sourcemap: false,
  },
  preview: {
    headers: productionHeaders,
  },
});
