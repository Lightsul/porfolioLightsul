# ADR 0002 — Vite + React 19 + TypeScript strict

- **Statut :** Proposé
- **Date :** 2026-11-09

## Contexte

Le site a des interactions riches (intro iris, galerie filtrable, lightbox, transition terminal → viseur) et doit pouvoir être lu et audité par un ingénieur. Edwin apprend React (compétence « En apprentissage ») et veut montrer du TypeScript propre.

## Options

1. **Vite + React + TypeScript** (SPA).
2. **Astro** (statique par défaut, îlots React).
3. **Next.js** en export statique.
4. **HTML/CSS/JS sans framework.**

## Décision

**Option 1.** Vite comme outil de build, React 19, TypeScript avec `strict`, `noUncheckedIndexedAccess` et `noImplicitOverride`. React Router pour les routes. Tailwind CSS v4 pour les styles, à partir des tokens de la direction artistique.

## Conséquences

- ✅ Écosystème connu des recruteurs ; React est déjà au programme d'apprentissage d'Edwin.
- ✅ Vite produit un build sans script inline ni `eval` → compatible avec la CSP stricte ([ADR 0004](0004-csp-stricte-sans-unsafe-inline.md)).
- ✅ Les types rendent le contenu fiable : un champ manquant casse le typecheck (FR-18).
- ⚠️ Plus de JS qu'Astro. Atténuation : budget de 180 ko gzip (NFR-15).
- ⚠️ Next.js aurait offert le pré-rendu, mais au prix d'une complexité inutile pour 4 routes.
- **Dépendances d'exécution autorisées :** `react`, `react-dom`, `react-router`, `motion`, `lenis`, `@fontsource/*`. Toute autre dépendance demande un nouvel ADR.
