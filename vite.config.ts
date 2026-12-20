import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Les headers de production (Azure) sont la source de vérité : `vite preview` les réutilise
 *  pour que la CSP stricte soit testée localement exactement comme en ligne. */
const swaConfig = JSON.parse(readFileSync(new URL('./staticwebapp.config.json', import.meta.url), 'utf8')) as {
  globalHeaders: Record<string, string>;
};

/** Génère robots.txt et sitemap.xml à partir de VITE_SITE_URL (variable SITE_URL en CI). */
function seoFiles(siteUrl: string): Plugin {
  const routes = ['/', '/projets/esteban', '/projets/hack4impact', '/projets/ce-site'];
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
      const urls = routes.map((r) => `  <url><loc>${siteUrl}${r === '/' ? '/' : r}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '');

  return {
    plugins: [react(), tailwindcss(), seoFiles(siteUrl)],
    // Même valeur de repli pour %VITE_SITE_URL% dans index.html.
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl) },
    build: {
      // Aucun asset en data: URI : les polices doivent venir de 'self' (font-src 'self').
      assetsInlineLimit: 0,
      target: 'es2022',
      sourcemap: false,
      rolldownOptions: {
        output: {
          // Bibliothèques dans des fichiers séparés : mieux mises en cache entre deux déploiements.
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router|cookie|set-cookie-parser)[\\/]/ },
              { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils|lenis)[\\/]/ },
            ],
          },
        },
      },
    },
    preview: {
      headers: swaConfig.globalHeaders,
    },
  };
});
