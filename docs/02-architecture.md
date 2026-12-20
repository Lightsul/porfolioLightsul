# Architecture

> Statut : brouillon v0.1 · Liens : [PRD](01-PRD.md) · [ADR](adr/) · [Modèle de menaces](03-threat-model.md)

## 1. Vue d'ensemble

Le site est une **application React compilée en fichiers statiques** (HTML, JS, CSS, images), servie par **Azure Static Web Apps** (CDN mondial, HTTPS automatique). Il n'y a **aucun serveur applicatif** : tout le contenu est connu au moment du build ([ADR 0001](adr/0001-site-statique-sans-backend.md)).

```mermaid
flowchart LR
  subgraph Local["Poste d'Edwin (jamais commité)"]
    PS["photos-src/*.jpg<br/>+ meta.json"]
    PR["portrait-src/edwin.png"]
  end

  subgraph Pipeline["Pipeline photo (npm run photos)"]
    EX["exifr<br/>lit l'EXIF technique"]
    SH["sharp<br/>retire TOUTES les métadonnées<br/>AVIF + WebP · 640/1280/2048<br/>LQIP · histogramme RGB"]
  end

  subgraph Repo["Repo GitHub (public)"]
    PUB["public/photos/<br/>public/images/"]
    JSON["src/content/photos.generated.json"]
    SRC["src/** (React + TS)<br/>src/content/{fr,en}"]
  end

  subgraph CI["GitHub Actions"]
    B["npm ci → lint → typecheck<br/>→ tests → build → e2e + axe<br/>→ headers → LHCI → audit"]
  end

  DIST["dist/<br/>site statique"]
  CDN["Azure Static Web Apps<br/>CDN + headers de sécurité"]
  NAV["Navigateur"]

  PS --> EX --> JSON
  PS --> SH --> PUB
  PR --> SH
  PUB --> B
  JSON --> B
  SRC --> B
  B --> DIST --> CDN -->|HTTPS + CSP stricte| NAV
```

**Point clé :** la frontière « jamais commité » se trouve **avant** le pipeline. Les originaux (qui contiennent le GPS) restent sur le poste d'Edwin ; seules les sorties nettoyées entrent dans Git ([ADR 0005](adr/0005-pipeline-photo-et-suppression-exif.md)).

## 2. Flux CI/CD

```mermaid
flowchart TD
  DEV["Branche feat/… fix/… docs/… sec/…"] --> PR["Pull request vers main"]
  PR --> CI["ci.yml (permissions: contents: read)"]
  CI --> L["lint"] & T["typecheck"] & U["tests unitaires + composants"]
  L & T & U --> BLD["build"]
  BLD --> GPS["test GPS public/**"]
  BLD --> MAIL["test courriel absent de dist/"]
  BLD --> E2E["Playwright sur vite preview<br/>parcours · axe · headers · réseau"]
  BLD --> LH["Lighthouse CI (budgets)"]
  CI --> AUD["npm audit --audit-level=high"]
  CI --> PIN["vérif. actions épinglées par SHA<br/>+ originaux non suivis"]
  GPS & MAIL & E2E & LH & AUD & PIN --> OK{"Tout vert ?"}
  OK -- non --> BLOCK["PR bloquée"]
  OK -- oui --> REV["Revue (CODEOWNERS)"] --> MERGE["Merge dans main"]
  MERGE --> DEP["deploy.yml<br/>secret AZURE_STATIC_WEB_APPS_API_TOKEN"]
  DEP --> SWA["Azure Static Web Apps (production)"]
  PR -.-> PREV["deploy.yml : environnement de preview<br/>(PR du repo uniquement, jamais les forks)"]
```

- **`ci.yml`** : se lance sur chaque PR et chaque push sur `main`. Aucune permission d'écriture, aucun secret.
- **`deploy.yml`** : se lance sur push dans `main` (production) et sur les PR internes (préproduction). C'est le **seul** workflow qui lit le secret Azure. Il ne se déclenche jamais sur `pull_request_target`, donc le code d'un fork ne peut pas lire le token.
- **Dependabot** : PR hebdomadaires pour npm et GitHub Actions, soumises à la même CI.

## 3. Structure de l'application

```mermaid
flowchart TD
  M["main.tsx"] --> APP["App<br/>LocaleProvider · MotionConfig · Lenis"]
  APP --> RT["Router"]
  RT --> HOME["/ → Home"]
  RT --> CASE["/projets/:slug → ProjectCaseStudy"]
  RT --> SITE["/projets/ce-site → SiteCaseStudy"]
  RT --> NF["* → NotFound"]

  HOME --> IRIS["IrisIntro"]
  HOME --> NAVC["Nav"]
  HOME --> HERO["Hero"]
  HOME --> VIS["Vision + Stats"]
  HOME --> PROJ["Projects → ProjectCard ×5<br/>(BatteryGauge, RobotPath, DemoVideo)"]
  HOME --> EXP["Experience → ExperienceRow<br/>SkillGroups"]
  HOME --> TTV["TerminalToViewfinder"]
  HOME --> GAL["Gallery → Photo · ExifStrip · Cursor"]
  GAL --> LB["Lightbox → Histogram"]
  HOME --> FOOT["Footer (contact)"]
```

### Arborescence

