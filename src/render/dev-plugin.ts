import type { Plugin } from 'vite';
import type { PageEntry } from './routes';

const siteUrl = (process.env.VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '');

export function devPagesPlugin(): Plugin {
  return {
    name: 'dev-pages',

    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const acceptsHtml = request.headers.accept?.includes('text/html');

        if (request.method !== 'GET' || !acceptsHtml) {
          return next();
        }

        try {
          const url = request.url ?? '/';
          const pathname = url.split('?')[0];
          const routes = await server.ssrLoadModule('/src/render/routes.ts');
          const pages = routes.listPages(siteUrl) as PageEntry[];
          const page = pages.find((entry) => entry.path === pathname);

          if (!page) {
            return next();
          }

          const assets = { scripts: ['/src/client/main.ts'], styles: [] };
          const pageHtml = await server.transformIndexHtml(url, page.render(assets));

          response.setHeader('Content-Type', 'text/html');
          response.end(pageHtml);
        } catch (error) {
          server.ssrFixStacktrace(error as Error);
          next(error);
        }
      });
    },

    handleHotUpdate({ file, server }) {
      const isRenderSource = file.includes('/src/render/') || file.includes('/src/content/');

      if (isRenderSource) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}
