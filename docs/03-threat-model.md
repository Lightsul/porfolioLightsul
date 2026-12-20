# Modèle de menaces (STRIDE)

> Statut : brouillon v0.1 · Liens : [PRD](01-PRD.md) · [Architecture](02-architecture.md) · [Plan de tests](04-plan-de-tests.md)

## 1. Portée

Site **100 % statique** servi par Azure Static Web Apps, code source public sur GitHub, déployé par GitHub Actions. Aucun backend, aucun compte, aucune donnée saisie par les visiteurs.

**Conséquence :** il n'y a rien à voler côté serveur. Les vraies menaces portent sur **la chaîne qui produit et publie le site** (dépendances, CI, comptes, DNS) et sur **ce qu'on publie sans le vouloir** (GPS, courriel).

## 2. Actifs

| ID | Actif | Pourquoi il compte |
|---|---|---|
| A-1 | **Réputation** d'Edwin | Un site défiguré ou piégé est vu par des recruteurs |
| A-2 | **Vie privée** : coordonnées GPS des photos (domicile, lieux habituels), courriel | Données personnelles (Loi 25) ; le GPS peut révéler une adresse |
| A-3 | **Compte GitHub** `Lightsul` | Contrôle du code, des workflows et des secrets |
| A-4 | **Token de déploiement Azure** | Permet de publier n'importe quoi sur le site |
| A-5 | **Nom de domaine** et zone DNS | Contrôle de l'endroit où pointe l'adresse du site |
| A-6 | **Intégrité du code servi** aux visiteurs | Un visiteur ne doit exécuter que le code d'Edwin |

## 3. Frontières de confiance

```mermaid
flowchart LR
  A["Poste d'Edwin<br/>(originaux avec GPS)"] -- "1. git push (après pipeline)" --> B["GitHub<br/>(public)"]
  N["Registre npm<br/>Marketplace Actions"] -- "2. dépendances" --> C["GitHub Actions"]
  B --> C
  C -- "3. token Azure" --> D["Azure SWA"]
  E["Registraire / DNS"] -- "4. résolution" --> F["Navigateur visiteur"]
  D -- "5. HTTPS + headers" --> F
```

## 4. Menaces

