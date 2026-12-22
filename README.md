# Portfolio d'Edwin Yang

Portfolio bilingue (français et anglais) d'Edwin Qi Hua Yang, étudiant en génie informatique à Polytechnique Montréal. Il présente ses projets (avec une petite démo interactive pour chacun), sa galerie de photos et son parcours.

Le site est entièrement statique : chaque page est du HTML généré au build, avec un seul fichier CSS et un seul petit module JavaScript.

## Commandes

Prérequis : Node.js 24 et Google Chrome (pour les tests e2e).

| Commande              | Rôle                                                                        |
| --------------------- | --------------------------------------------------------------------------- |
| `npm ci`              | Installe les dépendances                                                    |
| `npm run dev`         | Serveur de développement sur http://localhost:5173 (sans CSP)               |
| `npm run build`       | Vérifie les types, construit le JS et le CSS, puis génère les pages `dist/` |
| `npm run preview`     | Sert `dist/` sur http://localhost:4173 avec les headers de production       |
| `npm run lint`        | ESLint, dont les règles qui interdisent `innerHTML`, `eval`, etc.           |
| `npm run format`      | Formate le code avec Prettier (`format:check` vérifie sans écrire)          |
| `npm test`            | Tests Vitest : contenu, gabarits, pages construites, sécurité               |
| `npx playwright test` | Tests e2e (ordinateur et mobile) sur `npm run preview`                      |
| `npm run photos`      | Traite les photos et le portrait (voir plus bas)                            |

Lance `npm run build` avant `npm test` et `npx playwright test` : ils lisent `dist/` sans le reconstruire.

## Structure

```
src/
├─ content/   textes FR et EN (types.ts, fr.ts, en.ts), liens, données générées par les photos
├─ render/    fonctions qui produisent le HTML : gabarit, pages, liste des pages (routes.ts)
├─ client/    le module JavaScript du navigateur : courriel, galerie, démos
├─ lib/       assemblage du courriel
└─ styles/    site.css, le seul fichier CSS
scripts/      génération des pages, traitement des photos, vérification des actions GitHub
tests/        tests Vitest
e2e/          tests Playwright
```

## Ajouter un projet

1. Ajoute le slug du projet à `ProjectSlug` dans `src/content/types.ts`.
2. Ajoute le projet dans `src/content/fr.ts` et dans `src/content/en.ts`, au même endroit dans les deux fichiers. Le slug est le même dans les deux langues.
3. Si le projet a une nouvelle démo :
   - ajoute son nom à `DemoId` et son texte à `DemoCopy` dans `src/content/types.ts` (puis dans `fr.ts` et `en.ts`) ;
   - ajoute son cas dans `renderDemoContent` (`src/render/demos.ts`) ;
   - écris son code dans `src/client/demos/` et ajoute son montage dans `src/client/main.ts`.

Rien d'autre à toucher : les pages, le sitemap et les tests e2e suivent la liste de `listPages` dans `src/render/routes.ts`, et les tests de routes lisent les slugs dans `fr.projects`. Un champ manquant dans une langue fait échouer le typecheck.

## Ajouter des photos

1. Place les originaux dans `photos-src/`. Ce dossier est ignoré par Git, car les originaux peuvent contenir une position GPS.
2. Décris-les dans `photos-src/meta.json` :

   ```json
   [
     {
       "file": "DSC01234.jpg",
       "title": { "fr": "Pluie sur Saint-Denis", "en": "Rain on Saint-Denis" },
       "alt": {
         "fr": "Une passante sous un parapluie rouge, la nuit.",
         "en": "A pedestrian under a red umbrella at night."
       }
     }
   ]
   ```

   Le titre et le texte `alt` sont obligatoires dans les deux langues.

3. Lance `npm run photos`.
4. Commite `public/photos/` et `src/content/photos.generated.json`.

Les fichiers `src/content/*.generated.json` sont écrits par le script : ne les modifie pas à la main.

