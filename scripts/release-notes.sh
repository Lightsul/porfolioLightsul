#!/usr/bin/env bash
# Écrit les notes de la Release d'un tag : les commits depuis la version précédente,
# sans les photos publiées par l'outil admin ni le commit de version lui-même.
set -euo pipefail

tag="$1"

# Pas de version avant celle-ci : c'est la première (un autre tag, comme « essai », ne compte pas)
if ! previous="$(git describe --tags --abbrev=0 --match 'v[0-9]*' "$tag^" 2>/dev/null)"; then
  echo "Première version."
  exit 0
fi

# grep -v sort avec le code 1 quand il ne reste aucune ligne
notes="$(git log --no-merges --format='- %s' "$previous..$tag" | grep -v -e '^- feat: galerie,' -e '^- chore: version' || true)"

if [ -z "$notes" ]; then
  echo "Seulement des photos publiées depuis la version précédente."
else
  echo "$notes"
fi
