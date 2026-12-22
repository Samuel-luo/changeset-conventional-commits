# @samuelluo/changeset-conventional-commits-root

## 1.2.0

### Minor Changes

- [#6](https://github.com/Samuel-luo/changeset-conventional-commits/pull/6) [`8999a07`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/8999a0729174d58f245f43361cc30367227db613456f0b1cb1f74544bc108b99) - Generate changesets from commits since the last release tag, skip merge commits, and rebuild existing changeset files on each run. Stop when the current branch is behind main unless `--skip-behind-check` is passed. Omit commit hashes from summaries when `--no-hash` is passed.

## 1.1.1

### Patch Changes

- [`3d52346`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/3d5234601318b965349fd2617952fd642e51a11466ac41eba0010c7d868d6cd2) - update docs for en

## 1.1.0

### Minor Changes

- [`f0a9090`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/f0a90905870ed3cb6c8d655662ef157e911c2e9e755262602e67be99e0bc161f) - feat: Append clickable commit hashes to changelog summaries (8615eb9)

- [`fee16dd`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/fee16dd9ff437cae722c0c9225891a88c6a5175b253c21034083e633f49a6d7f) - feat: Format code and config with consistent style (3f7f0ee)

- [`f0a9090`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/f0a90905870ed3cb6c8d655662ef157e911c2e9e755262602e67be99e0bc161f) - feat: Add changeset:gen script to run TypeScript source directly (9fbf6e9)

- [`c0111ab`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/c0111abb5c40cc6e75f0ab96ddf7fbd8755326eae2b3203e3edabeece313a760) - feat: Filter out non-release commit types from changelogs (3c07dec)

- [`f0a9090`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/f0a90905870ed3cb6c8d655662ef157e911c2e9e755262602e67be99e0bc161f) - feat: Scaffold root-package changeset generator with CI (8eaa6f9)

### Patch Changes

- [`f0a9090`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/f0a90905870ed3cb6c8d655662ef157e911c2e9e755262602e67be99e0bc161f) - chore: Enable changesets to commit version updates automatically (b2a76b6)

- [`f0a9090`](https://github.com/Samuel-luo/changeset-conventional-commits/commit/f0a90905870ed3cb6c8d655662ef157e911c2e9e755262602e67be99e0bc161f) - fix: Apply formatting and clarify commit association test (087be4d)

## 1.0.0

### Minor Changes

- 支持仓库根目录的单包生成 changeset。基于 [changeset-conventional-commits](https://github.com/iamchathu/changeset-conventional-commits)（MIT）。
