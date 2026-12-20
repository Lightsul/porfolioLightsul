import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { useLenis } from '../lib/smooth-scroll';
import type { GalleryItem } from './Gallery';
import { photoSrcSet } from './Gallery';
import { Histogram } from './Histogram';

interface Props {
  items: readonly GalleryItem[];
  index: number | null;
  onChange: (i: number | null) => void;
}

/** Lightbox sur <dialog> natif : focus piégé et restitué par le navigateur, Échap géré nativement. */
export function Lightbox({ items, index, onChange }: Props) {
  const { t, locale } = useLocale();
  const c = t.copy.photo;
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const item = index !== null ? items[index] : undefined;
  const open = item !== undefined;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!open) {
      if (d.open) d.close();
      return;
    }
    if (!d.open) d.showModal();
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    // Nettoyage plutôt que onClose : « retour » démonte la lightbox sans émettre l'événement close.
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = '';
    };
  }, [open, lenis]);

  const step = (dir: 1 | -1) => {
    if (index === null || items.length === 0) return;
    onChange((index + dir + items.length) % items.length);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  const photo = item?.kind === 'photo' ? item.photo : undefined;
  const title = photo ? photo.title[locale] : item ? `${c.placeholder} · ${String(item.kind === 'placeholder' ? item.n : 0).padStart(2, '0')}` : '';
  const L = c.exifLabels;
  const exifRows: [string, string][] = photo
    ? [
        [L.camera, photo.exif.camera],
        [L.lens, photo.exif.lens],
        [L.focal, photo.exif.focalLength ? `${photo.exif.focalLength} mm` : '—'],
        [L.aperture, photo.exif.aperture ? `f/${photo.exif.aperture}` : '—'],
        [L.shutter, photo.exif.shutter],
        [L.iso, photo.exif.iso ? String(photo.exif.iso) : '—'],
        ...(photo.exif.takenAt ? ([[L.date, photo.exif.takenAt]] as [string, string][]) : []),
      ]
    : [
        [L.camera, 'SONY α6100'],
        [L.lens, '—'],
        [L.focal, '—'],
        [L.aperture, '—'],
        [L.shutter, '—'],
        [L.iso, '—'],
      ];

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className="lightbox"
      data-lenis-prevent
      aria-labelledby="lightbox-title"
      onClose={() => onChange(null)}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      {item ? (
        <div className="grid h-full w-full grid-rows-[1fr_auto] lg:grid-cols-[1fr_360px] lg:grid-rows-1">
          <div className="relative flex min-h-0 items-center justify-center p-4 md:p-10">
            {photo ? (
              <picture className="contents">
                <source type="image/avif" srcSet={photoSrcSet(photo, 'avif')} sizes="(min-width: 1024px) 70vw, 100vw" />
                <source type="image/webp" srcSet={photoSrcSet(photo, 'webp')} sizes="(min-width: 1024px) 70vw, 100vw" />
                <img
                  src={`/photos/${photo.id}-1280.webp`}
                  alt={photo.alt[locale]}
                  width={photo.width}
                  height={photo.height}
                  className="max-h-full max-w-full rounded-sm object-contain"
                  style={{ backgroundImage: `url(${photo.lqip})`, backgroundSize: 'cover' }}
                />
              </picture>
            ) : (
              <div className="placeholder-surface flex aspect-[3/2] w-full max-w-4xl items-center justify-center rounded-sm border border-line">
                <span className="mono-label text-muted">{title}</span>
              </div>
            )}
            <button type="button" onClick={() => step(-1)} aria-label={c.prev} className="absolute top-1/2 left-3 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/70 text-xl text-paper hover:border-paper/50 md:left-6">
              ←
            </button>
            <button type="button" onClick={() => step(1)} aria-label={c.next} className="absolute top-1/2 right-3 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/70 text-xl text-paper hover:border-paper/50 md:right-6">
              →
            </button>
          </div>

          <aside className="max-h-[42dvh] overflow-y-auto border-t border-line bg-ink-2/95 p-6 lg:max-h-none lg:border-t-0 lg:border-l lg:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mono-label text-amber">
                  {String((index ?? 0) + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} · {c.filters[item.category]}
                </p>
                <h3 id="lightbox-title" className="serif-italic mt-2 text-3xl text-paper">
                  {title}
                </h3>
              </div>
              <button type="button" onClick={() => ref.current?.close()} aria-label={c.close} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-paper hover:border-paper/50">
                ✕
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-5">
              {exifRows.map(([k, v]) => (
                <div key={k}>
                  <dt className="mono-label text-[0.62rem] text-muted">{k}</dt>
                  <dd className="font-mono text-sm text-paper">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6">
              <Histogram data={photo?.histogram} label={c.histogram} />
            </div>
            <p className="mono-label mt-6 hidden text-muted lg:block">← → · Esc</p>
          </aside>
        </div>
      ) : null}
    </dialog>
  );
}
