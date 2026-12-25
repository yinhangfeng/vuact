# AGENTS.md

本文件是 Vuact 仓库面向 AI agent / 自动化协作者的操作指南。面向用户的能力说明优先参考 [README.md](./README.md) 和 [README.zh-CN.md](./README.zh-CN.md)；Vuact 专用协作能力参考 [skills/vuact/SKILL.md](./skills/vuact/SKILL.md) 和 [skills/vuact-port/SKILL.md](./skills/vuact-port/SKILL.md)。

## 项目概览

Vuact 是面向 Vue 3 的 React 运行时兼容层，用 Vue 运行时模拟 React API，使 React 生态组件可以在 Vue 项目中使用。本仓库同时维护核心运行时、React DOM 兼容层、测试渲染器、React UI 库 port 产物和 port 工具链。

技术栈与运行约束：

- 仓库是 ESM-only 的 TypeScript / Vue / React monorepo。
- Vue 版本通过根 `pnpm.overrides` 决定（`main` 上是 `3.5.x`，依赖更新流水线会跟到最新稳定版 / RC），其中 `@vue/runtime-dom` 指向同版本的 `@vuact/runtime-dom` fork。
- React / React DOM 同样由根 overrides 决定（`main` 上默认 18 系列，流水线会跟到最新，当前是 19），测试中会按场景 alias 到 Vuact 实现。
- `@types/react` / `@types/react-dom` 通过 overrides 跟 react 的大版本走；源码必须同时能在 18 和 19 的类型下编译（`.github/workflows/react-types.yml` 每天/每个 PR 各跑一遍），peer 仍是 `>=18.0.0`。

## 目录地图

仓库是 pnpm workspace，`pnpm-workspace.yaml` 定义了以下范围：

- `packages/`：Vuact 核心包和基础包，例如 `vuact`、`vuact-dom`、`vuact-shared`、`vuact-test-renderer`、`vuact-noop-renderer`、`@vuact/runtime-dom`、`build-tools`。
- `ports/`：React UI 库适配产物，例如 `ports/antd`、`ports/fixture-react-ui`，包名通常为 `@vuact/<lib>`。
- `port-tools/`：port 生成和验收工具链，包含 `scaffold`、`codegen`、`test` 和 `shared` 共享逻辑，`port-tools/` 是 toolchain 唯一持有方。
- `fixtures/`：工具链和测试使用的夹具包，例如 `fixtures/react-ui`。
- `playground/`：本地实验项目，用于快速验证运行时和生态库集成。
- `examples/`：示例站点；`ports/antd`、`ports/mui` 的 Storybook 会与 examples 一起经 `scripts/build-pages-site.mjs` 组装到 `pages-dist/`（首页为站点列表），推送到 `main` / `next` 后经 `.github/workflows/examples-pages.yaml` 部署到 GitHub Pages。
- `test/`：根 Vitest 配置使用的测试辅助、环境初始化和 mock。
- `docs/`：设计文档、port 生成计划、迁移说明和复杂任务审计记录。
- `skills/`：AI skill（`vuact`、`vuact-port`）。

## 环境与安装

首次进入仓库后执行：

```bash
pnpm install
```

常用环境检查：

```bash
node --version
pnpm --version
pnpm typecheck
```

注意事项：

- 新增依赖时优先使用 workspace 现有版本和根 overrides；不要随意绕过 Vue / React 的版本固定。
- 如果依赖安装或构建需要调整 workspace 范围，先检查 `pnpm-workspace.yaml`。
- 不要手改 `pnpm.overrides` 里的 React / Vue 版本：升级走 `pnpm deps:run <track>` 或 `.github/workflows/deps-update.yml`，它只改安装层（overrides + 根 devDependencies），**不动** `dependencies` / `peerDependencies`。规则见 [docs/dependency-updates.md](./docs/dependency-updates.md)。

## 常用命令

仓库级命令：

