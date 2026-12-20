#!/usr/bin/env bash
# Crée les milestones (= sprints), les labels et un issue par exigence du PRD.
# Prérequis : gh authentifié (`gh auth login`), repo GitHub existant.
# Usage :     ./scripts/create-issues.sh [owner/repo]
# Idempotent : un milestone, label ou issue qui existe déjà (même titre) est ignoré.
set -euo pipefail

REPO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"
echo "→ Repo : $REPO"

# ---------- Milestones ----------
declare -a MILESTONES=(
  "Sprint 0 · Conception|Documents de conception, ADR, configuration du repo"
  "Sprint 1 · Fondations & sécurité|Squelette, CSP, headers, CI, Hello world A+ en production"
  "Sprint 2 · Contenu & i18n|Sections statiques, études de cas, FR/EN, SEO"
  "Sprint 3 · Pipeline photo|process-photos.ts, galerie, lightbox"
  "Sprint 4 · Animations & identité|Iris, terminal → viseur, mise au point, Lenis"
  "Sprint 5 · Durcissement → v1.0.0|Audits sécurité, a11y, perf ; release v1.0.0"
)

existing_milestones="$(gh api "repos/$REPO/milestones?state=all&per_page=100" -q '.[].title')"
for entry in "${MILESTONES[@]}"; do
  title="${entry%%|*}"; desc="${entry#*|}"
  if grep -Fxq "$title" <<<"$existing_milestones"; then
    echo "  = milestone « $title » existe déjà"
  else
    gh api "repos/$REPO/milestones" -f title="$title" -f description="$desc" >/dev/null
    echo "  + milestone « $title »"
  fi
done

# ---------- Labels ----------
declare -a LABELS=(
  "type: feature|1D76DB" "type: bug|D73A4A" "type: security|C2410C" "type: docs|0E8A16"
  "scope: MVP|E8A33D" "scope: Stretch|8A857D" "dependencies|5319E7" "ci|BFDADC"
)
for entry in "${LABELS[@]}"; do
  gh label create "${entry%%|*}" --color "${entry#*|}" --repo "$REPO" --force >/dev/null
done
echo "  ✓ labels"

# ---------- Issues ----------
# Format : sprint|type|id|titre|scope|heures
S0="Sprint 0 · Conception"; S1="Sprint 1 · Fondations & sécurité"; S2="Sprint 2 · Contenu & i18n"
S3="Sprint 3 · Pipeline photo"; S4="Sprint 4 · Animations & identité"; S5="Sprint 5 · Durcissement → v1.0.0"

