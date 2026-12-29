// Outil admin de la galerie : npm run admin
//
// Serveur local, sur 127.0.0.1 seulement. Il sert la page de l'outil et une petite API
// qui ajoute des originaux dans photos-src/photo/, écrit photos-src/meta.json
// et publie la galerie (traitement, build, tests, commit et push).
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { promisify } from 'node:util';
import { photoIdFromFile } from '../photo-id';
import {
  commitMessage,
  describeChanges,
  isAcceptedExtension,
  safeOriginalName,
  validateEntries,
  type MetaEntry,
} from './gallery';
import {
  checkCanPublish,
  commitGallery,
  hasUnpushedCommits,
  pushToGitHub,
  updateFromGitHub,
} from './publish';
import { hasValidToken, isAllowedHost } from './security';

interface GeneratedPhoto {
  id: string;
  title: { fr: string; en: string };
  alt: { fr: string; en: string };
}

interface PublishCheck {
  command: string;
  args: string[];
  failure: string;
}

interface PublishResult {
  ok: boolean;
  message: string;
  details?: string;
}

const runFile = promisify(execFile);

const port = 4300;
const address = `http://127.0.0.1:${port}`;
const rootFolder = new URL('../..', import.meta.url).pathname;
const pageFolder = join(rootFolder, 'scripts/admin/public');
const photosSourceFolder = join(rootFolder, 'photos-src');
const originalsFolder = join(photosSourceFolder, 'photo');
const metaPath = join(photosSourceFolder, 'meta.json');
const thumbnailsFolder = join(rootFolder, 'public/photos');
const generatedGalleryPath = join(rootFolder, 'src/content/photos.generated.json');

const maxOriginalBytes = 200 * 1024 * 1024;
const maxSaveBytes = 1024 * 1024;
const maxDetailsLength = 2000;
const thumbnailPattern = /^[a-z0-9-]+-640\.webp$/;

const processGallery: PublishCheck = {
  command: 'npx',
  args: ['tsx', 'scripts/process-photos.ts', '--galerie'],
  failure: 'Le traitement des photos a échoué.',
};

// Vercel ne publie que si le build et les tests passent : on vérifie ici avant de pousser
const publishChecks: PublishCheck[] = [
  processGallery,
  {
    command: 'npm',
    args: ['run', 'build'],
    failure: "La construction du site a échoué : rien n'a été publié.",
  },
  {
    command: 'npm',
    args: ['test'],
    failure: "Les tests ont échoué : rien n'a été publié.",
  },
];

// L'aperçu est la vraie page de la galerie, servie par npm run dev
const previewAddress = 'http://localhost:5173';
const previewPage = `${previewAddress}/galerie/`;
let previewServer: ChildProcess | null = null;

// Tiré à chaque démarrage : une autre page du navigateur ne peut pas le deviner
const token = randomBytes(32).toString('hex');