## Déploiement

Chaque push sur `main` publie `dist/` sur Azure Static Web Apps, et chaque PR interne crée un environnement de préproduction (`.github/workflows/deploy.yml`). Il faut :

- le secret GitHub `AZURE_STATIC_WEB_APPS_API_TOKEN` (le token de déploiement) ;
- la variable GitHub `SITE_URL`, l'adresse publique du site, utilisée pour les liens canoniques, `sitemap.xml` et `robots.txt`.

```bash
az login
az group create -n rg-portfolio -l eastus2
az staticwebapp create -n edwin-portfolio -g rg-portfolio -l eastus2 --sku Free

az staticwebapp secrets list -n edwin-portfolio -g rg-portfolio --query properties.apiKey -o tsv \
  | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN

gh variable set SITE_URL --body "https://$(az staticwebapp show -n edwin-portfolio -g rg-portfolio --query defaultHostname -o tsv)"
```

`staticwebapp.config.json` n'est pas dans `dist/` : c'est le paramètre `config_file_location` du workflow qui publie les headers. Protège ensuite `main` et exige le contrôle `verify` de la CI.

## Choix techniques

**Site statique, sans backend.** Il n'y a ni serveur, ni base de données, ni compte, ni formulaire. Il n'y a donc rien à pirater côté serveur, et l'hébergement est gratuit et simple.

**Pages générées au build, sans React.** Des fonctions TypeScript prennent le contenu et la langue, puis renvoient le HTML d'une page. Le contenu est surtout du texte : le navigateur n'a pas besoin d'un framework pour l'afficher, et le HTML est lisible sans JavaScript. Les gabarits (`src/render/html.ts`) échappent chaque valeur insérée ; le HTML de confiance doit être marqué explicitement avec `raw()`. Le seul JavaScript sert au bouton du courriel, à la galerie et aux démos.

**Langue dans l'adresse.** Le français est à la racine et l'anglais sous `/en/`, avec les mêmes chemins (`/projets/nova/` et `/en/projets/nova/`). Chaque page a un lien canonique et des liens `hreflang`. Une adresse par langue se partage, s'indexe et se teste mieux qu'une langue devinée à partir du navigateur.

**CSP stricte.** La politique n'autorise que les ressources du même domaine : ni `unsafe-inline` ni `unsafe-eval`. Le HTML n'a donc aucun script ni style en ligne, et les animations passent par le CSSOM. `vite preview` réutilise les headers de `staticwebapp.config.json`, ce qui permet de tester la CSP en local comme en production. Le détail est dans [SECURITY.md](SECURITY.md).

**Pipeline photo et suppression des EXIF.** Les originaux peuvent contenir une position GPS. `npm run photos` lit seulement quelques réglages techniques (focale, ouverture, vitesse, ISO), puis `sharp` réécrit chaque image en AVIF et WebP sans aucune métadonnée. Un test vérifie que rien de `public/` n'en contient. Les originaux restent hors de Git.

**Polices locales.** Anybody et Figtree viennent de Fontsource et sont servies par le site lui-même. Aucune requête ne part vers un autre domaine, donc pas de fuite d'adresse IP vers un tiers et une CSP plus simple.

**Azure Static Web Apps.** Le plan gratuit suffit pour un site statique. Il permet de définir les headers de sécurité dans un fichier (`staticwebapp.config.json`) et de renvoyer une vraie 404 pour une adresse inconnue.

## Licence

Le code est sous [licence MIT](LICENSE) : tu peux le réutiliser en gardant la mention de copyright.

Cette licence **ne couvre pas** les photos et images (`public/photos/`, `public/images/`, `public/og.jpg`) ni les textes personnels (`src/content/fr.ts`, `src/content/en.ts`). Tous droits réservés : demande une autorisation avant de les réutiliser.

Polices sous licence SIL OFL, via Fontsource : Anybody et Figtree.
