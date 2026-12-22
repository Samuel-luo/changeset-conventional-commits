[English](./README.md) | 中文

- [这个包做什么](#这个包做什么)
- [安装](#安装)
- [使用](#使用)
- [开发](#开发)
- [贡献](#贡献)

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

符合上面规则、并且改过包里文件的提交，会在 `.changeset/` 下写出 markdown。merge commit 不生成 changeset。如果当前分支落后于 `main`，命令会停止并提示先 rebase 或 merge。需要跳过这项检查时，加上 `--skip-behind-check`。通过检查后，会先清掉已生成的 changeset，再按当前分支最近一个版本 tag 重新生成。说明的第一行末尾默认带 7 位 commit hash，正文留在后面。加上 `--no-hash` 后不写 hash。

## 开发

见 [DEVELOPMENT.zh.md](./DEVELOPMENT.zh.md)。

## 贡献

见 [CONTRIBUTING.zh.md](./CONTRIBUTING.zh.md)。提问和想法走 Discussions。缺陷和功能需求走 Issue。代码改动走 pull request。Issue 可选。

这个包根据 conventional commits，为仓库根目录和子目录中的包生成 Changesets。
