# ADR 0005 — Pipeline photo et suppression de l'EXIF

- **Statut :** Proposé
- **Date :** 2026-11-09

## Contexte

Les photos sortent d'un Sony α6100 (et parfois d'un téléphone), avec des métadonnées EXIF qui peuvent contenir les **coordonnées GPS**, le **numéro de série** du boîtier et l'heure exacte. Publiées telles quelles dans un repo public, elles révéleraient des lieux personnels — de façon **permanente**, car l'historique Git conserve tout (menace T-04).

En même temps, on veut **afficher** l'EXIF technique (boîtier, objectif, réglages) : c'est une partie de l'identité du site.

## Options

1. **Pipeline local au build** (`sharp` + `exifr`) : originaux hors de Git, sorties nettoyées commitées.
2. Supprimer l'EXIF à la main dans Lightroom à l'export.
3. Service d'images tiers (Cloudinary, imgix).

## Décision

**Option 1.** Script `scripts/process-photos.ts`, lancé par `npm run photos` :

1. Lit `photos-src/meta.json` (catégorie, titre, `alt` FR/EN) et le valide : une photo sans `alt` fait échouer le script.
2. Avec `exifr`, lit **uniquement** une liste blanche de champs : `Make`, `Model`, `LensModel`, `FocalLength`, `FNumber`, `ExposureTime`, `ISO`, `DateTimeOriginal` (date seule). Tout le reste est ignoré.
3. Avec `sharp`, réécrit chaque image **sans métadonnées** (comportement par défaut de `sharp` : on n'appelle jamais `.withMetadata()` ni `.keepExif()`), en AVIF et WebP, largeurs 640 / 1280 / 2048.
4. Calcule un LQIP (WebP ~16 px de large, en base64) et un histogramme RGB (64 bins par canal, normalisé) à partir des pixels bruts.
5. Écrit les images dans `public/photos/` et les données dans `src/content/photos.generated.json`.

Le même pipeline traite `portrait-src/` et les images de projets.

## Conséquences

- ✅ Les originaux ne quittent jamais le poste : `photos-src/` et `portrait-src/` sont dans `.gitignore`, et la CI vérifie qu'ils ne sont pas suivis (NFR-07).
- ✅ Défense en profondeur : même si une image est ajoutée à la main dans `public/`, le test `no-gps` échoue (NFR-06).
- ✅ Liste blanche plutôt que liste noire : un nouveau champ sensible inconnu ne fuit pas.
- ✅ L'histogramme est précalculé : aucune lecture de pixels dans le navigateur.
- ⚠️ `sharp` contient un binaire natif (libvips) : c'est une dépendance de **dev** uniquement, jamais livrée aux visiteurs.
- ⚠️ Si une image originale avec GPS est commitée par erreur, il faut **réécrire l'historique** (`git filter-repo`) et considérer la position comme exposée. Procédure documentée dans `SECURITY.md`.
