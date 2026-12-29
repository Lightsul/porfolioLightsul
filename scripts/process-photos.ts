// Pipeline photo : npm run photos
//
// Lit les originaux de photos-src/ et portrait-src/, les réécrit sans aucune métadonnée
// (on n'appelle jamais withMetadata) et génère les variantes AVIF et WebP dans public/.
// Seuls quelques réglages techniques de l'EXIF sont gardés, jamais le GPS.
// Les originaux sont dans .gitignore : ils ne sont jamais commités.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp, { type Sharp } from 'sharp';
import exifr from 'exifr';
import { photoIdFromFile } from './photo-id';

const rootFolder = new URL('..', import.meta.url).pathname;
const photosFolder = join(rootFolder, 'photos-src');
const portraitFolder = join(rootFolder, 'portrait-src');
const publicFolder = join(rootFolder, 'public');
const contentFolder = join(rootFolder, 'src/content');

const galleryWidths = [640, 1280, 2048];
const sourceExtensions = ['.png', '.jpg', '.jpeg', '.tif', '.tiff', '.webp'];
const imageFilePattern = /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i;
// Une variante de galerie : <id>-<largeur>.<avif|webp>
const variantPattern = /^(.+)-\d+\.(avif|webp)$/;

// Seuls ces champs de l'EXIF sont lus
const exifWhitelist = ['FocalLength', 'FNumber', 'ExposureTime', 'ISO'];

interface MetaEntry {
  file: string;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
}

interface Size {
  width: number;
  height: number;
}

interface SiteImageJob {
  key: string;
  source: string | undefined;
  widths: number[];
  // Recadrage relatif (de 0 à 1) fait avant le redimensionnement
  crop?: { left: number; top: number; width: number; height: number };
}

function findSource(folder: string, baseName: string): string | undefined {
  return sourceExtensions
    .map((extension) => join(folder, baseName + extension))
    .find((path) => existsSync(path));
}

function formatShutter(seconds?: number): string {
  if (!seconds) {
    return '—';
  }

  if (seconds >= 1) {
    return `${seconds}s`;
  }

  return `1/${Math.round(1 / seconds)}`;
}

function listFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return listFiles(join(folder, entry.name));
    }

    return [join(folder, entry.name)];
  });
}

// Écrit l'AVIF et le WebP de chaque largeur, sans jamais agrandir la source
async function writeVariants(
  image: Sharp,
  outputFolder: string,
  baseName: string,
  widths: number[],
  sourceWidth: number,
): Promise<number[]> {
  mkdirSync(outputFolder, { recursive: true });

  const producedWidths = widths.filter((width) => width <= sourceWidth);

  for (const width of producedWidths) {
    const resized = image.clone().resize({ width });

    await resized
      .clone()
      .avif({ quality: 55, effort: 4 })
      .toFile(join(outputFolder, `${baseName}-${width}.avif`));
    await resized
      .clone()
      .webp({ quality: 78 })
      .toFile(join(outputFolder, `${baseName}-${width}.webp`));
  }

  return producedWidths;
}

function checkUniqueIds(meta: MetaEntry[]): void {
  const seenIds = new Set<string>();

  for (const entry of meta) {
    const id = photoIdFromFile(entry.file);

    if (seenIds.has(id)) {
      throw new Error(
        `meta.json : deux photos donnent l'identifiant « ${id} », renomme l'un des fichiers`,
      );
    }

    seenIds.add(id);
  }
}

function checkMeta(meta: MetaEntry[]): void {
  checkUniqueIds(meta);

  meta.forEach((entry, index) => {
    const where = `meta.json[${index}] (${entry.file})`;

    if (!entry.alt?.fr?.trim() || !entry.alt?.en?.trim()) {
      throw new Error(`${where} : texte alt FR et EN obligatoire`);
    }

    if (!entry.title?.fr || !entry.title?.en) {
      throw new Error(`${where} : titre FR et EN obligatoire`);
    }

    if (!existsSync(join(photosFolder, entry.file))) {
      throw new Error(`${where} : fichier introuvable`);
    }
  });
}

