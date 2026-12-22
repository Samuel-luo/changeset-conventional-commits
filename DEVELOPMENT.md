English | [中文](./DEVELOPMENT.zh.md)

- [Local setup](#local-setup)
- [Checks](#checks)
- [Commits](#commits)
- [Pull request](#pull-request)
- [Release](#release)

```mermaid
flowchart TD
  A[Change code and run checks] --> B[Pull request passes alls-green]
  B --> C[Merge to main]
  C --> D[Release opens a changeset PR]
  D --> E[Merge the changeset PR]
  E --> F[Release opens a version PR]
  F --> G[Merge the version PR, then publish to npm]
```

## Local setup

Local development uses Node.js 24 (`.nvmrc`) and pnpm 12.29.0.

## Checks

```sh
pnpm install
pnpm fmt
pnpm lint
pnpm typecheck
pnpm test
```

`pnpm install` also sets up Husky. On commit, lint-staged formats staged files with `oxfmt` and lints staged JavaScript and TypeScript files with `oxlint`.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/). Local development does not generate a changeset. Do not run `pnpm changeset version` on your machine. Merge the pull request with a merge commit so the branch commits land on `main`. Merge commits do not generate a changeset.

To check the generated files locally, run `pnpm changeset:gen`. This command runs `src/index.ts` directly.

## Pull request

After you open a pull request, [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs PR CI: format, lint, typecheck, test, and build on Node.js 22 and 24. `alls-green` aggregates the results.

[`.github/CODEOWNERS`](.github/CODEOWNERS) assigns every file to `@Samuel-luo`. After `main` enables Require review from Code Owners, every PR needs approval from `@Samuel-luo` before it can merge. If collaborators join later, update CODEOWNERS.

## Release

After a merge to `main`, [`.github/workflows/release.yml`](.github/workflows/release.yml) handles the release. [Changesets](https://github.com/changesets/changesets) has `commit` set to `false`, so this workflow creates the version commit.

After `main` updates, the workflow reads Conventional Commits since the last release tag and opens a PR titled `chore: generate changesets`. Later updates to `main` regenerate that same PR from the current `main`. The PR contains only `.changeset/*.md`.

After the changeset PR is merged, `main` still has unconsumed `.changeset/*.md` files. The workflow opens a PR titled `chore: version package`, updates `package.json` and `CHANGELOG.md`, and deletes those markdown files. After that PR is merged, the workflow publishes `@samuelluo/changeset-conventional-commits-root` to npm and pushes a git tag of `v` plus the version. GitHub Releases stay off, and the tag does not include Source code archives. If new changesets land while the version PR is still open, the same PR recalculates the version from the old and new changesets and does not publish yet.

This repo generates a changeset from matching commits, then GitHub Actions bumps the version and publishes the package.
