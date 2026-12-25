# Vuact UI 适配包通用方案

> 把主流 React UI 库（antd / MUI / Arco / Semi …）通过 vuact 包装为 `@vuact/<name>` 系列 npm 包的端到端方案。
>
> 范围：定位、主仓目录划分、产物形态、官方公开导出面对齐、配置 schema、codegen、AI 编排（skill）、测试体系、CI/CD、Roadmap。

---

## 1. 定位与边界

### 1.1 适配包定位

每个 `@vuact/<lib>` 都是**纯运行时桥接包**：

- 自身不内置 React UI 库源码，只产出薄薄一层 `r2v(...)` 调用
- 目标库（`antd` 等）、`vuact`、`vuact-dom`、`vue` 均声明为 `peerDependencies`
- 永远不打包目标库源码进产物
- 产物 ESM-only、`sideEffects: false`、子路径导出与目标库一致

### 1.2 显式不做的事

- 不重写组件逻辑、不改视觉、不维护任何目标库的 fork
- 不做类型映射（vuact 的 `r2v` 已提供）
- 不做样式方案、不内置主题
- 不为目标库提供未在 React 端存在的能力

### 1.3 依赖关系总览

```
┌──────────────────────────────────────────────────┐
│  Vue 3 用户项目                                  │
│  ┌──────────────┐    ┌────────────────────┐     │
│  │  Vue SFC     │───▶│ @vuact/<lib>       │     │
│  └──────────────┘    └─────────┬──────────┘     │
│                                │                 │
│                  ┌─────────────▼────────────┐    │
│                  │ vuact / vuact-dom        │    │
│                  │ (alias: react/react-dom) │    │
│                  └─────────────┬────────────┘    │
│                                │                 │
│                  ┌─────────────▼────────────┐    │
│                  │ <target-lib>（用户安装） │    │
│                  └──────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

---

## 2. 主仓目录划分

### 2.1 vuact 主仓（已有，扩容）

```
vuact/
├── packages/
│   ├── vuact/                  # 核心运行时，r2v 在这里
│   ├── vuact-dom/              # DOM 渲染入口
│   └── @vuact/runtime-dom/     # Vue runtime-dom 适配
├── ports/
│   ├── ant-design/             # @vuact/ant-design
│   ├── material-ui/            # @vuact/material-ui
│   ├── arco-design/            # @vuact/arco-design
│   └── ...
├── port-tools/                 # ports 的生成与验收工具链
│   ├── scaffold/               # 初始化 ports/<lib>，内部持有 EJS template
│   ├── codegen/                # d.ts / exports / hints → wrapper / manifest / tests / stories
│   ├── test/                   # L1-L4 质量门禁 runner
│   └── shared/                 # scaffold / codegen / test 的共享工具
└── skills/
    ├── vuact/                  # 已有：接入 vuact 的 skill
    └── vuact-port/             # 【新增】把 React UI 库转成 @vuact/<lib> 的 skill
        ├── SKILL.md
        ├── prompts/            # AI 审阅规则手册、hints 编写规范
        └── scripts/            # 可选 workflow 编排脚本
```

要点：
- 不再新建独立 `vuact-ui` 仓库，UI 适配包统一放在当前 vuact 主仓的 `ports/` 工作区
- `packages/` 只放 vuact 核心运行时与基础包，`ports/` 只放 `@vuact/<lib>` 生态移植包
- `port-tools/` 是 port 工具链的唯一归属，负责生成和验收 `ports/` 下的适配包
- `port-tools/scaffold`、`port-tools/codegen`、`port-tools/test` 分别独立，根命令 `pnpm port:*` 保持稳定
- `skills/vuact-port` 只编排仓库已有命令和 AI 审阅规则，不复制模板、codegen 或测试逻辑
- 不存在 `@vuact/ui-core` 这一层

### 2.2 ports 工作区

只放适配包：

```
ports/
├── ant-design/                 # @vuact/ant-design
├── material-ui/                # @vuact/material-ui
├── arco-design/                # @vuact/arco-design
└── ...
```

跨适配包共享的 scaffold、codegen、测试 runner 放在主仓根目录 `port-tools/`；文档和 AI 编排规则仍分别放在 `docs/`、`skills/`。这些工具不下沉到 `ports/`，也不成为任何 `@vuact/<lib>` 的运行时依赖。

### 2.3 port-tools 工具链

`port-tools/` 是所有 port 工具的统一入口，`ports/` 是产物，`port-tools/` 是生成和验收产物的工具。

```
port-tools/
├── scaffold/
│   ├── src/index.js            # pnpm port:scaffold 入口
│   └── template/               # EJS 模板，只服务 scaffold
├── codegen/
│   └── src/index.js            # pnpm port:codegen 入口
├── test/
│   └── src/index.js            # pnpm port:test 入口，L1-L4 质量门禁
└── shared/
    └── ...                     # 路径、命名、manifest schema 等跨工具共享逻辑
