# Sécurité

Le code de ce portfolio est public : chacun peut l'auditer. Voici, simplement, comment il est protégé.

## Signaler une faille

N'ouvre pas d'issue publique. Utilise le [signalement privé de GitHub](https://github.com/Lightsul/porfolioLightsul/security/advisories/new). Je réponds sous 7 jours.

## Les choix, et pourquoi

### 1. Un site 100 % statique

Pas de serveur, pas de base de données, pas de compte utilisateur, pas de formulaire. Il n'y a donc rien à pirater côté serveur : les risques restants concernent la façon dont le site est construit et ce qu'il publie.

### 2. Une CSP stricte

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self';
media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';
frame-ancestors 'none'; upgrade-insecure-requests
```

- Pas de `'unsafe-inline'` ni de `'unsafe-eval'` : un script injecté ne peut pas s'exécuter.
- Les animations modifient `element.style` via le CSSOM, ce que la CSP autorise. On garde donc le mouvement sans affaiblir la sécurité.
- `frame-ancestors 'none'` et `X-Frame-Options: DENY` empêchent le clickjacking.
- Les autres headers (HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP) sont dans [`staticwebapp.config.json`](staticwebapp.config.json). `vite preview` les réutilise tels quels, ce qui permet de tester la CSP en local exactement comme en production.

### 3. Du code qui interdit les APIs dangereuses

ESLint bloque `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `new Function`, `document.write` et les balises `<script>` dans le JSX. TypeScript est en mode strict. Tous les liens externes passent par un seul composant qui impose `rel="noopener noreferrer"`.

### 4. Aucun tiers

Polices, images et scripts sont tous auto-hébergés. Il n'y a aucun tracker, aucun cookie et aucune requête vers un autre domaine. Le seul usage du stockage navigateur est `sessionStorage['intro-seen']`, pour ne pas rejouer l'intro, et il est protégé par un try/catch.

### 5. Le GPS des photos ne quitte jamais mon ordinateur

- Les originaux (`photos-src/`, `portrait-src/`, `ressources/`) sont dans `.gitignore`, et la CI vérifie qu'ils ne sont jamais suivis par Git.
- `npm run photos` ne lit qu'une **liste blanche** de champs EXIF techniques (boîtier, objectif, focale, ouverture, vitesse, ISO, date). `sharp` réécrit chaque image **sans aucune métadonnée**.
- Un test échoue si une image de `public/` contient des coordonnées GPS ou un bloc EXIF.

**Si un original est commité par erreur :** l'historique Git le conserve. Il faut réécrire l'historique (`git filter-repo --path photos-src --invert-paths`), forcer le push, et considérer la position comme exposée.

### 6. Un courriel protégé contre les robots

L'adresse n'est jamais écrite en clair dans le HTML ni dans le JavaScript livré. Elle est assemblée au clic à partir de fragments, et un test vérifie qu'elle est absente de `dist/`.

### 7. La chaîne d'approvisionnement

- Peu de dépendances, `package-lock.json` commité, `npm ci` en CI.
- `npm audit --audit-level=high` bloque la CI.
- Dependabot met à jour npm et les GitHub Actions chaque semaine.
- Les actions sont épinglées par **SHA** et non par tag, car un tag peut être déplacé. La CI le vérifie.
- `permissions: contents: read` par défaut. Le token Azure est un **secret GitHub**, lu uniquement par `deploy.yml`, jamais sur `pull_request_target`.

## Vérifier soi-même

```bash
npm run build && npm test          # GPS, courriel, CSP du build, headers
npx playwright test                # headers servis, 0 violation CSP, réseau même origine
```

En production : [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory) et [securityheaders.com](https://securityheaders.com).
