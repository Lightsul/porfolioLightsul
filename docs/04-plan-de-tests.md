# Plan de tests

> Statut : brouillon v0.1 · Liens : [PRD](01-PRD.md) · [Modèle de menaces](03-threat-model.md)

## 1. Stratégie

| Niveau | Outil | Ce qu'on vérifie | Quand |
|---|---|---|---|
| **Unitaire** | Vitest | Fonctions pures : `assembleEmail`, formatage EXIF, `storage` (try/catch), validation du schéma `meta.json`, cohérence des contenus | Chaque commit (CI) |
| **Composant** | Vitest + Testing Library (jsdom) | Rendu des composants depuis le contenu, rôles ARIA, clavier (Lightbox, filtres), i18n | Chaque commit (CI) |
| **Sécurité (statique)** | Vitest (Node) + scripts | Aucun GPS dans `public/**` ; aucun courriel en clair dans `dist/` ; originaux non suivis ; actions épinglées ; ESLint bloque les APIs dangereuses | Chaque commit (CI), après `build` |
| **E2E + accessibilité** | Playwright + `@axe-core/playwright` | Parcours utilisateur, axe sur chaque route, clavier, mouvement réduit, responsive, console propre | Chaque PR, sur `vite preview` |
| **Sécurité (headers)** | Playwright (requête HTTP) | Headers exacts sur `vite preview` (miroir de `staticwebapp.config.json`) ; réseau même origine | Chaque PR |
| **Performance** | Lighthouse CI (`@lhci/cli`) | Scores et budgets mobile | Chaque PR |
| **Vérification manuelle** | Mozilla Observatory, securityheaders.com, hstspreload.org, lecteur d'écran (VoiceOver) | Notes A+ en production, lecture vocale cohérente | À chaque release |

**Règle :** une exigence n'est « faite » que si sa ligne de la matrice ci-dessous est verte.

## 2. Budgets Lighthouse (`lighthouserc.json`)

| Métrique (mobile) | Seuil |
|---|---|
| Performance | ≥ 0,90 |
| Accessibilité | ≥ 0,95 |
| Bonnes pratiques | = 1,00 |
| SEO | = 1,00 |
| LCP | ≤ 2 500 ms |
| CLS | ≤ 0,1 |
| TBT | ≤ 200 ms |
| JS initial (gzip) | ≤ 180 ko |

## 3. Fichiers de tests prévus

```
src/**/*.test.ts(x)                 # unitaires + composants, à côté du code
src/__tests__/content.test.ts       # projets vedettes ont une étude de cas, index 1..5, fr/en mêmes slugs
src/__tests__/no-gps.test.ts        # parcourt public/** avec exifr
src/__tests__/no-plain-email.test.ts# grep de dist/ (après build)
scripts/check-pinned-actions.sh     # tout `uses:` épinglé par SHA de 40 caractères
lint-fixtures/forbidden.tsx         # doit FAIRE ÉCHOUER eslint (test négatif)
e2e/home.spec.ts                    # parcours principal, ancres, i18n
e2e/case-studies.spec.ts            # /projets/esteban, /projets/hack4impact, /projets/ce-site, slug inconnu → 404
e2e/gallery.spec.ts                 # filtres, lightbox, clavier ←/→/Échap, focus restitué
e2e/a11y.spec.ts                    # axe sur chaque route, FR et EN
e2e/keyboard.spec.ts                # skip link, tab order, focus visible
e2e/reduced-motion.spec.ts          # pas d'iris, pas de parallaxe, pas de curseur
e2e/responsive.spec.ts              # 375/768/1280/1920 : pas de scroll horizontal
e2e/security-headers.spec.ts        # headers exacts
e2e/network.spec.ts                 # aucune requête tierce, aucun cookie, storage limité
e2e/console.spec.ts                 # 0 erreur / avertissement / violation CSP
```

## 4. Matrice de traçabilité

