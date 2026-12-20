# PRD — Portfolio d'Edwin Qi Hua Yang

| | |
|---|---|
| **Auteur** | Edwin Qi Hua Yang |
| **Statut** | Brouillon v0.1 — en attente de validation (Sprint 0) |
| **Dernière mise à jour** | 2026-11-09 |
| **Repo** | `github.com/Lightsul/porfolioLightsul` |
| **Documents liés** | [Architecture](02-architecture.md) · [Modèle de menaces](03-threat-model.md) · [Plan de tests](04-plan-de-tests.md) · [Feuille de route](05-feuille-de-route.md) · [ADR](adr/) |

---

## 1. Contexte

Edwin est étudiant en génie informatique à Polytechnique Montréal (diplôme prévu en 2029). Il travaille dans plusieurs équipes techniques (Esteban, Hack4Impact, Polyphoto) et pratique la photographie. Il n'a aujourd'hui aucune vitrine en ligne qui réunisse ces deux facettes.

Le portfolio doit servir de carte de visite technique **et** de démonstration : son code source est public, donc le site lui-même est une pièce du portfolio. Il doit être audité sans gêne par un ingénieur.

## 2. Objectifs mesurables

| # | Objectif | Mesure |
|---|---|---|
| O-1 | Un recruteur comprend le profil en 30 s sur mobile | Le hero + « Ma vision » répondent à « qui, quoi, niveau » sans scroll au-delà de 2 écrans (test utilisateur informel, 3 personnes) |
| O-2 | Le site prouve la rigueur d'ingénierie | Repo avec docs, ADR, CI verte, traçabilité exigence → test complète |
| O-3 | Le site est sécurisé et le prouve | Mozilla Observatory **A+**, securityheaders.com **A+** |
| O-4 | Le site est rapide et accessible | Lighthouse mobile : Perf ≥ 90, A11y ≥ 95, Bonnes pratiques = 100, SEO = 100 |
| O-5 | La photographie est mise en valeur | Galerie de 20 photos avec EXIF, filtres et lightbox ; aucune fuite GPS |
| O-6 | Le contenu est modifiable sans toucher aux composants | Tout le texte vient de `src/content/**` typé |

## 3. Personas

### P-1 — Recruteur RH · « 30 secondes, sur mobile »
- **Contexte :** reçoit le lien sur LinkedIn ou dans un CV, l'ouvre sur son téléphone entre deux réunions.
- **Besoin :** savoir immédiatement qui est Edwin, ce qu'il étudie, quand il est disponible, et comment le contacter.
- **Frustrations :** intro qui bloque, texte trop long, site lent, lien de contact introuvable.
- **Ce qu'on lui donne :** hero lisible, badge « Ouvert aux opportunités », stats, bouton « Me contacter » toujours visible, intro iris qu'on peut passer.

### P-2 — Ingénieur / tech lead · « Il lit le repo »
- **Contexte :** évalue un candidat stagiaire. Ouvre le site sur desktop, puis le repo GitHub.
- **Besoin :** voir du code propre, des décisions justifiées, des tests, une CI, une vraie réflexion sur la sécurité.
- **Frustrations :** template copié, dépendances inutiles, `README` vide, chiffres gonflés.
- **Ce qu'on lui donne :** étude de cas « Comment ce site a été conçu », ADR, modèle de menaces STRIDE, matrice de traçabilité, headers vérifiés.

### P-3 — Étudiant ou club · « Il découvre la photo »
- **Contexte :** membre de Polyphoto ou d'un autre club, arrive par Instagram ou le bouche-à-oreille.
- **Besoin :** regarder les photos, savoir avec quel matériel et quels réglages elles ont été prises.
- **Frustrations :** images floues ou lentes à charger, pas d'EXIF.
- **Ce qu'on lui donne :** galerie filtrable, EXIF au survol, lightbox avec histogramme RGB.

## 4. Exigences fonctionnelles

