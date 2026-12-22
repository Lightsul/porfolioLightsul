import { content } from '../../content';
import type { Locale, Project } from '../../content/types';
import { html, type SafeHtml } from '../html';
import { localePath } from '../layout';

function renderProjectItem(locale: Locale, project: Project): SafeHtml {
  const { ui } = content[locale];
  const href = localePath(locale, `/projets/${project.slug}/`);

  return html`<article class="list-item">
    <small class="who">${project.context}, ${project.period}</small>
    <h2>${project.title}</h2>
    <p>${project.short}</p>
    <a class="button button-light" href="${href}">${ui.project.seeProject}</a>
  </article>`;
}

export function renderProjects(locale: Locale): SafeHtml {
  const { ui, projects } = content[locale];
  const items = projects.map((project) => renderProjectItem(locale, project));
  const siteCaseHref = localePath(locale, '/projets/ce-site/');

  return html`<section class="page-head">
      <h1>${ui.projectsPage.title}</h1>
      <p class="section-intro">${ui.projectsPage.intro}</p>
    </section>
    <div class="project-list">${items}</div>
    <p class="list-site-case">
      <a class="button" href="${siteCaseHref}">${ui.siteCase.title}</a>
    </p>`;
}
