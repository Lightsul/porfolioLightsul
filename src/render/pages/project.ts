import { content } from '../../content';
import type { Locale, Project, ProjectSlug } from '../../content/types';
import { renderDemo } from '../demos';
import { html, type SafeHtml } from '../html';
import { localePath } from '../layout';
import { picture } from '../parts';

function findProjectAt(locale: Locale, index: number): Project {
  const project = content[locale].projects[index];

  if (!project) {
    throw new Error(`Aucun projet à la position ${index}`);
  }

  return project;
}

function renderImage(locale: Locale, project: Project): SafeHtml {
  if (!project.image) {
    return html``;
  }

  const { photoComing } = content[locale].ui;
  const sizes = '(max-width: 900px) 90vw, 700px';

  return html`<figure class="project-image">${picture(project.image, sizes, photoComing)}</figure>`;
}

export function renderProject(locale: Locale, slug: ProjectSlug): SafeHtml {
  const { ui } = content[locale];
  const { projects } = content[locale];
  const index = projects.findIndex((candidate) => candidate.slug === slug);
  const project = findProjectAt(locale, index);
  // Le dernier projet revient au premier
  const next = findProjectAt(locale, (index + 1) % projects.length);
  const paragraphs = project.paragraphs.map((text) => html`<p>${text}</p>`);
  const highlights = project.highlights.map((text) => html`<li>${text}</li>`);
  const hasHighlights = project.highlights.length > 0;

  return html`<article class="project-page">
    <header class="page-head">
      <small class="who">${project.context}, ${project.period}</small>
      <h1>${project.title}</h1>
      <p class="lead">${project.short}</p>
    </header>
    ${renderDemo(project.demo, ui.demos)} ${renderImage(locale, project)}
    <div class="project-body">
      ${paragraphs}
      ${
        hasHighlights &&
        html`<ul class="highlights">
          ${highlights}
        </ul>`
      }
      <p class="stack"><strong>${ui.project.stack}</strong> ${project.stack.join(', ')}</p>
    </div>
    <nav class="project-nav">
      <a class="button button-light" href="${localePath(locale, '/projets/')}">
        ${ui.project.allProjects}
      </a>
      <a
        class="button"
        rel="next"
        data-next-project
        href="${localePath(locale, `/projets/${next.slug}/`)}"
      >
        ${ui.project.next} <span class="next-title">${next.title}</span>
      </a>
    </nav>
  </article>`;
}
