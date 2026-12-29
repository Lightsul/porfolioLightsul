// Crée une version du portfolio : npm run release -- minor (ou major)
//
// Seulement pour un gros morceau de travail : une petite chose ne crée pas de version.
// Le tag poussé déclenche .github/workflows/release.yml, qui crée la Release GitHub.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

export type ReleaseType = 'minor' | 'major';

const runFile = promisify(execFile);
const rootFolder = fileURLToPath(new URL('..', import.meta.url));

async function git(repoFolder: string, args: string[]): Promise<string> {
  const { stdout } = await runFile('git', args, { cwd: repoFolder });

  return stdout;
}

export function isReleaseType(value: string | undefined): value is ReleaseType {
  return value === 'minor' || value === 'major';
}

export async function checkCanRelease(repoFolder: string): Promise<string | null> {
  const branch = await git(repoFolder, ['branch', '--show-current']);

  if (branch.trim() !== 'main') {
    return 'Crée une version depuis la branche main seulement : lance « git checkout main » puis réessaie.';
  }

  const changes = await git(repoFolder, ['status', '--porcelain']);

  if (changes.trim() !== '') {
    return 'Il y a des changements non commités : commite-les ou range-les avant de créer une version.';
  }

  try {
    await git(repoFolder, ['fetch', '--tags', 'origin']);
  } catch {
    return 'Impossible de joindre GitHub : vérifie la connexion puis réessaie.';
  }

  const differences = await git(repoFolder, ['rev-list', '--count', 'HEAD...origin/main']);

  if (Number(differences) > 0) {
    return "main n'est pas à jour avec GitHub : lance git pull puis git push avant de créer une version.";
  }

  return null;
}

function readPackageVersion(repoFolder: string): string {
  const packageFile = JSON.parse(readFileSync(join(repoFolder, 'package.json'), 'utf8')) as {
    version: string;
  };

  return packageFile.version;
}

function nextVersion(current: string, type: ReleaseType): string {
  const [major, minor] = current.split('.').map(Number) as [number, number];

  if (type === 'major') {
    return `${major + 1}.0.0`;
  }

  return `${major}.${minor + 1}.0`;
}

async function tagExists(repoFolder: string, tag: string): Promise<boolean> {
  const tags = await git(repoFolder, ['tag', '--list', tag]);

  return tags.trim() !== '';
}

export async function createRelease(repoFolder: string, type: ReleaseType): Promise<string | null> {
  const tag = `v${nextVersion(readPackageVersion(repoFolder), type)}`;

  // npm version commite avant de créer le tag : on vérifie le tag d'abord pour ne rien laisser
  if (await tagExists(repoFolder, tag)) {
    return `La version ${tag} n'a pas pu être créée : ce tag existe déjà.`;
  }

  try {
    await runFile('npm', ['version', tag.slice(1), '-m', 'chore: version %s'], { cwd: repoFolder });
  } catch (error) {
    const { stderr = '' } = error as { stderr?: string };

    return `La version ${tag} n'a pas pu être créée : ${stderr.trim()}`;
  }

  try {
    await git(repoFolder, ['push', 'origin', 'main', '--follow-tags']);
  } catch {
    return `La version ${tag} est créée sur le Mac mais pas envoyée sur GitHub : lance git push origin main --follow-tags.`;
  }

  return null;
}

async function main(): Promise<void> {
  const type = process.argv[2];

  if (!isReleaseType(type)) {
    console.error('Utilise npm run release -- minor ou npm run release -- major.');
    process.exit(1);
  }

  const refusal = await checkCanRelease(rootFolder);

  if (refusal) {
    console.error(refusal);
    process.exit(1);
  }

  const releaseError = await createRelease(rootFolder, type);

  if (releaseError) {
    console.error(releaseError);
    process.exit(1);
  }

  console.log(`✓ Version v${readPackageVersion(rootFolder)} créée et envoyée sur GitHub.`);
}

// Les tests importent les fonctions sans lancer la commande
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