declare -a ISSUES=(
  "$S0|docs|DOC|Documents de conception et ADR validés|MVP|8"
  "$S0|docs|DOC|Configuration du repo (gabarits, CODEOWNERS, Dependabot)|MVP|2"
  "$S1|security|NFR-01|CSP stricte sans unsafe-inline|MVP|2"
  "$S1|security|NFR-02|Headers de sécurité (HSTS, XFO, COOP, CORP…)|MVP|1"
  "$S1|security|NFR-03|Règles ESLint bloquant les APIs dangereuses|MVP|1"
  "$S1|security|NFR-05|Zéro requête tierce (auto-hébergement)|MVP|0.5"
  "$S1|security|NFR-07|Originaux jamais commités (vérif. CI)|MVP|0.5"
  "$S1|security|NFR-09|Chaîne d'approvisionnement (npm ci, audit, Dependabot)|MVP|1"
  "$S1|security|NFR-10|CI à moindre privilège, actions épinglées par SHA|MVP|1"
  "$S1|security|NFR-11|Protection du compte GitHub et de main|MVP|0.5"
  "$S1|security|NFR-13|Aucun suivi (cookies, trackers)|MVP|0"
  "$S1|feature|NFR-14|Lighthouse CI et budgets|MVP|2"
  "$S1|feature|NFR-20|TypeScript strict|MVP|0.2"
  "$S1|feature|NFR-21|Console propre en production|MVP|0.5"
  "$S1|feature|NFR-22|Build sans avertissement|MVP|0.2"
  "$S1|feature|FR-16|Page 404|MVP|1"
  "$S2|feature|FR-18|Contenu typé (src/content)|MVP|2"
  "$S2|feature|FR-15|Bilinguisme FR / EN|MVP|3.5"
  "$S2|feature|FR-01|Navigation globale et lien d'évitement|MVP|4.5"
  "$S2|feature|FR-03|Hero|MVP|8"
  "$S2|feature|FR-04|Ma vision et statistiques|MVP|4"
  "$S2|feature|FR-05|Grille de projets|MVP|11"
  "$S2|feature|FR-06|Études de cas Esteban et Hack4Impact|MVP|6.5"
  "$S2|feature|FR-07|Étude de cas « Comment ce site a été conçu »|MVP|5"
  "$S2|feature|FR-08|Parcours|MVP|2"
  "$S2|feature|FR-09|Compétences (sans barres de pourcentage)|MVP|1.5"
  "$S2|feature|FR-14|Contact et courriel protégé|MVP|2.7"
  "$S2|security|NFR-04|Liens externes sûrs (composant ExternalLink)|MVP|0.5"
  "$S2|security|NFR-08|Courriel jamais en clair dans dist/|MVP|0.5"
  "$S2|feature|FR-17|SEO, Open Graph, robots, sitemap, manifest|MVP|2.5"
  "$S2|feature|NFR-17|Accessibilité WCAG 2.2 AA|MVP|2"
  "$S2|feature|NFR-19|Responsive 375 → 1920 px|MVP|1"
  "$S3|feature|FR-19|Pipeline photo (sharp + exifr)|MVP|8"
  "$S3|security|NFR-06|Test : aucune métadonnée GPS dans public/|MVP|1"
  "$S3|feature|FR-11|Galerie photo (masonry, filtres, EXIF)|MVP|8"
  "$S3|feature|FR-12|Lightbox et histogramme RGB|MVP|6"
  "$S3|feature|NFR-15|Poids, LCP et CLS|MVP|1"
  "$S4|feature|FR-02|Intro « ouverture d'iris »|MVP|6.5"
  "$S4|feature|FR-10|Transition terminal → viseur|MVP|7.5"
  "$S4|feature|FR-13|Curseur viseur|Stretch|1.5"
  "$S4|feature|NFR-16|Animations performantes (transform/opacity)|MVP|1"
  "$S4|feature|NFR-18|Respect de prefers-reduced-motion|MVP|1"
  "$S5|security|NFR-12|Protection du domaine (CAA, verrou, 2FA)|Stretch|0.5"
  "$S5|docs|DOC|README, SECURITY.md et release v1.0.0|MVP|4"
)

existing_issues="$(gh issue list --repo "$REPO" --state all --limit 500 --json title -q '.[].title')"
for entry in "${ISSUES[@]}"; do
  IFS='|' read -r sprint type id title scope hours <<<"$entry"
  full_title="[$id] $title"
  [[ "$id" == "DOC" ]] && full_title="$title"
  if grep -Fxq "$full_title" <<<"$existing_issues"; then
    echo "  = « $full_title » existe déjà"
    continue
  fi
  body="$(printf '%s\n' \
    "**Exigence :** \`$id\` — voir [docs/01-PRD.md](../blob/main/docs/01-PRD.md)" \
    "**Scope :** $scope · **Estimation :** ${hours} h" \
    "" \
    "Description, tâches et critère d’acceptation : voir la ligne \`$id\` du PRD." \
    "Test associé : voir la matrice de traçabilité dans [docs/04-plan-de-tests.md](../blob/main/docs/04-plan-de-tests.md).")"
  gh issue create --repo "$REPO" \
    --title "$full_title" \
    --body "$body" \
    --milestone "$sprint" \
    --label "type: $type" --label "scope: $scope" >/dev/null
  echo "  + $full_title"
done

echo "✓ Terminé."
