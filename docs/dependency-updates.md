# 依赖更新流水线

`.github/workflows/deps-update.yml` 每天把仓库**安装层**的 devDeps 跟到 npm 上的最新版本（稳定版或 RC），跑完门禁后自动 squash 合入 `main`。实现在 `scripts/ci/dep-tracks.mjs`（解析 + 改写）与 `scripts/ci/update-deps.mjs`（提交、PR、门禁、合并），本地与 CI 共用同一份代码。

## 边界：只改「装哪一份」

升级只动两处：

- `pnpm-workspace.yaml` 的 `overrides`；
- 根 `package.json` 的 `devDependencies`（`@types/react` / `react-reconciler` / `@types/react-reconciler` / `scheduler`）。

`packages/*/package.json` 里的 `dependencies` / `peerDependencies` 一个字不动：`vuact` 仍然声明 `vue: ^3.5.13`、`@types/react: >=18.0.0`。换句话说，这份流水线升级的是「我们拿什么版本跑测试」，不是「我们承诺支持什么版本」——后者是发布契约，要人改。

## 两条线

| track | 管的包 | 目标 |
| --- | --- | --- |
| `vue` | `vue`、`@vue/reactivity`、`@vue/server-renderer`、`@vue/runtime-dom`、peer 键 | `max(latest, rc)` + 同版本的 `@vuact/runtime-dom@<vue>-vuact.N` |
| `react` | `react`、`react-dom`、`@types/react`、`@types/react-dom` | `max(latest, rc)` |
| `react`（配套） | `react-reconciler`、`@types/react-reconciler`、`scheduler` | 见下 |

目标版本的三个规则：

1. **稳定版与 RC 谁新跟谁**：`3.6.0-rc.20` 比 `3.5.48` 新就跟 RC；`3.6.0` 正式版发布后 semver 认为它比同号 RC 新，自动切回正式版。
2. **Vue 的 fork 是硬约束**：`@vuact/runtime-dom` 必须与 Vue 同版本（vuact 依赖 fork 额外导出的 `rendererOptions`）。解析不到 `<vue>-vuact.N` 时这条线标成 `blocked`：不建分支，只在 step summary 和一个 `deps:blocked` issue 里说明，等 fork 发布后下一轮自动继续。
3. **React 配套包跟着反查**：`@types/*` 取同 major 的最新版；`react-reconciler` 从高到低找第一个 `peerDependencies.react` 接受目标 React 的版本（比手写映射表可靠）；`scheduler` 取 `react-dom@<目标>` 的 `dependencies.scheduler` 范围内最新版。

## 流程

```
plan → publish（deps/<track> 分支 + PR）→ gate → merge（squash）
```

- **plan**：只查 npm，算出每条线的当前 → 目标；已经最新的线不进 matrix，后面的 job 直接不跑。
- **publish**：从 `origin/main` 切 detached HEAD → 改 overrides / devDeps → `pnpm install --lockfile-only` 重算 lockfile → 提交 → force push 到固定分支 `deps/vue` / `deps/react` → 开或更新 PR。
- **gate**：`pnpm install --frozen-lockfile` + `pnpm check` + `pnpm test:vuact` / `test:react18` / `test:react19` + `pnpm build`。`full` 输入再补 ports L1–L4（Playwright，成本高、L3 偶发 flaky，默认不跑）。
- **merge**：先校验 PR head 与本地验证过的提交一致（防止验证完又被推了新提交），再 `gh pr merge --squash --delete-branch`。

几个刻意的选择：

- **固定分支 + 每次 force push**：不需要 rebase，PR 永远等于「main 在这个版本下的样子」，和 `ci/vue-*` 版本线同一思路。
- **两条线串行**（`max-parallel: 1`）：它们改同一个 `pnpm-lock.yaml`，并行跑会让后合并的那条冲突；串行时第二条线从已合入的新 `main` 重新切。
- **不 dispatch ci.yaml**：用 `GITHUB_TOKEN` 推的分支不会真正跑起别的 workflow（GitHub 防递归——PR 上最多留一个没有 job 的 run，或卡在 `action_required`），所以门禁直接在本 workflow 里跑，口径与 `ci.yaml` 的 `check` + 上游套件一致。squash 合入的那次提交同理不会触发 `ci.yaml`，内容已经在这里验过一遍。
- **不做自动回滚**：门禁红就留在 PR 上（打 `deps:red` 并评论失败的那条命令），下一次运行重跑；把「要不要合一个红的版本」留给人。

## 失败与阻塞

| 情况 | 结果 |
| --- | --- |
| 门禁失败 | PR 留在原地，打 `deps:red`，评论失败命令 + run 链接；同一 head 只评论一次 |
| 依赖已追平 | 不建分支；如果还挂着旧 PR，自动关闭并删分支 |
| fork 没发 | 不建分支；step summary + `deps:blocked` issue（同一标题只开一个） |
| `publish` / 安装失败 | 同样走 `Report failure` 步骤写 summary；有 PR 就评论 |

## 本地命令

```sh
pnpm deps:plan                       # 两条线现在该跟到哪个版本
pnpm deps:plan --track vue           # 只看一条
pnpm deps:run vue                    # 换版本 → 装 → 跑门禁 → 恢复工作区
pnpm deps:run react --level full     # 连 ports L1–L4 一起跑
pnpm deps:publish react --dry-run    # 只生成提交，不 push、不开 PR
```

`deps:run` 与 `vue:run` 一样要求工作区干净，结束时把 `pnpm-workspace.yaml` / `package.json` / `pnpm-lock.yaml` / `node_modules` 恢复到跑之前那条线。

## 仓库设置（换仓库时要检查）

流水线用 `GITHUB_TOKEN` 开 PR，需要在仓库 Settings → Actions → General 里勾上 **Allow GitHub Actions to create and approve pull requests**；只写 `permissions: pull-requests: write` 不够，没勾时 `gh pr create` 会直接报 `GitHub Actions is not permitted to create or approve pull requests`。用 API 一次性打开：

```sh
gh api -X PUT repos/<owner>/<repo>/actions/permissions/workflow \
  -F can_approve_pull_request_reviews=true -f default_workflow_permissions=read
```

另外两个 job 里各有一个 `Install deps`（`pnpm install --frozen-lockfile`）步骤：脚本启动就 `import semver`，而 `publish` 的 `pnpm install --lockfile-only` 不装 `node_modules`，少了这一步会 `Cannot find package 'semver'`。

## 加一条线

1. `scripts/ci/dep-tracks.mjs`：在 `TRACKS` / `TRACK_BRANCH` / `TRACK_TITLE` 里加名字，写一个 `plan<Track>(registry)` 返回 `{ version, detail, overrides, devDeps, block }`，把它接进 `planTrack`；
2. 把新线的 overrides / devDeps 键加进 `MANAGED_OVERRIDES` / `MANAGED_DEV_DEPS`（不加就永远不会被改写）；
3. `.github/workflows/deps-update.yml` 不用改：matrix 由 `plan --github-output` 产出。

## 为什么不用 Renovate / Dependabot

通用机器人只会改版本号，处理不了这两条线的两个硬约束：Vue 必须配同版本的 vuact fork，React 必须把 `react-reconciler` / `scheduler` / `@types/*` 一起对齐。与其写一堆 ignore 规则再手工补配套包，不如把「怎么算目标版本」写成代码，顺便复用已有的 `vue-lines` 版本线语义。