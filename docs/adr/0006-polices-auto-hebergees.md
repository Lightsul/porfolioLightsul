# ADR 0006 — Polices auto-hébergées via @fontsource

- **Statut :** Proposé
- **Date :** 2026-11-09

## Contexte

L'identité repose sur 4 familles : une display condensée grasse, une serif italique, une sans et une mono. Les charger depuis Google Fonts imposerait d'ouvrir la CSP à `fonts.googleapis.com` et `fonts.gstatic.com`, et transmettrait l'adresse IP de chaque visiteur à Google (enjeu Loi 25 et RGPD ; une décision allemande de 2022 l'a jugé illégal sans consentement).

## Options

1. **`@fontsource/*`** : fichiers `woff2` installés par npm et empaquetés par Vite.
2. Google Fonts (CDN).
3. Télécharger les `woff2` à la main dans `public/fonts/`.

## Décision

**Option 1**, avec les familles suivantes :

| Rôle | Police | Graisses / styles chargés |
|---|---|---|
| Display condensée | **Anton** | 400 (unique graisse, déjà très grasse) |
| Serif italique | **Instrument Serif** | 400 italique (+ 400 droit pour le logo si besoin) |
| Sans | **Inter** (variable) | axe `wght` 400–600 |
| Mono | **JetBrains Mono** | 400, 500 |

On importe uniquement les sous-ensembles `latin` et `latin-ext` (accents français, « α » de α6100 compris via `greek` si nécessaire — à vérifier au Sprint 1). Les polices critiques (Anton, Instrument Serif) ont un `<link rel="preload">` ; `font-display: swap` partout.

**Pourquoi Anton plutôt que Bebas Neue :** Anton a des minuscules et un rendu plus dense, plus proche de l'inspiration ; Bebas Neue est en capitales uniquement.

## Conséquences

- ✅ `font-src 'self'` suffit ; aucune requête vers un tiers (NFR-05).
- ✅ Versions des polices figées par le lockfile et mises à jour par Dependabot.
- ⚠️ Poids : on limite les graisses et sous-ensembles pour rester sous ~150 ko de polices au premier rendu.
- ⚠️ Les licences (SIL OFL) sont respectées et mentionnées dans le README.
