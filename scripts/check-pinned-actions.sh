#!/usr/bin/env bash
# Échoue si une action GitHub n'est pas épinglée par un SHA de 40 caractères (un tag peut être déplacé).
set -euo pipefail
cd "$(dirname "$0")/.."

uses="$(grep -rnE '^[[:space:]]*(-[[:space:]]+)?uses:' .github/workflows)"
bad="$(grep -vE 'uses:[[:space:]]+[^[:space:]@]+@[0-9a-f]{40}([[:space:]]|$)' <<<"$uses" || true)"
if [ -n "$bad" ]; then
  echo "Actions non épinglées par SHA :" >&2
  echo "$bad" >&2
  exit 1
fi
echo "✓ Toutes les actions sont épinglées par SHA."
