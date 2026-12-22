import { content } from '../../content';
import type { Locale, TimelineEntry } from '../../content/types';
import { html, type SafeHtml } from '../html';

function renderEntry(entry: TimelineEntry): SafeHtml {
  const points = entry.points.map((point) => html`<li>${point}</li>`);
  const place = entry.place ? html`<span class="timeline-place">${entry.place}</span>` : '';

  return html`<li class="timeline-entry">
    <small class="who">${entry.period}</small>
    <h2>${entry.role}</h2>
    <p class="timeline-where">
      <span class="timeline-organization">${entry.organization}</span>
      ${place}
    </p>
    <ul class="timeline-points">
      ${points}
    </ul>
  </li>`;
}

export function renderTimeline(locale: Locale): SafeHtml {
  const { ui, timeline } = content[locale];
  const entries = timeline.map(renderEntry);

  return html`<section class="page-head">
      <h1>${ui.timeline.title}</h1>
    </section>
    <ol class="timeline">
      ${entries}
    </ol>`;
}
