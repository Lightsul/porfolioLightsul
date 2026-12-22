import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { devPagesPlugin } from './src/render/dev-plugin';

/** Les headers de production (Azure) sont la source de vérité : `vite preview` les réutilise
 *  pour que la CSP stricte soit testée localement exactement comme en ligne. */
const swaConfig = JSON.parse(
  readFileSync(new URL('./staticwebapp.config.json', import.meta.url), 'utf8'),
) as {
  globalHeaders: Record<string, string>;
};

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
    headers: swaConfig.globalHeaders,
  },
});
