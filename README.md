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
| `npm run admin`       | Outil local pour ajouter et publier des photos (voir plus bas)              |
| `npm run release`     | Crée une version : `-- minor` ou `-- major` (voir plus bas)                 |

Lance `npm run build` avant `npm test` et `npx playwright test` : ils lisent `dist/` sans le reconstruire.

## Structure

```
src/
├─ content/   textes FR et EN (types.ts, fr.ts, en.ts), liens, données générées par les photos
├─ render/    fonctions qui produisent le HTML : gabarit, pages, liste des pages (routes.ts)
├─ client/    le module JavaScript du navigateur : courriel, galerie, démos
├─ lib/       assemblage du courriel
└─ styles/    site.css, le seul fichier CSS
scripts/      génération des pages, traitement des photos, outil admin, vérification des actions GitHub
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

### Avec l'outil admin (le plus simple)

1. Lance `npm run admin`. La page de l'outil s'ouvre sur http://127.0.0.1:4300.
2. Glisse des photos dans la zone en haut (JPEG, PNG, TIFF ou WebP ; pas de HEIC).
3. Remplis le titre et la description, en français et en anglais. Tu peux aussi modifier les textes, supprimer une photo et changer l'ordre : glisser la poignée ⠿, les flèches, ou **Échanger** sur une photo puis sur une autre pour qu'elles changent de place.
4. **Enregistrer** garde la galerie sur le Mac. **Aperçu** traite les photos sur le Mac et ouvre la vraie page de la galerie (http://localhost:5173/galerie/), sans rien mettre en ligne. **Publier** traite les photos, construit le site, lance les tests, puis commite et pousse seulement `public/photos/` et `src/content/photos.generated.json`. Vercel met le site à jour environ une minute plus tard.

Publier marche seulement depuis la branche `main`. Les originaux restent dans `photos-src/photo/`, sur le Mac : ils ne partent jamais sur GitHub. L'outil n'écoute que sur 127.0.0.1 et chaque demande d'écriture doit porter un jeton tiré au démarrage.

### À la main

1. Place les originaux dans `photos-src/photo/`. Ce dossier est ignoré par Git, car les originaux peuvent contenir une position GPS.
2. Décris-les dans `photos-src/meta.json` :

   ```json
   [
     {
       "file": "photo/DSC01234.jpg",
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

Le site est hébergé sur Vercel (plan gratuit Hobby), relié au dépôt GitHub. Chaque push sur `main` publie le site, et chaque PR reçoit une adresse de préproduction. Vercel lance `npm run build && npm test` : si un test de sécurité échoue (GPS, courriel, CSP), rien n'est publié.

Mise en place, une seule fois :

1. Sur vercel.com, **Add New → Project**, puis importer le dépôt GitHub. `vercel.json` donne déjà la commande de build et le dossier `dist/`.
2. Dans **Settings → Environment Variables**, ajouter `VITE_SITE_URL` avec l'adresse publique du site (par exemple `https://mon-projet.vercel.app`). Elle sert aux liens canoniques, à `sitemap.xml` et à `robots.txt`.
3. Dans **Settings → General → Vercel Toolbar**, la désactiver : son script viendrait d'un autre domaine et serait bloqué par la CSP.

Protège ensuite `main` et exige le contrôle `verify` de la CI.

Pour que la production attende aussi la CI (lint, format, tests e2e, que Vercel ne lance pas) : **Settings → Build and Deployment → Deployment Checks → Add Checks**, fournisseur **GitHub**, puis choisir le job `verify`. Le déploiement est construit, mais il ne reçoit l'adresse publique qu'une fois `verify` réussi ; sinon le site garde la version précédente. Si le réglage n'apparaît pas, il n'est peut-être pas inclus dans le plan Hobby.

## Versions

Une version marque un gros morceau de travail, pour retrouver ce qui a changé et quand. Les petites choses (petite fonction, correction, photos publiées avec l'outil admin) ne créent pas de version.

| Changement                       | Commande                   | Exemple             |
| -------------------------------- | -------------------------- | ------------------- |
| Gros changement (une refonte)    | `npm run release -- major` | `v1.1.0` → `v2.0.0` |
| Fonction moyenne (l'outil admin) | `npm run release -- minor` | `v1.0.0` → `v1.1.0` |
| Petite chose                     | rien                       |                     |

La commande refuse si tu n'es pas sur `main`, si des changements ne sont pas commités, ou si `main` n'est pas identique à GitHub. Elle met à jour la version de `package.json`, commite `chore: version X.Y.Z`, crée le tag `vX.Y.Z` et pousse le tout. Sur GitHub, `.github/workflows/release.yml` crée alors la Release : ses notes listent les commits depuis la version précédente, sans les photos ni le commit de version (`scripts/release-notes.sh`).

## Choix techniques

**Site statique, sans backend.** Il n'y a ni serveur, ni base de données, ni compte, ni formulaire. Il n'y a donc rien à pirater côté serveur, et l'hébergement est gratuit et simple.

**Pages générées au build, sans React.** Des fonctions TypeScript prennent le contenu et la langue, puis renvoient le HTML d'une page. Le contenu est surtout du texte : le navigateur n'a pas besoin d'un framework pour l'afficher, et le HTML est lisible sans JavaScript. Les gabarits (`src/render/html.ts`) échappent chaque valeur insérée ; le HTML de confiance doit être marqué explicitement avec `raw()`. Le seul JavaScript sert au bouton du courriel, à la galerie et aux démos.

**Langue dans l'adresse.** Le français est à la racine et l'anglais sous `/en/`, avec les mêmes chemins (`/projets/nova/` et `/en/projets/nova/`). Chaque page a un lien canonique et des liens `hreflang`. Une adresse par langue se partage, s'indexe et se teste mieux qu'une langue devinée à partir du navigateur.

**CSP stricte.** La politique n'autorise que les ressources du même domaine : ni `unsafe-inline` ni `unsafe-eval`. Le HTML n'a donc aucun script ni style en ligne, et les animations passent par le CSSOM. `vite preview` réutilise les headers de `vercel.json`, ce qui permet de tester la CSP en local comme en production. Le détail est dans [SECURITY.md](SECURITY.md).

**Pipeline photo et suppression des EXIF.** Les originaux peuvent contenir une position GPS. `npm run photos` lit seulement quelques réglages techniques (focale, ouverture, vitesse, ISO), puis `sharp` réécrit chaque image en AVIF et WebP sans aucune métadonnée. Un test vérifie que rien de `public/` n'en contient. Les originaux restent hors de Git.

**Polices locales.** Anybody et Figtree viennent de Fontsource et sont servies par le site lui-même. Aucune requête ne part vers un autre domaine, donc pas de fuite d'adresse IP vers un tiers et une CSP plus simple.

**Vercel.** Le plan gratuit suffit pour un site statique. Il permet de définir les headers de sécurité dans un fichier (`vercel.json`), sert `404.html` pour une adresse inconnue et crée une préproduction pour chaque PR.

## Licence

Le code est sous [licence MIT](LICENSE) : tu peux le réutiliser en gardant la mention de copyright.

Cette licence **ne couvre pas** les photos et images (`public/photos/`, `public/images/`, `public/og.jpg`) ni les textes personnels (`src/content/fr.ts`, `src/content/en.ts`). Tous droits réservés : demande une autorisation avant de les réutiliser.

Polices sous licence SIL OFL, via Fontsource : Anybody et Figtree.
