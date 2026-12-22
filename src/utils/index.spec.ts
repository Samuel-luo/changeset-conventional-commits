import { describe, expect, it } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  associateCommitsToConventionalCommitMessages,
  clearGeneratedChangesets,
  commitSummary,
  fileBelongsToPackage,
  getRepoRoot,
  gitFetch,
  isBreakingChange,
  isConventionalCommit,
  relativePackagePath,
} from '../utils/index.ts';

describe('is-breaking', () => {
  it('correctly identifies a breaking change', () => {
    expect(isBreakingChange('feat!: a change')).toEqual(true);
  });
  it('correctly identifies a breaking change with a scope', () => {
    expect(isBreakingChange('feat(scope)!: a change')).toEqual(true);
  });
  it('correctly identifies a breaking change with all caps BREAKING CHANGE', () => {
    expect(isBreakingChange('feat(scope): BREAKING CHANGE:')).toEqual(true);
  });
  it('correctly identifies a non-breaking change', () => {
    expect(isBreakingChange('feat: a change')).toEqual(false);
  });
});

describe('is-breaking-multiline', () => {
  it('correctly identifies a breaking change', () => {
    expect(
      isBreakingChange(
        ['feat!: a change', 'First paragraph description.', 'Second paragraph description.'].join(
          '\n\n',
        ),
      ),
    ).toEqual(true);
  });
  it('correctly identifies a breaking change with a scope', () => {
    expect(
      isBreakingChange(
        [
          'feat(scope)!: a change',
          'First paragraph description.',
          'Second paragraph description.',
        ].join('\n\n'),
      ),
    ).toEqual(true);
  });
  // @see https://www.conventionalcommits.org/en/v1.0.0/#specification
  it('correctly identifies a breaking change with all caps BREAKING CHANGE in message footer without body', () => {
    expect(
      isBreakingChange(
        ['feat(scope): a change', 'BREAKING CHANGE: vars now uppercase'].join('\n\n'),
      ),
    ).toEqual(true);
  });
  it('correctly identifies a breaking change with all caps BREAKING CHANGE in message footer', () => {
    expect(
      isBreakingChange(
        [
          'feat(scope): a change',
          'First paragraph description.',
          'Second paragraph description.',
          'BREAKING CHANGE: vars now uppercase',
        ].join('\n\n'),
      ),
    ).toEqual(true);
  });
  it('correctly identifies a non-breaking change', () => {
    expect(
      isBreakingChange(
        [
          'feat: a change',
          'First paragraph description.',
          'Second paragraph description.',
          'Reviewed-by: ZZZ\nRefs: #123',
        ].join('\n\n'),
      ),
    ).toEqual(false);
  });
});

describe('is-conventional-commit', () => {
  describe.each([
    'feat',
    'fix',
    'perf',
    'revert',
    'docs',
    'style',
    'chore',
    'refactor',
    'test',
    'build',
    'ci',
  ])('correctly identifies a %s conventional commit', (type: string) => {
    it('with subject only', () => {
      expect(isConventionalCommit(`${type}: a change`)).toEqual(true);
    });
    it('with subject and body', () => {
      expect(
        isConventionalCommit(
          [
            `${type}: a change`,
            'First paragraph description.',
            'Second paragraph description.',
          ].join('\n\n'),
        ),
      ).toEqual(true);
    });
    it('with subject, body and footers', () => {
      expect(
        isConventionalCommit(
          [
            `${type}: a change`,
            'First paragraph description.',
            'Second paragraph description.',
            'Reviewed-by: ZZZ\nRefs: #123',
          ].join('\n\n'),
        ),
      ).toEqual(true);
    });
  });
  it('correctly identifies a non-conventional commit', () => {
    expect(isConventionalCommit('a change')).toEqual(false);
  });
});

