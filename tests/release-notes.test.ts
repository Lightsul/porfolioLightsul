import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { commitAll, createTestRepos, git, writeFile, type TestRepos } from './git-test-repo';

const script = fileURLToPath(new URL('../scripts/release-notes.sh', import.meta.url));

let repos: TestRepos;
let work: string;

function commitChange(message: string): void {
  writeFile(work, 'journal.txt', message);
  commitAll(work, message);
}

function notesFor(tag: string): string {
  return execFileSync('bash', [script, tag], { cwd: work, encoding: 'utf8' });
}

beforeEach(() => {
  repos = createTestRepos();
  work = repos.work;
});

afterEach(() => {
  rmSync(repos.tempFolder, { recursive: true, force: true });
});

describe('versions : notes de la Release', () => {
  it('annonce la première version', () => {
    git(work, 'tag', 'v1.0.0');

    expect(notesFor('v1.0.0').trim()).toBe('Première version.');
  });

  it('liste les changements depuis la version précédente', () => {
    git(work, 'tag', 'v1.0.0');
    commitChange('feat: outil admin');
    commitChange('feat: galerie, 1 photo ajoutée');
    commitChange('fix: message');
    commitChange('chore: version 1.1.0');
    git(work, 'tag', 'v1.1.0');

    expect(notesFor('v1.1.0')).toBe('- fix: message\n- feat: outil admin\n');
  });

  it('ignore les tags qui ne sont pas des versions', () => {
    git(work, 'tag', 'v1.0.0');
    commitChange('feat: outil admin');
    git(work, 'tag', 'essai');
    commitChange('chore: version 1.1.0');
    git(work, 'tag', 'v1.1.0');

    expect(notesFor('v1.1.0')).toBe('- feat: outil admin\n');
  });

  it('laisse de côté les commits de fusion', () => {
    git(work, 'tag', 'v1.0.0');
    git(work, 'checkout', '-q', '-b', 'branche');
    commitChange('feat: outil admin');
    git(work, 'checkout', '-q', 'main');
    git(
      work,
      'merge',
      '-q',
      '--no-ff',
      '-m',
      'Merge pull request #7 from essai/branche',
      'branche',
    );
    git(work, 'tag', 'v1.1.0');

    expect(notesFor('v1.1.0')).toBe('- feat: outil admin\n');
  });

  it("le dit quand il n'y a eu que des photos", () => {
    git(work, 'tag', 'v1.0.0');
    commitChange('feat: galerie, ordre changé');
    commitChange('chore: version 1.1.0');
    git(work, 'tag', 'v1.1.0');

    expect(notesFor('v1.1.0').trim()).toBe(
      'Seulement des photos publiées depuis la version précédente.',
    );
  });
});