```

边界：

- `scaffold` 只负责初始化 `ports/<lib>` 项目骨架和模板渲染，不扫描目标库语义。
- `codegen` 可重复执行，负责扫描目标库、合并 hints、生成 wrapper、re-export、manifest、tests 与 stories。
- `test` 负责 port 质量门禁 runner；具体组件测试仍生成在 `ports/<lib>/tests/**`。
- `shared` 只沉淀真实跨工具复用逻辑，不提前抽象私有实现。

根命令保持稳定：

```bash
pnpm port:scaffold -- --port ant-design --source antd
pnpm port:codegen -- --port ant-design
pnpm port:test l1 --port ports/ant-design
```

### 2.4 单个适配包的目录结构

```
ports/<lib>/
├── src/
│   ├── components/             # codegen 产物：每组件一文件
│   ├── reexports/              # codegen 产物：hooks / 常量 / 类型等非组件直通导出
│   ├── overrides/              # 手工/AI 覆盖（codegen 不动）
│   ├── imperative.ts           # 命令式 API re-export（message/Modal.confirm 等）
│   ├── hints.ts                # 组件桥接覆盖输入：只供 codegen 合并，不作为运行时集中配置
│   └── index.ts                # 总入口（codegen 自动聚合）
├── tests/
│   ├── generated/              # codegen/test generator 产物：全组件 L2 行为测试矩阵
│   └── visual/                 # L3：Storybook + Playwright 浏览器视觉/交互测试
├── stories/
│   ├── generated/              # story generator 产物：全组件 Storybook stories
│   └── manual/                 # 手工/AI 补充复杂组件 stories
├── .storybook/                 # Storybook Vue 3 + Vite 配置
├── .vuact-port/
│   ├── export-hints.ts         # 导出面扫描人工修正
│   ├── case-manifest.json      # 测试矩阵与 Storybook 共用的 case 清单
│   ├── review-cases.json       # 不安全推断或复杂组件审阅队列
│   ├── known-diffs.json        # 结构化 known-diff 清单
│   ├── export-manifest.json    # 官方公开导出面清单（不进 npm 产物）
│   └── meta.json               # 组件 codegen 旁路元数据（不进 npm 产物）
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── README.md
```

---

## 3. 产物与 API 约定

### 3.1 产物形态

| 项 | 决策 |
|---|---|
| 模块格式 | ESM-only |
| 子路径导出 | 与目标库官方公开导出面完全一致 |
| 类型 | 完全由 `r2v` 推导，适配包不维护额外类型定义 |
| Side effects | JS 产物默认可 tree-shake；如样式或初始化入口存在副作用，必须显式声明 |
| 依赖 | 目标库 / `vuact` / `vuact-dom` / `vue` 全部 `peerDependencies` |

### 3.1.1 官方公开导出面

`@vuact/<lib>` 的公开导出面必须与目标库的**官方公开导出面**完全一致。

基准优先级：

1. 以目标库 `package.json.exports` 为主
2. 以目标库官方文档为辅
3. 若目标库没有 `exports` 字段，退化为读取 `types`、`module`、`main`、`files`、顶层 `.d.ts`，并结合官方文档 hints

覆盖范围：

- 主入口导出
- 官方公开的子路径导出
- 组件、子组件、命令式 API、hooks、常量、类型导出
- 目标库存在的默认导出与命名空间导出

不覆盖范围：

- 未被官方公开承诺的内部路径
- 历史遗留但官方不再推荐的 deep import
- 构建产物内部文件路径

任一官方公开导出缺失都视为发布阻塞问题；若确实不能支持，必须显式标记为 `unsupported-temporary` 或 `unsupported-by-design`，并写明原因。

适配包不内置目标库样式，用户仍按目标库官方方式引入样式、reset、字体或图标资源。

### 3.2 命名约定

| 项 | 约定 |
|---|---|
| 包名 | `@vuact/<lib-kebab>`（`@vuact/ant-design`、`@vuact/material-ui`） |
| 组件名 | 与目标库**保持同名**，不加前缀 |
| 子路径 | 与目标库官方公开子路径一致 |
| 事件 | 默认去 `on` 前缀小写（`onChange` → `change`） |
| v-model | codegen 根据组件 props 自动推断；不安全场景由 `src/hints.ts` 覆盖 |
| 子组件 | 既单独导出（`FormItem`），也挂在父组件上（`Form.Item`），二者**同一实例** |

### 3.3 用户使用形态

```ts
// 按需导入
import { Button, DatePicker, Form } from '@vuact/ant-design';

// 子组件两条路径同一实例
import { Form, FormItem } from '@vuact/ant-design';
// <Form.Item /> 与 <FormItem /> 等价

// 命令式 API
import { message, Modal, notification } from '@vuact/ant-design';

// Provider
import { ConfigProvider } from '@vuact/ant-design';
```

```vue
<script setup>
import { ref } from 'vue';
import { Select } from '@vuact/ant-design';

const value = ref('low');
const options = [
  { label: 'Low', value: 'low' },
  { label: 'High', value: 'high' },
];
</script>

<template>
  <Select v-model="value" :options="options">
    <template #suffixIcon><MyIcon /></template>
    <template #optionRender="o">{{ o.label }} ({{ o.value }})</template>
  </Select>
</template>
```

### 3.4 命令式 API 透传

`message.success()` / `Modal.confirm()` / `notification.open()` 这类 API 不是组件，由目标库自己挂载到 `document.body`。因为 vuact 已把 `react`/`react-dom` 替换为 vuact 自身，目标库内部的 `ReactDOM.render` 走的就是 vuact 渲染器，**适配包直接 re-export 即可**：

```ts
// src/imperative.ts
export { message, notification, Modal } from 'antd';
```

如果某些场景需要 Vue 端 `ConfigProvider` 上下文透到命令式 API（脱离组件树挂载拿不到 Provider），由各适配包按需要在 overrides 里再封一层，core 不参与。

---

## 4. 配置 schema 与 codegen

### 4.1 schema 的本质

适配包的"配置"**不是一个独立运行时对象**，而是 codegen 在内存里临时构造、然后**直接 emit 成 r2v 调用源码**的中间表示。落到磁盘上的就是普通的 TS 源码。

- schema 类型 ≈ `R2VOptions & { 极少数 codegen 元数据 }`
- 元数据（`source`、`needsManualReview`、`docUrl` 等）**不进 npm 产物**，落到 `.vuact-port/meta.json` 旁路文件供 AI/reviewer 使用
- 运行时不解析 schema，只执行 r2v
- `src/hints.ts` 只是 codegen 的手动覆盖输入，不应被生成的组件 wrapper 作为运行时配置表 import
- `ComponentSpec` 只描述组件桥接，不描述 hooks、常量、类型、命令式 API 等非组件导出
- 官方公开导出面对齐由独立的 `ExportManifest` 负责，不塞进组件 schema

### 4.2 schema 字段

```ts
import type { R2VOptions } from 'vuact';

interface ComponentSpec extends R2VOptions {
  // 流水线元数据（不进运行时产物）
  source: { module: string; export: string };
  meta?: {
    docUrl?: string;
    experimental?: boolean;
    needsManualReview?: boolean;
    unsupported?: boolean;
  };
  // 子组件命名空间，由 codegen 在 emit 阶段拼装
  subComponents?: Record<string, ComponentSpec | string>;
}
```

`R2VOptions` 已包含的字段（直接复用，不重新命名）：

- `slotsTransformConfig`：ReactNode prop / render prop → Vue slot
- `vuePropsTransformConfig`：Vue props → React props 的通用映射配置，适用于普通 prop rename、event prop rename，以及 `v-model` 一类特殊场景
- ref / forwardRef 相关（vuact 已支持，无需扩展）
- 事件命名映射

建议的最小形态：

```ts
interface R2VOptions {
  slotsTransformConfig?: Record<string, SlotTransformConfig>;
  vuePropsTransformConfig?: Record<
    string,
    string | { prop: string; transform?: (vuePropValue: any) => any }
  >;
}
```

约定：

- key 永远表示 **Vue 侧 prop 名**
- value 中的 `prop` 或简写 string 永远表示 **React 侧 prop 名**
- `transform` 的语义固定为 `vuePropValue => reactPropValue`
- event prop 不做特殊结构，和普通 prop 一样处理；例如 `onUpdate:modelValue` → `onChange`

示例：

```ts
vuePropsTransformConfig: {
  modelValue: 'value',
  'onUpdate:modelValue': 'onChange',
  open: 'open',
  'onUpdate:open': 'onOpenChange',
}
```

### 4.3 ExportManifest

`ExportManifest` 是导出面对齐的唯一真相来源，由导出扫描器生成，人工通过 `.vuact-port/export-hints.ts` 修正。

它不进入运行时产物，不进 npm 包，但必须进 git，供 codegen、review 与 L4 校验复用。

```ts
interface ExportManifest {
  sourcePackage: string;
  sourceVersion: string;
  entries: Array<{
    sourcePath: string;
    targetPath: string;
    kind: 'component' | 'reexport' | 'mixed' | 'asset' | 'unsupported';
    exports: Array<{
      name: string;
      type: 'value' | 'type' | 'default' | 'namespace';
      handling: 'r2v' | 'reexport' | 'override' | 'ignore';
      unsupported?: {
        kind: 'temporary' | 'by-design';
        reason: string;
        issue?: string;
        since: string;
      };
      reason?: string;
    }>;
  }>;
}
```

生成与校验规则：

- codegen 前扫描目标库 `package.json.exports`，生成初始 `ExportManifest`
- codegen 中按 `kind` / `handling` 决定生成组件包装、直通转发或人工审阅标记
- codegen 后用 `ExportManifest` 校验 `src/index.ts`、子路径入口、`package.json.exports` 是否完整
- L4 复用同一份 `ExportManifest` 作为发布阻塞校验
- 任何忽略项都必须显式写明原因，不能静默缺失

### 4.4 导出分层

适配包的导出分为两类：

- 组件导出：React 组件、子组件，走 `r2v`；最终 `R2VOptions` 内联到 `src/components/*.ts`
- 直通导出：hooks、常量、工具函数、类型、命令式 API，走 re-export

`schema` 只服务组件桥接；非组件导出由 `ExportManifest` 和 `src/reexports/` 处理。`src/hints.ts` 只参与 codegen 合并，不是运行时导出分层的一部分。

### 4.5 package.json.exports 生成策略

`package.json.exports` 由 codegen 自动生成或更新，不手写维护大段 exports。

生成规则：

- 以 `ExportManifest.entries` 为输入，为每个官方公开入口生成适配包自己的 `exports` 项
- 主入口指向 `src/index.ts` 对应的构建产物
- 子路径入口指向 codegen 生成的子路径入口文件
- 类型入口与 JS 入口成对生成
- asset 类入口按 `ExportManifest` 分类处理：可直通则生成直通入口，不支持则必须标记 unsupported

维护规则：

- 人工只维护 `.vuact-port/export-hints.ts`，不直接手写大段 `package.json.exports`
- 如果必须手动调整单个 exports 项，必须能从 `export-hints.ts` 或 `ExportManifest` 追溯原因
- codegen 更新 exports 后，必须保证 `package.json` diff 可 review

L4 四方一致性校验：

- 重新扫描目标库官方公开导出面
- 对比 `.vuact-port/export-manifest.json`
- 对比 `ports/<lib>/package.json.exports`
- 对比 `src/index.ts` 与子路径入口文件

四者任一缺失、冲突或无法解释的额外导出，都必须失败。

### 4.6 子组件命名空间处理

每个子组件**先 r2v 单独包装一次**，得到普通 Vue 组件；父组件包装完成后用 `Object.assign` 挂上去。两条访问路径（`Form.Item` 与 `FormItem`）指向**同一个** Vue 组件实例。

```ts
// codegen 产物：src/components/Form.ts
import { Form as RForm } from 'antd';
import { r2v } from 'vuact';

// 子组件单独包装、单独导出
export const FormItem = r2v(RForm.Item, { /* spec */ });
export const FormList = r2v(RForm.List, { /* spec */ });
export const FormProvider = r2v(RForm.Provider, { /* spec */ });

