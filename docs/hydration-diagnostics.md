# 水合（hydration）mismatch 诊断

`vuact-dom` 在 SSR/SSG 水合时可以输出**结构化**的 mismatch 报告：哪些节点在服务端
和客户端不一致、期望值/实际值分别是什么、对应哪个组件。这份诊断**默认只在开发
环境开启**，生产默认关闭。本文说明它为什么默认关闭、怎么在需要时打开、以及关闭
时还能看到什么。

- 实现：`packages/vuact-dom/src/hydration-diagnostics.ts`
- 开关判定：`isHydrationDiagnosticsEnabled()`（同文件，≈:2195）
- 水合入口的闸门：`packages/vuact-dom/src/render.ts` 中 `hydrateDiagnosticsEnabled`（≈:608）
- 测试：`packages/vuact-dom/src/__tests__/` 下的 hydration diagnostics 相关用例

## 1. 为什么生产默认关闭

诊断在客户端做三件重活，且都发生在水合这条最敏感的路径上：

1. 水合开始前 `querySelectorAll('*')` 抓一份完整 DOM 快照；
2. 逐个元素打 `_$vuact` 标记，用于把客户端节点和服务端快照对上；
3. 水合结束后做全树 diff 并组装报告。

这是本包水合过程中**最贵**的部分，而它只对开发/排障有价值，所以判定为
dev-time 设施。关掉时这些步骤整体跳过（闸门是同一个布尔值：抓快照、标记、
报告必须一起关，否则会读到不完整的索引）。

## 2. 如何开启

判定顺序（先命中先返回）：

| 优先级 | 开关 | 效果 |
|---|---|---|
| 1（最高） | `VUACT_DISABLE_HYDRATION_DIAGNOSTICS=1` | **强制关闭**，压过下面所有开关 |
| 2 | `globalThis.__VUACT_HYDRATION_DIAGNOSTICS__ = true` | 强制开启，不依赖 `process`（给没有 `process` shim 的浏览器包用） |
| 3 | `VUACT_HYDRATION_DIAGNOSTICS=1` | 强制开启，走 `process.env` |
| 4（默认） | `process.env.NODE_ENV === 'development'` | 开发环境开启；运行时没有 `process` 时视为关闭 |

常用场景：

```bash
# 生产 staging 想拿到可恢复错误的详细信息（Node 侧）
VUACT_HYDRATION_DIAGNOSTICS=1 node server.mjs

# 浏览器里临时排查：在应用入口最前面加一行
globalThis.__VUACT_HYDRATION_DIAGNOSTICS__ = true;

# 确认「问题不是诊断本身引入的」：临时全关
VUACT_DISABLE_HYDRATION_DIAGNOSTICS=1 pnpm dev
```

> 注意：开关必须在**水合之前**生效。`render()` 内部只在入口判一次
> （`render.ts` ≈:608），水合中途改 flag 不会生效。

## 3. 关闭时还能看到什么

生产默认关闭，不等于水合问题完全静默。`render.ts` 拦截了 Vue 的泛化告警：

```
Hydration completed but contains mismatches.
```

- **诊断开启**时：这条被拦掉，改由结构化报告（`reportHydrationMismatches`）接管，
  避免同一次 mismatch 打两条日志；
- **诊断关闭**时：这条泛化告警**保留并原样输出**（`render.ts` ≈:670–684），
  所以生产/staging 至少还能知道「这次水合有 mismatch」，只是没有细节。

需要强调的边界：这条泛化告警本身来自 **Vue 的 dev 构建**。如果发布的是 Vue 的
production 构建，Vue 侧不会再打任何 warn —— 此时唯一的可观测手段就是显式打开
`VUACT_HYDRATION_DIAGNOSTICS=1`。排查生产环境的水合问题请按这个顺序：

1. 用 dev/SSR 构建或 staging 打开 `VUACT_HYDRATION_DIAGNOSTICS=1` 复现，拿到结构化报告；
2. 用报告里的选择器/组件信息定位到具体传参；
3. 修完后再用 `VUACT_DISABLE_HYDRATION_DIAGNOSTICS=1` 对比一次，确认不是诊断路径引入的差异。

## 4. 相关：`suppressHydrationWarning`

React 风格的 `suppressHydrationWarning` 会让**该节点**从结构化报告里被排除
（`hydration-diagnostics.ts` ≈:498–501、≈:698，含文本节点内容/数量差异的抑制
分支 ≈:893–901）。它是给「服务端/客户端本来就可以不同」的内容用的（时间戳、
随机 id），不要拿它当灭火器——那会让真实的不一致永久不出现在报告里。

注意它只作用于**诊断报告**：Vue 自己的泛化告警是全局打的、看不到这个属性，
所以「有 mismatch 但被 suppress」的场景下仍可能出现第 3 节那条
`Hydration completed but contains mismatches.`。