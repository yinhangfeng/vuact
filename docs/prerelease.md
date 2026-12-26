# 预发布（alpha / beta / rc / next）

预发布用来验证发布链路或给下游试新版本，**不应该在主线留下提交**。`pnpm release`
（`scripts/release.js`）走的是「在当前分支改版本号 → 提交 `release: vX.Y.Z` → 打 tag」，
每发一次预发布主线就多一条 release 提交；预发布请改用临时分支方案。

## 用法

```bash
pnpm release:alpha              # 自动推版本：v0.3.3-alpha.0
pnpm release:alpha -- --dry-run # 只打印计划，不动仓库
pnpm release:rc -- --base 0.4.0
pnpm release:beta -- --bump minor
pnpm release:next -- --from origin/main
```

脚本：`scripts/release/prerelease.mjs`，只认 `packages/` 下的非 private 包（core 的
`vuact` 与 `vuact-dom`），要求它们版本一致。

## 版本怎么推

- 基线：已知 tag（本地 `v*` + `ls-remote` 的远端 `v*`）里最高的 `major.minor.patch`；
- 若这条线已经发过稳定版（`latest` 那个 tag 的 core 等于最高 core），默认进下一条
  patch 线，否则停在当前线；
- 序号：同一条线、同一通道取最大序号 + 1；不同通道各自计数；
- `--base` 显式给基线，`--bump patch|minor|major` 从最高 core 进位，两者互斥。

## 它会做什么

1. 要求工作区干净，记录 `--from`（默认 `HEAD`）对应的 commit；
2. 在临时目录建 worktree，新建 `release/<channel>-<version>` 分支；
3. 只改根 `package.json` 与 `packages/*` 的 `version` 字段（依赖区间、lockfile 不动），
   提交 `chore(release): v<version>`，打 tag `v<version>`；
4. `git push --atomic` 一起推临时分支与 tag —— tag 指向的提交必须已在远端，否则
   CI 的 `actions/checkout` 取不到代码，发布必然失败；
5. 删除远端与本地临时分支，清理 worktree。tag 仍钉住那笔 release 提交，
   `.github/workflows/release.yaml` 由 tag 触发发布。

主线分支不产生提交、版本号不变；tag 里的版本提交只在远端由 tag 可达。

## 发布与校验

- `.github/workflows/release.yaml` 在 tag 上跑 `pnpm check` + `pnpm build`，然后
  fail-closed 校验「tag 去掉 `v` == 两个包的 version」，按后缀推导 dist-tag：
  `-alpha.N` → `alpha`、`-beta.N` → `beta`、`-rc.N` → `rc`、其他预发布 → `next`、
  稳定版 → `latest`；
- 发布走 npm Trusted Publishing（GitHub OIDC + provenance），仓库不放 token；
- tag 一旦推上去就占号，重发要先 `git push origin :refs/tags/<tag>` 删掉旧 tag。

## 与正式版的关系

临时分支上的版本提交**不会**回到 main，所以发完预发布后 `main` 的 package.json
仍是上一个稳定版本。正式版继续用 `pnpm release <version>`（会正常在主线留一条
`release: vX.Y.Z` 提交）；预发布的 tag 不需要合并回主线。