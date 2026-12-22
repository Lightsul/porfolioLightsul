import { content } from '../../content';
import type { Locale, OutsideItem, ProjectGroup } from '../../content/types';
import { html, type SafeHtml } from '../html';
import { localePath } from '../layout';
import { picture, projectCard, projectRow } from '../parts';

function renderPlate(locale: Locale, color: 'blue' | 'red'): SafeHtml {
  const { photoComing } = content[locale].ui;
  const image = picture(
    { key: 'portrait', alt: '' },
    '(max-width: 760px) 90vw, 55vw',
    photoComing,
    'eager',
  );

  return html`<div class="plate ${color}">${image}</div>`;
}

function renderFilmText(texts: readonly string[]): SafeHtml {
  return html`${texts.map((text) => html`<span>${text}</span>`)}`;
}

function renderPortrait(locale: Locale): SafeHtml {
  const { hero } = content[locale].ui;

  return html`<figure
    class="ink is-registered"
    data-ink
    role="img"
    aria-label="${hero.portraitAlt}"
  >
    <div class="roll left">${renderFilmText(hero.filmTop)}</div>
    <div class="roll right">${renderFilmText(hero.filmSettings)}</div>
    ${renderPlate(locale, 'blue')} ${renderPlate(locale, 'red')}
  </figure>`;
}

function renderIntroduction(locale: Locale): SafeHtml {
  const { hero } = content[locale].ui;
  const [greeting, introduction, name] = hero.greeting;

  return html`<div class="hero-text">
    <h1>${greeting}<br />${introduction}<br />${name}</h1>
    <p class="tagline">${hero.tagline}</p>
    <div class="hero-actions">
      <a class="button" href="#projets">${hero.seeProjects}</a>
      <button
        class="button button-light"
        type="button"
        data-copy-email
        data-copied="${hero.copied}"
      >
        ${hero.copyEmail}
      </button>
    </div>
  </div>`;
}

function projectsOfGroup(locale: Locale, group: ProjectGroup) {
  return content[locale].projects.filter((project) => project.group === group);
}

function renderNowSection(locale: Locale): SafeHtml {
  const { ui } = content[locale];
  const rows = projectsOfGroup(locale, 'now').map((project, index) => {
    const side = index % 2 === 0 ? 'left' : 'right';
    const href = localePath(locale, `/projets/${project.slug}/`);

    return projectRow(project, ui, side, href);
  });

  return html`<section class="section" id="projets">
    <h2>${ui.sections.now}</h2>
    ${rows}
  </section>`;
}

function renderHackathonSection(locale: Locale): SafeHtml {
  const { ui } = content[locale];
  const cards = projectsOfGroup(locale, 'hackathon').map((project) => projectCard(project, ui));

  return html`<section class="section dark-band">
    <h2>${ui.sections.hackathon.title}</h2>
    <p class="section-intro">${ui.sections.hackathon.intro}</p>
    <div class="columns columns-two">${cards}</div>
  </section>`;
}

function renderOtherSection(locale: Locale): SafeHtml {
  const { ui } = content[locale];
  const cards = projectsOfGroup(locale, 'other').map((project) => projectCard(project, ui));

  return html`<section class="section">
    <h2>${ui.sections.other}</h2>
    <div class="columns columns-three">${cards}</div>
  </section>`;
}

function renderOutsideItem(item: OutsideItem, photoComing: string): SafeHtml {
  return html`<article class="outside-item">
    <div class="outside-photo">
      ${picture(item.image, '(max-width: 760px) 90vw, 45vw', photoComing)}
    </div>
    <small class="who">${item.context}</small>
    <h3>${item.title}</h3>
    <p>${item.text}</p>
  </article>`;
}

function renderOutsideSection(locale: Locale): SafeHtml {
  const { ui, outside } = content[locale];
  const items = outside.map((item) => renderOutsideItem(item, ui.photoComing));

  return html`<section class="section">
    <h2>${ui.sections.outside}</h2>
    <div class="columns columns-two">${items}</div>
    <a class="button button-light outside-button" href="${localePath(locale, '/galerie/')}">
      ${ui.sections.seeGallery}
    </a>
  </section>`;
}

function renderContactSection(locale: Locale): SafeHtml {
  const { sections, hero } = content[locale].ui;

  return html`<section class="section red-band" id="contact">
    <h2>${sections.contactTitle}</h2>
    <p class="section-intro">${sections.contactBody}</p>
    <button class="button button-light" type="button" data-copy-email data-copied="${hero.copied}">
      ${hero.copyEmail}
    </button>
  </section>`;
}

export function renderHome(locale: Locale): SafeHtml {
  return html`<section class="hero">
      ${renderIntroduction(locale)} ${renderPortrait(locale)}
    </section>
    ${renderNowSection(locale)} ${renderHackathonSection(locale)} ${renderOtherSection(locale)}
    ${renderOutsideSection(locale)} ${renderContactSection(locale)}`;
}
