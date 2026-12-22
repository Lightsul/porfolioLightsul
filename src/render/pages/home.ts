import { content } from '../../content';
import type { Locale } from '../../content/types';
import { html, type SafeHtml } from '../html';
import { picture } from '../parts';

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

export function renderHome(locale: Locale): SafeHtml {
  return html`<section class="hero">
    ${renderIntroduction(locale)} ${renderPortrait(locale)}
  </section>`;
}
