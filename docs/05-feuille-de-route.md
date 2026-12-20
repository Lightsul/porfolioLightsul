# Feuille de route

> Statut : brouillon v0.1 · Liens : [PRD](01-PRD.md) · [Plan de tests](04-plan-de-tests.md)
>
> Un sprint = un **milestone GitHub**. Chaque feature du PRD = un issue (créés par `scripts/create-issues.sh`).
> **Fin de chaque sprint :** `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` → tout vert, puis une revue écrite (fait / reste / risques) ajoutée en bas de ce fichier.

```mermaid
gantt
  title Sprints du portfolio
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  section Conception
  Sprint 0 · Conception           :s0, 2026-11-09, 7d
  section Construction
  Sprint 1 · Fondations & sécurité :s1, after s0, 7d
  Sprint 2 · Contenu & i18n        :s2, after s1, 7d
  Sprint 3 · Pipeline photo        :s3, after s2, 7d
  Sprint 4 · Animations & identité :s4, after s3, 7d
  section Release
  Sprint 5 · Durcissement → v1.0.0 :s5, after s4, 7d
```

*(Dates indicatives : un sprint par semaine, ajustées à la charge des cours.)*

---

## Sprint 0 — Conception · `v0.0.0`

**Objectif :** savoir exactement quoi construire, pourquoi, et comment le prouver, avant d'écrire du code.

| Livrable | Exigences |
|---|---|
| `docs/01-PRD.md`, `02-architecture.md`, `03-threat-model.md`, `04-plan-de-tests.md`, `05-feuille-de-route.md` | toutes |
| `docs/adr/0001` → `0006` | — |
| `.gitignore` (originaux exclus), `CODEOWNERS`, gabarits de PR et d'issues, `dependabot.yml` | NFR-07, NFR-09, NFR-11 |
| `scripts/create-issues.sh` | — |

**Critère de sortie :** documents **validés par Edwin** ; questions ouvertes Q-1 à Q-8 du PRD répondues ou explicitement reportées.

## Sprint 1 — Fondations & sécurité · `v0.1.0`

**Objectif :** un « Hello world » **déjà A+** en production. La sécurité n'est pas ajoutée à la fin.

