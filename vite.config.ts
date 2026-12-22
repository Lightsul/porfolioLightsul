import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';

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

  return {
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl) },
    build: {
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
