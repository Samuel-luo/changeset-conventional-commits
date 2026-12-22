// Copyright (c) 2023 Chathu Vishawjith
// https://github.com/iamchathu/changeset-conventional-commits
// Released under the MIT License. See LICENSE.
import type { Changeset } from '@changesets/types';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import type { ManyPkgPackage } from '../types/index.ts';

interface Commit {
  commitHash: string;
  commitMessage: string;
}

interface ConventionalMessagesToCommits {
  changelogMessage: string;
  commitHashes: string[];
}

/*
 * Copied from conventional commits config:
 * https://github.com/conventional-changelog/conventional-changelog/blob/master/packages/conventional-changelog-conventionalcommits/writer-opts.js
 * "section" is currently unused but is left in, with the intent to update changeset changelog generation once more fleshed out
 */
const defaultCommitTypes = [
  { type: 'feat', section: 'Features' },
  { type: 'feature', section: 'Features' },
  { type: 'fix', section: 'Bug Fixes' },
  { type: 'perf', section: 'Performance Improvements' },
  { type: 'revert', section: 'Reverts' },
  { type: 'docs', section: 'Documentation' },
  { type: 'style', section: 'Styles' },
  { type: 'chore', section: 'Miscellaneous Chores' },
  { type: 'refactor', section: 'Code Refactoring' },
  { type: 'test', section: 'Tests' },
  { type: 'build', section: 'Build System' },
  { type: 'ci', section: 'Continuous Integration' },
];

export const isBreakingChange = (commit: string) => {
  return (
    commit.includes('BREAKING CHANGE:') ||
    defaultCommitTypes.some((commitType) =>
      commit.match(new RegExp(`^${commitType.type}(?:(.*))?!:`)),
    )
  );
};

export const isConventionalCommit = (commit: string) => {
  return defaultCommitTypes.some((commitType) =>
    commit.match(new RegExp(`^${commitType.type}(?:(.*))?!?:`)),
  );
};

const releaseCommitTypes = ['feat', 'fix', 'perf', 'revert'];

export const isReleaseCommit = (commit: string) => {
  if (!isConventionalCommit(commit)) return false;
  if (isBreakingChange(commit)) return true;
  return releaseCommitTypes.some((commitType) =>
    commit.match(new RegExp(`^${commitType}(?:(.*))?!?:`)),
  );
};

export const associateCommitsToConventionalCommitMessages = (
  commits: Commit[],
): ConventionalMessagesToCommits[] => {
  return commits.reduce((acc, curr) => {
    if (!isReleaseCommit(curr.commitMessage)) {
      return acc;
    }
    return [
      ...acc,
      {
        changelogMessage: curr.commitMessage,
        commitHashes: [curr.commitHash],
      },
    ];
  }, [] as ConventionalMessagesToCommits[]);
};

export const getFilesChangedSince = (opts: { from: string; to: string }) => {
  return execSync(`git diff --name-only ${opts.from}~1...${opts.to}`).toString().trim().split('\n');
};

export const getRepoRoot = () => {
  return execSync('git rev-parse --show-toplevel').toString().trim().replace(/\n|\r/g, '');
};

export const relativePackagePath = (pkgDir: string, repoRoot: string) => {
  const normalizedPkg = pkgDir.replace(/\\/g, '/').replace(/\/$/, '');
  const normalizedRoot = repoRoot.replace(/\\/g, '/').replace(/\/$/, '');
  if (normalizedPkg === normalizedRoot) return '';
  const prefix = `${normalizedRoot}/`;
  return normalizedPkg.startsWith(prefix) ? normalizedPkg.slice(prefix.length) : normalizedPkg;
};

export const fileBelongsToPackage = (
  file: string,
  pkgPath: string,
  nestedPackagePaths: string[],
) => {
  const normalizedFile = file.replace(/\\/g, '/');
  if (!normalizedFile) return false;
  if (pkgPath === '') {
    return !nestedPackagePaths.some(
      (nested) => normalizedFile === nested || normalizedFile.startsWith(`${nested}/`),
    );
  }
  return normalizedFile === pkgPath || normalizedFile.startsWith(`${pkgPath}/`);
};