// 父组件包装 + 挂载子组件
const RawForm = r2v(RForm, { /* spec */ });
export const Form = Object.assign(RawForm, {
  Item: FormItem,
  List: FormList,
  Provider: FormProvider,
});
```

`index.ts` 中 codegen 自动聚合：

```ts
export { Form, FormItem, FormList, FormProvider } from './components/Form';
```

### 4.7 codegen 流程

```
┌─────────────────────────────────────────────────┐
│  codegen 工作流                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  ① 扫描目标库 package.json.exports              │
│        ↓                                        │
│  ② 结合 export-hints.ts 生成 ExportManifest     │
│        ↓                                        │
│  ③ 解析目标库的 d.ts（ts-morph / TS API）        │
│        ↓                                        │
│  ④ 收集导出并分类：组件 / 直通 / mixed / asset  │
│        ↓                                        │
│  ⑤ 对组件推断 spec                              │
│     - ReactNode prop → slot                     │
│     - (...args) => ReactNode → scoped slot      │
│     - on[A-Z]\w+ → event                        │
│     - {value, onChange} → 推断 `modelValue` /   │
│       `onUpdate:modelValue` 到 React props 映射 │
│     - 命名空间挂载 → subComponents              │
│        ↓                                        │
│  ⑥ 合并 hints.ts（人工覆盖优先，只作为输入）     │
│        ↓                                        │
│  ⑦ emit 组件包装（内联最终配置）+ re-export     │
│        ↓                                        │
│  ⑧ 生成或更新 package.json.exports              │
│        ↓                                        │
│  ⑨ 旁路输出 meta.json / export-manifest.json    │
│        ↓                                        │
│  ⑩ 校验官方公开导出面是否完整                   │
│                                                 │
└─────────────────────────────────────────────────┘
```

CLI 形态：

```bash
pnpm port:codegen -- \
  --source antd \
  --hints ports/ant-design/src/hints.ts \
  --export-hints ports/ant-design/.vuact-port/export-hints.ts \
  --out ports/ant-design/src
