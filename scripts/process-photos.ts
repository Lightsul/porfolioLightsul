/**
 * Pipeline photo — voir docs/adr/0005-pipeline-photo-et-suppression-exif.md
 *
 *   npm run photos
 *
 * 1. Lit l'EXIF TECHNIQUE uniquement (liste blanche) des originaux de photos-src/.
 * 2. Réécrit chaque image SANS AUCUNE métadonnée (sharp n'en copie aucune par défaut :
 *    on n'appelle jamais .withMetadata() / .keepExif()). Le GPS ne sort donc jamais.
 * 3. Génère AVIF + WebP en 640 / 1280 / 2048 px, un LQIP base64 et un histogramme RGB 64 bins.
 * 4. Écrit les images dans public/ et les données dans src/content/*.generated.json.
 *
 * Les dossiers photos-src/ et portrait-src/ sont dans .gitignore : les originaux ne sont jamais commités.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp, { type Sharp } from 'sharp';
import exifr from 'exifr';

const ROOT = new URL('..', import.meta.url).pathname;
const PHOTOS_SRC = join(ROOT, 'photos-src');
const PORTRAIT_SRC = join(ROOT, 'portrait-src');
const PUBLIC = join(ROOT, 'public');
const CONTENT = join(ROOT, 'src/content');

const GALLERY_WIDTHS = [640, 1280, 2048] as const;
const CATEGORIES = ['street', 'portrait', 'stage', 'landscape'] as const;
type Category = (typeof CATEGORIES)[number];

interface MetaEntry {
  file: string;
  category: Category;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
}

/** Seuls ces champs EXIF sont lus. Tout le reste (GPS, numéro de série, logiciel…) est ignoré. */
const EXIF_WHITELIST = [
  'Make',
  'Model',
  'LensModel',
  'FocalLength',
  'FNumber',
  'ExposureTime',
  'ISO',
  'DateTimeOriginal',
];

const ensureDir = (dir: string) => mkdirSync(dir, { recursive: true });
const findSource = (dir: string, base: string) =>
  ['.png', '.jpg', '.jpeg', '.tif', '.tiff', '.webp']
    .map((ext) => join(dir, base + ext))
    .find((p) => existsSync(p));