// GitHub and GitLab turn a commit SHA of at least 7 hex characters into a link.
const clickableCommitHashLength = 7;

export const commitSummary = (message: string, commitHashes: string[], includeHash = true) => {
  const [subject, ...body] = message.split('\n');
  if (!includeHash) {
    return [subject, ...body].join('\n');
  }
  const hashes = commitHashes.map((hash) => hash.slice(0, clickableCommitHashLength)).join(', ');
  return [`${subject} (${hashes})`, ...body].join('\n');
};

export const conventionalMessagesWithCommitsToChangesets = (
  conventionalMessagesToCommits: ConventionalMessagesToCommits[],
  options: {
    ignoredFiles?: (string | RegExp)[];
    packages: ManyPkgPackage[];
    includeHash?: boolean;
  },
) => {
  const { ignoredFiles = [], packages, includeHash = true } = options;
  const repoRoot = getRepoRoot();
  const packagePaths = packages.map((pkg) => ({
    pkg,
    relativePath: relativePackagePath(pkg.dir, repoRoot),
  }));
  const nestedPackagePaths = packagePaths.map((item) => item.relativePath).filter(Boolean);
  return conventionalMessagesToCommits
    .map((entry) => {
      if (!isReleaseCommit(entry.changelogMessage)) {
        return null;
      }
      const filesChanged = getFilesChangedSince({
        from: entry.commitHashes[0],
        to: entry.commitHashes[entry.commitHashes.length - 1],
      }).filter((file) => {
        return ignoredFiles.every((ignoredPattern) => !file.match(ignoredPattern));
      });
      const packagesChanged = packagePaths
        .filter(({ relativePath }) =>
          filesChanged.some((file) => fileBelongsToPackage(file, relativePath, nestedPackagePaths)),
        )
        .map(({ pkg }) => pkg);
      if (packagesChanged.length === 0) return null;
      return {
        releases: packagesChanged.map((pkg) => {
          return {
            name: pkg.packageJson.name,
            type: isBreakingChange(entry.changelogMessage)
              ? 'major'
              : entry.changelogMessage.startsWith('feat')
                ? 'minor'
                : 'patch',
          };
        }),
        summary: commitSummary(entry.changelogMessage, entry.commitHashes, includeHash),
        packagesChanged,
      };
    })
    .filter(Boolean) as Changeset[];
};

export const gitFetch = (branch: string) => {
  execSync(`git fetch origin ${branch} --tags`);
};

export const assertBranchUpToDateWithBase = (branch: string) => {
  gitFetch(branch);
  const behindCount = Number(
    execSync(`git rev-list --count HEAD..origin/${branch}`).toString().trim(),
  );
  if (behindCount > 0) {
    throw new Error(
      `当前分支落后于 ${branch}，请先 rebase 或 merge ${branch} 后再生成 changeset。`,
    );
  }
};

const lastReleaseRef = () => {
  try {
    return execSync('git describe --tags --abbrev=0').toString().trim();
  } catch {
    console.log(
      "No git tags found, using repo's first commit for automated change detection. Note: this may take a while.",
    );
    return execSync('git rev-list --max-parents=0 HEAD').toString().trim();
  }
};

// Always look at commits since the last release tag, including after those commits are already on main.
export const getCommitsSinceRef = (branch: string) => {
  gitFetch(branch);
  const sinceRef = lastReleaseRef();

  return execSync(`git rev-list --no-merges --ancestry-path ${sinceRef}...HEAD`)
    .toString()
    .split('\n')
    .filter(Boolean)
    .reverse();
};

export const clearGeneratedChangesets = (cwd: string) => {
  const changesetDir = path.join(cwd, '.changeset');
  if (!fs.existsSync(changesetDir)) {
    return;
  }

  for (const file of fs.readdirSync(changesetDir)) {
    if (!file.endsWith('.md') || file === 'README.md') {
      continue;
    }
    fs.unlinkSync(path.join(changesetDir, file));
  }
};
