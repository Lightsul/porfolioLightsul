// Aides des tests qui ont besoin d'un vrai dépôt Git :
// un dépôt nu joue le rôle de GitHub, et work celui du dossier du Mac.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export interface TestRepos {
  tempFolder: string;
  remote: string;
  work: string;
}

export function git(folder: string, ...args: string[]): string {
  // stderr est gardé dans l'erreur au lieu d'être affiché (avertissements de git clone)
  return execFileSync('git', args, { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
}

export function writeFile(folder: string, path: string, text: string): void {
  const fullPath = join(folder, path);

  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, text);
}

export function commitAll(folder: string, message: string): void {
  git(folder, 'add', '-A');
  git(folder, 'commit', '-q', '-m', message);
}

function makeClone(repos: TestRepos, folder: string): void {
  git(repos.tempFolder, 'clone', '-q', repos.remote, folder);
  git(folder, 'config', 'user.name', 'Test');
  git(folder, 'config', 'user.email', 'test@example.com');
  git(folder, 'config', 'commit.gpgsign', 'false');
  git(folder, 'config', 'tag.gpgsign', 'false');
}

export function createTestRepos(): TestRepos {
  const tempFolder = mkdtempSync(join(tmpdir(), 'depot-essai-'));
  const repos = {
    tempFolder,
    remote: join(tempFolder, 'remote.git'),
    work: join(tempFolder, 'work'),
  };

  git(tempFolder, 'init', '-q', '--bare', repos.remote);
  git(repos.remote, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  makeClone(repos, repos.work);
  git(repos.work, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  writeFile(repos.work, 'README.md', 'portfolio');
  writeFile(repos.work, 'package.json', '{ "name": "essai", "version": "1.0.0" }\n');
  writeFile(repos.work, 'public/photos/ancienne-640.webp', 'image');
  writeFile(repos.work, 'src/content/photos.generated.json', '[]');
  commitAll(repos.work, 'premier commit');
  git(repos.work, 'push', '-q', '-u', 'origin', 'main');

  return repos;
}

export function pushCommitFromOtherClone(repos: TestRepos, path: string): void {
  const other = join(repos.tempFolder, 'autre');

  makeClone(repos, other);
  writeFile(other, path, 'mise à jour');
  commitAll(other, 'docs: mise à jour');
  git(other, 'push', '-q', 'origin', 'main');
}
