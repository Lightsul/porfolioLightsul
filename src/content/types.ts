export type Locale = 'fr' | 'en';

export type ProjectSlug =
  'esteban' | 'hack4impact' | 'nova' | 'loyers' | 'robot-inf1900' | 'kiosque-polyphoto' | 'gestes';

export type ProjectGroup = 'now' | 'hackathon' | 'other';

export type DemoId = 'car' | 'receipt' | 'nova' | 'rents' | 'robot' | 'kiosk' | 'hand';

export interface ImageRef {
  key: string;
  alt: string;
}

export interface Project {
  slug: ProjectSlug;
  group: ProjectGroup;
  demo: DemoId;
  title: string;
  context: string;
  period: string;
  short: string;
  paragraphs: readonly string[];
  highlights: readonly string[];
  stack: readonly string[];
  image?: ImageRef;
}

export interface TimelineEntry {
  period: string;
  role: string;
  organization: string;
  place?: string;
  points: readonly string[];
}

export interface OutsideItem {
  context: string;
  title: string;
  text: string;
  image: ImageRef;
}

export interface DemoCopy {
  // speedLabel contient « {speed} », remplacé par la vitesse choisie
  car: { speedLabel: string; rangeUnit: string; note: string };
  // 4 étapes, 4 titres et 4 boutons
  receipt: {
    steps: readonly string[];
    titles: readonly string[];
    buttons: readonly string[];
  };
  nova: {
    prompt: string;
    questions: readonly { question: string; answer: string; quote: string }[];
    verified: string;
    note: string;
  };
  rents: {
    options: readonly {
      label: string;
      value: string;
      percent: number;
      explanation: string;
    }[];
    unit: string;
  };
  robot: { prompt: string; label: string; replay: string };
  kiosk: {
    prompt: string;
    items: readonly { name: string; stock: number }[];
    note: string;
  };
  hand: { alt: string };
}

export interface UiCopy {
  meta: { title: string; description: string };
  nav: {
    label: string;
    home: string;
    projects: string;
    gallery: string;
    timeline: string;
    contact: string;
    skip: string;
    otherLanguage: string;
  };
  hero: {
    greeting: readonly [string, string, string];
    tagline: string;
    seeProjects: string;
    copyEmail: string;
    copied: string;
    portraitAlt: string;
    filmTop: readonly [string, string, string];
    filmSettings: readonly [string, string, string, string];
  };
  sections: {
    now: string;
    hackathon: { title: string; intro: string };
    other: string;
    outside: string;
    seeGallery: string;
    contactTitle: string;
    contactBody: string;
  };
  project: {
    seeProject: string;
    stack: string;
    next: string;
    allProjects: string;
  };
  projectsPage: { title: string; intro: string };
  gallery: { title: string; empty: string; close: string };
  timeline: { title: string };
  siteCase: {
    title: string;
    intro: string;
    points: readonly { title: string; body: string }[];
    readSecurity: string;
    readReadme: string;
  };
  notFound: { title: string; body: string; back: string };
  photoComing: string;
  demos: DemoCopy;
}

export interface SiteContent {
  ui: UiCopy;
  projects: readonly Project[];
  timeline: readonly TimelineEntry[];
  outside: readonly OutsideItem[];
}

// Forme de images.generated.json
export interface SiteImage {
  width: number;
  height: number;
  sizes: readonly number[];
}

export interface Exif {
  focalLength: number;
  aperture: number;
  shutter: string;
  iso: number;
}

// Forme de photos.generated.json
export interface Photo {
  id: string;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
  width: number;
  height: number;
  sizes: readonly number[];
  exif: Exif;
}