```bash
pnpm build            # 构建所有 workspace 包
pnpm typecheck        # tsc -b --noEmit，全仓库类型检查
pnpm test             # 运行所有测试：test:non-vuact、test:vuact、test:ports
pnpm test:ports       # 完整运行当前所有 port 的 L1-L4，包含 Storybook/Playwright
pnpm test:coverage    # vitest --coverage
pnpm check            # 必跑：oxfmt --check + typecheck + test:non-vuact
pnpm check:all        # 完整门禁：oxfmt --check + typecheck + 所有测试
pnpm format           # oxfmt --write，统一代码风格
pnpm lint             # oxlint --fix
pnpm clean            # 清理所有包的构建产物
pnpm deps:plan        # 看 vue / react 两条依赖线该跟到哪个版本
pnpm deps:run vue     # 本地跑一条线：换版本 → 装 → 门禁 → 恢复工作区
pnpm deps:publish react --branch deps/react --dry-run  # 只生成提交，不 push
```

开发与示例：

```bash
pnpm playground                              # 启动 playground
pnpm examples                                # 启动 examples 开发服务器
pnpm --filter examples examples:build        # 构建 examples 站点
pnpm --filter examples examples:preview      # 预览 examples 构建产物
```

定向包命令：

```bash
pnpm --filter <package-name> build
pnpm --filter <package-name> clean
pnpm --dir ports/<lib> test
pnpm --dir ports/<lib> storybook
```

Port 工具链命令（详见 [skills/vuact-port/SKILL.md](./skills/vuact-port/SKILL.md)）：

```bash
pnpm port:scaffold -- --port <lib> --source <source-package> --source-repo <git-url> # 初始化 ports/<lib>
pnpm port:upstream sync --port <lib>                            # clone / 更新 source repository 到 .vuact-port/upstream
pnpm port:codegen -- --port <lib>                              # 基于 hints 生成 wrapper / re-export / 测试 / stories
pnpm port:test -- --port <lib>                                 # 执行 L1-L4 验收
```

脚本含义：

- `pnpm check`：执行 `oxfmt --check .`、`pnpm typecheck` 和 `pnpm test:non-vuact`，是所有变更的最低验收门槛。
- `pnpm check:all`：执行 `oxfmt --check .`、`pnpm typecheck` 和 `pnpm test`，是包含完整测试的全量门禁。
- `pnpm test`：依次执行 `test:non-vuact`、`test:vuact` 和 `test:ports`，覆盖所有 Vitest 项目与所有 port L1-L4。
- `pnpm test:ports`：通过 `ports/*` workspace 自动发现并串行运行当前所有 port 的包级 `test` 脚本，覆盖 L1-L4；该命令会运行 Storybook build / Playwright，可能产生 `dist`、`storybook-static`、`playwright-report`、`test-results` 等已被 `.gitignore` 忽略的运行产物，提交前需确认未被纳入版本控制。
- `pnpm test:non-vuact`：生产环境运行除 `vuact` 项目外的 Vitest 项目。
- `pnpm test:vuact`：生产环境运行 `vuact` 项目，覆盖 React 兼容性测试。

## 测试策略

根测试配置在 `vitest.config.ts`：

- `vuact` 项目使用 `jsdom`，匹配 `packages/**/__tests__/**/*test?(.internal).?(c|m)[jt]s?(x)`。
- `tools` 项目使用 Node 环境，匹配 `scripts/**`、`tools/**` 和 `port-tools/**` 下的测试。
- `ports/*/vitest.config.ts` 会作为 port 测试项目接入根 Vitest。
- `vuact` 项目通过 `testAliasPlugin()` 只在 `__tests__/react-` 相关用例中将 React 入口 alias 到 Vuact 源码。
- port 的 L2 Vitest 配置必须与 L3 Storybook 一样接管 React runtime：保留 React/Vuact alias，排除真实 `react` / `react-dom` 预构建，并用 `ssr.noExternal` 与必要的 ESM 入口 alias 让 React UI 依赖经过 Vite 解析。遇到 `Invalid hook call` 时先看栈是否进入 `react/cjs/react.development.js`，若是则优先修 externalization/CJS 入口，不要直接归因为 Vuact runtime 限制。

