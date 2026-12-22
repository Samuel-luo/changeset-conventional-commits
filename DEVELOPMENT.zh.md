[English](./DEVELOPMENT.md) | 中文

- [本地环境](#本地环境)
- [检查](#检查)
- [提交](#提交)
- [Pull request](#pull-request)
- [发布](#发布)

```mermaid
flowchart TD
  A[改代码并跑检查] --> B[Pull request 通过 alls-green]
  B --> C[合并到 main]
  C --> D[Release 生成 changeset PR]
  D --> E[合并 changeset PR]
  E --> F[Release 开版本 PR]
  F --> G[合并版本 PR 后发布到 npm]
```

## 本地环境

本地使用 Node.js 24（`.nvmrc`）和 pnpm 12.29.0。

## 检查

```sh
pnpm install
pnpm fmt
pnpm lint
pnpm typecheck
pnpm test
```

`pnpm install` 还会装好 Husky。提交时 lint-staged 会用 `oxfmt` 格式化已暂存文件，并用 `oxlint` 检查已暂存的 JavaScript 和 TypeScript 文件。

## 提交

提交说明使用 [Conventional Commits](https://www.conventionalcommits.org/)。本地开发不生成 changeset，也不要在本机执行 `pnpm changeset version`。用 merge commit 把 pull request 合进 `main`，让分支上的提交进入 `main`。merge commit 不生成 changeset。

需要在本机核对生成结果时，可以运行 `pnpm changeset:gen`。这条命令直接执行 `src/index.ts`。

## Pull request

打开 pull request 后，[`.github/workflows/ci.yml`](.github/workflows/ci.yml) 运行 PR CI：在 Node.js 22 和 24 上跑格式、lint、类型检查、测试和构建，由 `alls-green` 汇总。

[`.github/CODEOWNERS`](.github/CODEOWNERS) 把全部文件交给 `@Samuel-luo`。`main` 打开 Require review from Code Owners 后，所有 PR 都需要 `@Samuel-luo` 批准才能合并。以后如果有协作者，再改 CODEOWNERS。

## 发布

合并到 `main` 后，[`.github/workflows/release.yml`](.github/workflows/release.yml) 负责发版。[Changesets](https://github.com/changesets/changesets) 的 `commit` 为 `false`，版本提交由这个工作流完成。

`main` 更新后，工作流读取上次发版 tag 之后的 Conventional Commits，开一个标题为 `chore: generate changesets` 的 PR。之后 `main` 再有更新，同一个 PR 会按当前 `main` 重新生成。这个 PR 只包含 `.changeset/*.md`。

合并 changeset PR 后，`main` 上还有未消费的 `.changeset/*.md`。工作流开一个标题为 `chore: version package` 的 PR，更新 `package.json` 和 `CHANGELOG.md`，并删掉这些 markdown。合并该 PR 后，工作流把 `@samuelluo/changeset-conventional-commits-root` 发到 npm，并推送 `v` 加版本号的 git tag。GitHub Release 保持关闭，tag 不附带 Source code 压缩包。版本 PR 未合并时再合入新的 changeset，同一个 PR 会把新旧 changeset 合在一起重算版本，不会直接发布。

这个仓库把符合规则的提交写成 changeset，再由 GitHub Actions 升版本并发布。