> Légende du scope : **MVP** = nécessaire pour `v1.0.0` · **Stretch** = si le temps le permet, sinon reporté à `v1.x`.
> Les estimations sont en heures de travail effectif.

### FR-01 — Navigation globale

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Barre de navigation | MVP | Logo `Edwin.` (serif italique) · Projets · Parcours · Photo · Contact · pilule « Me contacter » · sélecteur FR/EN | Composant `Nav`, ancres, état actif au scroll, menu mobile | 4 | Chaque lien mène à sa section ; menu mobile utilisable au clavier et au toucher à 375 px |
| Lien d'évitement | MVP | « Aller au contenu » visible au focus | Lien en premier élément focusable | 0,5 | Tab depuis le haut de page → lien visible, Entrée → focus sur `<main>` |

### FR-02 — Intro « ouverture d'iris »

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Diaphragme 6 lames | MVP | Au premier chargement de la session, un diaphragme SVG s'ouvre (~1,2 s) et révèle le hero | Composant `IrisIntro` (SVG + Motion, transform/opacity seulement) | 5 | L'animation dure ≤ 1,4 s et ne bloque pas le scroll une fois terminée |
| Bouton « Passer » | MVP | Coupe l'animation immédiatement | Bouton focusable, `Échap` aussi | 0,5 | Clic ou Échap → hero visible en < 100 ms |
| Une fois par session | MVP | `sessionStorage` dans un try/catch | Hook `useIntroSeen` | 0,5 | Rechargement → pas d'intro ; navigation privée sans storage → intro jouée, aucune erreur console |
| Mouvement réduit | MVP | Désactivée si `prefers-reduced-motion: reduce` | Condition dans `IrisIntro` | 0,5 | Test e2e avec `reducedMotion: 'reduce'` → aucune intro |

