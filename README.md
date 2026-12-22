# Portfolio d'Edwin Yang

[![CI](https://github.com/Lightsul/porfolioLightsul/actions/workflows/ci.yml/badge.svg)](https://github.com/Lightsul/porfolioLightsul/actions/workflows/ci.yml)

Portfolio bilingue (français et anglais) d'Edwin Qi Hua Yang, étudiant en génie informatique à Polytechnique Montréal.

C'est un site entièrement statique, conçu comme un projet d'ingénierie : exigences écrites avant le code, modèle de menaces, décisions documentées et sécurité vérifiée par des tests.

![Aperçu du portfolio](public/og.jpg)

## Points clés

- **CSP stricte**, sans `unsafe-inline` ni `unsafe-eval`, testée en local avec les headers de production.
- **Aucun tiers** : pas de cookie, pas de tracker, polices auto-hébergées.
- **Vie privée** : les photos publiées ne contiennent aucune métadonnée (GPS, EXIF, XMP, IPTC), et un test le vérifie.
- **Contenu typé** : un texte manquant dans une langue fait échouer le typecheck.
- **Accessibilité** : navigation au clavier et respect de `prefers-reduced-motion`.

## Technologies

| Domaine     | Outils                                                      |
| ----------- | ----------------------------------------------------------- |
| Interface   | React 19, TypeScript strict, Tailwind CSS v4, Motion, Lenis |
| Build       | Vite                                                        |
| Tests       | Vitest, Playwright, ESLint                                  |
| Images      | sharp, exifr                                                |
| Hébergement | Azure Static Web Apps, GitHub Actions                       |

## Démarrage

Prérequis : Node.js 24 et Google Chrome (pour les tests e2e).

```bash
npm ci
npm run dev        # http://localhost:5173, sans CSP
```

Pour tester avec les headers de production :

```bash
npm run build
npm run preview    # http://localhost:4173
```

| Commande              | Rôle                                                                      |
| --------------------- | ------------------------------------------------------------------------- |
| `npm run lint`        | ESLint, dont les règles anti-XSS                                          |
| `npm run typecheck`   | TypeScript strict                                                         |
| `npm test`            | Tests unitaires : contenu, métadonnées des images, courriel, CSP du build |
| `npx playwright test` | Tests e2e, ordinateur et mobile                                           |
| `npm run photos`      | Traitement des photos                                                     |

Lance `npm run build` avant les tests : ils vérifient le contenu de `dist/`, sans le reconstruire.

## Architecture

```
src/
├─ content/      textes FR et EN, typés par types.ts
├─ components/   sections et éléments d'interface
├─ pages/        accueil, études de cas, 404
├─ i18n/         choix de la langue
├─ hooks/ lib/   mouvement réduit, défilement, courriel
└─ styles/       tokens et styles Tailwind
scripts/         traitement des photos, contrôles du repo
tests/  e2e/     tests unitaires et tests de bout en bout
docs/            exigences, architecture, menaces, décisions
```

- **Langue :** elle suit le navigateur, avec le français par défaut. Elle n'est ni dans l'URL ni stockée.
- **Headers :** `staticwebapp.config.json` est la seule source. `vite preview` les réutilise tels quels.
- **Images :** les fichiers `src/content/*.generated.json` sont écrits par `npm run photos`. Ne les modifie pas à la main.

## Modifier le contenu

Les textes sont dans `src/content/fr/` et `src/content/en/`. Chaque changement se fait dans les deux langues.

Pour ajouter une étude de cas, ajoute aussi son adresse dans `vite.config.ts` (sitemap) et dans `e2e/site.spec.ts`.

### Ajouter des photos

1. Place les originaux dans `photos-src/`. Ce dossier est ignoré par Git, car les originaux peuvent contenir une position GPS.
2. Décris-les dans `photos-src/meta.json` :

   ```json
   [
     {
       "file": "DSC01234.jpg",
       "category": "street",
       "title": { "fr": "Pluie sur Saint-Denis", "en": "Rain on Saint-Denis" },
       "alt": {
         "fr": "Une passante sous un parapluie rouge, la nuit.",
         "en": "A pedestrian under a red umbrella at night."
       }
     }
   ]
   ```

   Catégories : `street`, `portrait`, `stage`, `landscape`. Le titre et le texte `alt` sont obligatoires dans les deux langues.

3. Lance `npm run photos`.
4. Commite `public/photos/` et `src/content/photos.generated.json`.

Le script traite aussi le portrait (`portrait-src/edwin.jpg` ou `.png` détouré) et la photo d'équipe (`photos-src/projects/esteban-team.jpg`).

## Déploiement

Chaque push sur `main` publie le site, et chaque PR interne crée un environnement de préproduction. Configuration initiale :

```bash
# 1. Créer la ressource Azure (plan gratuit)
az login
az group create -n rg-portfolio -l eastus2
az staticwebapp create -n edwin-portfolio -g rg-portfolio -l eastus2 --sku Free

# 2. Enregistrer le token de déploiement comme secret GitHub
az staticwebapp secrets list -n edwin-portfolio -g rg-portfolio --query properties.apiKey -o tsv \
  | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN

# 3. Définir l'URL publique (partage social, robots.txt, sitemap.xml)
gh variable set SITE_URL --body "https://$(az staticwebapp show -n edwin-portfolio -g rg-portfolio --query defaultHostname -o tsv)"
```

Protège ensuite `main` et exige le contrôle `verify` (Settings → Rules) : le déploiement n'attend pas la CI de lui-même.

Pour un domaine personnalisé, lance `az staticwebapp hostname set -n edwin-portfolio -g rg-portfolio --hostname ton-domaine.ca`, puis mets à jour la variable `SITE_URL`.

## Documentation

- [Exigences produit](docs/01-PRD.md)
- [Architecture](docs/02-architecture.md)
- [Modèle de menaces](docs/03-threat-model.md)
- [Plan de tests](docs/04-plan-de-tests.md)
- [Feuille de route](docs/05-feuille-de-route.md)
- [Décisions d'architecture](docs/adr/)
- [Politique de sécurité et signalement d'une faille](SECURITY.md)

Les documents de conception datent d'avant le code. En cas d'écart, le code fait foi.

## Licence

Le code est sous [licence MIT](LICENSE) : tu peux le réutiliser en gardant la mention de copyright.

Cette licence **ne couvre pas** les photos et images (`public/photos/`, `public/images/`, `public/og.jpg`) ni les textes personnels (`src/content/fr/`, `src/content/en/`). Tous droits réservés : demande une autorisation avant de les réutiliser.

## Crédits

Polices sous licence SIL OFL, via Fontsource : Anton, Instrument Serif, Inter et JetBrains Mono.
