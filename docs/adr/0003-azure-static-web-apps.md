# ADR 0003 — Hébergement sur Azure Static Web Apps

- **Statut :** Proposé
- **Date :** 2026-11-09

## Contexte

Il faut un hébergeur de fichiers statiques qui permette de **définir ses propres headers HTTP** (CSP, HSTS…), gère le HTTPS, le fallback SPA et une vraie 404, et coûte zéro. Edwin découvre Azure (compétence « En apprentissage ») et l'utilise déjà côté Hack4Impact (Azure Container Apps).

## Options

1. **Azure Static Web Apps** (plan Free).
2. **Vercel** ou **Netlify**.
3. **GitHub Pages**.
4. **Cloudflare Pages**.

## Décision

**Option 1.** Configuration dans `staticwebapp.config.json` (`globalHeaders`, `navigationFallback`, `responseOverrides`). Déploiement par GitHub Actions avec le token stocké en secret GitHub. Les équivalents `vercel.json` / `_headers` sont donnés en commentaire dans le README pour la portabilité.

## Conséquences

- ✅ Headers personnalisés → Observatory A+ possible (impossible sur GitHub Pages, qui ne permet pas de définir la CSP par header).
- ✅ HTTPS et certificats gérés, domaine personnalisé gratuit, environnements de preview par PR.
- ✅ Cohérent avec l'expérience Azure d'Edwin (Hack4Impact).
- ⚠️ Le token de déploiement est un actif sensible (menace T-05) : un seul workflow y a accès, jamais sur `pull_request_target`.
- ⚠️ Les environnements de preview sont publics : ne jamais y déployer de contenu non relu.
- ⚠️ Dépendance à un fournisseur : atténuée par le fait que `dist/` est portable partout.