### FR-03 — Hero

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Composition éditoriale | MVP | « Bonjour, » (serif italique géante) autour du portrait détouré ; « JE SUIS / EDWIN YANG » en bas à gauche ; « ÉTUDIANT EN GÉNIE INFORMATIQUE » en bas à droite ; sous-titre à droite ; halo ambre | Composant `Hero`, mise en page responsive (375 → 1920 px) | 6 | Rendu conforme à la maquette aux 4 largeurs ; un seul `h1` (le nom) |
| Badge disponibilité | MVP | Pilule avec point ambre pulsant « Ouvert aux opportunités » | Composant `StatusBadge` | 0,5 | Pulsation désactivée en mouvement réduit |
| Révélation du nom | MVP | Le nom se révèle par masque, ligne par ligne | Animation Motion (`translateY` dans un conteneur `overflow: hidden`) | 1,5 | Texte présent dans le DOM dès le chargement (SEO, lecteurs d'écran) |
| Parallaxe du portrait | Stretch | Léger parallaxe au scroll | `useScroll` + `transform` | 1 | Désactivé en mouvement réduit et sur `pointer: coarse` |

### FR-04 — « Ma vision » et statistiques

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Section vision | MVP | Titre display, paragraphe `about` (Martinique → Montréal), photo de l'équipe Esteban | Composant `Vision` | 2 | Texte entièrement issu de `content/{fr,en}/about.ts` |
| Compteurs animés | MVP | `3` équipes · `5` projets · `9` langages · `2029` diplôme | Composant `Stats`, compteur déclenché à l'entrée dans le viewport | 2 | Valeur finale lisible sans JS d'animation (mouvement réduit = valeur directe) ; aucun chiffre non fourni par Edwin |

### FR-05 — Grille de projets

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Grille éditoriale | MVP | 2 grandes cartes + 3 petites ; numéro pellicule `01 / 05`, titre, ligne de description, tags, année, image | Composants `Projects`, `ProjectCard` | 5 | 5 cartes rendues depuis `projects.ts` ; grille en 1 colonne à 375 px |
| Mise au point au survol | MVP | Image floue → nette + léger zoom | CSS `transform` + `filter` limité à l'image | 1 | Animation uniquement sur l'image survolée |
| Jauge de batterie (Esteban) | MVP | Jauge fine qui se remplit au scroll | `scaleX` lié au scroll | 1,5 | Utilise `transform: scaleX`, jamais `width` |
| Tracé du robot (INF1900) | Stretch | Parcours SVG qui se dessine au scroll, un point le suit | `pathLength` + `offset-path` ou calcul `getPointAtLength` | 3 | Tracé statique complet en mouvement réduit |
| Vidéo de démo (gestes) | Stretch | `gestures.mp4` en boucle, muet, `preload="none"` | Composant `DemoVideo` | 1 | Pas de requête vidéo avant que la carte soit visible |
| Lien « Comment ce site a été conçu » | MVP | Lien bonus en bas de section vers `/projets/ce-site` | — | 0,5 | Lien fonctionnel, routé côté client |

### FR-06 — Études de cas (Esteban, Hack4Impact)

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Page `/projets/:slug` | MVP | Contexte, problème, rôle, stack, défis, résultat, photos | Page `ProjectCaseStudy`, contenu typé | 6 | Les deux slugs (`esteban`, `hack4impact`) s'affichent ; un slug inconnu mène à la 404 |
| Confidentialité Moisson Montréal | MVP | Aucun chiffre interne (tarifs, prix/kg, noms d'employés) | Relecture du contenu | 0,5 | Revue manuelle cochée dans la PR |

### FR-07 — Étude de cas « Comment ce site a été conçu »

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Page `/projets/ce-site` | MVP | Frise des sprints, extrait du modèle de menaces, headers, scores Observatory / Lighthouse, 1-2 décisions ADR, liens vers `docs/` | Composants `SprintTimeline`, `ThreatTable`, `HeaderList` | 5 | Toutes les données de la page viennent d'un fichier `content/*/case-site.ts` ; les liens pointent vers les fichiers du repo |

### FR-08 — Parcours

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Lignes d'expérience | MVP | `dates (mono)` · `rôle — organisation` · `outils (puces)` ; survol : ligne éclaircie + flèche | Composant `ExperienceRow` | 2 | 6 lignes issues de `experience.ts` ; l'effet de survol existe aussi au focus clavier |

### FR-09 — Compétences

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Groupes de compétences | MVP | Maîtrisé / À l'aise / Bas niveau & matériel / En apprentissage / Créatif | Composant `SkillGroups` | 1,5 | **Aucune barre de pourcentage** ; groupes issus de `skills.ts` |

### FR-10 — Transition « Hors du terminal »

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Terminal tapé | MVP | `$ cd ~/photos && ./develop --light`, curseur clignotant | Composant `TerminalToViewfinder`, étape 1 | 2 | Texte complet présent pour les lecteurs d'écran (`aria-label`), animation décorative `aria-hidden` |
| Terminal → viewfinder | MVP | Le cadre devient un viseur (coins, grille des tiers, point AF, ligne `ISO 400  f/2.8  1/250  17–70mm`) | Étapes 2-3 liées au scroll | 5 | Utilise uniquement `transform`/`opacity` ; en mouvement réduit, viseur affiché directement |
| Accroche | MVP | « Le jour, je debug du code. Le soir, la lumière. » | — | 0,5 | Issue du dictionnaire i18n |

### FR-11 — Galerie photo

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Grille masonry | MVP | 20 photos, `srcset` AVIF/WebP, LQIP, lazy-loading | Composants `Gallery`, `Photo` | 4 | Aucun décalage de mise en page (CLS < 0,1) ; `width`/`height` présents |
| Filtres par catégorie | MVP | Tout · Rue · Portrait · Scène · Paysage, transition fluide | `layout` animations Motion | 2 | Filtre accessible (boutons avec `aria-pressed`) |
| Focus pull au scroll | MVP | Chaque photo entre floue puis devient nette | `useInView` + classe CSS | 1 | Flou appliqué seulement aux photos entrant dans le viewport |
| Bande EXIF au survol | MVP | `SONY α6100 · TAMRON 17-70 F2.8 · 35mm · f/2.8 · 1/250 · ISO 400` | Composant `ExifStrip` | 1 | Aussi visible au focus clavier |

### FR-12 — Lightbox

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Lightbox | MVP | Grande image, EXIF complet, navigation ←/→/Échap | Composant `Lightbox` (`<dialog>` natif) | 4 | Focus piégé dans la boîte, restitué à la vignette à la fermeture |
| Histogramme RGB | MVP | 64 bins par canal, précalculé au build | Composant `Histogram` (SVG) | 2 | Aucune lecture de pixels côté client (pas de `canvas.getImageData`) |

### FR-13 — Curseur viseur

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Point AF qui suit la souris | Stretch | Petit carré AF au-dessus de la galerie, desktop seulement | Composant `Cursor` | 1,5 | Absent sur `pointer: coarse` et en mouvement réduit ; le curseur natif reste disponible |

### FR-14 — Contact et pied de page

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Section contact | MVP | « PARLONS-EN. », GitHub, LinkedIn, courriel | Composant `Footer` | 1,5 | Liens externes en `target="_blank" rel="noopener noreferrer"` |
| Courriel protégé | MVP | Assemblé en JS au clic : « Copier mon courriel » + `mailto:` | Fonction `assembleEmail()` | 1 | Test : l'adresse complète n'apparaît dans aucun fichier de `dist/` |
| Crédits | MVP | « Conçu et codé par Edwin · React + TypeScript · Photos : Sony α6100 » | — | 0,2 | — |

### FR-15 — Bilinguisme FR / EN

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Dictionnaires | MVP | `src/content/{fr,en}/`, contexte React maison | `LocaleProvider`, `useT()` | 3 | Basculer FR ↔ EN change tout le texte et l'attribut `<html lang>` |
| Parité des dictionnaires | MVP | Les deux langues ont exactement les mêmes clés | Type partagé `SiteContent` | 0,5 | Une clé manquante en EN casse le typecheck |

### FR-16 — Page 404

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| 404 | MVP | Page « hors champ » cohérente avec l'identité, lien retour | Page `NotFound` + `404.html` statique | 1 | Route inconnue → 404 côté client ; fichier inexistant → 404 HTTP sur Azure |

### FR-17 — SEO et partage

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Métadonnées | MVP | `title`, `description`, Open Graph, Twitter Card, `og.jpg` 1200×630 | `index.html` + génération `og.jpg` | 1,5 | Lighthouse SEO = 100 |
| Fichiers de découverte | MVP | `robots.txt`, `sitemap.xml`, favicon « E. », `manifest.webmanifest` | Fichiers statiques | 1 | Les 4 fichiers sont servis avec le bon type MIME |

### FR-18 — Contenu typé

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Fichiers de données | MVP | Tout le texte dans `src/content/**`, interfaces `Project`, `Experience`, `SkillGroup`, `Photo` | Types dans `src/content/types.ts` | 2 | Retirer un champ obligatoire d'un projet casse `npm run typecheck` |

### FR-19 — Pipeline photo

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| Script `process-photos.ts` | MVP | Lit EXIF technique, retire toutes les métadonnées, génère AVIF/WebP en 640/1280/2048, LQIP, histogramme, écrit `photos.generated.json` | Script `sharp` + `exifr` | 6 | Lancer `npm run photos` sur `photos-src/` produit `public/photos/` et le JSON ; test GPS vert |
| Métadonnées éditoriales | MVP | `photos-src/meta.json` : catégorie, titre, `alt` | Validation du schéma dans le script | 1 | Une photo sans `alt` fait échouer le script |
| Portrait et images projets | MVP | Même pipeline pour `portrait-src/` et les images de projets | Option du script | 1 | Aucune métadonnée dans `public/images/**` |

**Sous-total fonctionnel estimé : ~97 h** (MVP ~87 h · Stretch ~10 h)

## 5. Exigences non fonctionnelles

### Sécurité

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| **NFR-01** CSP stricte | MVP | CSP de la section 4.2 du brief, sans `'unsafe-inline'` ni `'unsafe-eval'` | `staticwebapp.config.json`, test du build `preview` | 2 | Test e2e : header CSP exact présent ; 0 violation CSP dans la console |
| **NFR-02** Headers de sécurité | MVP | HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP, `X-Frame-Options` | Config Azure + miroir en preview | 1 | Test e2e des headers ; Observatory A+ ; securityheaders.com A+ |
| **NFR-03** APIs dangereuses interdites | MVP | `dangerouslySetInnerHTML`, `eval`, `new Function`, `innerHTML`, `document.write`, scripts inline | Règles ESLint `no-restricted-syntax` / `no-restricted-properties` | 1 | Un fichier de test « fixture » qui utilise ces APIs fait échouer le lint |
| **NFR-04** Liens externes sûrs | MVP | `target="_blank" rel="noopener noreferrer"` | Composant `ExternalLink` unique | 0,5 | Test unitaire + test e2e qui scanne tous les `a[target=_blank]` |
| **NFR-05** Zéro requête tierce | MVP | Polices, icônes, images auto-hébergées | `@fontsource`, assets locaux | 0,5 | Test e2e : toutes les requêtes réseau ont l'origine du site |
| **NFR-06** Aucune métadonnée GPS publiée | MVP | Toutes les images de `public/` sans EXIF GPS ni numéro de série | Pipeline + test | 1 | Test Vitest qui parcourt `public/**` avec `exifr` et échoue si GPS trouvé |
| **NFR-07** Originaux jamais commités | MVP | `photos-src/`, `portrait-src/` dans `.gitignore` | `.gitignore` + vérification CI | 0,5 | Étape CI : `git ls-files photos-src portrait-src` doit être vide |
| **NFR-08** Courriel non exposé | MVP | Pas d'adresse en clair dans le HTML/JS généré | `assembleEmail()` | 0,5 | Test : grep de l'adresse dans `dist/` = 0 résultat |
| **NFR-09** Chaîne d'approvisionnement | MVP | Dépendances minimales, lockfile, `npm ci`, `npm audit --audit-level=high`, Dependabot | CI + `dependabot.yml` | 1 | CI échoue si audit ≥ high ; toute nouvelle dépendance a son ADR |
| **NFR-10** CI à moindre privilège | MVP | `permissions: contents: read`, actions épinglées par SHA, token Azure en secret GitHub | Workflows | 1 | Revue des workflows ; aucun `uses:` sans SHA de 40 caractères (vérifié par script) |
| **NFR-11** Protection du compte et de `main` | MVP | 2FA GitHub, branche `main` protégée, CI obligatoire, CODEOWNERS | Réglages GitHub | 0,5 | Capture des réglages dans `docs/` ; push direct sur `main` refusé |
| **NFR-12** Protection du domaine | Stretch | Verrou registraire, 2FA registraire, enregistrement CAA, DNSSEC si disponible | Réglages registraire | 0,5 | Checklist de vérification cochée dans la release |

### Vie privée

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| **NFR-13** Aucun suivi | MVP | Aucun cookie, tracker, pixel ou script tiers ; `sessionStorage` uniquement pour l'intro | — | 0 | Test e2e : `document.cookie === ''` ; aucune clé de storage autre que `intro-seen` |

### Performance

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| **NFR-14** Budgets Lighthouse | MVP | Mobile : Perf ≥ 90, Bonnes pratiques = 100, SEO = 100 | Lighthouse CI + `lighthouserc.json` | 2 | LHCI échoue sous les seuils |
| **NFR-15** Poids et chargement | MVP | JS initial ≤ 180 ko gzip ; études de cas incluses (pas de page blanche si un ancien fichier disparaît au déploiement) ; LCP ≤ 2,5 s ; CLS < 0,1 | Budgets LHCI | 1 | Budgets LHCI respectés |
| **NFR-16** Animations performantes | MVP | Uniquement `transform`/`opacity` (exception : flou de mise au point limité aux images visibles), 60 fps visés | Revue de code | 1 | Revue PR + profil Performance Chrome sans long task > 50 ms pendant le scroll |

### Accessibilité

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| **NFR-17** WCAG 2.2 AA | MVP | HTML sémantique, un seul `h1`, contraste AA, focus ambre visible, clavier complet, `alt` sur chaque photo | Revue + tests | 2 | axe : 0 violation ; Lighthouse A11y ≥ 95 ; parcours clavier e2e |
| **NFR-18** Mouvement réduit | MVP | `prefers-reduced-motion: reduce` → fondus simples, pas de parallaxe, pas d'iris, pas de curseur | Hook `useReducedMotion` | 1 | Test e2e avec `reducedMotion: 'reduce'` |
| **NFR-19** Responsive | MVP | 375, 768, 1280, 1920 px, sans scroll horizontal | — | 1 | Test e2e : `scrollWidth <= innerWidth` aux 4 largeurs + captures |

### Qualité du code

| Feature | Scope | Description | Tâches | Est. h | Critère d'acceptation |
|---|---|---|---|---|---|
| **NFR-20** TypeScript strict | MVP | `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` | `tsconfig` | 0,2 | `npm run typecheck` sans erreur |
| **NFR-21** Console propre | MVP | Aucune erreur ni avertissement en production | Test e2e | 0,5 | Test : 0 message `error`/`warning` dans la console sur toutes les routes |
| **NFR-22** Build propre | MVP | `npm run build` sans avertissement | — | 0,2 | Étape CI qui échoue si la sortie du build contient « warning » |

**Sous-total non fonctionnel estimé : ~19 h**

**Total estimé : ~116 h** (incluant ~10 h de stretch), réparti sur 6 sprints (voir [feuille de route](05-feuille-de-route.md)).

## 6. Hors périmètre

- **Aucun backend** : pas d'API, pas de base de données, pas de fonctions serverless (Azure Functions désactivées).
- **Aucun CMS** : le contenu est édité dans le code, via des fichiers TypeScript typés.
- **Aucun compte utilisateur**, aucune authentification, aucun formulaire de contact envoyé à un serveur.
- **Aucun analytics** en v1. Si on en ajoute plus tard, ce sera un outil sans cookies, avec un ADR.
- Pas de blog, pas de commentaires, pas de mode clair (le thème sombre fait partie de l'identité).
- Pas de vente de tirages photo.

## 7. Questions ouvertes (à trancher avant le Sprint 2)

| # | Question | Impact |
|---|---|---|
| Q-1 | Esteban — compétition en Australie : quelle compétition, quelle année, Edwin y participe-t-il ? (brief : « jsp ») | FR-05, FR-06 — sans réponse, la mention est retirée |
| Q-2 | Esteban — stack exacte (brief : « python flack java » → Python, Flask, Java ?) | FR-05, FR-06 |
| Q-3 | Robot INF1900 — microcontrôleur ATmega324PA à confirmer | FR-05 |
| Q-4 | Stat « 9 langages » — SQL inclus ? | FR-04 |
| Q-5 | Le portrait fourni (`Edwin Yang.jpg`) n'est **pas détouré** (pas de canal alpha) | FR-03 — il faut un PNG détouré |
| Q-6 | Les 20 photos et `meta.json` ne sont pas encore fournis | FR-11, FR-12, FR-19 |
| Q-7 | Nom de domaine (pour `sitemap.xml`, Open Graph, HSTS preload) | FR-17, NFR-02, NFR-12 |
| Q-8 | Titre de « Ma vision » : garder « DU CODE QUI ROULE AU SOLEIL » ? | FR-04 |