| Livrable | Exigences |
|---|---|
| Vite + React 19 + TS strict, Tailwind v4 avec les tokens, polices `@fontsource` | NFR-05, NFR-20 |
| ESLint (règles d'interdiction + `jsx-a11y` + `react-hooks`) et Prettier ; `lint-fixtures/forbidden.tsx` | NFR-03 |
| `staticwebapp.config.json` (CSP, headers, `navigationFallback`, 404) ; headers miroir en `vite preview` | NFR-01, NFR-02, FR-16 |
| Router (`/`, `/projets/:slug`, 404), page vide stylée | FR-16 |
| `ci.yml` (lint, typecheck, tests, build, audit, actions épinglées, originaux non suivis) ; `deploy.yml` | NFR-09, NFR-10 |
| Playwright : `security-headers`, `console`, `network` ; Vitest configuré | NFR-01, NFR-05, NFR-13, NFR-21 |
| Lighthouse CI configuré avec les budgets | NFR-14, NFR-15 |
| Ressource Azure SWA créée, secret GitHub ajouté, protection de `main` | NFR-10, NFR-11 |

**Critère de sortie :** URL de production en ligne ; **Observatory A+** et **securityheaders.com A+** ; CI verte ; 0 erreur console.

## Sprint 2 — Contenu & sections statiques, i18n · `v0.2.0`

**Objectif :** tout le contenu est en place, sans animation, en FR et en EN.

| Livrable | Exigences |
|---|---|
| `src/content/types.ts` + `fr/` + `en/` complets | FR-18, FR-15 |
| `LocaleProvider`, sélecteur FR/EN, `<html lang>` | FR-15 |
| Nav, skip link, Hero (statique), Vision + Stats (valeurs finales), Projets (grille), Parcours, Compétences, Contact (courriel protégé), Footer | FR-01, FR-03, FR-04, FR-05, FR-08, FR-09, FR-14 |
| Pages d'étude de cas Esteban, Hack4Impact et « Ce site » | FR-06, FR-07 |
| SEO : meta, OG, `robots.txt`, `sitemap.xml`, favicon, manifest | FR-17 |
| Placeholders neutres pour les fichiers manquants | — |
| Tests : composants, `content`, `no-plain-email`, `a11y`, `keyboard`, `responsive`, `case-studies` | voir matrice |

**Critère de sortie :** site complet et lisible sans JavaScript d'animation ; axe 0 violation en FR et EN ; Lighthouse A11y ≥ 95.

## Sprint 3 — Pipeline photo + galerie · `v0.3.0`

**Objectif :** les photos sont publiées sans aucune fuite de données personnelles.

| Livrable | Exigences |
|---|---|
| `scripts/process-photos.ts` (sharp + exifr), `npm run photos` | FR-19, NFR-06 |
| `photos.generated.json`, portrait et images projets passés au pipeline | FR-19 |
| Test `no-gps` + fixtures avec GPS factice | NFR-06 |
| Galerie (masonry, filtres, `srcset`, LQIP), bande EXIF, Lightbox, Histogram | FR-11, FR-12 |

**Critère de sortie :** 20 photos (ou les placeholders) en ligne ; test GPS vert ; CLS < 0,1 ; Lightbox utilisable entièrement au clavier.

## Sprint 4 — Animations & identité visuelle · `v0.4.0`

**Objectif :** l'identité « chambre noire » prend vie, sans sacrifier la performance ni l'accessibilité.

| Livrable | Exigences |
|---|---|
| Grain de film, halo ambre | — |
| `IrisIntro` (+ Passer, sessionStorage, mouvement réduit) | FR-02 |
| Révélation du nom, parallaxe du portrait, compteurs animés | FR-03, FR-04 |
| Mise au point des cartes, jauge de batterie, tracé du robot, vidéo de démo | FR-05 |
| `TerminalToViewfinder`, focus pull de la galerie, curseur viseur | FR-10, FR-11, FR-13 |
| Lenis (défilement doux) | — |
| Test `reduced-motion` | NFR-18 |

**Critère de sortie :** Lighthouse Perf ≥ 90 maintenu ; aucune long task > 50 ms au scroll ; mouvement réduit vérifié.

## Sprint 5 — Durcissement & release · `v1.0.0`

**Objectif :** prouver que tout ce qui est promis est tenu.

| Livrable | Exigences |
|---|---|
| Audit sécurité : relecture du modèle de menaces, Observatory, securityheaders.com, HSTS preload (si domaine), CAA | NFR-01, NFR-02, NFR-12 |
| Audit accessibilité : VoiceOver, clavier, contraste | NFR-17 |
| Audit performance : LHCI, profil Chrome | NFR-14 → NFR-16 |
| `README.md`, `SECURITY.md` finalisés ; scores réels reportés dans l'étude « Ce site » | FR-07 |
| Tag `v1.0.0` | — |

**Critère de sortie :** toutes les cases de la « Définition de terminé » du brief cochées ; matrice de traçabilité 100 % verte.

---

## Revues de sprint

### Sprint 0 — revue

- **Fait :** documents de conception, ADR 0001 → 0006, configuration du repo (gabarits, CODEOWNERS, `.gitignore`, Dependabot, script d'issues).
- **Reste :** validation par Edwin ; réponses aux questions Q-1 à Q-8 ; `git init` + création du repo GitHub.
- **Risques :**
  - **Portrait non détouré** (le fichier fourni est un JPEG sans transparence) → le hero en dépend ; placeholder en attendant.
  - **Photos non fournies** → le Sprint 3 utilisera des placeholders et les fixtures de test.
  - **Tailwind v4 + CSP stricte** : à valider dès le Sprint 1 (sortie CSS en fichier, pas de style inline).
  - **Charge de cours** : sprints d'une semaine optimistes ; prévoir du glissement.
