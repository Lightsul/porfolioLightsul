// Les étapes Git du bouton Publier. Chaque fonction reçoit le dossier du dépôt
// pour pouvoir être testée dans un dépôt temporaire.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { GALLERY_PATHS, onlyGalleryFiles } from './gallery';

const runFile = promisify(execFile);

async function git(repoFolder: string, args: string[]): Promise<string> {
  const { stdout } = await runFile('git', args, { cwd: repoFolder });

  return stdout;
}

export async function checkCanPublish(repoFolder: string): Promise<string | null> {
  const branch = await git(repoFolder, ['branch', '--show-current']);

  if (branch.trim() !== 'main') {
    return 'Publie depuis la branche main seulement : lance « git checkout main » puis réessaie.';
  }

  try {
    await git(repoFolder, ['fetch', 'origin']);
  } catch {
    return 'Impossible de joindre GitHub : vérifie la connexion puis réessaie.';
  }

  const output = await git(repoFolder, ['log', 'origin/main..HEAD', '--name-only', '--format=']);
  const changedFiles = output.split('\n').filter((line) => line !== '');

  // Publier pousse main en entier : un autre travail partirait avec la galerie
  if (!onlyGalleryFiles(changedFiles)) {
    return 'main a des commits non poussés hors de la galerie : pousse-les ou range-les avant de publier.';
  }

  return null;
}

export async function updateFromGitHub(repoFolder: string): Promise<string | null> {
  try {
    await git(repoFolder, ['pull', '--ff-only', 'origin', 'main']);
  } catch {
    return "main a divergé de GitHub : ouvre un terminal et lance git status, ou demande de l'aide.";
  }

  return null;
}

export async function hasUnpushedCommits(repoFolder: string): Promise<boolean> {
  const count = await git(repoFolder, ['rev-list', '--count', 'origin/main..HEAD']);

  return Number(count) > 0;
}

async function hasStagedGalleryChanges(repoFolder: string): Promise<boolean> {
  try {
    await git(repoFolder, ['diff', '--cached', '--quiet', '--', ...GALLERY_PATHS]);
  } catch {
    // --quiet sort avec le code 1 quand il y a une différence
    return true;
  }

  return false;
}

export async function commitGallery(repoFolder: string, message: string): Promise<boolean> {
  await git(repoFolder, ['add', '-A', '--', ...GALLERY_PATHS]);

  if (!(await hasStagedGalleryChanges(repoFolder))) {
    return false;
  }

  // Les chemins après -- limitent le commit à la galerie, même si autre chose est indexé
  await git(repoFolder, ['commit', '-q', '-m', message, '--', ...GALLERY_PATHS]);

  return true;
}

export async function pushToGitHub(repoFolder: string): Promise<string | null> {
  try {
    await git(repoFolder, ['push', 'origin', 'main']);
  } catch {
    return "L'envoi vers GitHub a échoué (pas de réseau, ou refusé). Le commit reste sur le Mac : réessaie Publier plus tard.";
  }

  return null;
}
