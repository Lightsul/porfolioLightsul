# ADR 0004 — CSP stricte, sans `'unsafe-inline'` ni `'unsafe-eval'`

- **Statut :** Proposé
- **Date :** 2026-11-09

## Contexte

Une Content-Security-Policy est la meilleure défense contre le XSS (menace T-01). Beaucoup de sites l'affaiblissent avec `'unsafe-inline'` parce que des bibliothèques injectent des `<style>` ou des scripts inline. Le code étant public, une CSP faible se voit immédiatement.

## Options

1. **CSP stricte par liste blanche `'self'`**, sans `unsafe-*`.
2. CSP à **nonces** (nécessite un serveur pour générer un nonce par requête → incompatible avec [ADR 0001](0001-site-statique-sans-backend.md)).
3. CSP permissive avec `'unsafe-inline'` pour les styles.

## Décision

**Option 1 :**

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
font-src 'self'; media-src 'self'; connect-src 'self'; object-src 'none';
base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

Si un style inline est vraiment inévitable, on ajoute son **hash** (`'sha256-…'`), jamais `'unsafe-inline'`.

## Analyse de compatibilité

| Élément | Compatible ? | Pourquoi |
|---|---|---|
| Build Vite | ✅ | JS et CSS émis en fichiers dans `/assets/` ; aucun script inline en production |
| Tailwind v4 | ✅ | Génère un fichier CSS au build |
| `motion` / `lenis` / prop `style` de React | ✅ | Ils modifient `element.style` via le **CSSOM**, ce que `style-src` ne bloque pas (seuls les attributs `style="…"` dans le HTML et les balises `<style>` sont bloqués) |
| LQIP en `data:` | ✅ | `img-src 'self' data:` |
| `@fontsource` | ✅ | Polices empaquetées par Vite → `font-src 'self'` |
| Serveur de dev Vite | ❌ | Injecte des `<style>` → la CSP n'est appliquée qu'en `preview` et en production |
| SVG avec attribut `style="…"` | ❌ | Interdit : utiliser des attributs de présentation (`fill`, `stroke`) ou des classes |

## Conséquences

- ✅ Un script injecté (via un contenu ou une dépendance qui écrirait du HTML) ne s'exécute pas.
- ✅ `frame-ancestors 'none'` règle aussi le clickjacking (T-03).
- ⚠️ Aucune bibliothèque CSS-in-JS qui injecte des `<style>` (styled-components, emotion) ne peut être ajoutée.
- ⚠️ Aucun service tiers (analytics, embed YouTube, Google Fonts) sans modifier la CSP et écrire un ADR.
- 🔎 Prouvé par `e2e/security-headers.spec.ts` et `e2e/console.spec.ts` (0 violation).
