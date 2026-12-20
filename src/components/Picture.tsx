import { siteImages } from '../content';
import type { ImageRef } from '../content/types';
import { Placeholder } from './Placeholder';

interface Props {
  image: ImageRef;
  /** Dossier public où se trouvent les variantes (ex. /images/projects). */
  dir: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

/** Image responsive AVIF/WebP générée par le pipeline, avec LQIP. Fichier absent → placeholder neutre. */
export function Picture({ image, dir, sizes, className = '', imgClassName = '', priority = false }: Props) {
  const meta = image.key ? siteImages[image.key] : undefined;
  if (!meta || !image.key) {
    return <Placeholder className={className} label={image.expected} />;
  }
  const srcset = (ext: string) => meta.sizes.map((w) => `${dir}/${image.key}-${w}.${ext} ${Math.min(w, meta.width)}w`).join(', ');
  const fallback = `${dir}/${image.key}-${meta.sizes[0]}.webp`;

  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={image.alt}
        width={meta.width}
        height={meta.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={imgClassName}
        style={{ backgroundImage: `url(${meta.lqip})`, backgroundSize: 'cover' }}
      />
    </picture>
  );
}
