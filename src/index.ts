#!/usr/bin/env node
// Copyright (c) 2023 Chathu Vishawjith
// https://github.com/iamchathu/changeset-conventional-commits
// Released under the MIT License. See LICENSE.
import writeChangeset from '@changesets/write';
import { getPackagesSync } from '@manypkg/get-packages';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import {
  assertBranchUpToDateWithBase,
  associateCommitsToConventionalCommitMessages,
  clearGeneratedChangesets,
  conventionalMessagesWithCommitsToChangesets,
  getCommitsSinceRef,
} from './utils/index.ts';

const CHANGESET_CONFIG_LOCATION = path.join('.changeset', 'config.json');

const conventionalCommitChangeset = async (
  cwd: string = process.cwd(),
  options: {
    ignoredFiles: (string | RegExp)[];
    skipBehindCheck?: boolean;
    includeHash?: boolean;
  } = {
    ignoredFiles: [],
  },
) => {
  const packages = getPackagesSync(cwd).packages.filter(
    (pkg) => !pkg.packageJson.private && Boolean(pkg.packageJson.version),
  );
  const changesetConfig = JSON.parse(
    fs.readFileSync(path.join(cwd, CHANGESET_CONFIG_LOCATION)).toString(),
  );
  const { baseBranch = 'main' } = changesetConfig;

  if (!options.skipBehindCheck) {
    assertBranchUpToDateWithBase(baseBranch);
  }

  const commitsSinceBase = getCommitsSinceRef(baseBranch);

  const commitsWithMessages = commitsSinceBase.map((commitHash) => ({
    commitHash,
    commitMessage: execSync(`git log -n 1 --pretty=format:%B ${commitHash}`).toString(),
  }));

  const changelogMessagesWithAssociatedCommits =
    associateCommitsToConventionalCommitMessages(commitsWithMessages);

  const changesets = conventionalMessagesWithCommitsToChangesets(
    changelogMessagesWithAssociatedCommits,
    {
      ignoredFiles: options.ignoredFiles,
      packages,
      includeHash: options.includeHash,
    },
  );

  clearGeneratedChangesets(cwd);
  changesets.forEach((changeset) => writeChangeset(changeset, cwd));
};

conventionalCommitChangeset(process.cwd(), {
  ignoredFiles: [],
  skipBehindCheck: process.argv.includes('--skip-behind-check'),
  includeHash: !process.argv.includes('--no-hash'),
}).catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
