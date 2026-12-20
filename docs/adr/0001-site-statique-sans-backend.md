# ADR 0001 — Site statique, sans backend

- **Statut :** Proposé
- **Date :** 2026-11-09

## Contexte

Le portfolio présente un contenu qui change rarement (quelques fois par mois) et ne reçoit aucune donnée des visiteurs. Le code est public, donc toute surface d'attaque est visible par tous. Edwin est seul à maintenir le site, entre ses cours.

## Options

1. **Site statique (SPA compilée)** servi par un CDN.
2. **Framework avec rendu serveur** (Next.js sur un serveur Node, ou SSR sur fonctions serverless).
3. **CMS hébergé** (WordPress, Ghost) ou constructeur de site (Webflow, Framer).

## Décision

**Option 1.** Le site est compilé en fichiers statiques au build. Aucun serveur applicatif, aucune base de données, aucune fonction serverless (Azure Functions non utilisées).

## Conséquences

- ✅ Surface d'attaque minimale : pas d'injection SQL, pas de RCE, pas de session à voler. Les menaces restantes sont la chaîne de build et le contenu publié ([modèle de menaces](../03-threat-model.md)).
- ✅ Hébergement gratuit, rapide (CDN), sans maintenance de serveur.
- ✅ Le contenu est versionné dans Git avec le code : chaque changement est relu en PR.
- ⚠️ Pas de formulaire de contact côté serveur → contact par courriel (protégé, FR-14) et LinkedIn.
- ⚠️ Modifier le texte demande une PR (acceptable : Edwin est développeur).
- ⚠️ Une SPA est moins bien indexée qu'un site pré-rendu. Atténuation : contenu principal dans `/`, métadonnées dans `index.html`. Pré-rendu (SSG) envisageable en `v1.x` si le SEO le demande.
