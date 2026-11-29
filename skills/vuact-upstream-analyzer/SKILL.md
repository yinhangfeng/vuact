---
name: vuact-upstream-analyzer
description: 为 Vuact port 分析 source package 的原始仓库并生成 `.vuact-port/upstream-index.md`。当新建 port 后需要沉淀上游组件证据，或补齐 `stories/manual`、`tests/component`、`tests/component-e2e` 前发现 upstream index 缺失、过期、证据不足时必须使用。本 skill 会先同步 `.vuact-port/upstream/`，再由 AI 阅读源码、测试、demo、docs 和文档站结构，产出组件级 evidence index；不要用脚本化 analyze 替代。
---

# vuact-upstream-analyzer

## 触发条件

当任务涉及以下场景时使用本 skill：

- 新建 `ports/<lib>` 后，需要为 source repository 生成首版上游证据索引。
- `vuact-port-tests` 补真实 stories、component tests 或 component-e2e tests 前，发现 `ports/<lib>/.vuact-port/upstream-index.md` 不存在。
- 已有 upstream index 的 revision 与当前 `.vuact-port/upstream/` 不一致。
- 某些组件在现有 index 中标记为 low confidence、证据不足或需要人工研究。

## 核心原则

- 本 skill 只做上游证据分析和索引沉淀，不直接生成 `stories/manual/**`、`tests/component/**` 或 `tests/component-e2e/**`。
- clone、fetch、pull 等机械同步由 `port-tools/` 负责；组件语义、demo/test/docs 对应关系由 AI 判断。
- 不虚构路径。无法确认时标记 `Evidence confidence: low`，并写明后续需要人工研究的原因。
- `ports/<lib>/.vuact-port/upstream/` 是本地缓存，必须保持 gitignored；`ports/<lib>/.vuact-port/upstream-index.md` 是可提交审阅产物。
- 索引以 `.vuact-port/case-manifest.json` 或 `.vuact-port/meta.json` 的组件列表为覆盖源，不只按上游仓库目录猜测组件。

## 固定流程

1. 确认 port 根目录：

   - 用户给出 `ports/<lib>` 时直接使用。
   - 用户只给出 `<lib>` 时映射到 `ports/<lib>`。
   - 如果目录不存在，暂停并说明缺少 port。

2. 读取 Vuact port 元数据：

   - `ports/<lib>/.vuact-port/config.json`：确认 `sourcePackage`、`sourceRepository` 和 `upstream.path`。
   - `ports/<lib>/.vuact-port/meta.json`：确认组件列表和 wrapper 元数据。
   - `ports/<lib>/.vuact-port/case-manifest.json`：确认组件 case、model/event/slot/namespace 信息。
   - `ports/<lib>/.vuact-port/review-cases.json` 与 `known-diffs.json`：确认需要重点查证的组件和兼容差异。

3. 先同步 upstream：

   ```bash
   pnpm port:upstream sync --port <lib>
   ```

   只有 sync 成功后才读取 `.vuact-port/upstream/`。记录命令输出中的 upstream revision，用于 index 文档。

4. 识别上游仓库结构：

   - 读取 `.vuact-port/upstream/package.json`、README、docs 配置和站点配置。
   - 查找组件源码根，例如 `components/`、`src/components/`、`packages/*/src/`。
   - 查找测试根，例如 `__tests__/`、`tests/`、`*.test.*`、`*.spec.*`。
   - 查找 demo 根，例如 `demo/`、`demos/`、`examples/`、`stories/`、`docs/examples/`。
   - 查找 docs 根，例如 `docs/`、`site/`、`website/`、`*.md`、`*.mdx`。
   - 识别文档站框架和组件命名规则，例如 dumi、Storybook、VitePress、Next.js docs。

5. 建立组件级索引：

   - 对 `.vuact-port/case-manifest.json` 中每个组件建立条目。
   - 优先匹配精确组件名、文件夹名、导出名和类型名。
   - 对 namespace 子组件记录在主组件的 `Related components` 中。
   - 对 provider、theme、locale、portal、motion、上传、日期和浏览器 API 依赖写入风险备注。
   - 将可复用证据转成建议：manual story、component test、component-e2e 或 composition case。

6. 写入 `ports/<lib>/.vuact-port/upstream-index.md`：

   - 使用下方模板。
   - 保留已有人工备注时，优先增量更新对应组件条目，不无故删除人工信息。
   - 如果无法完成全量分析，仍写入已完成部分，并在 Coverage Summary 中列出 blocked 组件。

## `upstream-index.md` 模板

```markdown
# Upstream Evidence Index

- Port: @vuact/<lib>
- Source package: <source-package>
- Source repository: <git-url>
- Upstream path: ports/<lib>/.vuact-port/upstream
- Upstream revision: <commit-sha>
- Generated at: <YYYY-MM-DD HH:mm:ss>
- Analyzer: vuact-upstream-analyzer

## Repository Map

- Component source roots:
- Test roots:
- Demo roots:
- Docs roots:
- Website/storybook roots:
- Build/doc framework:
- Naming conventions:

## Component Index

### <ComponentName>

- Vuact manifest entry:
- Upstream source:
- Upstream tests:
- Upstream demos:
- Upstream docs:
- Related components:
- Required provider/context:
- Required props:
- Interaction model:
- Suggested manual story:
- Suggested component test:
- Suggested component-e2e:
- Evidence confidence: high | medium | low
- Notes:

## Coverage Summary

- Components total:
- Components with source evidence:
- Components with demo evidence:
- Components with test evidence:
- Components with docs evidence:
- Components needing manual research:
- Blocked components:
```

## 证据置信度

- `high`：源码、demo/docs 与测试至少两类证据互相印证，且能明确映射到 Vuact manifest 组件。
- `medium`：只有源码 + demo/docs，或测试命名间接匹配，但组件语义基本明确。
- `low`：只找到源码或只找到模糊引用，缺少可直接转成测试材料的示例。

## 与其他 skill 的交接

- `vuact-port`：创建 port 后调用本 skill 生成首版 `upstream-index.md`，再继续 codegen、审阅与 L1-L4。
- `vuact-port-tests`：补真实测试前优先读取本 skill 产物；证据缺失、过期或低置信度时先回到本 skill 刷新索引。
- `vuact-port` 和 `vuact-port-tests` 不应复制本 skill 的索引模板和分析步骤，只引用本 skill。