async function readExifSettings(file: string) {
  const exif = ((await exifr.parse(file, { pick: exifWhitelist })) ?? {}) as Record<
    string,
    unknown
  >;
  const focalLength = typeof exif.FocalLength === 'number' ? Math.round(exif.FocalLength) : 0;
  const aperture = typeof exif.FNumber === 'number' ? exif.FNumber : 0;
  const iso = typeof exif.ISO === 'number' ? exif.ISO : 0;

  return {
    focalLength,
    aperture,
    shutter: formatShutter(exif.ExposureTime as number | undefined),
    iso,
  };
}

// Efface seulement les variantes des photos retirées de meta.json
function removeStaleVariants(outputFolder: string, keptIds: string[]): void {
  for (const fileName of readdirSync(outputFolder)) {
    const id = variantPattern.exec(fileName)?.[1];

    if (id && !keptIds.includes(id)) {
      rmSync(join(outputFolder, fileName));
    }
  }
}

function hasAllVariants(outputFolder: string, id: string, widths: number[]): boolean {
  for (const width of widths) {
    const avif = join(outputFolder, `${id}-${width}.avif`);
    const webp = join(outputFolder, `${id}-${width}.webp`);

    if (!existsSync(avif) || !existsSync(webp)) {
      return false;
    }
  }

  return true;
}

async function processGallery(): Promise<void> {
  const metaPath = join(photosFolder, 'meta.json');

  if (!existsSync(metaPath)) {
    console.warn('⚠︎ photos-src/meta.json absent : galerie laissée vide.');
    return;
  }

  const meta = JSON.parse(readFileSync(metaPath, 'utf8')) as MetaEntry[];

  // On valide tout avant de toucher à la galerie publiée
  checkMeta(meta);

  const outputFolder = join(publicFolder, 'photos');
  mkdirSync(outputFolder, { recursive: true });
  removeStaleVariants(
    outputFolder,
    meta.map((entry) => photoIdFromFile(entry.file)),
  );

  const photos = [];

  for (const entry of meta) {
    const file = join(photosFolder, entry.file);
    // rotate() applique l'orientation de l'EXIF, puis l'oublie
    const image = sharp(file).rotate();
    const size = await readSize(image);
    const id = photoIdFromFile(entry.file);
    const sizes = galleryWidths.filter((width) => width <= size.width);

    if (hasAllVariants(outputFolder, id, sizes)) {
      console.log(`  = ${id}`);
    } else {
      await writeVariants(image, outputFolder, id, galleryWidths, size.width);
      console.log(`  ✓ ${id}`);
    }

    photos.push({
      id,
      title: entry.title,
      alt: entry.alt,
      width: size.width,
      height: size.height,
      sizes,
      exif: await readExifSettings(file),
    });
  }

  writeFileSync(
    join(contentFolder, 'photos.generated.json'),
    JSON.stringify(photos, null, 2) + '\n',
  );
  console.log(`✓ ${photos.length} photos → public/photos/ + src/content/photos.generated.json`);
}

async function cropImage(image: Sharp, crop: NonNullable<SiteImageJob['crop']>, size: Size) {
  const region = {
    left: Math.round(crop.left * size.width),
    top: Math.round(crop.top * size.height),
    width: Math.round(crop.width * size.width),
    height: Math.round(crop.height * size.height),
  };
  const cropped = sharp(await image.extract(region).toBuffer());

  return { image: cropped, size: { width: region.width, height: region.height } };
}

async function readSize(image: Sharp): Promise<Size> {
  const metadata = await image.metadata();

  return {
    width: metadata.autoOrient?.width ?? metadata.width ?? 0,
    height: metadata.autoOrient?.height ?? metadata.height ?? 0,
  };
}