> **Échelle** — Probabilité : Faible / Moyenne / Élevée. Impact : Faible / Moyen / Élevé.
> Chaque contre-mesure renvoie à une exigence (`NFR-xx`) et au test ou à la vérification qui la prouve (voir la [matrice de traçabilité](04-plan-de-tests.md#4-matrice-de-traçabilité)).

| ID | Menace | STRIDE | Actif | Prob. | Impact | Contre-mesure | Exigence | Preuve (test / vérification) | Risque résiduel |
|---|---|---|---|---|---|---|---|---|---|
| T-01 | **XSS via une dépendance compromise** ou un contenu mal échappé : un script malveillant s'exécute chez le visiteur | Tampering, Elevation | A-1, A-6 | Moyenne | Élevé | CSP stricte `script-src 'self'` sans `unsafe-inline` ni `unsafe-eval` ; APIs dangereuses bannies par ESLint ; React échappe le texte ; aucune donnée externe au runtime | NFR-01, NFR-03 | `e2e/security-headers.spec.ts` (CSP exacte) ; `e2e/console.spec.ts` (0 violation CSP) ; `lint-fixtures` qui doit échouer | **Faible** — une dépendance compromise servie depuis `'self'` peut encore s'exécuter ; atténué par T-02 |
| T-02 | **Attaque de la chaîne d'approvisionnement** npm (paquet typosquatté, mainteneur compromis, script `postinstall`) ou GitHub Actions (tag déplacé) | Tampering | A-3, A-4, A-6 | Moyenne | Élevé | Peu de dépendances (liste fermée, ADR obligatoire) ; `package-lock.json` commité ; `npm ci` ; `npm audit --audit-level=high` ; Dependabot ; actions épinglées par **SHA** ; `permissions: contents: read` | NFR-09, NFR-10 | Étape CI `npm audit` ; script `scripts/check-pinned-actions.sh` ; revue des PR Dependabot | **Moyen** — une version malveillante publiée et pas encore signalée passe l'audit ; revue manuelle des diffs Dependabot |
| T-03 | **Clickjacking** : le site est chargé dans une iframe invisible pour piéger des clics | Spoofing | A-1 | Faible | Faible | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | NFR-01, NFR-02 | `e2e/security-headers.spec.ts` ; Observatory A+ | **Négligeable** |
| T-04 | **Fuite de métadonnées GPS** (ou numéro de série du boîtier) dans une photo publiée | Information disclosure | A-2 | **Élevée** sans contrôle | Élevé | Originaux dans `photos-src/` et `portrait-src/` **gitignorés** ; `sharp` réécrit les images sans aucune métadonnée ; seul l'EXIF technique est copié dans le JSON | NFR-06, NFR-07 | `src/__tests__/no-gps.test.ts` (parcourt `public/**`) ; étape CI `git ls-files photos-src portrait-src` = vide | **Faible** — une image ajoutée à la main dans `public/` hors pipeline est attrapée par le test |
| T-05 | **Vol du token de déploiement** Azure menant à la **défiguration** du site | Elevation, Tampering | A-4, A-1 | Faible | Élevé | Token stocké uniquement comme **secret GitHub** ; lu par `deploy.yml` seulement ; jamais de `pull_request_target` ; forks sans accès aux secrets ; rotation après tout incident | NFR-10 | Revue de `deploy.yml` (checklist PR) ; recherche de secrets dans le repo (GitHub secret scanning activé) | **Faible** — un compte GitHub compromis donne accès au secret (voir T-08) |
| T-06 | **Prise de contrôle du DNS ou du domaine** : l'adresse pointe vers un faux site | Spoofing | A-5, A-1 | Faible | Élevé | 2FA chez le registraire ; verrou de transfert ; renouvellement automatique ; enregistrement **CAA** limité à l'AC d'Azure ; HSTS avec `includeSubDomains` et preload | NFR-02, NFR-12 | Checklist de release (captures registraire) ; `dig CAA` ; hstspreload.org | **Faible** |
| T-07 | **Spam** par courriel exposé (robots qui moissonnent les adresses) | Information disclosure | A-2 | **Élevée** si en clair | Faible | Adresse jamais écrite en clair : fragments assemblés en JS au clic, bouton « Copier » + `mailto:` | NFR-08 | `src/__tests__/no-plain-email.test.ts` (grep de `dist/`) | **Faible** — un robot qui exécute le JS et clique peut l'obtenir ; acceptable |
| T-08 | **Compromission du compte GitHub** (hameçonnage, mot de passe réutilisé) | Spoofing, Elevation | A-3, A-4 | Faible | Élevé | 2FA (clé de sécurité ou TOTP) ; `main` protégée ; CI obligatoire ; CODEOWNERS ; alertes de sécurité activées | NFR-11 | Captures des réglages dans la release ; push direct sur `main` refusé | **Faible** |
| T-09 | **Rétrogradation HTTP / attaque de l'homme du milieu** sur un Wi-Fi public | Tampering, Info. disclosure | A-6 | Faible | Moyen | HTTPS forcé par Azure ; HSTS 2 ans ; `upgrade-insecure-requests` | NFR-02 | `e2e/security-headers.spec.ts` (HSTS) ; Observatory | **Négligeable** après la première visite (et nul si preload) |
| T-10 | **Fuite d'information via le référent** ou requêtes vers des tiers (polices, CDN) qui révèlent l'IP des visiteurs | Information disclosure | Visiteurs | Moyenne | Faible | Tout est auto-hébergé ; `Referrer-Policy: strict-origin-when-cross-origin` ; aucun tracker | NFR-05, NFR-13 | `e2e/network.spec.ts` (toutes les requêtes même origine) ; `document.cookie === ''` | **Négligeable** |
| T-11 | **Données internes de Moisson Montréal publiées** (tarifs, prix au kg, noms) | Information disclosure | A-1 (réputation, relation client) | Moyenne | Moyen | Règle de contenu dans le PRD (FR-06) ; case dans le gabarit de PR | FR-06 | Checklist PR « donnée personnelle / confidentielle ? » | **Faible** — dépend de la relecture humaine |

## 5. Hors périmètre du modèle

- **Déni de service** sur le CDN : géré par Azure, aucune contre-mesure à notre niveau.
- **Compromission d'Azure ou de GitHub eux-mêmes.**
- **Copie des photos** : le site est public ; le droit d'auteur reste à Edwin, mais on n'ajoute pas de « protection » anti-clic droit (inutile et nuisible à l'accessibilité).

## 6. Révision

Ce modèle est relu à chaque sprint et **obligatoirement** lorsqu'une PR coche « nouvelle dépendance », « impact sur la CSP » ou « donnée personnelle » dans le gabarit de PR.
