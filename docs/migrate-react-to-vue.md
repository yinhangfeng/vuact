# 从 React 迁移到 Vue

> 面向已有 React 应用：不重写存量代码，先把运行时换成 Vue，再用 Vue 写新功能，最后把 React 清空。
>
> 适用范围：单体 SPA、可被一个根节点接管的应用。微前端形态见第 7 节，那条路的结论和本文不同。

## 0. 一句话路线

存量 React 代码先整体跑在 `vuact-dom` 上（业务代码零改动）→ 新功能直接用 Vue 写，通过 `v2r` 放进 React 树 → React 面积足够小后把根节点换成 Vue，剩余 React 用 `r2v` 包成 Vue 组件 → 清零、卸掉 React 依赖。

三个阶段的风险和收益完全不同，**不要跳步**：阶段 A 是换运行时，阶段 B 才是换技术栈，阶段 C 只是收尾。

## 1. 选迁移形态

| 形态 | 做什么 | 业务代码改动 | 主要风险 | 适用前提 |
| --- | --- | --- | --- | --- |
| A 整体换运行时 | 现有 React 应用整体挂到 `vuact-dom` 上 | 零改动，只改入口与构建配置 | 兼容边界一次性暴露，需要一轮全量回归 | 存量稳定、能接受一次集中验证 |
| B 新功能写 Vue | 应用仍在 vuact 上，新页面/组件用 Vue 写 | 新代码用 Vue，旧代码不动 | 长期双栈，容易停在半路 | 团队愿意逐步换技能栈 |
| C 收口到 Vue | 根节点换成 Vue，React 部分用 `r2v` 包裹 | 只剩桥接层 | 桥接层细节多、`slotsTransformConfig` 要逐个调 | React 面积已经很小 |

推荐路径 **A → B → C**。阶段 A 的价值是「一次性把运行时换掉，业务零改动」，让兼容性问题在最短时间内集中爆发；阶段 B 是价值最高也最长的一段；阶段 C 如果 React 面积还很大，成本会反超重写。

**判断能不能进阶段 C**：React 组件已经只剩边缘页面，且这些页面不需要再长功能。否则宁可在 B 停久一点。

**这套方案不适用的场景**（先排除，省得白做工）：

- **Next.js App Router / RSC**：vuact 不支持 RSC，Next 又强绑 React 的 Server Component 协议，换不掉运行时。Pages Router 理论上能试，但 Next 对 React 内部的依赖比普通 SPA 深，风险很高。
- **只能产 CJS 的老构建链**：vuact 只发 ESM。
- **依赖 React 内部实现的库**：自定义 reconciler、Fiber 调度、DevTools 集成这类，不在兼容目标内（见第 6 节）。

## 2. 前置条件

不满足这些就先别开始，否则后面每一个报错都会长得像 vuact 的 bug：

1. **Vue ≥ 3.5.13**，3.5 与 3.6 两条线都支持；全工程**只能有一份 Vue 实例**（monorepo、微前端、多个入口都要 dedupe）。
2. **现代打包器 + ESM**。vuact 只发 ESM，CJS 引 ESM 会直接炸。
3. 需要 React 语义的 `input` / `change` 事件时，走 `@vuact/runtime-dom` + `vuact/setup-renderer`（两步都要做，见 3.4）。
4. 需要 `flushSync` 等调度语义时，走 `vuact/setup-scheduler`，且必须在**任何业务代码之前** import。
5. **一份可对比的视觉基线**。没有基线就没有验收，后面所有「看起来一样」都是猜测。

## 3. 阶段 A：让存量应用跑在 Vue 运行时上

### 3.1 把 react / react-dom 别名到 vuact