- 类型要双线兼容：`@types/react` 18 与 19 的差异（`ReactDOM.findDOMNode`、`Component.refs`、`FormStatus` 等）不能靠 `skipLibCheck` 或断言糊过去，DOM 面的类型自持在 `packages/vuact-dom/src/react-dom-types.ts`。

验证选择（按改动范围选择最小可行验证）：

- 文档或注释改动：仍需运行 `pnpm check`（oxfmt 也会检查 Markdown 格式）。
- 核心 runtime 改动：优先运行相关 Vitest 用例，再运行 `pnpm test:vuact` 和 `pnpm check`。
- `port-tools/` 改动：运行相关工具测试、至少一个 fixture port 的 L1-L4，并运行 `pnpm check`。
- `ports/<lib>` 改动：运行该 port 的 L1-L4、构建检查和 `pnpm check`。
- 示例站点改动：运行 `pnpm --filter examples examples:build`，最后运行 `pnpm check`。
- 动到 `@types/react` / react-dom 类型面：再确认另一条线也过（`node scripts/ci/update-deps.mjs apply react --major 18` 后 `pnpm typecheck`，或用 `--major 19` 反向验证）。

测试编写约定：

- 测试优先：修复 bug 或新增能力时应补充能防止回归的聚焦测试。
- 不新增低价值测试；测试应覆盖行为、边界或已知回归风险。
- Port 端到端验证使用 Storybook（L3 视觉验证）+ Playwright（L4 交互测试）。

## 代码风格

- 默认使用 TypeScript、ESM、oxfmt 和 Oxlint，pre-commit 钩子由 `simple-git-hooks` + `lint-staged` 自动跑 `oxlint --fix` 和 `oxfmt --write`。
- 所有包保持 ESM-only；新增文件优先使用 `.ts`、`.tsx`、`.vue` 或 ESM `.js`。
- 运行时包和 port 包应保持 Vite 构建自包含，避免新增不必要的构建编排层；ports 不应从 `packages/build-tools` 引入 `defineLibConfig`。
- 优先使用已有 Injection / Context 风格和约定优于配置的写法。
- 代码注释使用中文，解释复杂意图、兼容性差异或非显然限制。

## Port 工程硬约束

- `port-tools/` 是 toolchain 逻辑的唯一持有方，禁止在 ports/skills 中复制工具逻辑。
- 新 port 必须记录 source package 的原始仓库地址；`ports/<lib>/.vuact-port/upstream/` 是 `port:upstream sync` 维护的本地缓存，必须被 gitignore；`ports/<lib>/.vuact-port/upstream-index.md` 是可提交的 AI 组件证据索引。
- `ports/<lib>` 必须有自包含的 `vite.config.ts`，不得引入 `packages/build-tools`。
- Vite 入口必须从 `ExportManifest` 动态生成，`unsupported` 路径必须排除，避免 `src/es`、`src/lib` 残留 stub 污染构建。
- 复杂 port 生成必须在 `docs/` 下产出可审计的生成计划与审阅记录。
- 所有 port 必须通过 L1-L4 质量门禁（合约、构建、视觉、交互）。

## 文档与审计

- `README.md` 和 `README.zh-CN.md` 面向用户，不应塞入过多 agent 操作细节。
- `AGENTS.md` 面向自动化协作者，应保留可执行命令、边界、验证策略和常见风险。
- `docs/` 用于记录复杂变更计划、port 生成审计、迁移说明和验证结果。
- `docs/benchmark-profiling.md` 用于说明 playground benchmark / profiling 的运行方式、React baseline 与 Vuact alias 对比、Node runner、trace 和结果字段；涉及性能对比或诊断时优先查阅。
- 复杂 port 文档应至少包含目标库、生成步骤、hints 调整、人工审阅点、L1-L4 结果和遗留风险。
- 文档变更同样需要 `pnpm check`，因为 oxfmt 会检查 Markdown 格式。