const contentSecurityPolicy = [
  "default-src 'self'",
  "img-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const pageFiles: Record<string, { path: string; type: string }> = {
  '/admin.css': { path: join(pageFolder, 'admin.css'), type: 'text/css; charset=utf-8' },
  '/admin.js': { path: join(pageFolder, 'admin.js'), type: 'text/javascript; charset=utf-8' },
  '/favicon.svg': { path: join(rootFolder, 'public/favicon.svg'), type: 'image/svg+xml' },
};

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sendJson(response: ServerResponse, status: number, data: unknown): void {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

function sendFile(response: ServerResponse, path: string, type: string): void {
  if (!existsSync(path)) {
    sendJson(response, 404, { erreurs: ['Fichier introuvable.'] });
    return;
  }

  response.writeHead(200, { 'Content-Type': type });
  response.end(readFileSync(path));
}

// Au-delà de la limite, on ignore la suite du corps au lieu de la garder en mémoire
function readBody(request: IncomingMessage, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;

    request.on('data', (chunk: Buffer) => {
      size += chunk.length;

      if (size > maxBytes) {
        reject(new HttpError(413, 'Fichier trop gros.'));
        return;
      }

      chunks.push(chunk);
    });
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

function readMeta(): MetaEntry[] {
  if (!existsSync(metaPath)) {
    return [];
  }

  return JSON.parse(readFileSync(metaPath, 'utf8')) as MetaEntry[];
}

function listOriginals(): string[] {
  if (!existsSync(originalsFolder)) {
    return [];
  }

  return readdirSync(originalsFolder);
}

function servePage(response: ServerResponse): void {
  const page = readFileSync(join(pageFolder, 'index.html'), 'utf8').replace('__JETON__', token);

  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(page);
}

function serveThumbnail(response: ServerResponse, name: string): void {
  if (!thumbnailPattern.test(name)) {
    sendJson(response, 404, { erreurs: ['Fichier introuvable.'] });
    return;
  }

  sendFile(response, join(thumbnailsFolder, name), 'image/webp');
}

function sendGallery(response: ServerResponse): void {
  const photos = readMeta().map((entry) => {
    const id = photoIdFromFile(entry.file);
    const thumbnailName = `${id}-640.webp`;
    const hasThumbnail = existsSync(join(thumbnailsFolder, thumbnailName));

    return {
      file: entry.file,
      title: entry.title,
      alt: entry.alt,
      id,
      thumbnail: hasThumbnail ? `/photos/${thumbnailName}` : null,
    };
  });

  sendJson(response, 200, { photos });
}

function decodeFileName(encodedName: string): string {
  try {
    return safeOriginalName(decodeURIComponent(encodedName));
  } catch {
    throw new HttpError(400, 'Nom de fichier illisible.');
  }
}

function findSameId(name: string): string | undefined {
  const id = photoIdFromFile(name);

  return listOriginals().find((other) => photoIdFromFile(other) === id);
}

async function saveOriginal(
  request: IncomingMessage,
  response: ServerResponse,
  encodedName: string,
): Promise<void> {
  const name = decodeFileName(encodedName);

  if (!isAcceptedExtension(name)) {
    throw new HttpError(415, `${name} : format refusé (JPEG, PNG, TIFF ou WebP seulement).`);
  }

  const content = await readBody(request, maxOriginalBytes);
  const target = join(originalsFolder, name);

  // Le même fichier renvoyé une deuxième fois est simplement réutilisé
  if (existsSync(target)) {
    if (!readFileSync(target).equals(content)) {
      throw new HttpError(409, `${name} : un autre fichier porte déjà ce nom, renomme-le.`);
    }

    sendJson(response, 200, { file: `photo/${name}` });
    return;
  }

  const sameId = findSameId(name);

  if (sameId) {
    throw new HttpError(409, `${name} : même identifiant que ${sameId}, renomme-le.`);
  }

  mkdirSync(originalsFolder, { recursive: true });
  writeFileSync(target, content);
  sendJson(response, 200, { file: `photo/${name}` });
}

function isText(value: unknown): value is string {
  return typeof value === 'string';
}

function isEntry(value: unknown): value is MetaEntry {
  const entry = value as Partial<MetaEntry> | null;

  return (
    isText(entry?.file) &&
    isText(entry.title?.fr) &&
    isText(entry.title.en) &&
    isText(entry.alt?.fr) &&
    isText(entry.alt.en)
  );
}

// On recopie seulement les champs connus : rien d'autre n'arrive dans meta.json
function readEntries(body: Buffer): MetaEntry[] {
  let data: { photos?: unknown };

  try {
    data = JSON.parse(body.toString('utf8')) as { photos?: unknown };
  } catch {
    throw new HttpError(400, 'Corps de requête illisible.');
  }

  if (!Array.isArray(data?.photos) || !data.photos.every(isEntry)) {
    throw new HttpError(400, 'Corps de requête invalide.');
  }

  return data.photos.map((entry: MetaEntry) => ({
    file: entry.file,
    title: { fr: entry.title.fr, en: entry.title.en },
    alt: { fr: entry.alt.fr, en: entry.alt.en },
  }));
}

// Renvoie les erreurs ; meta.json n'est écrit que si tout est bon
async function writeMetaFromRequest(request: IncomingMessage): Promise<string[]> {
  const entries = readEntries(await readBody(request, maxSaveBytes));
  const existingFiles = listOriginals().map((name) => `photo/${name}`);
  const errors = validateEntries(entries, existingFiles);

  if (errors.length === 0) {
    writeFileSync(metaPath, JSON.stringify(entries, null, 2) + '\n');
  }

  return errors;
}

async function saveMeta(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const errors = await writeMetaFromRequest(request);

  if (errors.length > 0) {
    sendJson(response, 400, { erreurs: errors });
    return;
  }

  sendJson(response, 200, { ok: true });
}

// Le message de commit décrit ce qui part sur le site : on compare la galerie générée,
// pas meta.json, qui a peut-être déjà été enregistré avant de cliquer Publier
function readGeneratedGallery(): MetaEntry[] {
  const photos = JSON.parse(readFileSync(generatedGalleryPath, 'utf8')) as GeneratedPhoto[];

  return photos.map((photo) => ({ file: photo.id, title: photo.title, alt: photo.alt }));
}

// Renvoie null si la commande réussit, sinon la fin de ce qu'elle a affiché
async function runCheck(check: PublishCheck): Promise<string | null> {
  try {
    await runFile(check.command, check.args, { cwd: rootFolder, maxBuffer: 20 * 1024 * 1024 });
  } catch (error) {
    const { stdout = '', stderr = '' } = error as { stdout?: string; stderr?: string };

    return `${stdout}${stderr}`.slice(-maxDetailsLength);
  }

  return null;
}

async function isPreviewRunning(): Promise<boolean> {
  try {
    await fetch(previewAddress);
  } catch {
    return false;
  }

  return true;
}

// Lance npm run dev une seule fois, puis attend qu'il réponde (30 secondes au plus).
// Ctrl+C dans le terminal l'arrête aussi : il est dans le même groupe de processus.
async function startPreviewServer(): Promise<boolean> {
  if (await isPreviewRunning()) {
    return true;
  }

  if (!previewServer) {
    previewServer = spawn('npm', ['run', 'dev', '--', '--strictPort'], {
      cwd: rootFolder,
      stdio: 'ignore',
    });
  }

  for (let second = 0; second < 30; second += 1) {
    await wait(1000);

    if (await isPreviewRunning()) {
      return true;
    }
  }

  return false;
}

function publishFailure(message: string, details = ''): PublishResult {
  return { ok: false, message, details };
}

async function publishGallery(): Promise<PublishResult> {
  const refusal = await checkCanPublish(rootFolder);

  if (refusal) {
    return publishFailure(refusal);
  }

  const updateError = await updateFromGitHub(rootFolder);

  if (updateError) {
    return publishFailure(updateError);
  }

  const galleryBefore = readGeneratedGallery();

  for (const check of publishChecks) {
    const output = await runCheck(check);

    if (output !== null) {
      return publishFailure(check.failure, output);
    }
  }

  const message = commitMessage(describeChanges(galleryBefore, readGeneratedGallery()));

  if (message) {
    await commitGallery(rootFolder, message);
  } else if (!(await hasUnpushedCommits(rootFolder))) {
    return { ok: true, message: 'Rien à publier.' };
  }

  const pushError = await pushToGitHub(rootFolder);

  if (pushError) {
    return publishFailure(pushError);
  }

  return { ok: true, message: 'Publié. Le site sera à jour dans une minute environ.' };
}

// Traite les photos sur le Mac seulement : rien n'est commité ni poussé
async function showPreview(): Promise<PublishResult> {
  const output = await runCheck(processGallery);

  if (output !== null) {
    return publishFailure(processGallery.failure, output);
  }

  if (!(await startPreviewServer())) {
    return publishFailure(
      "Le serveur d'aperçu ne démarre pas : lance npm run dev dans un terminal.",
    );
  }

  execFile('open', [previewPage]);

  return {
    ok: true,
    message: `Aperçu ouvert dans le navigateur (${previewPage}). Rien n'est encore en ligne.`,
  };
}

async function preview(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const errors = await writeMetaFromRequest(request);

  if (errors.length > 0) {
    sendJson(response, 400, { erreurs: errors });
    return;
  }

  sendJson(response, 200, await showPreview());
}

async function publish(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const errors = await writeMetaFromRequest(request);

  if (errors.length > 0) {
    sendJson(response, 400, { erreurs: errors });
    return;
  }

  sendJson(response, 200, await publishGallery());
}

async function routeRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const path = new URL(request.url ?? '/', address).pathname;
  const method = request.method;

  if (method === 'GET' && path === '/') {
    servePage(response);
    return;
  }

  const pageFile = pageFiles[path];

  if (method === 'GET' && pageFile) {
    sendFile(response, pageFile.path, pageFile.type);
    return;
  }

  if (method === 'GET' && path.startsWith('/photos/')) {
    serveThumbnail(response, path.slice('/photos/'.length));
    return;
  }

  if (method === 'GET' && path === '/api/galerie') {
    sendGallery(response);
    return;
  }

  if (method === 'PUT' && path.startsWith('/api/originaux/')) {
    await saveOriginal(request, response, path.slice('/api/originaux/'.length));
    return;
  }

  if (method === 'POST' && path === '/api/enregistrer') {
    await saveMeta(request, response);
    return;
  }

  if (method === 'POST' && path === '/api/apercu') {
    await preview(request, response);
    return;
  }

  if (method === 'POST' && path === '/api/publier') {
    await publish(request, response);
    return;
  }

  sendJson(response, 404, { erreurs: ['Adresse inconnue.'] });
}

function isWriteRequest(request: IncomingMessage): boolean {
  return request.method === 'PUT' || request.method === 'POST';
}

async function handleRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
  response.setHeader('Content-Security-Policy', contentSecurityPolicy);
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Cache-Control', 'no-store');

  if (!isAllowedHost(request.headers.host, port)) {
    sendJson(response, 403, { erreurs: ['Accès refusé.'] });
    return;
  }

  if (isWriteRequest(request) && !hasValidToken(request.headers['x-jeton-admin'], token)) {
    sendJson(response, 403, { erreurs: ['Accès refusé.'] });
    return;
  }

  try {
    await routeRequest(request, response);
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(response, error.status, { erreurs: [error.message] });
      return;
    }

    console.error(error);
    sendJson(response, 500, { erreurs: [String(error)] });
  }
}

const server = createServer((request, response) => {
  void handleRequest(request, response);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Le port ${port} est déjà utilisé : l'outil admin tourne peut-être déjà.`);
    process.exit(1);
  }

  throw error;
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Outil admin : ${address}`);
  console.log('Ctrl+C pour arrêter.');
  execFile('open', [address]);
});
