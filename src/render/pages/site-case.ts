import { content } from '../../content';
import { links } from '../../content/links';
import type { Locale } from '../../content/types';
import { html, type SafeHtml } from '../html';
import { localePath } from '../layout';
import { externalLink } from '../parts';

export function renderSiteCase(locale: Locale): SafeHtml {
  const { siteCase, project } = content[locale].ui;
  const points = siteCase.points.map(
    (point) =>
      html`<li>
        <h2>${point.title}</h2>
        <p>${point.body}</p>
      </li>`,
  );

  return html`<article class="project-page">
    <header class="page-head">
      <h1>${siteCase.title}</h1>
      <p class="lead">${siteCase.intro}</p>
    </header>
    <ul class="case-points">
      ${points}
    </ul>
    <p class="case-links">
      ${externalLink(`${links.repo}/blob/main/SECURITY.md`, siteCase.readSecurity)}
      ${externalLink(`${links.repo}#readme`, siteCase.readReadme)}
    </p>
    <nav class="project-nav">
      <a class="button button-light" href="${localePath(locale, '/projets/')}">
        ${project.allProjects}
      </a>
    </nav>
  </article>`;
}
