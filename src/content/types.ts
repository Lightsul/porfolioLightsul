/** Modèle de contenu du site. Un champ manquant dans fr/ ou en/ casse le typecheck. */

export type Locale = 'fr' | 'en';
export type ProjectSlug = 'esteban' | 'hack4impact' | 'robot-inf1900' | 'kiosque-polyphoto' | 'gestes';

/** Référence vers une image traitée par scripts/process-photos.ts (clé de images.generated.json). */
export interface ImageRef {
  /** Clé dans images.generated.json. Absente ou introuvable → placeholder neutre. */
  key?: string;
  /** Nom du fichier attendu, affiché dans le placeholder. */
  expected: string;
  alt: string;
}

export type ProjectVisual = 'image' | 'battery' | 'state-machine' | 'robot-path' | 'placeholder';

export interface Project {
  slug: ProjectSlug;
  index: number;
  featured: boolean;
  title: string;
  tagline: string;
  year: string;
  status?: string;
  tags: readonly string[];
  image: ImageRef;
  visual: ProjectVisual;
  caseStudy?: CaseStudy;
}

export interface CaseStudy {
  kicker: string;
  intro: string;
  context: string;
  problem: string;
  role: string;
  stack: readonly string[];
  challenges: readonly { title: string; body: string }[];
  outcome: string;
  note?: string;
}

export interface Experience {
  period: string;
  role: string;
  organization: string;
  details?: string;
  tools: readonly string[];
}

export type SkillLevel = 'mastered' | 'comfortable' | 'low-level' | 'learning' | 'creative';
export interface SkillGroup {
  level: SkillLevel;
  label: string;
  hint: string;
  skills: readonly string[];
}

export interface Stat {
  value: number;
  label: string;
  /** Afficher sans séparateur de milliers (ex. une année). */
  raw?: boolean;
  detail?: string;
}

export type PhotoCategory = 'street' | 'portrait' | 'stage' | 'landscape';

export interface Exif {
  camera: string;
  lens: string;
  focalLength: number;
  aperture: number;
  shutter: string;
  iso: number;
  takenAt?: string;
}

export interface Photo {
  id: string;
  category: PhotoCategory;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
  width: number;
  height: number;
  sizes: readonly number[];
  lqip: string;
  exif: Exif;
  histogram: { r: readonly number[]; g: readonly number[]; b: readonly number[] };
}

export interface SiteImage {
  width: number;
  height: number;
  sizes: readonly number[];
  lqip: string;
  cutout?: boolean;
}

export interface SiteCopy {
  meta: { title: string; description: string };
  nav: {
    label: string;
    projects: string;
    experience: string;
    photo: string;
    contact: string;
    cta: string;
    skip: string;
    menu: string;
    close: string;
    switchTo: string;
    home: string;
  };
  intro: { skip: string; label: string };
  hero: {
    greeting: string;
    iAm: string;
    name: readonly [string, string];
    role: readonly string[];
    subtitle: readonly string[];
    status: string;
    portraitAlt: string;
  };
  vision: { title: string; body: readonly string[]; stats: readonly Stat[]; image: ImageRef; caption: string };
  projects: {
    title: string;
    kicker: string;
    siteLink: string;
    siteLinkHint: string;
    caseStudy: string;
    placeholder: string;
    receiptStates: readonly string[];
    robotLabel: string;
    batteryLabel: string;
  };
  experience: { title: string; kicker: string; skillsTitle: string };
  photo: {
    terminal: string;
    viewfinder: string;
    tagline: readonly [string, string];
    filtersLabel: string;
    filters: Record<PhotoCategory | 'all', string>;
    empty: string;
    placeholder: string;
    open: string;
    close: string;
    prev: string;
    next: string;
    histogram: string;
    exifLabels: { camera: string; lens: string; focal: string; aperture: string; shutter: string; iso: string; date: string };
  };
  contact: {
    kicker: string;
    title: string;
    body: string;
    copyEmail: string;
    copied: string;
    writeEmail: string;
    credits: string;
    rights: string;
  };
  caseStudy: {
    back: string;
    context: string;
    problem: string;
    role: string;
    stack: string;
    challenges: string;
    outcome: string;
    next: string;
  };
  notFound: { code: string; title: string; body: string; back: string };
}

export interface SiteCaseStudyCopy {
  kicker: string;
  title: string;
  intro: string;
  timelineTitle: string;
  timeline: readonly { step: string; title: string; body: string }[];
  threatsTitle: string;
  threatsIntro: string;
  threatHeaders: { threat: string; countermeasure: string; proof: string };
  threats: readonly { threat: string; countermeasure: string; proof: string }[];
  headersTitle: string;
  headersIntro: string;
  scoresTitle: string;
  scores: readonly { label: string; target: string }[];
  scoresNote: string;
  decisionsTitle: string;
  decisions: readonly { id: string; title: string; body: string }[];
  docsTitle: string;
  docs: readonly { label: string; path: string }[];
}

export interface SiteContent {
  copy: SiteCopy;
  projects: readonly Project[];
  experience: readonly Experience[];
  skills: readonly SkillGroup[];
  siteCaseStudy: SiteCaseStudyCopy;
}
