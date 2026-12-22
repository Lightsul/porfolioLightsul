import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import { devPagesPlugin } from './src/render/dev-plugin';

/** Les headers de production (Azure) sont la source de vérité : `vite preview` les réutilise
 *  pour que la CSP stricte soit testée localement exactement comme en ligne. */
const swaConfig = JSON.parse(
  readFileSync(new URL('./staticwebapp.config.json', import.meta.url), 'utf8'),
) as {
  globalHeaders: Record<string, string>;
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '');

  // Les pages sont rendues par un script séparé, qui lit cette variable
  process.env.VITE_SITE_URL = siteUrl;

  return {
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
      headers: swaConfig.globalHeaders,
    },
  };
});
