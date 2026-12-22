# Sécurité

Le code de ce portfolio est public : chacun peut l'auditer. Voici comment le site est protégé.

## Signaler une faille

N'ouvre pas d'issue publique. Utilise le [signalement privé de GitHub](https://github.com/Lightsul/porfolioLightsul/security/advisories/new) (Security, puis Advisories, puis « Report a vulnerability »). Tu peux aussi utiliser le bouton de contact du site.

## Modèle de menace

Le site est 100 % statique : pas de serveur applicatif, pas de compte, pas de formulaire, aucune donnée saisie par les visiteurs. Il n'y a rien à voler côté serveur. Les vraies menaces visent la chaîne qui produit et publie le site, et ce qu'on publie sans le vouloir.

| Menace                                                                         | Contre-mesure                                                                                                        | Risque restant                                                                            |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Script injecté (XSS), par un contenu mal échappé ou une dépendance piégée      | CSP stricte, gabarits qui échappent tout, ESLint qui interdit les APIs dangereuses                                   | Une dépendance compromise servie depuis le site pourrait s'exécuter                       |
| Attaque de la chaîne d'approvisionnement (npm, GitHub Actions)                 | Peu de dépendances, `npm ci`, `npm audit`, Dependabot, actions épinglées par SHA                                     | Une version malveillante pas encore signalée passe l'audit : les mises à jour sont relues |
| Fuite de la position GPS ou du boîtier dans une photo                          | Originaux hors de Git, `sharp` réécrit les images sans métadonnées, test sur `public/`                               | Faible : une image ajoutée à la main hors du pipeline est attrapée par le test            |
| Publication d'une version piégée                                               | Publication par l'intégration GitHub de Vercel, aucun secret dans la CI, tests de sécurité dans la commande de build | Un compte GitHub ou Vercel compromis permettrait de publier                               |
| Compromission du compte GitHub ou du domaine                                   | Authentification à deux facteurs, `main` protégée, CI obligatoire                                                    | Faible                                                                                    |
| Clickjacking (le site chargé dans une iframe cachée)                           | `frame-ancestors 'none'` et `X-Frame-Options: DENY`                                                                  | Négligeable                                                                               |
| Interception sur un réseau non sûr                                             | HTTPS forcé, HSTS de 2 ans, `upgrade-insecure-requests`                                                              | Négligeable après la première visite                                                      |
| Spam sur le courriel                                                           | L'adresse n'est jamais écrite en entier dans le HTML ni le JS                                                        | Un robot qui exécute le JS et clique peut l'obtenir                                       |
| Requêtes vers des tiers qui révèlent l'adresse IP des visiteurs                | Tout est auto-hébergé, aucun tracker, `Referrer-Policy: strict-origin-when-cross-origin`                             | Négligeable                                                                               |
| Publication de données internes d'un projet (prix, tarifs de Moisson Montréal) | Règle de contenu, et un test qui refuse les prix dans les textes                                                     | Dépend de la relecture                                                                    |

Hors périmètre : le déni de service sur le CDN, la compromission de Vercel ou de GitHub eux-mêmes, et la copie des photos (le site est public).

## Les protections

### 1. Un site statique

Les pages sont générées au build (`scripts/build-pages.ts`) puis servies telles quelles par Vercel. Il n'y a pas de code exécuté côté serveur. Une adresse inconnue renvoie une vraie 404.

### 2. Une CSP stricte

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self';
media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';
frame-ancestors 'none'; upgrade-insecure-requests
```

- Pas de `'unsafe-inline'` ni de `'unsafe-eval'` : un script injecté ne peut pas s'exécuter. Les pages n'ont ni `<script>` ni `<style>` en ligne, ni attribut `style=`.
- Le JavaScript du site modifie les styles avec `element.style` (CSSOM), ce que la CSP autorise.
- Les autres headers (HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP, `X-Frame-Options`) sont dans [`vercel.json`](vercel.json), la seule source. `vite preview` les réutilise tels quels : la CSP se teste en local exactement comme en production. Le serveur de développement (`npm run dev`) n'a pas de CSP.

### 3. Des gabarits qui échappent tout

Le HTML est produit par la fonction `html` de `src/render/html.ts`. Toute valeur insérée est échappée, sauf si elle est marquée de confiance avec `raw()`. Un test vérifie que les caractères spéciaux (`<`, `>`, `&`, guillemets) ressortent échappés.

ESLint interdit aussi `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `new Function`, `document.write` et les URL `javascript:`. TypeScript est en mode strict. Les liens externes ouvrent un nouvel onglet avec `rel="noopener noreferrer"`.

### 4. Aucun tiers

Polices, images et scripts sont auto-hébergés. Il n'y a aucun tracker, aucun cookie, aucun `localStorage` ni `sessionStorage`, et aucune requête vers un autre domaine. Un test vérifie que les pages ne chargent rien d'externe.

### 5. Le GPS des photos ne quitte jamais mon ordinateur

- Les originaux (`photos-src/`, `portrait-src/`, `ressources/`) sont dans `.gitignore`, et la CI vérifie qu'ils ne sont jamais suivis par Git.
- `npm run photos` ne lit qu'une liste blanche de champs EXIF techniques (focale, ouverture, vitesse, ISO). `sharp` réécrit chaque image sans aucune métadonnée.
- Un test échoue si une image de `public/` contient des coordonnées GPS ou un bloc EXIF.

Si un original est commité par erreur, l'historique Git le conserve. Il faut réécrire l'historique (`git filter-repo --path photos-src --invert-paths`), forcer le push, et considérer la position comme exposée.

### 6. Un courriel protégé contre les robots

L'adresse n'est jamais écrite en entier dans le HTML ni dans le JavaScript livré. `assembleEmail()` (`src/lib/email.ts`) l'assemble à partir de fragments, seulement au clic sur le bouton de copie. Un test vérifie qu'elle est absente des sources et de `dist/`.

### 7. La chaîne d'approvisionnement

- Peu de dépendances, `package-lock.json` commité, `npm ci` en CI.
- `npm audit --audit-level=high` bloque la CI.
- Dependabot met à jour npm et les GitHub Actions chaque semaine.
- Les actions sont épinglées par SHA et non par tag, car un tag peut être déplacé. `scripts/check-pinned-actions.sh` le vérifie en CI.
- `permissions: contents: read` par défaut, jamais de `pull_request_target`. La CI n'a aucun secret : la publication passe par l'intégration GitHub de Vercel.

## Vérifier soi-même

```bash
npm run build && npm test     # métadonnées des photos, courriel, HTML compatible avec la CSP, headers
npx playwright test           # headers servis, aucune violation CSP, accessibilité
```

En production : [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory) et [securityheaders.com](https://securityheaders.com).