```js
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue'; // 阶段 A 还不需要，阶段 B 开始写 .vue 时要加

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      'react/jsx-runtime': 'vuact/jsx-runtime',
      'react/jsx-dev-runtime': 'vuact/jsx-dev-runtime',
      react: 'vuact',
      'react-dom/client': 'vuact-dom/client',
      'react-dom/server': 'vuact-dom/server',
      'react-dom': 'vuact-dom',
    },
  },
  optimizeDeps: {
    // 必须排除：否则 Vite 会把 react 预打包成真实 React，
    // 表现为别名不生效、出现多份 vuact、或 CJS 引 ESM 报错
    exclude: ['react', 'react-dom'],
  },
});
```

用 pnpm overrides 替换依赖也可以，原理相同，见 README 的 “pnpm overrides” 一节。

### 3.2 入口不用改

`vuact-dom/client` 导出 `createRoot` / `hydrateRoot`，签名与 React 一致，所以：

```js
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

这段代码一行都不用动。**这是阶段 A 最大的价值**：改动全在配置层。

### 3.3 如果宿主已经是 Vue 应用

已经有一个 Vue app 在跑（比如 Vue 壳 + React 子应用），把它的 app context 传进去，React 子树就能继承宿主 app 的 provide 与全局配置：

```js
import { createApp } from 'vue';
import { createRoot } from 'vuact-dom/client';

const app = createApp(Shell);
app.mount('#app');

createRoot(document.getElementById('react-root'), {
  vAppContext: app._context,
}).render(<App />);
```

不传的话，所有 root 会共用一个内部的共享 app context（`vuact-dom` 自己维护），同样只有一份 Vue，但拿不到你宿主 app 里 provide 的东西。

注意 `app._context` 是 Vue 的带下划线内部字段，行为稳定但没有类型契约；升级 Vue 大版本时要回归一次这个用法。

### 3.4 按需打开两个扩展

- **React 语义事件**：`ElInput` 这类依赖 `change` 触发时机的行为需要渲染器扩展。

  ```json
  {
    "pnpm": {
      "overrides": {
        "@vue/runtime-dom": "npm:@vuact/runtime-dom@3.5.48-vuact.0"
      }
    }
  }
  ```

  ```js
  // 入口最前面
  import 'vuact/setup-renderer';
  ```

  `3.5.48-vuact.0` 是 `latest`，对应 Vue 3.5.48；Vue 3.6 线用 `beta`（当前 `3.6.0-rc.21-vuact.0`，跟 `beta` / `next` tag 走，不保证与 README 里的版本号同步），两条线不要混。

- **调度语义**：需要 `flushSync`、或者遇到 event 里同步读 DOM 的时序问题。

  ```js
  import 'vuact/setup-scheduler';
  ```

### 3.5 阶段 A 的验收（不要凭感觉）

按顺序做，缺一项都不算过：

1. **页面截图对比**：迁移前先存一份基线截图，迁移后逐页对比，像素级一致才算过。页面多的项目值得为这一步单独搭个脚本。
2. **关键链路 e2e**：登录、表单提交、列表分页、弹窗、路由跳转这几条至少各一条。
3. **console 干净**：React 的 dev warning 不应新增；新增的 warning 优先当成不兼容信号。
4. **性能 A/B**：同一台机器、同一份数据，看 median / p95 与首屏体积，不要只看均值。

这四项过了，才可以开始写 Vue 代码。否则后面分不清是「Vue 代码写错了」还是「运行时没接好」。

## 4. 阶段 B：新功能用 Vue 写，放进 React 树

这是整条路线里唯一能持续产生收益的阶段，也是最容易做歪的阶段。

### 4.1 v2r：Vue 组件变成 React 组件

```tsx
import { v2r } from 'vuact';
import Counter from './counter.vue';

const RCounter = v2r(Counter);

