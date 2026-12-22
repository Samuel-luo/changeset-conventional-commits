English | [中文](./README.zh.md)

- [What this package does](#what-this-package-does)
- [Install](#install)
- [Usage](#usage)
- [Development](#development)
- [Contributing](#contributing)

```mermaid
flowchart TD
  A[Repo already configured with changesets] --> B[Commit uses feat, fix, perf, revert, or breaking]
  B --> C[Run changeset-conventional at the repo root]
  C --> D[Write markdown under .changeset]
```

## What this package does

`@samuelluo/changeset-conventional-commits-root` generates [Changesets](https://github.com/changesets/changesets) files from conventional commits. A single package at the repository root, and packages in subdirectories, are assigned by the files each commit changed.

The core logic comes from [changeset-conventional-commits](https://github.com/iamchathu/changeset-conventional-commits) (Copyright (c) 2023 Chathu Vishawjith, MIT).

The command name is `changeset-conventional`. Commits that generate a changeset: those with `BREAKING CHANGE:` or `!` after the type are major, `feat` is minor, and `fix`, `perf`, and `revert` are patch. Other types and commits without a prefix do not generate a changeset.

## Install

Requires Node.js `^22.11`, `^24`, or `>=26`.

```sh
pnpm add -D @samuelluo/changeset-conventional-commits-root
```

```sh
npm install -D @samuelluo/changeset-conventional-commits-root
```

You can also run it without installing:

```sh
pnpm dlx @samuelluo/changeset-conventional-commits-root
```

```sh
npx @samuelluo/changeset-conventional-commits-root
```

## Usage

The repository root needs an existing `.changeset/config.json`. Run this at the root:

```sh
pnpm exec changeset-conventional
```

```sh
npx changeset-conventional
```

Commits that match the rules above and that changed files in a package write markdown under `.changeset/`. Merge commits do not generate a changeset. If the current branch is behind `main`, the command stops and asks you to rebase or merge first. Pass `--skip-behind-check` to skip that check. After that check, each run clears previously generated changesets, then writes them again from the latest release tag on the current branch. The first line of the description ends with a 7-character commit hash by default, and the body stays after it. Pass `--no-hash` to omit the hash.

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Questions and ideas go to Discussions. Bugs and feature requests go to Issues. Code changes go to pull requests. An issue is optional.

This package writes matching commits as Changesets for packages at the repository root and in subdirectories.
