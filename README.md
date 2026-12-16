- [这个包做什么](#这个包做什么)
- [安装](#安装)
- [使用](#使用)
- [开发](#开发)
- [发布](#发布)

```mermaid
flowchart TD
  A[仓库已配置 changesets] --> B[提交信息使用 conventional commits]
  B --> C[在仓库根目录运行 changeset-conventional]
  C --> D[写入 .changeset 下的 markdown]
```

## 这个包做什么

`@samuelluo/changeset-conventional-commits-root` 根据 conventional commits 生成 [Changesets](https://github.com/changesets/changesets) 文件。仓库根目录的单包，以及子目录里的包，都会按改动文件归属到对应包。

核心逻辑来自 [changeset-conventional-commits](https://github.com/iamchathu/changeset-conventional-commits)（Copyright (c) 2023 Chathu Vishawjith，MIT）。

命令名是 `changeset-conventional`。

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

有 `feat` 或 `fix` 提交，并且这些提交改过文件时，`.changeset/` 下会出现新的 markdown。

## 开发

```sh
pnpm install
pnpm test
pnpm lint
pnpm fmt
pnpm build
pnpm changeset:gen
```

`pnpm changeset:gen` 直接执行 `src/index.ts` 生成 changeset。Vite 把 `src/index.ts` 打成发布用的 `dist/index.js`。Oxfmt 负责格式，Oxlint 负责检查。

## 发布

推送到 `main` 后，GitHub Actions 用 changesets 把包发到 npm。有未发布的 changeset 时会开一个版本 PR；合并该 PR 后发布。包名是 `@samuelluo/changeset-conventional-commits-root`。

这个包在仓库根目录和多包仓库里都能把提交改动写成 changeset，再由 GitHub Actions 发到 npm。