export default function Page() {
  return <RCounter defaultCount={1} className="counter" />;
}
```

`v2r` 本身只是打标记（`_$origin_vue_component`），真正的转换发生在渲染时：渲染器把 React element 转成**同一棵 vnode 树里的真 Vue vnode**（`packages/vuact/src/element-to-vnode.ts` 的 `vueComponentElementToVNode`）。

这一点决定了三件事，也是它比「挂一个独立 app root」的桥接方案强的地方：

- **provide / inject 原生通**：Vue 组件库的 `ConfigProvider`、表单上下文、z-index 计数都在同一条注入链上。
- **Teleport 正常**：Dialog / Dropdown 挂到 body 的行为是真 Vue 行为。
- **错误边界双向接通**：React class 的 `componentDidCatch` 绑到了 Vue 的 `errorCaptured`，反向也接了。但**未捕获错误的默认行为不一样**——React 会把整棵树卸载，Vue 是记录后继续渲染，所以关键区域两侧都布边界，不要依赖默认行为。

props 映射：`className` → `class`，`style` 自动转 Vue 风格（无单位数值补 `px`），其余原样透传。

### 4.2 事件与 v-model

Vue 的 emit 和 React 的 `onXxx` 命名天然对齐，直接传即可。`v-model` 要拆成两段：

```tsx
<RElInput
  modelValue={value}
  onUpdate:modelValue={(v: string) => setValue(v)}
/>
```

带冒号的属性名 JSX 能正常编译（会被转成字符串 key），但没有语法糖，表单多的项目会写得很啰嗦。**建议第一件事就是封一层薄 wrapper**，把 `modelValue` / `onUpdate:` / `slot:` 这些写法定型在内部，业务代码不直接接触。

### 4.3 插槽

- `children` → default slot，可以是节点，也可以是函数（拿 slot props）。
- 具名 slot 用 `slot:` 前缀属性，同样支持函数形式：

```tsx
<RSlots
  slot:title={({ count }) => <b>{count}</b>}
  slot:footer={<span>footer</span>}
>
  {({ count }) => <div>default {count}</div>}
</RSlots>
```

### 4.4 Vue 上下文

需要在 React 侧给 Vue 组件 provide：

```tsx
import { VueContextProvider } from 'vuact';

<VueContextProvider contextKey={counterKey} value={ctx}>
  <RCounter />
</VueContextProvider>
```

注意属性名是 `contextKey`（`InjectionKey` 或字符串），不是 `injectionKey`。

如果只是「组件库的全局配置」，直接把 `ConfigProvider` 这类 Vue 组件嵌在树里就行，不需要手动 provide——同树渲染下它天然生效。

### 4.5 拿 Vue 组件实例

需要调 Vue 组件实例方法时用 ref 桥接（`v2r` 的 ref 会映射到 Vue 组件实例），细节见 `skills/vuact/references/v2r-ref.md`。

### 4.6 路由与状态：双栈真正的硬骨头

渲染层由 vuact 解决了，但这两件事在双栈期间会互相打架，**动手前先定方案**：

- **路由只能有一个主人**。两种做法：
  1. 保留 react-router 作为唯一路由（早期推荐）：Vue 组件不 import vue-router，跳转和参数通过 props 或回调传入。
  2. 换成 vue-router 接管：React 区域用 `r2v` 包起来，路由信息从 props 注入，React 里原本 `useNavigate` 的地方换成注入的回调。

  两套 router 同时监听 history 一定会出问题（重复拦截 `popstate`、`basename` 打架），不要试。

- **状态只留一份 source of truth**。推荐放在 Vue 侧（Pinia），因为最终会落到 Vue；过渡期 React 组件通过 props 或 context 拿数据，**不要两边双写**。反过来（Redux 为主）也能做，只是收尾时要整体搬一次，成本提前算进去。

### 4.7 样式共存

Vue 组件库进来以后，两套 CSS 会同时在页面上：

- 类名前缀通常不冲突（`el-` / `ant-` / `Mui`），冲突的是 **reset、`box-sizing`、字体、`z-index` 基准**。
- 全局 reset 只保留一份，谁在最外层谁负责；组件库样式按需引入，不要全量 import。
- 弹层都挂 `body`，两套库的层级会正面竞争，验收时单独看这一项。

### 4.8 阶段 B 必须定的规则

双栈不会自己收敛，没有硬规则就一定停在 60% 的混合态，那时候两套成本永久化，比不迁移更贵。开跑前把这几条写进团队约定：

1. 新代码**只写 Vue**，旧 React 代码**冻结**（只修 bug，不加功能）。
2. 每季度报一次「React 组件数 / 总组件数」，做成可见指标。
3. 给混合态一个**退出日期**，不是「慢慢来」。
4. 桥接层自己封 wrapper，业务代码不裸写 `slot:` / `onUpdate:`。

## 5. 阶段 C：收口到 Vue

### 5.1 根节点换成 Vue

```js
import { createApp } from 'vue';
import Root from './Root.vue';

