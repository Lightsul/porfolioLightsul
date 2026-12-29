import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkCanRelease, createRelease, isReleaseType } from '../scripts/release';
import {
  commitAll,
  createTestRepos,
  git,
  pushCommitFromOtherClone,
  writeFile,
  type TestRepos,
} from './git-test-repo';

let repos: TestRepos;
let remote: string;
let work: string;

beforeEach(() => {
  repos = createTestRepos();
  remote = repos.remote;
  work = repos.work;
});

afterEach(() => {
  rmSync(repos.tempFolder, { recursive: true, force: true });
});

describe('versions : contrôles avant de créer une version', () => {
  it('accepte seulement minor et major', () => {
    expect(isReleaseType('minor')).toBe(true);
    expect(isReleaseType('major')).toBe(true);
    expect(isReleaseType('patch')).toBe(false);
    expect(isReleaseType(undefined)).toBe(false);
  });

  it('refuse une autre branche que main', async () => {
    git(work, 'checkout', '-q', '-b', 'essai');

    expect(await checkCanRelease(work)).toMatch(/main/);
  });

  it('refuse des changements non commités', async () => {
    writeFile(work, 'src/render/layout.ts', 'travail pas fini');

    expect(await checkCanRelease(work)).toMatch(/non commités/);
  });

  it('refuse un main en retard sur GitHub', async () => {
    pushCommitFromOtherClone(repos, 'README.md');

    expect(await checkCanRelease(work)).toMatch(/à jour/);
  });

  it('refuse un main en avance sur GitHub', async () => {
    writeFile(work, 'README.md', 'pas encore poussé');
    commitAll(work, 'docs: pas encore poussé');

    expect(await checkCanRelease(work)).toMatch(/à jour/);
  });

  it('dit quand GitHub ne répond pas', async () => {
    git(work, 'remote', 'set-url', 'origin', join(repos.tempFolder, 'absent.git'));

    expect(await checkCanRelease(work)).toMatch(/joindre GitHub/);
  });

  it('accepte un main propre et à jour', async () => {
    expect(await checkCanRelease(work)).toBeNull();
  });
});

describe('versions : création', () => {
  it('crée la version mineure et la pousse avec son tag', async () => {
    expect(await createRelease(work, 'minor')).toBeNull();
    expect(git(remote, 'tag')).toContain('v1.1.0');
    expect(git(remote, 'log', '--format=%s', '-1', 'main').trim()).toBe('chore: version 1.1.0');

    const packageFile = JSON.parse(readFileSync(join(work, 'package.json'), 'utf8')) as {
      version: string;
    };

    expect(packageFile.version).toBe('1.1.0');
  });

  it('passe à 2.0.0 pour une version majeure', async () => {
    expect(await createRelease(work, 'major')).toBeNull();
    expect(git(remote, 'tag')).toContain('v2.0.0');
  });

  it('refuse un tag qui existe déjà', async () => {
    git(work, 'tag', 'v1.1.0');

    expect(await createRelease(work, 'minor')).toMatch(/pas pu être créée/);
    expect(git(remote, 'tag')).toBe('');
  });

  it('dit comment finir si le push échoue', async () => {
    git(work, 'remote', 'set-url', 'origin', join(repos.tempFolder, 'absent.git'));

    expect(await createRelease(work, 'minor')).toMatch(/git push origin main --follow-tags/);
  });
});
