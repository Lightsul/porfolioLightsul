import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  checkCanPublish,
  commitGallery,
  hasUnpushedCommits,
  pushToGitHub,
  readPublishedGallery,
  updateFromGitHub,
} from '../scripts/admin/publish';

let tempFolder: string;
let remote: string;
let work: string;

function git(folder: string, ...args: string[]): string {
  // stderr est gardé dans l'erreur au lieu d'être affiché (avertissements de git clone)
  return execFileSync('git', args, { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
}

function writeFile(folder: string, path: string, text: string): void {
  const fullPath = join(folder, path);

  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, text);
}

function commitAll(folder: string, message: string): void {
  git(folder, 'add', '-A');
  git(folder, 'commit', '-q', '-m', message);
}

function makeClone(folder: string): void {
  git(tempFolder, 'clone', '-q', remote, folder);
  git(folder, 'config', 'user.name', 'Test');
  git(folder, 'config', 'user.email', 'test@example.com');
  git(folder, 'config', 'commit.gpgsign', 'false');
}

function pushCommitFromOtherClone(path: string): void {
  const other = join(tempFolder, 'autre');

  makeClone(other);
  writeFile(other, path, 'mise à jour');
  commitAll(other, 'docs: mise à jour');
  git(other, 'push', '-q', 'origin', 'main');
}

// Un dépôt nu joue le rôle de GitHub, et work celui du dossier du Mac
beforeEach(() => {
  tempFolder = mkdtempSync(join(tmpdir(), 'admin-publier-'));
  remote = join(tempFolder, 'remote.git');
  work = join(tempFolder, 'work');

  git(tempFolder, 'init', '-q', '--bare', remote);
  git(remote, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  makeClone(work);
  git(work, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  writeFile(work, 'README.md', 'portfolio');
  writeFile(work, 'public/photos/ancienne-640.webp', 'image');
  writeFile(work, 'src/content/photos.generated.json', '[]');
  commitAll(work, 'premier commit');
  git(work, 'push', '-q', '-u', 'origin', 'main');
});

afterEach(() => {
  rmSync(tempFolder, { recursive: true, force: true });
});

describe('outil admin : publier', () => {
  it('refuse une autre branche que main', async () => {
    git(work, 'checkout', '-q', '-b', 'essai');

    expect(await checkCanPublish(work)).toMatch(/main/);
  });

  it('refuse si main a un commit non poussé hors galerie', async () => {
    writeFile(work, 'src/render/layout.ts', 'x');
    commitAll(work, 'travail en cours');

    expect(await checkCanPublish(work)).toMatch(/non poussé/);
  });

  it('accepte un main propre', async () => {
    expect(await checkCanPublish(work)).toBeNull();
  });

  it('refuse des changements non commités hors galerie', async () => {
    writeFile(work, 'src/render/layout.ts', 'travail pas fini');

    expect(await checkCanPublish(work)).toMatch(/non commités/);
  });

  it('accepte une galerie traitée mais pas encore commitée', async () => {
    writeFile(work, 'public/photos/d-640.webp', 'image');
    writeFile(work, 'src/content/photos.generated.json', '[{"id":"d"}]');

    expect(await checkCanPublish(work)).toBeNull();
  });

  it('lit la galerie commitée, pas celle du disque', async () => {
    const photo = { id: 'd', title: { fr: 'T', en: 'T' }, alt: { fr: 'A', en: 'A' } };

    // Aperçu a déjà réécrit le fichier : la comparaison doit partir de la version commitée
    writeFile(work, 'src/content/photos.generated.json', JSON.stringify([photo]));

    expect(await readPublishedGallery(work)).toEqual([]);
  });

  it('ne commite que la galerie', async () => {
    writeFile(work, 'public/photos/a-640.webp', 'image');
    writeFile(work, 'src/render/layout.ts', 'autre travail');

    expect(await commitGallery(work, 'feat: galerie, 1 photo ajoutée')).toBe(true);
    expect(git(work, 'show', '--name-only', '--format=', 'HEAD').trim()).toBe(
      'public/photos/a-640.webp',
    );
    expect(git(work, 'status', '--porcelain', '--untracked-files=all')).toContain(
      'src/render/layout.ts',
    );
  });

  it('ne crée pas de commit vide', async () => {
    expect(await commitGallery(work, 'feat: galerie, ordre changé')).toBe(false);
  });

  it('voit un commit de galerie resté sur le Mac', async () => {
    expect(await hasUnpushedCommits(work)).toBe(false);

    writeFile(work, 'public/photos/c-640.webp', 'image');
    await commitGallery(work, 'feat: galerie, 1 photo ajoutée');

    expect(await hasUnpushedCommits(work)).toBe(true);
  });

  it('récupère les commits de GitHub puis pousse', async () => {
    pushCommitFromOtherClone('README.md');

    expect(await updateFromGitHub(work)).toBeNull();

    writeFile(work, 'public/photos/b-640.webp', 'image');
    await commitGallery(work, 'feat: galerie, 1 photo ajoutée');

    expect(await pushToGitHub(work)).toBeNull();
    expect(git(remote, 'log', '--oneline', '-1', 'main')).toContain('1 photo ajoutée');
  });
});