// Image de partage de 1200 × 630 : le texte à gauche, le portrait teinté en bleu à droite
async function makeOgImage(portrait: string): Promise<void> {
  const base = sharp(portrait).rotate();
  const size = await readSize(base);
  const region = {
    left: Math.round(size.width * 0.13),
    top: Math.round(size.height * 0.16),
    width: Math.round(size.width * 0.74),
    height: Math.round(size.height * 0.6),
  };
  const cropped = sharp(await base.extract(region).toBuffer());
  const grey = await cropped
    .resize({ height: 630, width: 520, fit: 'cover', position: 'top' })
    .grayscale()
    .png()
    .toBuffer();
  // sharp applique grayscale après tint : on teinte donc un résultat déjà en gris
  const person = await sharp(grey).tint('#2C5DA6').png().toBuffer();
  const text = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <text x="64" y="280" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="84" fill="#161A22">Salut, je suis</text>
      <text x="64" y="380" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="84" fill="#161A22">Edwin</text>
      <text x="64" y="460" font-family="Helvetica, Arial, sans-serif" font-size="28" fill="#2C5DA6">Génie informatique, Polytechnique Montréal</text>
    </svg>`,
  );

  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#FFFFFF' } })
    .composite([
      { input: person, left: 680, top: 0 },
      { input: text, left: 0, top: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(join(publicFolder, 'og.jpg'));
  console.log('  ✓ og.jpg');
}

async function makeIcon(): Promise<void> {
  const svg = readFileSync(join(publicFolder, 'favicon.svg'));

  await sharp(svg, { density: 384 })
    .resize(180, 180)
    .png()
    .toFile(join(publicFolder, 'apple-touch-icon.png'));
  console.log('  ✓ icône');
}

async function processSiteImages(): Promise<void> {
  const portrait = findSource(portraitFolder, 'edwin');
  const jobs: SiteImageJob[] = [
    { key: 'portrait', source: portrait, widths: [800, 1600, 2400] },
    {
      key: 'esteban-team',
      source: findSource(join(photosFolder, 'projects'), 'esteban-team'),
      widths: [640, 1280, 2048],
      crop: { left: 0, top: 0.12, width: 1, height: 0.62 },
    },
    {
      key: 'polyphoto',
      source: findSource(join(photosFolder, 'site'), 'polyphoto'),
      widths: [640, 1280],
    },
    {
      key: 'service-civique',
      source: findSource(join(photosFolder, 'site'), 'service-civique'),
      widths: [640, 1280],
    },
  ];

  const manifestPath = join(contentFolder, 'images.generated.json');
  const manifest: Record<string, unknown> = {};

  if (existsSync(manifestPath)) {
    Object.assign(manifest, JSON.parse(readFileSync(manifestPath, 'utf8')));
  }

  for (const job of jobs) {
    if (!job.source) {
      console.warn(`⚠︎ ${job.key} : original absent, placeholder conservé.`);
      continue;
    }

    let image = sharp(job.source).rotate();
    let size = await readSize(image);

    if (job.crop) {
      const cropped = await cropImage(image, job.crop, size);

      image = cropped.image;
      size = cropped.size;
    }

    const sizes = await writeVariants(
      image,
      join(publicFolder, 'images'),
      job.key,
      job.widths,
      size.width,
    );

    manifest[job.key] = { width: size.width, height: size.height, sizes };
    console.log(`  ✓ ${job.key} (${size.width}×${size.height})`);
  }

  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

  if (portrait) {
    await makeOgImage(portrait);
  }

  await makeIcon();
}

// Contrôle final : aucune image publiée ne doit contenir de métadonnées
async function findImagesWithMetadata(): Promise<string[]> {
  const leaks: string[] = [];

  for (const file of listFiles(publicFolder).filter((path) => imageFilePattern.test(path))) {
    const metadata = await sharp(file).metadata();
    const isTiff = /\.tiff?$/i.test(file);

    if (isTiff || metadata.exif || metadata.xmp || metadata.iptc) {
      leaks.push(file);
    }
  }

  return leaks;
}

// --galerie : utilisé par l'outil admin, qui ne touche pas aux images du site
if (!process.argv.includes('--galerie')) {
  console.log('→ Images du site');
  await processSiteImages();
}

console.log('→ Galerie');
await processGallery();

const leaks = await findImagesWithMetadata();

if (leaks.length > 0) {
  console.error('✗ Métadonnées détectées dans :', leaks);
  process.exit(1);
}

console.log('✓ Aucune métadonnée dans public/.');