describe('associate-commits-to-conventional-commit-messages', () => {
  it('keeps a prefixed commit and drops commits without a prefix', () => {
    expect(
      associateCommitsToConventionalCommitMessages([
        {
          commitHash: 'hash1',
          commitMessage: 'a change',
        },
        {
          commitHash: 'hash2',
          commitMessage: 'feat: a change',
        },
        {
          commitHash: 'hash3',
          commitMessage: 'a change',
        },
      ]),
    ).toEqual([
      {
        changelogMessage: 'feat: a change',
        commitHashes: ['hash2'],
      },
    ]);
  });
  it('keeps each prefixed commit on its own', () => {
    expect(
      associateCommitsToConventionalCommitMessages([
        {
          commitHash: 'hash1',
          commitMessage: 'feat: first change',
        },
        {
          commitHash: 'hash2',
          commitMessage: 'fix: second change',
        },
      ]),
    ).toEqual([
      {
        changelogMessage: 'feat: first change',
        commitHashes: ['hash1'],
      },
      {
        changelogMessage: 'fix: second change',
        commitHashes: ['hash2'],
      },
    ]);
  });
  it('keeps a breaking change that has a prefix', () => {
    expect(
      associateCommitsToConventionalCommitMessages([
        {
          commitHash: 'hash1',
          commitMessage: 'feat!: a breaking change',
        },
        {
          commitHash: 'hash2',
          commitMessage: 'fix: a change\n\nBREAKING CHANGE: vars now uppercase',
        },
        {
          commitHash: 'hash3',
          commitMessage: 'a change',
        },
      ]),
    ).toEqual([
      {
        changelogMessage: 'feat!: a breaking change',
        commitHashes: ['hash1'],
      },
      {
        changelogMessage: 'fix: a change\n\nBREAKING CHANGE: vars now uppercase',
        commitHashes: ['hash2'],
      },
    ]);
  });
  it('drops a commit type that does not change the published package', () => {
    expect(
      associateCommitsToConventionalCommitMessages([
        {
          commitHash: 'hash1',
          commitMessage: 'chore: version package',
        },
        {
          commitHash: 'hash2',
          commitMessage: 'docs: update readme',
        },
        {
          commitHash: 'hash3',
          commitMessage: 'perf: speed up lookup',
        },
        {
          commitHash: 'hash4',
          commitMessage: 'docs!: remove the public api',
        },
      ]),
    ).toEqual([
      {
        changelogMessage: 'perf: speed up lookup',
        commitHashes: ['hash3'],
      },
      {
        changelogMessage: 'docs!: remove the public api',
        commitHashes: ['hash4'],
      },
    ]);
  });
});

describe('commit-summary', () => {
  const hash = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

  it('puts a 7 character hash on the subject line', () => {
    expect(commitSummary('feat: add something', [hash])).toEqual('feat: add something (0123456)');
  });

  it('keeps the body on the following lines', () => {
    expect(commitSummary('feat: add something\n\nMore detail.', [hash])).toEqual(
      'feat: add something (0123456)\n\nMore detail.',
    );
  });

  it('omits the hash when includeHash is false', () => {
    expect(commitSummary('feat: add something\n\nMore detail.', [hash], false)).toEqual(
      'feat: add something\n\nMore detail.',
    );
  });
});

describe('clear-generated-changesets', () => {
  it('removes generated markdown and keeps config and readme', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'changeset-clear-'));
    const changesetDir = path.join(cwd, '.changeset');
    fs.mkdirSync(changesetDir);
    fs.writeFileSync(path.join(changesetDir, 'config.json'), '{}');
    fs.writeFileSync(path.join(changesetDir, 'README.md'), '# Changesets\n');
    fs.writeFileSync(path.join(changesetDir, 'old-change.md'), 'feat: old\n');

    clearGeneratedChangesets(cwd);

    expect(fs.readdirSync(changesetDir).sort()).toEqual(['README.md', 'config.json']);
    fs.rmSync(cwd, { recursive: true, force: true });
  });
});

describe('relative-package-path', () => {
  it('returns an empty string when the package directory is the repo root', () => {
    expect(relativePackagePath('/repo', '/repo')).toEqual('');
  });
});

describe('file-belongs-to-package', () => {
  const nestedPackagePaths = ['packages/app'];

  it('root package owns package.json and src/main/index.ts', () => {
    expect(fileBelongsToPackage('package.json', '', nestedPackagePaths)).toEqual(true);
    expect(fileBelongsToPackage('src/main/index.ts', '', nestedPackagePaths)).toEqual(true);
  });

  it('root package does not own a nested package file, and that package does', () => {
    expect(fileBelongsToPackage('packages/app/index.ts', '', nestedPackagePaths)).toEqual(false);
    expect(
      fileBelongsToPackage('packages/app/index.ts', 'packages/app', nestedPackagePaths),
    ).toEqual(true);
  });

  it('packages/app does not own packages/other/index.ts', () => {
    expect(
      fileBelongsToPackage('packages/other/index.ts', 'packages/app', nestedPackagePaths),
    ).toEqual(false);
  });
});

describe('get-repo-root', () => {
  it('correctly gets the repo root', () => {
    expect(getRepoRoot().endsWith('changeset-conventional-commits')).toBe(true);
  });
});

describe('git-fetch', () => {
  it('correctly fetches', () => {
    expect(() => gitFetch('main')).not.toThrow();
  });
});
