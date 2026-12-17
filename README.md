- [这个包做什么](#这个包做什么)
- [安装](#安装)
- [使用](#使用)
- [开发](#开发)
- [发布](#发布)

```mermaid
flowchart TD
  A[仓库已配置 changesets] --> B[提交使用 feat fix perf revert 或 breaking]
  B --> C[在仓库根目录运行 changeset-conventional]
  C --> D[写入 .changeset 下的 markdown]
```

## 这个包做什么

`@samuelluo/changeset-conventional-commits-root` 根据 conventional commits 生成 [Changesets](https://github.com/changesets/changesets) 文件。仓库根目录的单包，以及子目录里的包，都会按改动文件归属到对应包。

核心逻辑来自 [changeset-conventional-commits](https://github.com/iamchathu/changeset-conventional-commits)（Copyright (c) 2023 Chathu Vishawjith，MIT）。

命令名是 `changeset-conventional`。会生成 changeset 的提交：带 `BREAKING CHANGE:` 或类型后 `!` 的为 major，`feat` 为 minor，`fix`、`perf`、`revert` 为 patch。其余类型和没有前缀的提交不生成。

## 安装

需要 Node.js `^22.11`、`^24` 或 `>=26`。

```sh
pnpm add -D @samuelluo/changeset-conventional-commits-root
```

```sh
npm install -D @samuelluo/changeset-conventional-commits-root
```

也可以不安装，直接执行：

```sh
pnpm dlx @samuelluo/changeset-conventional-commits-root
```

```sh
npx @samuelluo/changeset-conventional-commits-root
```

## 使用

仓库根目录需要已有 `.changeset/config.json`。在根目录执行：

```sh
pnpm exec changeset-conventional
```

```sh
npx changeset-conventional
```

符合上面规则、并且改过包里文件的提交，会在 `.changeset/` 下写出 markdown。说明的第一行末尾带 7 位 commit hash，正文留在后面。

## 开发

本地使用 Node.js 24（`.nvmrc`）和 pnpm 12.29.0。

```mermaid
flowchart TD
  A[改代码并跑检查] --> B[pnpm changeset:gen]
  B --> C[用不带类型前缀的说明提交 markdown]
  C --> D[Pull request 通过 alls-green]
  D --> E[合并到 main]
  E --> F[Release 开版本 PR]
  F --> G[合并版本 PR 后发布到 npm]
```

检查：

```sh
pnpm install
pnpm fmt
pnpm lint
pnpm typecheck
pnpm test
```

生成 changeset：

```sh
pnpm changeset:gen
```

这条命令直接执行 `src/index.ts`。把生成的 `.changeset/*.md` 和代码一起提交。这次提交不要写 `feat:`、`fix:` 这类前缀，否则下次生成会再写出一份。不要在本机执行 `pnpm changeset version`。

打开 pull request 后，[`.github/workflows/pull-request.yml`](.github/workflows/pull-request.yml) 在 Node.js 22 和 24 上跑格式、lint、类型检查、测试和构建，由 `alls-green` 汇总。

## 发布

合并到 `main` 后，[`.github/workflows/release.yml`](.github/workflows/release.yml) 负责发版。[Changesets](https://github.com/changesets/changesets) 的 `commit` 为 `false`，版本提交由这个工作流完成。

`main` 上还有未消费的 `.changeset/*.md` 时，工作流开一个标题为 `chore: version package` 的 PR，更新 `package.json` 和 `CHANGELOG.md`，并删掉这些 markdown。合并该 PR 后，工作流把 `@samuelluo/changeset-conventional-commits-root` 发到 npm，并推送 `v` 加版本号的 git tag。GitHub Release 保持关闭，tag 不附带 Source code 压缩包。版本 PR 未合并时再推新的 markdown，同一个 PR 会把新旧 changeset 合在一起重算版本，不会直接发布。

这个包把符合规则的提交写成 changeset，再由 GitHub Actions 升版本并发布。
