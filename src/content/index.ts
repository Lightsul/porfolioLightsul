import type { Locale, Photo, SiteContent, SiteImage } from './types';
import * as fr from './fr';
import * as en from './en';
import photosJson from './photos.generated.json';
import imagesJson from './images.generated.json';

export const content: Record<Locale, SiteContent> = {
  fr: { copy: fr.site, projects: fr.projects, experience: fr.experience, skills: fr.skills, siteCaseStudy: fr.caseSite },
  en: { copy: en.site, projects: en.projects, experience: en.experience, skills: en.skills, siteCaseStudy: en.caseSite },
};

/** Photos générées par `npm run photos`. Vide tant que photos-src/ n'est pas fourni → placeholders. */
export const photos = photosJson as readonly Photo[];

/** Images du site générées par `npm run photos` (portrait, images de projets). */
export const siteImages = imagesJson as Readonly<Record<string, SiteImage>>;