createApp(Root).mount('#app');
```

### 5.2 剩余 React 用 r2v 包起来

```ts
import { r2v } from 'vuact';
import LegacyPage from './LegacyPage';

export default r2v(LegacyPage, {
  slotsTransformConfig: {
    // Vue slot → React prop
    header: { elementProp: true }, // 传已渲染的 element
    renderRow: {}, // 传函数（render prop）
  },
});
```

`elementProp: true` 表示传「已经渲染好的 element」，不加则传函数（默认 default slot 是 `true`，具名 slot 是 `false`）。React 组件里大量 render prop 的（表格、树、虚拟列表）都在这一层逐个对。

还有两个选项在真实项目里会用到：`transformVNode`（React 组件内部要用 `React.Children` / `cloneElement` 处理节点时打开）、`unwrapSingle`（组件要求 children 是单个 ReactElement，比如 Dropdown 这类，Vue slot 默认返回数组）。

### 5.3 清零与收尾

1. 逐个删掉 `r2v` 包裹的区域。
2. 移除 vite 别名与 `optimizeDeps.exclude`。
3. 移除 `vuact/setup-scheduler`、`vuact/setup-renderer`、`@vuact/runtime-dom` override。
4. 卸掉 `vuact`、`vuact-dom`、`react`、`react-dom` 依赖。
5. 再跑一遍阶段 A 的四项验收——**用同一份基线对比**，这样能确认「换技术栈」没有引入新的视觉差异。

## 6. 兼容边界：先认这些差异

vuact 不追求与 React 逐字节等价。迁移前先把下面这些当成已知条件，别在验收阶段才发现：

- **并发渲染、中断/重放、精确的 commit/effect 时序**不等价。影响 `useInsertionEffect`、`getSnapshotBeforeUpdate`、Suspense、transitions、`flushSync`。
- **事件是 Vue/浏览器语义**，不是完整的 SyntheticEvent；事件委托和 `input`/`change` 的合成行为可能不同。
- **不支持 React 19 的 RSC**。
- 表单控件、hydration/流式 SSR、legacy context / string refs、部分 dev warning 覆盖仍不完整。
- 自定义 reconciler、persistent renderer、Fiber profiling、DevTools Fiber 集成不在兼容目标内。

排查代码级差异时，源码里搜 `TODO vuact0` ~ `TODO vuact3`（`vuact0` 影响最大）；通过率看 [React 18 上游测试报告](./react-18-upstream-test-report.md) 与 [React 19 上游测试报告](./react-19-upstream-test-report.md)。

有 SSR 需求时另外读 [水合诊断](./hydration-diagnostics.md)。

## 7. 微前端形态：不要用 vuact 做合并

如果现状是「qiankun / Module Federation 下，一部分子应用 Vue、一部分 React，想收口到单框架」，**vuact 不是合适工具**，原因是结构性的：

- 微前端的价值主张是**隔离**：独立部署、独立升级、故障不蔓延。vuact 的价值主张是**共享**：同一份 Vue、同一调度器、同一套响应式。两者哲学相反。
- 合并的工作量大头在**应用层**：路由归属、store 拆分、构建与部署、样式隔离、权限与埋点。vuact 只覆盖渲染层，这些一点忙帮不上。
- 它要求所有产物 dedupe 到同一份 Vue，等于把所有子应用的 Vue 版本钉死，而这恰好是微前端最不想要的。

微前端场景下的正确组合是：

1. **路由级切分**：新页面直接给 Vue（独立构建也可以），两套工具链不混。
2. **只有必须嵌在老页面内部**的 Vue 组件才用 vuact —— 这是它唯一不可替代的位置，微前端切不到路由边界以下。

## 8. 验收清单

可以直接抄进 PR 描述：

- [ ] 视觉：迁移前基线截图 vs 迁移后，逐页对比无差异
- [ ] 行为：关键链路 e2e 全绿（登录 / 表单 / 列表 / 弹窗 / 路由）
- [ ] 控制台：无新增 React dev warning
- [ ] 性能：median / p95 无明显回退，首屏体积有对比数据
- [ ] 实例：构建产物里只有一份 Vue（多入口 / 微前端必查）
- [ ] 事件：`input` / `change` 关键表单行为与迁移前一致
- [ ] 回滚：保留一份仍走 React 的构建产物，开关可切

## 9. 常见问题

| 症状 | 原因 | 处理 |
| --- | --- | --- |
| `Invalid hook call` | 真实 `react` 被引入（预打包 / external / 子依赖自带） | 查 `optimizeDeps.exclude`、alias 是否覆盖 jsx-runtime、栈里是否出现 `react/cjs/react.development.js` |
| `inject` 拿不到值 / 全局配置不生效 | 存在两份 Vue | 依赖 dedupe 到同一份 `vue`；monorepo 查 peer 范围 |
| 弹层被裁剪、层级错乱 | 容器有 `overflow` / `transform`，或 Teleport 目标不对 | 检查 Teleport 容器与 `z-index` 基准，别在弹层祖先上加 `transform` |
| 事件不触发 | Vue 组件没声明 `emits`，或 React 侧按原生事件语义写 | 组件侧补 `emits`；跨边界只依赖声明过的自定义事件 |
| 列表 key 警告 | `key` 没落到 Vue vnode 上 | 走 `key` prop（vuact 会转发到 vnode），不要塞进 props |
| CJS 引 ESM 报错 | 依赖是 CJS，被 external 了 | 让该依赖经过 Vite 解析（`ssr.noExternal` / `optimizeDeps.include`） |
| 单测里跑的是真 React | vitest / jest 没配同样的别名 | 测试配置的 `resolve.alias` 与构建保持一致，否则测出来的行为和线上不一致 |
| 样式突然错位 | 两套组件库的 reset / `box-sizing` 打架 | 全局 reset 只留一份，组件库样式按需引入 |

## 10. 回滚

阶段 A 的唯一开关就是别名：**保留一份没有改别名的构建产物**，出问题切回去即可，不需要回滚代码。

阶段 B 以后，回滚单位变成「功能」——每个新写的 Vue 页面都是独立的，出问题把它换回 React 页面，不影响其他部分。这也是这条路比一次性重写好的地方：**回滚粒度足够细**。

## 参考

- [README](../README.md) —— 安装、别名配置、`pnpm overrides` 方案
- [docs/vuact-port.md](./vuact-port.md) —— 把 React UI 库整体适配成 Vue 可用的包
- [skills/vuact/references](../skills/vuact/references) —— `r2v` / `v2r` 的 props、slots、context、ref、事件逐项用法
- [React 18 上游测试报告](./react-18-upstream-test-report.md) / [React 19 上游测试报告](./react-19-upstream-test-report.md)
- [Vue 响应式内部契约](./vue-reactivity-internals.md) —— 升级 Vue 前必读