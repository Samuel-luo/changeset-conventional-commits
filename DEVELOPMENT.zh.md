[English](./DEVELOPMENT.md) | 中文

- [本地环境](#本地环境)
- [检查](#检查)
- [生成 changeset](#生成-changeset)
- [Pull request](#pull-request)
- [发布](#发布)

```mermaid
flowchart TD
  A[改代码并跑检查] --> B[pnpm changeset:gen]
  B --> C[用不带类型前缀的说明提交 markdown]
  C --> D[Pull request 通过 alls-green]
  D --> E[合并到 main]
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

## 生成 changeset

```sh
pnpm changeset:gen
```

这条命令直接执行 `src/index.ts`。把生成的 `.changeset/*.md` 和代码一起提交。这次提交不要写 `feat:`、`fix:` 这类前缀，否则下次生成会再写出一份。不要在本机执行 `pnpm changeset version`。

## Pull request

打开 pull request 后，[`.github/workflows/ci.yml`](.github/workflows/ci.yml) 运行 PR CI：在 Node.js 22 和 24 上跑格式、lint、类型检查、测试和构建，由 `alls-green` 汇总。

## 发布

合并到 `main` 后，[`.github/workflows/release.yml`](.github/workflows/release.yml) 负责发版。[Changesets](https://github.com/changesets/changesets) 的 `commit` 为 `false`，版本提交由这个工作流完成。

`main` 上还有未消费的 `.changeset/*.md` 时，工作流开一个标题为 `chore: version package` 的 PR，更新 `package.json` 和 `CHANGELOG.md`，并删掉这些 markdown。合并该 PR 后，工作流把 `@samuelluo/changeset-conventional-commits-root` 发到 npm，并推送 `v` 加版本号的 git tag。GitHub Release 保持关闭，tag 不附带 Source code 压缩包。版本 PR 未合并时再推新的 markdown，同一个 PR 会把新旧 changeset 合在一起重算版本，不会直接发布。

这个仓库把符合规则的提交写成 changeset，再由 GitHub Actions 升版本并发布。