```

### 4.8 hints.ts 编写规范

`src/hints.ts` 是组件 codegen 的**显式覆盖输入**，只描述自动推断无法安全判断或需要人工修正的组件桥接规则，由 AI / 人工维护。

关键约束：

- `src/hints.ts` 不进入最终运行时依赖链。
- 生成的 `src/components/*.ts` 不应 `import hints from '../hints'`。
- codegen 必须先推断组件 spec，再合并 `src/hints.ts`，最后把合并后的 `R2VOptions` 直接内联到对应组件文件。
- `hints.ts` 中未出现的字段保留自动推断结果；出现的字段以 `hints.ts` 为准。

```ts
import { defineHints } from '../../../port-tools/codegen/dsl';

export default defineHints({
  Modal: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
    },
    slotsTransformConfig: { footer: { elementProp: true } },
  },
  Form: {
    // 复杂组件完全手写
  },
});
```

生成结果示例：

```ts
// src/components/input.ts
import { r2v } from 'vuact';
import { Input as ReactInput } from 'antd';

export const Input = r2v(ReactInput, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
```

无特殊配置的组件应生成最小 wrapper：

```ts
// src/components/alert.ts
import { r2v } from 'vuact';
import { Alert as ReactAlert } from 'antd';

export const Alert = r2v(ReactAlert);
```

codegen 在合并阶段：**hints 优先级 > 自动推断**，但 hints 里没出现的字段保留自动推断结果。

### 4.9 组件配置自动推断规则

codegen 必须从目标库 `.d.ts` 读取组件 props，并为常见受控组件模式自动生成 `vuePropsTransformConfig`。AI 审阅阶段需要复核这些推断，不应把所有配置都留给人工填写。

首批默认推断规则：

| React props 模式 | Vue 侧配置 | 说明 |
|---|---|---|
| `value` + `onChange` | `modelValue` + `onUpdate:modelValue` | Input、Select 等常见值受控组件 |
| `checked` + `onChange` | `checked` + `onUpdate:checked` | Checkbox、Switch 等布尔受控组件 |
| `open` + `onOpenChange` | `open` + `onUpdate:open` | Dropdown、Modal、Drawer 等开关状态 |
| `visible` + `onVisibleChange` | `visible` + `onUpdate:visible` | 兼容旧版或部分生态库命名 |
| `activeKey` + `onChange` | `activeKey` + `onUpdate:activeKey` | Tabs、Collapse 等 key 状态 |
| `current` + `onChange` | `current` + `onUpdate:current` | Pagination、Steps 等索引状态 |
| `fileList` + `onChange` | `fileList` + `onUpdate:fileList` 或 `manual-review` | Upload 等文件列表组件；多参数或复合对象回调不得静默生成简单映射 |

不安全推断规则：

- 如果回调参数不是单一值，必须标记 `needsManualReview`。
- 如果 `onChange` 事件返回复合对象，例如 antd `Upload` 的 `{ file, fileList, event }`，不能直接推断为简单 `v-model`。
- 如果组件同时存在多个候选受控 prop，codegen 可以生成多个命名 model，但必须在 `.vuact-port/meta.json` 记录推断来源，供 AI/reviewer 复核。

`meta.json` 应记录每个组件配置来源：

- `inferred`：由 `.d.ts` 自动推断。
- `manual`：来自 `src/hints.ts` 覆盖。
- `mixed`：同时来自 `.d.ts` 自动推断和 `src/hints.ts` 覆盖。
- `manual-review`：存在不安全推断或复杂组件语义，需要 AI/人工确认。

`src/hints.ts` 不允许处理导出路径、`package.json.exports` 或非组件导出分类。

### 4.10 export-hints.ts 编写规范

`.vuact-port/export-hints.ts` 是导出扫描的人工修正输入，只描述导出面规则：

- 忽略官方不承诺的内部路径
- 修正自动分类错误
- 标记 `asset` / `unsupported`
- 为忽略项或 unsupported 项写明原因

它不能静默删除官方公开导出；任何忽略都必须能在 review 中解释。

### 4.11 codegen 产物提交策略

- `src/components/**` 的 codegen 产物**进 git**，可审计、可 PR review
- `src/reexports/**` 的 codegen 产物**进 git**，用于审计非组件直通导出
- `.vuact-port/meta.json` 进 git，不进 npm 产物
- `meta.json` 的 `filePath` 一律**相对端口目录**（如 `src/components/affix.ts`），禁止写入本机绝对路径：文件进 git 后要在 worktree、其他 checkout、其他机器上都可校验，绝对路径会让 L1 把全部 wrapper 判成「陈旧」
- `.vuact-port/export-manifest.json` 进 git，不进 npm 产物
- `.vuact-port/export-hints.ts` 是手写文件，进 git
- `hints.ts` 是手写文件，进 git
- `src/overrides/**` 是手写文件，覆盖优先级最高

---

## 5. vuact-port skill：AI 编排转换流程

### 5.1 定位

`vuact-port` 是 vuact 主仓 `skills/` 下的一个 skill，安装后让 AI 编辑器可以**用一条命令**端到端完成"加一个新适配包"。

它的默认终点是生成可 review 的本地变更、L1-L4 测试结果、Storybook 与覆盖率报告；不自动提 MR/PR，不自动发布。

### 5.1.1 scaffold 模板

`port:scaffold` 使用 `port-tools/scaffold/template/` 中的 EJS 模板生成 `ports/<lib>` 项目。模板是 port 项目结构的唯一来源，普通文件直接复制，`.ejs` 文件会渲染 `portName`、`packageName`、`sourcePackage`、`sourcePackageVar` 等变量。

模板按当前官方文档推荐配置生成 Storybook Vue 3 + Vite、Vitest + jsdom + Vue Test Utils、Playwright，并使用实现时可安装的最新工具依赖。新 scaffold 不创建 `playground`，Storybook 是唯一可视化验收入口。

### 5.2 端到端工作流

`vuact-port` skill 默认直接调用仓库一等命令，不维护私有 workflow 脚本。新 port 的标准入口是：

```bash
pnpm port:scaffold -- --port ant-design --source antd
pnpm port:codegen -- --port ant-design
```

已有 port 可以按层级单独验证：

```bash
pnpm port:test l1 --port ports/ant-design
pnpm --dir ports/ant-design test:l2
pnpm --dir ports/ant-design test:l3
pnpm port:test l4 --port ports/ant-design
pnpm -F @vuact/ant-design test
```

AI 语义审阅不能由脚本替代。codegen 初稿生成后，修复仍应由 AI 审阅后进入 `src/hints.ts`、`src/overrides/**`、`.vuact-port/export-hints.ts`、known-diffs 或 README，再通过二次 codegen 固化。

```
用户：把 antd 接入 `ports/` 工作区

│
├─ Step 1  脚手架
│   exec: pnpm port:scaffold -- --port ant-design --source antd
│         在 ports/ant-design/ 下创建终态项目骨架
│         （package.json、Vite、vitest、playwright、Storybook、tests、stories、.vuact-port 元数据）
│         scaffold 会在模板渲染后执行 pnpm install，同步 lockfile 与本地依赖
│
├─ Step 2  codegen
│   exec: pnpm port:codegen -- --port ant-design
│   产出：组件 spec + wrapper、直通 re-export、ExportManifest，标好 needsManualReview
│
├─ Step 3  AI 审阅（skill 的核心价值）
│   AI 读取：codegen 产物 + meta.json + export-manifest.json + case-manifest.json
│          + review-cases.json + known-diffs.json + hints.ts + 目标库官方文档
│   按规则做：
│   ① 修正 needsManualReview 的组件
│   ② 在 overrides/ 写人工版本（如 antd Form 的特殊处理）
│   ③ 更新 hints.ts 让下次 codegen 一致
│   ④ 更新 export-hints.ts 让导出面对齐可复现
│   ⑤ 写 known-diffs 与 README：兼容版本、未支持组件、已知差异
│
├─ Step 4  二次 codegen
│   exec: pnpm port:codegen -- --port ant-design
│   目的：确保 wrappers、re-export、tests/generated、stories/generated 与最终输入一致
│
├─ Step 5  生成全组件测试矩阵
│   AI/codegen 基于 case-manifest 生成 tests/generated/**
│   所有组件至少有 smoke case；可推断组件补 v-model/event/slot 行为测试
│
├─ Step 6  生成全组件 Storybook
│   AI/codegen 基于同一份 case-manifest 生成 stories/generated/**
│   复杂组件进入 stories/manual/** 或 review-cases，并写明原因
│
└─ Step 7  跑 L1-L4 + 修
    exec: pnpm -F @vuact/ant-design test
    失败时回 Step 3 循环；测试结果、coverage report、review-cases、known-diffs 和 Storybook 即为 review 材料
```

### 5.3 SKILL.md 内容骨架

| 部分 | 内容 |
|---|---|
| **触发条件** | "把 X 包装成 vuact 适配包"、"为 `ports/` 工作区加一个新库 X" |
| **环境契约** | 当前 cwd 是 vuact 主仓根；适配包位于 `ports/<lib>`；vuact 可通过 workspace 或 npm 使用 |
| **执行入口** | 直接使用 `pnpm port:scaffold`、`pnpm port:codegen -- --port <lib>`、`pnpm port:test` 和包级测试命令；Step 3 语义审阅由 AI 完成，Step 4 必须二次 codegen |
| **AI 审阅规则手册** | 详细 checklist：见 5.4 |
| **hints.ts / export-hints.ts 编写规范** | 示例 + 注释 |
| **质量门禁** | L1-L4 必须过或有合法 known-diff；Storybook 必须能构建；README 必须含三件套 |
| **失败兜底** | 哪些组件可标记 `unsupported` 跳过，避免钻牛角尖 |

### 5.4 AI 审阅规则手册（Step 3 关键）

- 看到 `meta.needsManualReview` → 打开目标库官方文档对应组件页 → 核对 props/events/slots
- 看到 prop 名是 `render*` / `*Render` 但类型不是函数 → 可能是 codegen 推断错，重查
- 看到组件是 `forwardRef` 包过的 → 检查 ref 暴露是否完整（vuact 已自动透传，主要确认 `useImperativeHandle` 行为）
- 看到目标库文档里有 "Imperative" / "static method" 字样 → 在 `imperative.ts` 里 re-export
- 看到组件有 `useForm` 类 hook → 在 README 标注用法，不在 wrapper 里硬桥
- 任何含 Context / Provider 的组件 → 检查是否需要在 ConfigProvider 透传
- 任何官方公开导出缺失 → 优先补齐；确实不能支持时按 `unsupported-temporary` / `unsupported-by-design` 标记，并同步 README

### 5.5 vuact-port 与测试的反馈环

```
Step 3 AI 写 overrides / 修 spec
   │
   ▼
Step 4 二次 codegen
   │
   ▼
Step 7 跑测试
   │
   ├─ L1 失败 → 改 spec/overrides → 回 Step 3
   ├─ L4 失败 → 补漏的官方公开导出或修 export-hints → 回 Step 3
   ├─ L2 失败 → 修复或标 known-diff，写进 README
   └─ L3 失败 → 修复或标 known-diff，写进 README
```

`L1`、`L4` 必须修复；`L2`、`L3` 允许标记为 `known-diff-temporary` 或 `known-diff-by-design` 后通过。

---

## 6. 测试体系

### 6.1 四层结构

```
┌────────────────────────────────────────┐
│ L1  静态契约层                         │ ← Node 静态扫描
├────────────────────────────────────────┤
│ L2  jsdom 行为层（所有组件测试矩阵）    │ ← Vitest + jsdom + Vue Test Utils
├────────────────────────────────────────┤
│ L3  Storybook/浏览器视觉层             │ ← Storybook + Playwright
├────────────────────────────────────────┤
│ L4  发布完整性层                       │ ← 静态发布门禁
└────────────────────────────────────────┘
```

### 6.2 L1 包装契约测试

**目标**：验证生成物结构正确：wrapper、re-export、package exports、内联 `R2VOptions`、不运行时读取 `src/hints.ts`。不验证视觉/业务。

**工具**：`port-tools/test`。MVP 先做静态 wrapper 契约校验，后续可扩展为 Vitest + `@vue/test-utils` 的 jsdom 运行时契约测试。

**生成方式**：`pnpm port:test l1 --port ports/<lib>` 读 `.vuact-port/meta.json`，按以下矩阵**在内存中**展开测试用例（不落盘成上千个文件）：

| 维度 | 用例 |
|---|---|
| props 透传 | 任意 prop 能传到 React 端、能渲染出 DOM |
| events | 每个声明的 event 触发后 Vue 端能收到 emit，参数一致 |
| v-model | 双向更新不丢失 |
| slots | ReactNode prop 通过 slot 传入能渲染 |
| scoped slot | render prop 类型 slot 参数能传到 slot scope |
| ref | `ref` 能拿到 React 实例，调用方法不抛 |
| sub-components | `Form.Item` 与 `import { FormItem }` 是同一实例 |

### 6.3 L2 行为对齐测试

**目标**：Vue 端写法 == React 端写法，行为输出一致。

**工具**：Vitest + jsdom + `@vue/test-utils`。

**范围**：所有组件必须进入 `tests/generated` 测试矩阵，至少有 smoke case；可安全推断的组件补 `v-model`、event、slot、子组件挂载测试；无法安全推断的组件进入 `.vuact-port/review-cases.json`。

```ts
// tests/generated/select.model.spec.ts
const cases = [
  { props: { options: [...], defaultValue: 'a' }, action: () => clickOption('b') },
];

cases.forEach((c) => {
  it('react vs vue', async () => {
    const reactSnapshot = await renderReact(c);
    const vueSnapshot = await renderVue(c);
    expect(normalize(vueSnapshot)).toEqual(normalize(reactSnapshot));
  });
});
```

**实现策略**：same-codebase 对照（同一段测试代码跑两边），自动化程度高。

L2 失败必须修复或标记 `known-diff`。临时差异阻塞 GA，设计接受的差异必须写明原因和用户影响。

### 6.4 L3 视觉回归

**目标**：真实浏览器渲染 Storybook stories，捕捉组件展示、交互和视觉偏差。

**工具**：Storybook + Playwright。

```
stories/
├── generated/<comp>.stories.tsx # 全组件自动生成 stories
└── manual/<comp>.stories.tsx    # 复杂组件人工/AI 补充 stories

tests/visual/
└── storybook-visual.spec.ts    # 打开 Storybook，执行浏览器交互/视觉检查
```

- 控制变量：关动画、固定时间、固定 viewport
- diff 阈值：1–3% 像素差
- 所有组件必须有 Storybook story，至少一个 smoke story
- Storybook 是可视化验收入口，不再使用 playground
- 自建 Playwright；如后续接入 Chromatic 等 SaaS，需要单独设计

L3 失败必须修复或标记 `known-diff`。视觉差异如果来自目标库样式引入姿势，优先补文档；如果来自 vuact 渲染差异，必须进入 issue 跟踪。

### 6.5 L4 覆盖率/完整性扫描

**目标**：静态检查"有没有漏官方公开导出、漏组件、漏 prop"。

**工具**：纯 Node 脚本，不依赖测试框架。

MVP 命令：

```bash
pnpm port:test l4 --port ports/<lib>
pnpm port:test check --port ports/<lib>
```

| 检查 | 报错条件 |
|---|---|
| 导出完整性 | 目标库官方公开导出面是否都在适配包 export |
| package exports | 目标库公开导出面、`ExportManifest`、适配包 `package.json.exports`、入口文件是否四方一致 |
| 子组件完整性 | 命名空间挂载是否齐全 |
| Spec 覆盖度 | 每个组件所有 props 要么被声明（slot/event/model），要么被识别为普通透传 prop |
| 命令式 API | 静态方法都被 re-export |
| 已知未支持清单 | unsupported 项必须有类型、原因、版本与 README 说明（逐条写出入口或通配符覆盖；入口随上游版本变化时，允许 README 说明「deep import 不支持」并指向 `.vuact-port/meta.json`） |
| 已知差异清单 | known-diff 项必须有类型、影响、原因、版本与 README 说明 |

输出 `.vuact-port/coverage-report.md`，供 review 与 CI 阶段查看 diff。

### 6.6 unsupported 分级

`unsupported` 只用于处理目标库官方公开导出中的缺口，分为两类：

| 类型 | 语义 | 发布规则 |
|---|---|---|
| `unsupported-temporary` | 临时未支持，属于待修缺口 | 允许 beta / experimental 发布，阻塞 GA |
| `unsupported-by-design` | 设计上不支持，属于明确边界 | 不阻塞发布，但必须文档化 |

约束：

- `unsupported-temporary` 必须关联 issue、TODO 或 roadmap 项
- `unsupported-by-design` 必须写明设计原因
- 任意 unsupported 项都必须同步到 README 的兼容性边界章节（逐条入口、或用 package exports 通配符覆盖整族；入口随上游版本变化时，README 说明「deep import 不支持」并指向 `.vuact-port/meta.json` 即可，具体清单以该 codegen 产物为准）
- 官方公开导出缺失且没有 unsupported 说明时，L4 必须失败
- `unsupported-temporary` 出现在 GA 发布时，L4 必须失败

### 6.7 known-diff 分级

`known-diff` 只用于处理导出存在、但 Vue/Vuact 侧行为与 React 原版存在已知差异的情况，分为两类：

| 类型 | 语义 | 发布规则 |
|---|---|---|
| `known-diff-temporary` | 临时行为或视觉差异，属于待修缺口 | 允许 beta / experimental 发布，阻塞 GA |
| `known-diff-by-design` | 设计接受的行为或视觉差异，属于明确边界 | 不阻塞发布，但必须文档化 |

建议结构：

```ts
type KnownDiffKind = 'temporary' | 'by-design';

interface KnownDiff {
  kind: KnownDiffKind;
  scope: 'behavior' | 'visual' | 'typing' | 'runtime';
  reason: string;
  impact: string;
  issue?: string;
  since: string;
}
```

约束：

- `known-diff-temporary` 必须关联 issue、TODO 或 roadmap 项
- `known-diff-by-design` 必须写明设计原因和用户影响
- 任意 known-diff 项都必须同步到 README 的兼容性边界章节
- L2 / L3 失败且没有 known-diff 说明时，L4 必须失败
- `known-diff-temporary` 出现在 GA 发布时，L4 必须失败

### 6.8 跨适配包共享的测试基建

```
port-tools/test/
├── src/index.js          # CLI：l1 / l4 / check
├── src/l1.js             # L1：吃 meta.json → 跑 wrapper 契约校验
├── src/l4.js             # L4：静态扫描公开导出、unsupported、known-diff
└── src/utils.js          # workspace/package/路径辅助函数
```

每个适配包的 `package.json`：

```json
{
  "scripts": {
    "test": "pnpm test:l1 && pnpm test:l2 && pnpm test:l3 && pnpm test:l4",
    "test:l1": "node ../../port-tools/test/src/index.js l1 --port .",
    "test:l2": "vitest --run --config vitest.config.ts",
    "test:l3": "pnpm storybook:build && playwright test --config playwright.config.ts",
    "test:l4": "node ../../port-tools/test/src/index.js l4 --port .",
    "storybook": "storybook dev -p <本包独占端口>",
    "storybook:build": "storybook build --output-dir storybook-static"
  }
}
```

L3（Playwright）的 preview 服务有三条硬约束，`playwright.config.ts` 通过
`port-tools/test/src/preview-server.mjs` 统一落地：

- **测静态构建产物**：`test:l3` 先 `storybook:build`，再由 `port-tools/test/src/static-server.mjs`
  把 `storybook-static` 起成静态站点。不要用 `storybook dev` 当被测对象 ——
  那样构建产物从来没被加载过，dev 与 build 的差异也测不出来。
- **禁止复用已有服务**（`reuseExistingServer: false`）：本地复用会静默连上
  「别的 port 的 storybook」或「上一轮遗留的孤儿 dev server」，一旦对方中途退出，
  整批用例以 `net::ERR_CONNECTION_REFUSED` 集体失败，失败信息完全不指向真因。
  端口被占用时应直接报错并换端口，而不是复用。
- **端口独占**：不同 port 不要共用同一个端口（历史上 antd/mui/fixture 都是 6006），
  端口可用 `VUACT_L3_PORT` 覆盖。`storybook dev` 的端口同样每包独占。

GitHub Pages 把 Storybook 发布在嵌套 base（`/<repo>/antd/`、`/<repo>/mui/`），
每个 port 需保留一条 `tests/visual/storybook-pages-base.spec.ts`：用
`static-server.mjs --base /<repo>/<port>/` 起第二个服务，断言故事能加载、
且构建产物里的资源引用保持相对路径（绝对路径在嵌套 base 下会整站 404）。

### 6.9 CI 执行策略

| 触发 | 跑哪些层 | 时间预算 |
|---|---|---|
| PR 改了某适配包代码 | 该包 L1 + L4 | 5 分钟 |
| PR 改了 spec / overrides | 该包 L1 + L2 + L4 | 15 分钟 |
| 合并到 main | 全部包 L1 + L2 + L4 | 30 分钟 |
| 每日定时 | 全部包 L1–L4 | 1 小时 |
| 发版前 | 全部包全量 + 兼容矩阵 | 不限 |

注：「发版前」一行指**人工在本地**跑全量（`pnpm test:ports` + 兼容矩阵）。自动化发布
流水线（`release.yaml` / `release-ports.yaml`）只跑 `pnpm check` + 目标包 `build`，
**不含 L3** —— 这是已定决策，理由见 §7.4「发布门禁：明确不含 L3」。

### 6.10 兼容矩阵（每日定时）

```
Node:    18, 20
Vue:     3.5.x, 3.6.x（如有）
vuact:   latest, prerelease
target:  目标库最近 3 个 minor 版本
```

### 6.11 第一版分级落地

| 必做 | 选做 | 不做 |
|---|---|---|
| EJS scaffold 模板 | 组件语义推断生成器 | 性能基准 |
| L1/L4 基础门禁 | L2 全组件测试矩阵 |  |
| Storybook 全组件 stories | L3 Playwright 视觉验收 |  |
| 兼容矩阵 |  |  |

---

## 7. 版本与发布

### 7.1 版本号策略

`@vuact/<lib>` 命名约束 `{target-major}.{minor}.{patch}`：

- `target-major` 跟随目标库主版本
- `minor` / `patch` 由适配包自身节奏决定

`peerDependencies` 严格声明，不锁死 minor：

```json
{
  "peerDependencies": {
    "vue": "^3.5.0",
    "vuact": "^0.x",
    "vuact-dom": "^0.x",
    "antd": "^5.0.0"
  }
}
```

### 7.2 升级流程

- 目标库 minor 升级 → 跑回归 → 发 patch
- 目标库 major 升级 → 拉新分支 → 主版本号跟随目标库
- vuact 升级 → 看是否有 r2v API 变化 → 视情况发新版

### 7.3 工程化选型

| 项 | 选型 |
|---|---|
| 包管理 | pnpm workspace |
| 构建 | Vite library build（ESM only，d.ts emit） |
| 版本/发布 | changesets + npm provenance |
| Lint/格式 | 复用 vuact 主仓的 ESLint + oxfmt |
| CI | GitHub Actions |
| 文档站 | VitePress |

---

### 7.4 Port 发布（独立流水线）

port 的版本与 core **解耦**：core 用 `v*` tag、port 用独立 tag 前缀，`@vuact/antd` / `@vuact/mui`
可以按自己的节奏前进，不必等 core 发版。

#### tag 命名空间

| tag | 触发 | 发布的包 | workflow |
|---|---|---|---|
| `v0.3.0-alpha.0` | core 发版 | `vuact`、`vuact-dom` | `release.yaml` |
| `antd-v0.1.0-alpha.0` | antd port 发版 | `@vuact/antd` | `release-ports.yaml` |
| `mui-v0.1.0-alpha.0` | mui port 发版 | `@vuact/mui` | `release-ports.yaml` |
| `ports-v0.1.0-alpha.0` | 两个 port 同版本一起发 | `@vuact/antd` + `@vuact/mui` | `release-ports.yaml` |

dist-tag 推导两边一致：`*-alpha.*`→`alpha`、`*-beta.*`→`beta`、`*-rc.*`→`rc`、
其它预发布→`next`、正式版→`latest`。

#### 两个 workflow 的分工

- `release.yaml`：只服务 core 两包，校验「两包版本必须等于 tag」后逐包调用
  `scripts/release/publish-package.mjs`。
- `release-ports.yaml`：只服务 port，`resolve` job 从 `GITHUB_REF_NAME` 判前缀决定发布
  哪些目录，`publish` job 跑 `pnpm check` + 构建 + 逐包调用同一份脚本。
- 发布动作本身只有一份实现：`scripts/release/publish-package.mjs`（private / 占位版本 /
  dist-tag 校验 → `pnpm pack` 出真实 tarball 并在**产物层面**校验 exports 与入口 d.ts 的
  re-export → `pnpm publish <tarball>`，发布的就是校验过的那个产物）。`workspace:` 展开与
  `publishConfig` 入口字段改写由 pnpm 原生完成，脚本不再自己改 manifest。

#### `workflow_dispatch` 只用于重试

`release-ports.yaml` 有 `workflow_dispatch`，但它**只用于「同版本重试」**：dispatch 没有
不可变 SHA，provenance 会指向触发时的分支 HEAD，事后无法证明发布的产物对应哪个 commit。
常规发版一律走 tag（tag 指向的 commit 不可变，provenance 才有意义）。同理 `publish` 的
checkout 用的是 `ref: github.sha` 而不是 `ref_name`。

#### 本地发版 5 步

```bash
# 1. bump 目标包版本（只改该 port 的 package.json，不动 core）
node -e "const f='ports/antd/package.json',m=require('./'+f);m.version='0.1.0-alpha.0';require('fs').writeFileSync(f,JSON.stringify(m,null,2)+'\n')"

# 2. 本地体检：peer 范围 + 发布形态（publint/attw）+ 全量门禁
node scripts/check-port-peer-ranges.mjs
node scripts/check-package-types.mjs
pnpm check

# 3. 构建并预览打包内容（不发包）
pnpm --filter ./ports/antd build
node scripts/release/publish-package.mjs ports/antd --version 0.1.0-alpha.0 --dist-tag alpha --dry-run

# 4. 推分支（tag 必须指向远端已有的 commit）
git push

# 5. 打 tag 并推送（会触发 release-ports.yaml）
git tag antd-v0.1.0-alpha.0 && git push origin refs/tags/antd-v0.1.0-alpha.0
```

也可以用 `node scripts/release.js --package antd 0.1.0-alpha.0`：它会 bump 版本、跑检查、
commit、**先推分支再打 tag**（顺序由脚本保证，因为 tag 指向未推送的 commit 会让 CI
checkout 失败）。

#### 首发版本号：不能复用 `0.0.0-stage` / `0.0.1-alpha.0`

npm 上 `@vuact/antd` / `@vuact/mui` 已经被占位包占了 **`0.0.0-stage`** 和
**`0.0.1-alpha.0`** 两个版本号。已发布的版本号不可覆盖，所以：

- 真实首发必须用**比 `0.0.1-alpha.0` 更大**的版本，建议 **`0.1.0-alpha.0`**；
- **不要**为了「干净」把版本改成 `0.0.1-alpha.0` 重试 —— 发布脚本会先 `pnpm view`
  命中已存在版本、打印 `already published; skipping.` 后退出 0，看起来「成功」但
  实际什么都没发，packument 里仍是占位包；
- 仓库里的 `version: "0.0.0"` 是**占位值**，`publish-package.mjs` 会 fail-closed 拦住
  （只有 `--dry-run --allow-placeholder-version` 才放行预览）。

#### 类型产物只有一份实现（portable dts）

`ports/antd` 与 `ports/mui` 都走 `port-tools/shared/src/portable-dts.ts` 的
`createPortableDtsPlugin`：不靠 `tsc` 推断组件类型，而是从 codegen 的 `r2v(...)` wrapper
**直接生成** `declare const X: ToVuactDefineComponentWithOptions<typeof ReactX, …>`
（等价于给导出补了显式类型标注）。两个后果：

- `TS2883`（「inferred type cannot be named without a reference to …」）不可能再出现 ——
  它只在推断+声明产出时发生；
- 生成的 `.d.ts` 里相对说明符会**自动补 `.js`**（`type: module` 下 node16/ESM 解析不做
  扩展名补全，也不会做目录 index 解析）。`src` 与 `dist` 目录结构镜像，所以重写只是
  把 `'./components/box'` 变成 `'./components/box.js'`；解析不到源文件时直接抛错。

这道契约由 `node scripts/check-package-types.mjs` 守（`publint` + `attw --pack` 四种
解析模式 + dist 污染检查），挂在 `pnpm test:ports` 上；**不在发布门禁里**（发布门禁只有
`pnpm check` + 目标包 `build`）。

#### npm 侧需要人工配置的前置项

`release-ports.yaml` 走 OIDC Trusted Publishing，仓库不需要 `NPM_TOKEN`。但必须在 npm
为 `@vuact/antd`、`@vuact/mui` **分别**配置：

- Provider: GitHub Actions
- Organization or user: `yinhangfeng`
- Repository: `vuact`
- Workflow filename: `release-ports.yaml`（**不是** `release.yaml`）
- Environment: `Release`

#### `NPM_TOKEN` 必须不存在（出现即为配置漂移）

`Publish` 步只有一条分支判断：

```bash
if [ -n "${NODE_AUTH_TOKEN:-}" ]; then echo "auth: NPM_TOKEN"; … > ~/.npmrc
else echo "auth: OIDC trusted publishing"; fi
```

`NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}` 在**仓库 / `Release` environment / 组织**
三层都没有同名 secret 时解析为空字符串，于是走 `auth: OIDC trusted publishing`
（真正的 Trusted Publishing）；只要任一层配了这个 secret，就会打印 `auth: NPM_TOKEN`
并写 `~/.npmrc` 用 token 认证 —— **此时 OIDC 实际没生效**（provenance 仍能签出来，
所以从「发布成功」看不出来，只能看这一行日志）。

**因此：若某次发布日志出现 `auth: NPM_TOKEN`，说明有人又加回了 secret，应视为配置漂移**
（见 `.github/workflows/release-ports.yaml` 头注释的同一约定）。排查顺序：

```bash
gh secret list --env Release   # environment 级
gh secret list                 # repo 级
gh variable list               # 防止被改成 variable（variable 不会被 secrets.* 解析，但要排除）
```

三处都为空时 `secrets.NPM_TOKEN` 才真的解析不到（2026-12-24 核对：三处均为空）。
`environment: Release` 没有 required reviewers，所以不存在「卡在等待批准」的中间态。

#### 硬约束：peer 范围必须是真实发布过的 core 版本

port 的 `peerDependencies.vuact` / `vuact-dom` 写 `workspace:^`，发布时由脚本展开成
`^<core 当前版本>`。因此：

- **发布 port 前，core 的对应版本必须已经发布到 npm**，否则消费者的 peer 解析会指向
  一个不存在的版本；
- 这条由 `scripts/check-port-peer-ranges.mjs` 在 `pnpm check` 与 `pnpm test:ports` 里守
  （把 range 展开后用 `semver.satisfies` 校验本地 core 版本）。

#### 发布门禁：明确不含 L3（Playwright）

**决策（已定）：L3 不进发布门禁。**

发布流水线的门禁只有两步：

1. `pnpm check` = `oxfmt --check` + 根 `typecheck` + `typecheck:ports` +
   `check-port-peer-ranges` + `test:tools` + `test:ports:l2`；
2. 目标包 `build`：core 是 `pnpm build`，port 是 `pnpm --filter ./ports/<p> build`。

`release.yaml` 与 `release-ports.yaml` 的 job 里**都没有**、也不应加 Playwright /
`pnpm test:ports` / `storybook:build` 步骤（`release-ports.yaml` 的 `Check` 步骤上方有
同样的注释）。

理由：

- L3 依赖 Storybook 静态构建（两 port 合计约 12 分钟、产物 32M + 75M），会把发布链路从
  分钟级拉到 20 分钟级；
- L3 对 iframe 加载和多 worker 时序敏感（`sb-show-errordisplay` 偶发，见 L2 fixme 清理
  记录），失败域大、可重试性差。发布链路要的是「失败域小、可重放」，偶发失败导致的
  「重试到绿」反而会掩盖真实问题；
- `pnpm check` 已经覆盖类型、peer 范围、工具单测与 port L2，功能性回归的主力防线在合并前。

L3 由本地 / 合并前的 `pnpm test:ports`（三 port 全量 Playwright）覆盖，**不阻断发版**。

例外条款：若后续出现「发布后才发现的功能性回归」，再讨论把**目标 port 的 L3 子集**
（该 port 的 `tests/visual` + component-e2e）加回该 port 的发布 job，而不是把全量 L3
塞进发布链。

> 未决（待拍板，本文档暂不结论）：`latest` 发布是否额外要求
> `.vuact-port/e2e-known-issues.json` 为空（即真实交互缺陷清零）。当前 alpha/beta/rc
> 不受此约束。

---

## 8. 文档与 DX

### 8.1 文档站结构（VitePress）

```
/components/<comp>       ← 复刻目标库文档结构
  ├─ 概览（Vue 版用法）
  ├─ Props/Events/Slots 表（codegen 旁路产出）
  ├─ Storybook 示例链接或嵌入
  └─ 跳转目标库官方文档链接
/guide/getting-started   ← Vite alias / pnpm overrides 两种接入方式
/guide/migration         ← 从 ant-design-vue / element-plus 迁移
/guide/troubleshooting   ← 常见踩坑（optimizeDeps / CJS-ESM / SSR 不支持等）
```

### 8.2 接入方式（用户视角）

```bash
# 通过 vuact skill 一键接入 vuact 本身
npx skills add yinhangfeng/vuact

# 安装适配包与目标库
pnpm add antd vuact vuact-dom @vuact/ant-design
```

`vite.config.ts` 配置参考 vuact 主仓 README。

### 8.3 错误诊断 FAQ 必备项

1. `optimizeDeps` 没排除 react 导致的双实例
2. CJS 目标库子包（如 `antd/locale/zh_CN`）的 ESM 导入坑
3. 引用目标库 reset 样式的姿势
4. SSR 不支持的明确声明
5. Form/Table ref API 的使用方式

---

## 9. 贡献者协议（新建适配包必须满足）

| 必须项 | 说明 |
|---|---|
| 依赖 | 目标库、`vuact`、`vuact-dom`、`vue` 必须 peer；不引入额外运行时依赖 |
| 产物 | ESM-only、JS 产物默认可 tree-shake；有副作用的样式或初始化入口必须显式声明 |
| 导出 | 与目标库官方公开导出面完全一致，L4 校验阻塞发布 |
| 命名 | 遵守 §3.2 |
| 测试 | 至少通过 L1 + L4；L2/L3 至少有 1–2 个 PoC |
| 文档 | 至少标注：兼容版本、unsupported、known-diff |
| CI | 跑 vuact 主仓提供的 ports workflow 模板 |

---

## 10. Roadmap

| 阶段 | 仓库 | 目标 | 验收 |
|---|---|---|---|
| **C0** | vuact | 定稿 schema / hints DSL，写 RFC 文档 | 一份 schema + 一个手写示例 |
| **C1** | vuact | codegen MVP（解析 d.ts → emit r2v 调用） | 一个 mini React 库验收 |
| **C2** | vuact | `vuact-port` skill MVP：scaffold + codegen + AI 规则手册 | 端到端跑通一个简单 React 库 |
| **C3** | vuact | 新增 `ports/` 工作区 + tooling + 文档站基线 | 主仓可开发、测试、构建适配包 |
| **C4** | vuact | 用 skill 接 antd 作为旗舰适配包 | `@vuact/ant-design` Beta 上线 |
| **C5** | vuact | 横向扩 MUI / Arco / Semi | 至少 3 个适配包 GA |

---

## 11. 风险清单

| 风险 | 应对 |
|---|---|
| vuact 主项目仍在 alpha，桥接底座不稳 | 适配包紧跟 vuact，问题在主项目修，不在适配层打补丁 |
| 目标库内部 API 变动（私有 hook、context） | codegen 只依赖公开 d.ts；CI 矩阵兜底 |
| codegen 推断错误（slot / event / v-model 判断错） | hints + overrides 兜底；AI 审阅规则手册主修 |
| 包名占用与品牌问题 | npm 注册 `@vuact` scope；README 显著标注「非官方桥接」 |
| 维护工作量爆炸 | codegen + skill + AI 自动化；新库走「贡献者主导 + 模板化」 |
| Form/Table 等复杂组件桥接质量 | 标 experimental，文档明确边界，必要时手工 overrides |
| SSR / Nuxt 支持 | 第一版明确不支持，写进 troubleshooting |
| AI 审阅误判 | L1-L4 强制门禁；known-diff 必须文档化并由人工 review |

---

## 12. 已经定下的关键决策

1. **纯运行时桥接**，不内置目标库源码
2. **不要 `@vuact/ui-core`**：codegen 作为 vuact 主仓的离线工具，适配包产物只 `import` `vuact`
3. **适配包放在主仓 `ports/` 工作区**，不新建独立 `vuact-ui` 仓库，不混入核心 `packages/`
4. **官方公开导出面完全一致**：以目标库 `package.json.exports` 为主，官方文档为辅
5. **组件与非组件导出分层**：组件走 `r2v`，hooks / 常量 / 类型 / 命令式 API 走 re-export
6. **schema 继承自 `R2VOptions`**，只描述组件桥接；运行时不解析 schema，codegen 直接 emit 成 r2v 调用源码
7. **ExportManifest 是导出面对齐的唯一真相来源**，`.vuact-port/export-manifest.json` 进 git，不进 npm 产物
8. **package.json.exports 由 codegen 生成或更新**，人工维护 `export-hints.ts`，L4 校验四方一致
9. **hints 拆分**：`src/hints.ts` 管组件桥接，`.vuact-port/export-hints.ts` 管导出面扫描修正
10. **流水线元数据**（`source` / `meta`）走旁路文件 `.vuact-port/meta.json`，不进 npm 产物
11. **子组件**：每个先单独 `r2v` 包装、单独导出，再 `Object.assign` 挂父组件，两条路径同一实例
12. **forwardRef** 完全交给 vuact 已有能力，**不做白/黑名单**
13. **`port-tools/` 放在 vuact 主仓根目录**，`scaffold` / `codegen` / `test` / `shared` 是 port 工具链的唯一归属
14. **skill 不自动提 MR/PR**，默认产出可 review 的本地变更、L1-L4 测试结果、coverage report 与 Storybook
15. **unsupported 分两类**：`unsupported-temporary` 阻塞 GA，`unsupported-by-design` 不阻塞但必须文档化
16. **known-diff 分两类**：`known-diff-temporary` 阻塞 GA，`known-diff-by-design` 不阻塞但必须文档化
17. **scaffold** 使用 `port-tools/scaffold/template/` 的 EJS 模板，不发独立 npm 包
18. **新 port 不生成 playground**，Storybook 是唯一组件可视化验收入口
19. **首发只做 antd**，跑通后再横向铺
20. **测试四层**：L1 静态契约、L2 jsdom 行为、L3 Storybook/浏览器视觉、L4 发布完整性
21. **ref 对象不追求 `Object.freeze` 后仍可写**：`createVueCompatRef` 的 `current` 是实例 own 数据属性（5ns/个；访问器实现 738ns/个），冻结后写 `.value`/`.current` 抛 `TypeError`。要兼容只能把状态搬进闭包/WeakMap 或逐实例 `defineProperty`，等于退回复核前的热路径；而 React 自己的 `{ current }` 冻结后写 `current` 在严格模式下同样抛错，故现状视为 by-design（`packages/vuact/src/ref-object.ts` ≈:131 有注释，`ref-object.test.ts` 有钉住的用例）
22. **水合 mismatch 诊断默认只在 dev 开启**：生产关掉抓快照/打标记/diff 三件重活；用 `VUACT_HYDRATION_DIAGNOSTICS=1`（或浏览器全局 `__VUACT_HYDRATION_DIAGNOSTICS__`）显式开启，`VUACT_DISABLE_HYDRATION_DIAGNOSTICS=1` 强制关闭且优先级最高。关闭时仍保留 Vue 的 `Hydration completed but contains mismatches.` 泛化告警（`render.ts` ≈:670–684），保证不静默。详见 `docs/hydration-diagnostics.md`

---

## 13. 当前实现状态与后续 antd 边界

当前主线已经不再停留在 MVP，`P0 + P1 + P2` 的最小闭环已在仓内落地：

- `ExportManifest` 已升级到 `schemaVersion: 2`，支持条件导出、公开通配展开、来源追踪、hinted-only entry 与 fallback entry
- 非组件导出生成已覆盖 `type-only`、`default`、`namespace`、`alias`、`imperative`，并修正了嵌套子路径入口生成
- `.vuact-port/case-manifest.json`、`.vuact-port/review-cases.json`、`.vuact-port/story-coverage.json` 已纳入 codegen 输出
- `tests/generated/**` 与 `stories/generated/**` 已由同一份 case manifest 驱动生成，复杂组件进入 review case 与 review story
- `port-tools/` 已成为 port 工具链统一归属：`scaffold` 持有模板，`codegen` 负责重复生成，`test` 负责质量门禁，`shared` 预留跨工具公共逻辑
- `port-tools/test` 的 L4 已支持 `beta` / `ga` 模式、coverage report、额外 exports 检测与 README/known-diff/unsupported 完整性校验
- `ports/fixture-react-ui` 与 `ports/ant-design` 已实跑 codegen、L2、L3 与 L4 基线验证

在这个基线上，`@vuact/ant-design` 后续不再需要补 P1/P2 的基础设施，而是进入 Beta 收敛与 GA 准备阶段。剩余工作应聚焦在以下边界：

- 针对 `Form`、`Table`、`Select`、`DatePicker`、`Upload`、`Modal`、`Message` 等高复杂度组件补充 `src/hints.ts`、`src/overrides/**` 与 review case
- 明确 antd 样式入口、reset、icon、locale、theme token 与 CSS-in-JS 相关 side effects 策略
- 把 `unsupported-temporary` 与 `known-diff-temporary` 继续收敛为真实修复项、`by-design` 边界，或明确 GA 阻塞项
- 提升 generated tests / stories 的语义深度，让 L2/L3 不只验证 smoke，还能覆盖更关键的 model、event、slot 与命令式交互
- 将 L3 的 `beta` / `ga` 阻塞策略正式纳入统一执行入口，而不只依赖各 port 自己的 `test:l3` 脚本
- 持续补强 README、coverage report 与 issue/TODO 追踪，保证 Beta 用户可感知边界、GA 发布可审计
