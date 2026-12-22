import imagesData from './images.generated.json' with { type: 'json' };
import photosData from './photos.generated.json' with { type: 'json' };
import { en } from './en';
import { fr } from './fr';
import type { Locale, Photo, SiteContent, SiteImage } from './types';

export const content: Record<Locale, SiteContent> = { fr, en };

export const siteImages: Record<string, SiteImage> = imagesData;

export const photos: Photo[] = photosData;
