English | [中文](./DEVELOPMENT.zh.md)

- [Local setup](#local-setup)
- [Checks](#checks)
- [Generate a changeset](#generate-a-changeset)
- [Pull request](#pull-request)
- [Release](#release)

```mermaid
flowchart TD
  A[Change code and run checks] --> B[pnpm changeset:gen]
  B --> C[Commit the markdown without a type prefix]
  C --> D[Pull request passes alls-green]
  D --> E[Merge to main]
  E --> F[Release opens a version PR]
  F --> G[Merge the version PR, then publish to npm]
```

## Local setup

Use Node.js 24 (`.nvmrc`) and pnpm 12.29.0 locally.

## Checks

```sh
pnpm install
pnpm fmt
pnpm lint
pnpm typecheck
pnpm test
```

`pnpm install` also sets up Husky. On commit, lint-staged formats staged files with `oxfmt` and lints staged JavaScript and TypeScript files with `oxlint`.

## Generate a changeset

```sh
pnpm changeset:gen
```

This command runs `src/index.ts` directly. Commit the generated `.changeset/*.md` together with the code. Do not use a `feat:` or `fix:` prefix on this commit, or the next generation will write another file. Do not run `pnpm changeset version` on your machine.

## Pull request

After you open a pull request, [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs PR CI: format, lint, typecheck, test, and build on Node.js 22 and 24. `alls-green` aggregates the results.

## Release

After a merge to `main`, [`.github/workflows/release.yml`](.github/workflows/release.yml) handles the release. [Changesets](https://github.com/changesets/changesets) has `commit` set to `false`, so this workflow creates the version commit.

When `main` still has unconsumed `.changeset/*.md` files, the workflow opens a PR titled `chore: version package`, updates `package.json` and `CHANGELOG.md`, and deletes those markdown files. After that PR is merged, the workflow publishes `@samuelluo/changeset-conventional-commits-root` to npm and pushes a git tag of `v` plus the version. GitHub Releases stay off, and the tag does not include Source code archives. If new markdown is pushed while the version PR is still open, the same PR recalculates the version from the old and new changesets and does not publish yet.

This repo generates a changeset from matching commits, then GitHub Actions bumps the version and publishes the package.
