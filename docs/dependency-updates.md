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

`react` 线还可以用 `--major <n>` 把目标钉在某个大版本里（同一套「latest 与 rc 取新」的规则，只是候选池限定在 `n.x`）：

```sh
node scripts/ci/update-deps.mjs apply react --major 18   # 切到 react 18 线（含配套包）
```

它给下面这条双线门禁用的，也是本地复现「装 18 的类型」最省事的办法。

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
- **不做自动回滚**：门禁红就留在 PR 上（打 `deps:red` 并评论失败的那条命令）；把「要不要合一个红的版本」留给人。

## 重跑策略：同一个 PR，不重复跑同一件失败的事

PR 的语义是「这条支线此刻该升级成什么」，所以分支固定（`deps/vue` / `deps/react`），版本变了也不换分支。但「换不换 PR」和「要不要重跑」是两件事：

**① 内容没变 + 上一轮红在门禁 → 跳过重跑。**

`publish` 提交完会先算 tree，和分支上一轮比对：

- tree 一致（= 目标版本没变、`main` 也没动）**且** PR 上还挂着 `deps:red` **且** 最后一条失败评论是门禁命令（`pnpm check` / `pnpm test:*` / `pnpm build`）→ 直接退出，只写 step summary「跳过重跑」；
- 为什么限定「门禁红」：`pnpm install` 挂多半是网络抖动、`merge` 挂是接口问题，这两种第二天该重试，不该被短路掉；
- 只要 `main` 或目标版本变化，tree 就变了，自动恢复正常重跑；想强制重跑用 `workflow_dispatch` 勾 `force`（等价于 `publish --force`）。

**② 目标版本变了 → 关掉旧 PR，同一个分支上开一个新的。**

旧 PR 代表的是一个已经过期的决策，留着只会让人以为「19.3.1 还没处理」。`publish` 从旧 PR 标题里反解目标版本（`chore(deps): React → 19.3.1`），和这次算出来的不同就：

1. `gh pr close <旧> --comment 「目标版本已从 X 变为 Y，本 PR 过期关闭」`；
2. 在同一个分支 `deps/react` 上新开一个 PR（分支复用，force push 覆盖）；
3. 给旧 PR 补一条「已由 #<新> 接替」的交叉引用。

标题解析不出来（比如人手改过标题）时当作「同版本」，直接更新原 PR，不制造新 PR。

顺带：门禁通过后 `merge` 会先摘掉 `deps:red` 再合并，避免「修好后合进去还带着红标签」。

## React 18/19 双线类型门禁

`peerDependencies` 承诺的是 `@types/react: >=18.0.0`（见 `packages/vuact/package.json`），但仓库同一时间只装一条线：`main` 上装 18，这条流水线把它跟到最新的 19。所以「装 18 的类型」和「装 19 的类型」都必须能编译——不能等到下游有人用 18 的类型装包时才发现编译不过。

`.github/workflows/react-types.yml` 就干这一件事：matrix `react: ['18', '19']`，各自 `apply react --major <n>` 之后跑 `pnpm typecheck` + `pnpm typecheck:ports`（只做类型，行为语义由 `ci.yaml` 的上游套件负责）。版本不写死，跟着 npm 上该大版本的最新版走，和流水线共用同一份解析逻辑。

源码为此做过的适配（要点）：

- **DOM 类型自持**：`@types/react-dom` 19 删了 `findDOMNode` / `unmountComponentAtNode` / `Container` / `Renderer`，vuact-dom 把它们定义在 `packages/vuact-dom/src/react-dom-types.ts` 里，不再 `typeof ReactDOM.xxx` 借上游类型；
- **`FormStatus` 自持**：19 的 `FormStatus` 是判别联合（pending 时 `action` 不允许 `null`），和 vuact-dom 的运行时机对不上，改成同文件里的本地接口；
- **`Component.refs`**：19 删了 `Component.refs`，`VuactComponent` 自己声明 `refs: Record<string, any>`；
- **reconciler 双代**：benchmark 的 host config 用 `react-reconciler/constants` 里的常量（18 的 `DefaultEventPriority` 是 16、19 是 32，写死会排到 NoLane），`createContainer` 按 `flushSyncFromReconciler` 是否存在分 8/11 参两条路，19 走 `ConcurrentRoot`（19 删了 legacy root），`commitUpdate` 用可变参数吃两代不同的签名；
- **测试基座**：`test/matchers/reactTestMatchers.js` 用真 `react-dom` 渲染期望树，19 只认 `Symbol.for('react.transitional.element')`，所以按 `react.version` 递归换元素符号。

## 失败与阻塞

| 情况 | 结果 |
| --- | --- |
| 门禁失败 | PR 留在原地，打 `deps:red`，评论失败命令 + run 链接；同一 head 只评论一次 |
| 第二天内容没变、上一轮红在门禁 | 跳过重跑，只写 summary（`force` 可强制重跑） |
| 第二天目标版本变了 | 关掉旧 PR（附说明），同一个分支上开新 PR，旧 PR 里留「已由 #N 接替」 |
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
node scripts/ci/update-deps.mjs publish --track react --force   # 忽略「内容没变」的短路
node scripts/ci/update-deps.mjs apply react --major 18   # 切到 18 线（双线门禁同款）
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