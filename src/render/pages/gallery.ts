import { content, photos } from '../../content';
import type { Exif, Locale, Photo } from '../../content/types';
import { html, type SafeHtml } from '../html';

const thumbnailSizes = '(min-width: 700px) 33vw, 50vw';
const dialogSizes = '90vw';

function buildSrcset(photo: Photo, extension: string): string {
  return photo.sizes
    .map((width) => `/photos/${photo.id}-${width}.${extension} ${width}w`)
    .join(', ');
}

function formatSettings(exif: Exif, locale: Locale): string {
  const aperture = locale === 'fr' ? String(exif.aperture).replace('.', ',') : exif.aperture;

  return [exif.shutter, `f/${aperture}`, `ISO ${exif.iso}`, `${exif.focalLength} mm`].join(' · ');
}

function renderPhotoItem(locale: Locale, photo: Photo): SafeHtml {
  const largestWidth = photo.sizes[photo.sizes.length - 1];
  const settings = formatSettings(photo.exif, locale);

  return html`<li class="photo-item">
    <button
      class="photo-button"
      type="button"
      data-photo-srcset="${buildSrcset(photo, 'webp')}"
      data-photo-src="/photos/${photo.id}-${largestWidth}.webp"
      data-photo-alt="${photo.alt[locale]}"
      data-photo-title="${photo.title[locale]}"
      data-photo-settings="${settings}"
    >
      <picture>
        <source
          type="image/avif"
          srcset="${buildSrcset(photo, 'avif')}"
          sizes="${thumbnailSizes}"
        />
        <img
          src="/photos/${photo.id}-${photo.sizes[0]}.webp"
          srcset="${buildSrcset(photo, 'webp')}"
          sizes="${thumbnailSizes}"
          width="${photo.width}"
          height="${photo.height}"
          alt="${photo.alt[locale]}"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </button>
    <p class="photo-settings">${settings}</p>
  </li>`;
}

function renderDialog(closeLabel: string): SafeHtml {
  return html`<dialog class="photo-dialog" data-photo-dialog aria-labelledby="photo-dialog-title">
    <img class="photo-dialog-image" sizes="${dialogSizes}" alt="" />
    <p class="photo-dialog-title" id="photo-dialog-title"></p>
    <p class="photo-settings photo-dialog-settings"></p>
    <button class="button" type="button" data-photo-close>${closeLabel}</button>
  </dialog>`;
}

export function renderGallery(locale: Locale): SafeHtml {
  const { ui } = content[locale];
  const head = html`<section class="page-head">
    <h1>${ui.gallery.title}</h1>
  </section>`;

  if (photos.length === 0) {
    return html`${head}
      <p class="gallery-empty">${ui.gallery.empty}</p>`;
  }

  const items = photos.map((photo) => renderPhotoItem(locale, photo));

  return html`${head}
    <div data-gallery-page>
      <ul class="photo-grid">
        ${items}
      </ul>
      ${renderDialog(ui.gallery.close)}
    </div>`;
}