```
src/
├─ main.tsx                  # point d'entrée, aucun script inline
├─ App.tsx                   # providers + routes
├─ content/
│  ├─ types.ts               # interfaces partagées (source de vérité)
│  ├─ fr/ site.ts about.ts projects.ts experience.ts skills.ts case-site.ts
│  ├─ en/ (mêmes fichiers, même type)
│  ├─ email.ts               # fragments du courriel (jamais l'adresse entière)
│  └─ photos.generated.json  # écrit par scripts/process-photos.ts
├─ components/               # un composant = un fichier, + son test
├─ pages/ Home.tsx ProjectCaseStudy.tsx SiteCaseStudy.tsx NotFound.tsx
├─ hooks/ useReducedMotion.ts useInView.ts useIntroSeen.ts usePointerFine.ts
├─ i18n/ LocaleProvider.tsx useT.ts
├─ lib/ email.ts storage.ts
└─ styles/ index.css (Tailwind v4 + tokens) grain.svg
```

### Gestion d'état

Il n'y a pas de store global. Trois états seulement :

| État | Où | Persistance |
|---|---|---|
| Langue (`fr` / `en`) | `LocaleProvider` (contexte React) | URL ? non en v1 : réinitialisée à `fr` (ou langue du navigateur si `en`) à chaque visite |
| Intro vue | `useIntroSeen` | `sessionStorage['intro-seen']`, dans un try/catch |
| Filtre et photo ouverte | `Gallery` (état local) | aucune |

## 4. Modèle de données

Toutes les données sont typées dans `src/content/types.ts`. Les dictionnaires `fr` et `en` exportent un objet du **même** type, donc une clé manquante dans une langue casse le typecheck.

```ts
export type Locale = 'fr' | 'en';
export type ProjectSlug = 'esteban' | 'hack4impact' | 'robot-inf1900' | 'kiosque-polyphoto' | 'gestes';

export interface ImageRef {
  src: string;              // chemin sous /public, sans extension si responsive
  alt: string;
  width: number;
  height: number;
  placeholder?: boolean;    // true = rectangle sombre + label mono (fichier manquant)
}

export interface Project {
  slug: ProjectSlug;
  index: number;            // 1..5, affiché « 01 / 05 »
  featured: boolean;        // grande carte + étude de cas
  title: string;
  tagline: string;          // une ligne
  year: string;             // « 2026 — » ou « 2025 »
  status?: string;          // « En développement », « En cours »
  role: string;
  tags: readonly string[];
  image: ImageRef;
  accent?: 'battery' | 'robot-path' | 'video';
  caseStudy?: CaseStudy;    // obligatoire si featured (vérifié par test)
}

export interface CaseStudy {
  context: string;
  problem: string;
  role: string;
  stack: readonly string[];
  challenges: readonly { title: string; body: string }[];
  outcome: string;
  gallery: readonly ImageRef[];
}

export interface Experience {
  period: string;           // « 2026 — », « 2025–26 »
  role: string;
  organization: string;
  details?: string;
  tools: readonly string[];
}

export type SkillLevel = 'mastered' | 'comfortable' | 'low-level' | 'learning' | 'creative';
export interface SkillGroup {
  level: SkillLevel;
  label: string;            // « Maîtrisé », « À l'aise »…
  skills: readonly string[];
}

export interface Stat { value: number; suffix?: string; label: string; }

export type PhotoCategory = 'street' | 'portrait' | 'stage' | 'landscape';
export interface Exif {
  camera: string;           // « SONY α6100 »
  lens: string;             // « TAMRON 17-70 F2.8 »
  focalLength: number;      // mm
  aperture: number;         // f/
  shutter: string;          // « 1/250 »
  iso: number;
  takenAt?: string;         // date ISO, sans heure ni fuseau
}
export interface Photo {
  id: string;
  category: PhotoCategory;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
  width: number;
  height: number;
  sizes: readonly (640 | 1280 | 2048)[];
  lqip: string;             // data:image/webp;base64,… (< 1 ko)
  exif: Exif;
  histogram: { r: readonly number[]; g: readonly number[]; b: readonly number[] }; // 64 bins chacun, normalisés 0..1
}

export interface SiteContent {
  meta: { title: string; description: string };
  nav: { projects: string; experience: string; photo: string; contact: string; cta: string; skip: string };
  hero: { greeting: string; iAm: string; name: string; role: string; subtitle: string; status: string };
  about: { title: string; body: readonly string[]; stats: readonly Stat[]; image: ImageRef };
  projects: { title: string; items: readonly Project[]; siteLink: string };
  experience: { title: string; items: readonly Experience[] };
  skills: { title: string; groups: readonly SkillGroup[] };
  photo: { terminal: string; tagline: string; filters: Record<PhotoCategory | 'all', string> };
  contact: { title: string; copyEmail: string; copied: string; credits: string };
  notFound: { title: string; body: string; back: string };
}
```

## 5. Hébergement et configuration

- **Azure Static Web Apps (plan Free)** — [ADR 0003](adr/0003-azure-static-web-apps.md).
- `staticwebapp.config.json` contient :
  - `globalHeaders` : CSP et headers de sécurité ([ADR 0004](adr/0004-csp-stricte-sans-unsafe-inline.md)) ;
  - `navigationFallback` : `rewrite: /index.html`, avec `exclude` pour `/photos/*`, `/images/*`, `/assets/*`, `*.{webp,avif,jpg,png,svg,ico,mp4,woff2,txt,xml,webmanifest}` ;
  - `responseOverrides.404` : `/404.html` (statut 404 réel pour les fichiers absents) ;
  - cache : `Cache-Control: public, max-age=31536000, immutable` pour `/assets/*` (fichiers hachés par Vite) et les photos.
- En local, `vite preview` applique les **mêmes headers** (lus depuis `staticwebapp.config.json` par un petit plugin de config) pour que les tests e2e de headers et de CSP reflètent la production.
