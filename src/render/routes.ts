import { html } from './html';

export interface Assets {
  scripts: string[];
  styles: string[];
}

export interface PageEntry {
  path: string;
  render(assets: Assets): string;
}

// Page temporaire, remplacée quand le vrai contenu arrive
function renderHome(assets: Assets): string {
  const styleLinks = assets.styles.map((href) => html`<link rel="stylesheet" href="${href}" />`);
  const scriptTags = assets.scripts.map(
    (src) => html`<script type="module" src="${src}"></script>`,
  );

  return html`<!doctype html>
    <html lang="fr">
      <head>
        <meta charset="utf-8" />
        <title>Edwin Yang</title>
        ${styleLinks} ${scriptTags}
      </head>
      <body>
        <h1>Salut</h1>
      </body>
    </html>`.value;
}

export function listPages(): PageEntry[] {
  return [{ path: '/', render: renderHome }];
}