| Exigence | Description courte | Test(s) / vérification | Type |
|---|---|---|---|
| FR-01 | Navigation + lien d'évitement | `e2e/home.spec.ts` (ancres), `e2e/keyboard.spec.ts` (skip link), `Nav.test.tsx` (menu mobile) | e2e, composant |
| FR-02 | Intro iris | `IrisIntro.test.tsx` (bouton Passer, Échap), `useIntroSeen.test.ts` (storage qui lève une exception), `e2e/reduced-motion.spec.ts` | composant, unitaire, e2e |
| FR-03 | Hero | `Hero.test.tsx` (un seul `h1`, textes du dictionnaire), `e2e/responsive.spec.ts` (captures) | composant, e2e |
| FR-04 | Vision + stats | `Stats.test.tsx` (valeurs finales, mouvement réduit = valeur directe), `content.test.ts` | composant, unitaire |
| FR-05 | Grille de projets | `ProjectCard.test.tsx` (numéro `01 / 05`, tags), `content.test.ts` (index 1..5) | composant, unitaire |
| FR-06 | Études de cas | `e2e/case-studies.spec.ts`, `content.test.ts` (vedette ⇒ `caseStudy`), checklist PR (confidentialité) | e2e, unitaire, manuel |
| FR-07 | Étude « Ce site » | `e2e/case-studies.spec.ts` (frise, tableau, liens vers `docs/`) | e2e |
| FR-08 | Parcours | `ExperienceRow.test.tsx` (focus = état survol) | composant |
| FR-09 | Compétences | `SkillGroups.test.tsx` (aucun `role="progressbar"` ni `%`) | composant |
| FR-10 | Terminal → viseur | `TerminalToViewfinder.test.tsx` (texte accessible), `e2e/reduced-motion.spec.ts` | composant, e2e |
| FR-11 | Galerie | `Gallery.test.tsx` (filtres `aria-pressed`, nombre de photos), `e2e/gallery.spec.ts`, LHCI (CLS) | composant, e2e, perf |
| FR-12 | Lightbox + histogramme | `Lightbox.test.tsx` (←/→/Échap, focus), `Histogram.test.tsx` (64 bins × 3), `e2e/gallery.spec.ts` | composant, e2e |
| FR-13 | Curseur viseur | `Cursor.test.tsx` (absent si `pointer: coarse`), `e2e/reduced-motion.spec.ts` | composant, e2e |
| FR-14 | Contact | `email.test.ts`, `Footer.test.tsx` (copie presse-papier), `no-plain-email.test.ts` | unitaire, composant, sécurité |
| FR-15 | i18n FR/EN | `LocaleProvider.test.tsx` (`<html lang>`), typecheck (parité des types), `e2e/a11y.spec.ts` en EN | composant, statique, e2e |
| FR-16 | 404 | `e2e/case-studies.spec.ts` (slug inconnu), vérification manuelle Azure (fichier absent → HTTP 404) | e2e, manuel |
| FR-17 | SEO | LHCI SEO = 100, `e2e/home.spec.ts` (meta OG présentes, `robots.txt`, `sitemap.xml`) | perf, e2e |
| FR-18 | Contenu typé | `npm run typecheck` ; `content.test.ts` | statique, unitaire |
| FR-19 | Pipeline photo | `process-photos.test.ts` (sur 2 images fixtures avec GPS : sortie sans GPS, JSON valide, `alt` obligatoire) | unitaire |
| NFR-01 | CSP stricte | `e2e/security-headers.spec.ts`, `e2e/console.spec.ts` (0 violation) | sécurité |
| NFR-02 | Headers de sécurité | `e2e/security-headers.spec.ts` ; Observatory A+ et securityheaders.com A+ (release) | sécurité, manuel |
| NFR-03 | APIs dangereuses interdites | `npm run lint` ; `lint-fixtures/forbidden.tsx` doit échouer (`npm run test:lint-rules`) | statique |
| NFR-04 | Liens externes sûrs | `ExternalLink.test.tsx` ; `e2e/network.spec.ts` (tous `a[target=_blank]` ont `noopener noreferrer`) | composant, e2e |
| NFR-05 | Zéro requête tierce | `e2e/network.spec.ts` | sécurité |
| NFR-06 | Aucun GPS publié | `no-gps.test.ts` | sécurité |
| NFR-07 | Originaux non commités | Étape CI `test -z "$(git ls-files photos-src portrait-src)"` | sécurité |
| NFR-08 | Courriel non exposé | `no-plain-email.test.ts` | sécurité |
| NFR-09 | Chaîne d'approvisionnement | Étape CI `npm audit --audit-level=high` ; `npm ci` ; `dependabot.yml` présent | sécurité |
| NFR-10 | CI à moindre privilège | `scripts/check-pinned-actions.sh` ; revue de `permissions:` (checklist PR) | sécurité, manuel |
| NFR-11 | Compte et `main` protégés | Captures des réglages GitHub (release) | manuel |
| NFR-12 | Domaine protégé | `dig CAA <domaine>` ; captures registraire (release) | manuel |
| NFR-13 | Aucun suivi | `e2e/network.spec.ts` (`document.cookie === ''`, seule clé de storage `intro-seen`) | e2e |
| NFR-14 | Scores Lighthouse | LHCI | perf |
| NFR-15 | Poids, LCP, CLS | LHCI (budgets) | perf |
| NFR-16 | Animations performantes | Revue PR + profil Chrome Performance (release) | manuel |
| NFR-17 | WCAG 2.2 AA | `e2e/a11y.spec.ts` (axe, 0 violation), `e2e/keyboard.spec.ts`, LHCI A11y ≥ 95, VoiceOver (release) | e2e, perf, manuel |
| NFR-18 | Mouvement réduit | `e2e/reduced-motion.spec.ts`, `useReducedMotion.test.ts` | e2e, unitaire |
| NFR-19 | Responsive | `e2e/responsive.spec.ts` | e2e |
| NFR-20 | TypeScript strict | `npm run typecheck` | statique |
| NFR-21 | Console propre | `e2e/console.spec.ts` | e2e |
| NFR-22 | Build propre | Étape CI : `npm run build 2>&1 \| tee build.log; ! grep -i warn build.log` | statique |

## 5. Données de test

- `test-fixtures/photos/` : 2 petits JPEG **libres de droits et générés pour le test**, avec un EXIF GPS factice (coordonnées de l'océan Atlantique), pour prouver que le pipeline les retire.
- Les e2e tournent sur le build de production (`npm run build && npm run preview`), jamais sur le serveur de dev, car le serveur de dev injecte des styles inline qui violeraient la CSP.