async function lqip(input: Sharp): Promise<string> {
  const buf = await input.clone().resize(20).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

async function histogram(input: Sharp) {
  const { data, info } = await input
    .clone()
    .resize(256, 256, { fit: 'inside' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const bins = {
    r: new Array<number>(64).fill(0),
    g: new Array<number>(64).fill(0),
    b: new Array<number>(64).fill(0),
  };
  const add = (arr: number[], value: number | undefined) => {
    const bin = (value ?? 0) >> 2;
    arr[bin] = (arr[bin] ?? 0) + 1;
  };
  for (let i = 0; i < data.length; i += info.channels) {
    add(bins.r, data[i]);
    add(bins.g, data[i + 1]);
    add(bins.b, data[i + 2]);
  }
  const max = Math.max(...bins.r, ...bins.g, ...bins.b);
  const norm = (a: number[]) => a.map((v) => Math.round((v / max) * 1000) / 1000);
  return { r: norm(bins.r), g: norm(bins.g), b: norm(bins.b) };
}

function formatShutter(t?: number): string {
  if (!t) return '—';
  return t >= 1 ? `${t}s` : `1/${Math.round(1 / t)}`;
}

function cleanCamera(make?: string, model?: string): string {
  const m = (model ?? '').trim();
  const brand = (make ?? '').trim().split(' ')[0] ?? '';
  const pretty = m.replace(/^ILCE-6100$/i, 'α6100').replace(/^ILCE-/i, 'α');
  return `${brand} ${pretty}`.trim().toUpperCase().replace('Α', 'α') || '—';
}

/** Écrit AVIF + WebP aux largeurs demandées (sans agrandir) et renvoie les largeurs produites. */
async function writeVariants(
  input: Sharp,
  outDir: string,
  base: string,
  widths: readonly number[],
  srcWidth: number,
) {
  ensureDir(outDir);
  const produced: number[] = [];
  for (const w of widths) {
    const width = Math.min(w, srcWidth);
    if (produced.includes(width)) continue;
    const resized = input.clone().resize({ width, withoutEnlargement: true });
    await resized
      .clone()
      .avif({ quality: 55, effort: 4 })
      .toFile(join(outDir, `${base}-${w}.avif`));
    await resized
      .clone()
      .webp({ quality: 78 })
      .toFile(join(outDir, `${base}-${w}.webp`));
    produced.push(w);
  }
  return produced;
}

// ---------------------------------------------------------------- Galerie
async function processGallery() {
  const metaPath = join(PHOTOS_SRC, 'meta.json');
  if (!existsSync(metaPath)) {
    console.warn('⚠︎ photos-src/meta.json absent : galerie laissée en placeholders.');
    return;
  }
  const meta = JSON.parse(readFileSync(metaPath, 'utf8')) as MetaEntry[];
  // Tout valider avant d'effacer l'ancienne galerie.
  for (const [i, entry] of meta.entries()) {
    const where = `meta.json[${i}] (${entry.file})`;
    if (!CATEGORIES.includes(entry.category))
      throw new Error(`${where} : catégorie invalide « ${entry.category} »`);
    if (!entry.alt?.fr?.trim() || !entry.alt?.en?.trim())
      throw new Error(`${where} : texte alt FR et EN obligatoire`);
    if (!entry.title?.fr || !entry.title?.en)
      throw new Error(`${where} : titre FR et EN obligatoire`);
    if (!existsSync(join(PHOTOS_SRC, entry.file)))
      throw new Error(`${where} : fichier introuvable`);
  }

  const outDir = join(PUBLIC, 'photos');
  rmSync(outDir, { recursive: true, force: true });
  ensureDir(outDir);

  const photos = [];
  for (const [i, entry] of meta.entries()) {
    const file = join(PHOTOS_SRC, entry.file);
    const exif = ((await exifr.parse(file, { pick: EXIF_WHITELIST })) ?? {}) as Record<
      string,
      unknown
    >;
    const img = sharp(file).rotate(); // applique l'orientation EXIF puis l'oublie
    const { width = 0, height = 0 } = await img
      .clone()
      .toBuffer({ resolveWithObject: true })
      .then((r) => r.info);
    const id =
      String(i + 1).padStart(2, '0') +
      '-' +
      parse(entry.file)
        .name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');

    const sizes = await writeVariants(img, outDir, id, GALLERY_WIDTHS, width);
    // Date locale (sv-SE = AAAA-MM-JJ) : toISOString décalerait les photos du soir au lendemain.
    const date =
      exif.DateTimeOriginal instanceof Date
        ? exif.DateTimeOriginal.toLocaleDateString('sv-SE')
        : undefined;

    photos.push({
      id,
      category: entry.category,
      title: entry.title,
      alt: entry.alt,
      width,
      height,
      sizes,
      lqip: await lqip(img),
      exif: {
        camera: cleanCamera(exif.Make as string | undefined, exif.Model as string | undefined),
        lens: String(exif.LensModel ?? '—').toUpperCase(),
        focalLength: typeof exif.FocalLength === 'number' ? Math.round(exif.FocalLength) : 0,
        aperture: typeof exif.FNumber === 'number' ? exif.FNumber : 0,
        shutter: formatShutter(exif.ExposureTime as number | undefined),
        iso: typeof exif.ISO === 'number' ? exif.ISO : 0,
        ...(date ? { takenAt: date } : {}),
      },
      histogram: await histogram(img),
    });
    console.log(`  ✓ ${id}`);
  }
  writeFileSync(join(CONTENT, 'photos.generated.json'), JSON.stringify(photos, null, 2) + '\n');
  console.log(`✓ ${photos.length} photos → public/photos/ + src/content/photos.generated.json`);
}

// ---------------------------------------------------------------- Images du site
interface SiteImage {
  key: string;
  source: string | undefined;
  outDir: string;
  widths: readonly number[];
  /** Recadrage relatif (0..1) appliqué avant redimensionnement. */
  crop?: { left: number; top: number; width: number; height: number };
}

async function processSiteImages() {
  const portrait = findSource(PORTRAIT_SRC, 'edwin');
  const isCutout = portrait?.endsWith('.png') ?? false;
  const jobs: SiteImage[] = [
    {
      key: 'portrait',
      source: portrait,
      outDir: join(PUBLIC, 'images'),
      widths: [640, 1100],
      // Portrait non détouré : on recadre sur le sujet. Un PNG détouré est utilisé tel quel.
      ...(isCutout ? {} : { crop: { left: 0.13, top: 0.16, width: 0.74, height: 0.84 } }),
    },
    {
      key: 'esteban-team',
      source: findSource(join(PHOTOS_SRC, 'projects'), 'esteban-team'),
      outDir: join(PUBLIC, 'images/projects'),
      widths: [640, 1280, 2048],
      crop: { left: 0, top: 0.12, width: 1, height: 0.62 },
    },
  ];

  const manifestPath = join(CONTENT, 'images.generated.json');
  const manifest: Record<string, unknown> = existsSync(manifestPath)
    ? (JSON.parse(readFileSync(manifestPath, 'utf8')) as Record<string, unknown>)
    : {};

  for (const job of jobs) {
    if (!job.source) {
      console.warn(`⚠︎ ${job.key} : original absent, placeholder conservé.`);
      continue;
    }
    let img = sharp(job.source).rotate();
    const meta = await img.metadata();
    let w = meta.autoOrient?.width ?? meta.width ?? 0;
    let h = meta.autoOrient?.height ?? meta.height ?? 0;
    if (job.crop) {
      const region = {
        left: Math.round(job.crop.left * w),
        top: Math.round(job.crop.top * h),
        width: Math.round(job.crop.width * w),
        height: Math.round(job.crop.height * h),
      };
      img = sharp(await img.extract(region).toBuffer());
      w = region.width;
      h = region.height;
    }
    const sizes = await writeVariants(img, job.outDir, job.key, job.widths, w);
    manifest[job.key] = {
      width: w,
      height: h,
      sizes,
      lqip: await lqip(img),
      cutout: job.key === 'portrait' && isCutout,
    };
    console.log(`  ✓ ${job.key} (${w}×${h})`);
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

  if (portrait) await makeOgImage(portrait, isCutout);
  await makeIcons();
}

/** Image de partage 1200×630 à partir du portrait. */
async function makeOgImage(portrait: string, isCutout: boolean) {
  const base = sharp(portrait).rotate();
  const m = await base.metadata();
  const pw = m.autoOrient?.width ?? m.width ?? 1;
  const ph = m.autoOrient?.height ?? m.height ?? 1;
  const cropped = isCutout
    ? base
    : sharp(
        await base
          .extract({
            left: Math.round(pw * 0.13),
            top: Math.round(ph * 0.16),
            width: Math.round(pw * 0.74),
            height: Math.round(ph * 0.6),
          })
          .toBuffer(),
      );
  const person = await cropped
    .resize({ height: 630, width: 520, fit: 'cover', position: 'top' })
    .modulate({ brightness: 0.82, saturation: 0.85 })
    .png()
    .toBuffer();
  const fade = Buffer.from(
    `<svg width="520" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0A0A0B" stop-opacity="1"/><stop offset=".35" stop-color="#0A0A0B" stop-opacity="0"/></linearGradient></defs><rect width="520" height="630" fill="url(#g)"/></svg>`,
  );
  const text = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="h" cx="0.78" cy="0.45" r="0.6"><stop offset="0" stop-color="#E8A33D" stop-opacity=".35"/><stop offset="1" stop-color="#E8A33D" stop-opacity="0"/></radialGradient></defs>
      <rect width="1200" height="630" fill="url(#h)"/>
      <text x="64" y="120" font-family="Georgia, serif" font-style="italic" font-size="64" fill="#EDE8E0">Bonjour,</text>
      <text x="60" y="330" font-family="Impact, 'Helvetica Neue', sans-serif" font-weight="900" font-size="150" fill="#EDE8E0">EDWIN</text>
      <text x="60" y="480" font-family="Impact, 'Helvetica Neue', sans-serif" font-weight="900" font-size="150" fill="#EDE8E0">YANG</text>
      <text x="64" y="560" font-family="Menlo, monospace" font-size="20" fill="#E8A33D">GÉNIE INFORMATIQUE · POLYTECHNIQUE MONTRÉAL</text>
    </svg>`,
  );
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0A0A0B' } })
    .composite([
      { input: text, left: 0, top: 0 },
      { input: person, left: 680, top: 0 },
      { input: fade, left: 680, top: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(join(PUBLIC, 'og.jpg'));
  console.log('  ✓ og.jpg');
}

async function makeIcons() {
  const svg = readFileSync(join(PUBLIC, 'favicon.svg'));
  for (const size of [180, 192, 512]) {
    const name = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`;
    await sharp(svg, { density: 384 }).resize(size, size).png().toFile(join(PUBLIC, name));
  }
  console.log('  ✓ icônes');
}

console.log('→ Images du site');
await processSiteImages();
console.log('→ Galerie');
await processGallery();

// Contrôle final : aucune image publiée ne doit contenir de métadonnées (sharp, car exifr ne lit pas le WebP).
const leaks: string[] = [];
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)],
  );
for (const f of walk(PUBLIC).filter((f) => /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i.test(f))) {
  const m = await sharp(f).metadata();
  if (/\.tiff?$/i.test(f) || m.exif || m.xmp || m.iptc) leaks.push(f);
}
if (leaks.length) {
  console.error('✗ Métadonnées détectées dans :', leaks);
  process.exit(1);
}
console.log('✓ Aucune métadonnée dans public/.');
