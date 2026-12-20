import { useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { photos } from '../content';
import type { Exif, Locale, Photo, PhotoCategory } from '../content/types';
import { useLocale } from '../i18n/LocaleProvider';
import { Cursor } from './Cursor';
import { Lightbox } from './Lightbox';

const CATEGORIES: readonly PhotoCategory[] = ['street', 'portrait', 'stage', 'landscape'];
const PLACEHOLDER_RATIOS = ['3/2', '2/3', '4/5', '3/2', '1/1', '2/3', '3/2', '4/5'] as const;

export type GalleryItem =
  | { kind: 'photo'; id: string; category: PhotoCategory; photo: Photo }
  | { kind: 'placeholder'; id: string; category: PhotoCategory; ratio: string; n: number };

/** 20 emplacements neutres tant que photos-src/ n'a pas été traité par le pipeline. */
function placeholderItems(): GalleryItem[] {
  return Array.from({ length: 20 }, (_, i) => ({
    kind: 'placeholder' as const,
    id: `placeholder-${i + 1}`,
    category: CATEGORIES[i % CATEGORIES.length] ?? 'street',
    ratio: PLACEHOLDER_RATIOS[i % PLACEHOLDER_RATIOS.length] ?? '3/2',
    n: i + 1,
  }));
}

export function exifLine(e: Exif): string {
  return [e.camera, e.lens, e.focalLength ? `${e.focalLength}mm` : null, e.aperture ? `f/${e.aperture}` : null, e.shutter, e.iso ? `ISO ${e.iso}` : null]
    .filter(Boolean)
    .join(' · ');
}

export function photoSrcSet(p: Photo, ext: 'avif' | 'webp') {
  return p.sizes.map((w) => `/photos/${p.id}-${w}.${ext} ${Math.min(w, p.width)}w`).join(', ');
}

function Tile({ item, locale, onOpen, labels }: { item: GalleryItem; locale: Locale; onOpen: () => void; labels: { open: string; placeholder: string } }) {
  const ref = useRef<HTMLButtonElement>(null);
  const inView = useInView(ref, { once: true, margin: '-12% 0px' });
  const title = item.kind === 'photo' ? item.photo.title[locale] : `${labels.placeholder} · ${String(item.n).padStart(2, '0')}`;
  const ratio = item.kind === 'photo' ? `${item.photo.width}/${item.photo.height}` : item.ratio;

  return (
    <button
      ref={ref}
      type="button"
      data-photo
      onClick={onOpen}
      aria-label={`${labels.open} : ${title}`}
      className="group relative mb-4 block w-full overflow-hidden rounded-lg border border-line bg-ink-2 text-left break-inside-avoid"
    >
      <div className="focus-pull relative w-full" data-sharp={inView} style={{ aspectRatio: ratio }}>
        {item.kind === 'photo' ? (
          <picture>
            <source type="image/avif" srcSet={photoSrcSet(item.photo, 'avif')} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
            <source type="image/webp" srcSet={photoSrcSet(item.photo, 'webp')} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
            <img
              src={`/photos/${item.photo.id}-640.webp`}
              alt={item.photo.alt[locale]}
              width={item.photo.width}
              height={item.photo.height}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              style={{ backgroundImage: `url(${item.photo.lqip})`, backgroundSize: 'cover' }}
            />
          </picture>
        ) : (
          <div className="placeholder-surface flex h-full w-full items-center justify-center">
            <span className="mono-label text-muted">{title}</span>
          </div>
        )}
      </div>
      {/* Bande EXIF */}
      <span className="absolute inset-x-0 bottom-0 translate-y-full bg-ink/80 px-3 py-2 font-mono text-[0.65rem] tracking-wide text-paper/90 backdrop-blur transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
        {item.kind === 'photo' ? exifLine(item.photo.exif) : 'SONY α6100 · EXIF —'}
      </span>
    </button>
  );
}

export function Gallery() {
  const { t, locale } = useLocale();
  const c = t.copy.photo;
  const area = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<PhotoCategory | 'all'>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const all: GalleryItem[] = useMemo(
    () => (photos.length ? photos.map((p) => ({ kind: 'photo' as const, id: p.id, category: p.category, photo: p })) : placeholderItems()),
    [],
  );
  const items = filter === 'all' ? all : all.filter((i) => i.category === filter);

  return (
    <div ref={area} className="gutter relative mx-auto max-w-[1440px] pt-10 pb-24 md:pb-36">
      <div role="group" aria-label={c.filtersLabel} className="no-scrollbar -mx-4 mb-10 flex gap-2 overflow-x-auto px-4 md:mx-0 md:justify-center md:px-0">
        {(['all', ...CATEGORIES] as const).map((cat) => {
          const count = cat === 'all' ? all.length : all.filter((i) => i.category === cat).length;
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(cat)}
              className={`mono-label shrink-0 rounded-full border px-4 py-2.5 transition-colors ${
                active ? 'border-paper bg-paper text-ink' : 'border-line text-paper/70 hover:border-paper/40 hover:text-paper'
              }`}
            >
              {c.filters[cat]} <span className={active ? 'text-ink/60' : 'text-muted'}>{count}</span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={filter}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="columns-1 gap-4 sm:columns-2 lg:columns-3"
      >
        {items.map((item, i) => (
          <Tile key={item.id} item={item} locale={locale} onOpen={() => setOpenIndex(i)} labels={{ open: c.open, placeholder: c.placeholder }} />
        ))}
      </motion.div>
      {items.length === 0 ? <p className="py-20 text-center text-paper/60">{c.empty}</p> : null}

      <Cursor area={area} />
      <Lightbox items={items} index={openIndex} onChange={setOpenIndex} />
    </div>
  );
}
