import { siteImages } from '../content';
import type { ImageRef, Project, UiCopy } from '../content/types';
import { renderDemo } from './demos';
import { html } from './html';
import type { SafeHtml } from './html';

function buildSrcset(key: string, widths: readonly number[], extension: string): string {
  return widths.map((width) => `/images/${key}-${width}.${extension} ${width}w`).join(', ');
}

export function picture(
  ref: ImageRef,
  sizes: string,
  comingLabel: string,
  loading: 'lazy' | 'eager' = 'lazy',
): SafeHtml {
  const image = siteImages[ref.key];

  if (!image) {
    return html`<div class="photo-coming">${comingLabel}</div>`;
  }

  const largestWidth = image.sizes[image.sizes.length - 1];

  return html`<picture>
    <source
      type="image/avif"
      srcset="${buildSrcset(ref.key, image.sizes, 'avif')}"
      sizes="${sizes}"
    />
    <img
      src="/images/${ref.key}-${largestWidth}.webp"
      srcset="${buildSrcset(ref.key, image.sizes, 'webp')}"
      sizes="${sizes}"
      width="${image.width}"
      height="${image.height}"
      alt="${ref.alt}"
      loading="${loading}"
      decoding="async"
    />
  </picture>`;
}

export function externalLink(href: string, label: string): SafeHtml {
  return html`<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function renderProjectText(project: Project): SafeHtml {
  return html`<small class="who">${project.context}, ${project.period}</small>
    <h3>${project.title}</h3>
    <p>${project.short}</p>
    <p class="stack">${project.stack.join(', ')}</p>`;
}

// href est passé par l'appelant : parts.ts ne connaît pas la langue
export function projectRow(
  project: Project,
  ui: UiCopy,
  side: 'left' | 'right',
  href: string,
): SafeHtml {
  return html`<article class="row row-${side}">
    ${renderDemo(project.demo, ui.demos)}
    <div class="row-text">
      ${renderProjectText(project)}
      <a class="button button-light" href="${href}">${ui.project.seeProject}</a>
    </div>
  </article>`;
}

export function projectCard(project: Project, ui: UiCopy): SafeHtml {
  return html`<article class="card">
    ${renderDemo(project.demo, ui.demos)} ${renderProjectText(project)}
  </article>`;
}
