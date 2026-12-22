import { content } from '../../content';
import type { Locale } from '../../content/types';
import { html, type SafeHtml } from '../html';
import { localePath } from '../layout';

function renderMessage(locale: Locale): SafeHtml {
  const { notFound } = content[locale].ui;

  return html`<section class="not-found" lang="${locale}">
    <h1>${notFound.title}</h1>
    <p>${notFound.body}</p>
    <a href="${localePath(locale, '/')}">${notFound.back}</a>
  </section>`;
}

export function renderNotFoundBody(): SafeHtml {
  return html`${renderMessage('fr')} ${renderMessage('en')}`;
}
