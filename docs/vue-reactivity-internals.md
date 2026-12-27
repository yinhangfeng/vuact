# Vue 响应式内部契约

vuact 把 React 组件的渲染函数放进一个自己 `new` 的 `ReactiveEffect` 里执行（`packages/vuact/src/react-to-vue.ts`），用 Vue 的响应式系统驱动 React 重渲染。这条链路依赖 Vue 没有从公共入口导出的四个内部点：

- `ReactiveEffect` 的调度钩子与 `flags` 位
- `ComponentInternalInstance.effect`（Vue 用它挂组件自己的渲染 effect）
- 组件 effect 的执行时机（`ReactiveEffect.prototype.run` + `effect.fn`，见[组件 effect 的接管](#组件-effect-的接管enablesyncupdated)）
- `VNode.ref` 的形状（`i` / `r` 字段）

Vue 3.6 重写了 effect 的调度管线，钩子从 `scheduler` 换成了 `notify`。本文记录两个版本的差异、vuact 为什么两个钩子都装、以及升级 Vue 时必须复查什么。

## 调度管线差异

源码位置：`packages/reactivity/src/effect.ts`、`src/dep.ts`（3.5 与 3.6 同名但实现不同）。

### 3.5.x

```
ref.value++
  → Dep.trigger()
  → Dep.notify()            对每个 sub 调 effect.notify()：只做 batch 标记
  → endBatch()              批末
  → effect.trigger()        ← 唯一真正决定「怎么调度」的地方
       ├─ flags & PAUSED  → pausedQueueEffects.add()，等 resume() 时补发
       ├─ effect.scheduler → scheduler()
       └─ 否则              → runIfDirty()
```

所以 3.5 的钩子是 **`effect.scheduler`**。覆盖 `notify()` 只影响「要不要进批」，进批之后仍然回到 `trigger()` → `scheduler()`。

### 3.6.x

```
ref.value++
  → propagate()             沿 dep 链标记 flags（DIRTY / “maybe dirty” …）
  → notifyBuffer.push(sub)
  → flush()                 批末
  → effect.notify()         ← 唯一真正决定「怎么调度」的地方
       默认实现：if (!(flags & PAUSED) && this.dirty) this.run()
```

`ReactiveEffect` 类本身不再读 `scheduler`（构造函数只接受 `fn`），只有 `effect()` 工厂会把 `scheduler` 包装成 `notify`：

```js
if (scheduler) e.notify = () => {
  if (!(e.flags & (PAUSED | STOP))) scheduler()
};
```

所以 3.6 的钩子是 **`effect.notify`**，且覆盖之后必须自己处理 `PAUSED` / `STOP`，因为默认实现里的 `PAUSED` 判断被一起覆盖掉了。

## flags 位对照

3.5.24 的 `EffectFlags` 完整可见（构建产物里保留了全部具名常量）；3.6.0-rc.20 只保留 `ALLOW_RECURSE` / `PAUSED` / `STOP` 三个具名常量（在 `@vue/reactivity` 里 `export EffectFlags`），其余位被内联成数字，下表里标「推断」的来自 3.6 构建产物中的判断语句。

| 位 | 3.5.24 | 3.6.0-rc.20 |
| --- | --- | --- |
| `ACTIVE` | 1 | 1（推断） |
| `RUNNING` | 2 | 4（`get running()` 读 4） |
| `TRACKING` | 4 | 不再单独占位 |
| `NOTIFIED` | 8 | 8（flush 时 `flags &= -9`） |
| `DIRTY` | 16 | 16（`get dirty()` 读 16） |
| `EVALUATED` | 128 | 32（`get dirty()` 的 maybe-dirty 分支） |
| `ALLOW_RECURSE` | 32 | 128 |
| `PAUSED` | 64 | 256 |
| `STOP` | 无此位（`stop()` 只清 `ACTIVE`） | 1024 |

3.6 里 `PAUSED` 从 64 变成 256，`STOP` 从「不存在」变成独占一位——这正是不能硬编码数字的原因。`@vue/reactivity` 虽然在 `peerDependencies` 里（`^3.5.0`），但 vuact 没有从它 import 任何东西；`EffectFlags` 在 3.5 / 3.6 都有导出，属于 reactivity 包的半内部枚举，随时可能改名或移除，而 vuact 真正需要的只是「这一位现在表示暂停/停止」。所以运行时**按位探测**：

`packages/vuact/src/vue-effect-flags.ts` 在模块加载时 `new ReactiveEffect(noop)`，用 Vue 自己的 `pause()` / `stop()` 反推：

- `pause()` 只做 `flags |= PAUSED` → 扣掉构造初始位得到 `PAUSED`（3.5 = 64、3.6 = 256）
- `stop()`：3.6 是 `flags = STOP`（独占一位）；3.5 是 `flags &= ~ACTIVE`，扣完为 0（表示该版本没有「停止位」语义）

探测结果只用于 `isSuspendedEffect()`：暂停或已停止的 effect 不再往更新队列里塞任务。

## 一个必须守住的不变量

3.6 的 `notify` 被覆盖后不会自己 `run()`，而 flags 上的「待通知」位只有 `run()` 才会清（`startTracking()` 重置 flags）。如果某次通知最终没有走到 `renderEffect.run()`，后续依赖变化会被 Vue 当成「已通知、待消费」去重掉——React 组件会**静默**停止响应式更新，不报任何错。

vuact 靠两条保证「通知一定会被消费」：

1. `notify → enqueueUpdate → triggerRef(updateRef)`，`updateRef.value` 在 render 里被读取，因此必然触发一次 Vue 组件重渲染，而 render 里会调用 `renderEffect.run()`；
2. `shouldComponentUpdate` 的跳过判定显式排除了 `renderEffect.dirty`（`function-internal-instance.ts:45`、`class-internal-instance.ts:196`），所以由响应式变化引起的更新不会被 `memo` / `shouldComponentUpdate` 跳过。

`vue-private.test.ts` 里有两个用例分别守这两点：普通组件与 `memo` 组件在 Vue `ref` 连续变化时都要更新。

## 组件 effect 的接管（enableSyncUpdated）

`enableSyncUpdated`（默认开）要让 React 的 `didMount` / `updated` 在组件自己的 render 尾部同步执行，必须拿到 Vue 内部 `componentUpdateFn` 执行结束的时机。这条链路依赖三个私有事实：

| 事实 | 3.5 | 3.6 |
| --- | --- | --- |
| `instance.effect` 的赋值早于首轮 `run()` | ✓（`setupRenderEffect` 里先赋值再 `run()`） | ✓ |
| `run()` 在 `ReactiveEffect.prototype` 上、内部走 `this.fn()` | ✓ | ✓（`SetupRenderEffect` 只 override `notify()` / `fn()`，不 override `run()`） |
| 组件 effect 的 `fn` 形态 | 构造函数写入的 own 属性 | `SetupRenderEffect` 的原型方法 |

接管方式（`packages/vuact/src/sync-updated.ts`）：setup 时把实例登记进「待挂载」集合 → 一次性 patch `ReactiveEffect.prototype.run`，在挂载那次 `run()` 之前按 `instance.effect === this` 认领 → 给 effect 写 own `fn` 包装 `componentUpdateFn`。两种 `fn` 形态下 own 属性都能遮蔽 `run()` 内部的 `this.fn()`。

`instance.effect` 是组件实例创建时就带的字段（初值 `null`），**绝对不能重定义成访问器**去截获赋值：data → accessor 会让 V8 把整个实例 normalize 成字典模式，每个组件多出一个 ~1.5KB 的 `(object properties)` 数组（8000 组件实测约 12MB）。

SSR 完全不创建组件 effect（`instance.effect` 恒为 `null`），所以服务端不登记：登记表是模块级强引用，留着会顺着 `vInstance.parent` / `subTree` 扣住整棵页面。

降级路径：万一某次挂载前的认领没命中（登记被覆盖、Vue 改了 effect 的创建时机），`render()` 会补装 wrapper，并把这次挂载的尾部（mounted 标记、`didMount`、`useEffect` / `useLayoutEffect` 初始回调、ref attach）推到 `nextTick` 执行，而不是整块静默丢失；dev 下同时打一条 `console.error`。

## 测试与版本支持现状

`packages/vuact/src/__tests__/vue-private.test.ts` 是私有 API 的兼容性测试，覆盖：

- `VNode.ref` 带有 `i` / `r` 字段
- `ReactiveEffect.notify` 是 3.6 的调度钩子（覆盖后能收到触发）
- `PAUSED` / `STOP` 位由 `pause()` / `stop()` 探测得出，且两个版本分支都能通过
- 暂停的 effect 不调度、`resume()` 后恢复；停止的 effect 不再调度
- React 组件（含 `memo`）在 Vue `ref` 变化后更新 DOM
- `ComponentInternalInstance.effect` 在首轮 `run()` 之前赋值、更新时沿用同一个 effect，且始终是普通 data 属性（不是访问器）
- `ReactiveEffect.prototype.run` 在原型上且内部走 `this.fn()`：写 own `fn` 能改掉 `run()` 的主体（3.5 / 3.6 两种 `fn` 形态都成立）

另外两个文件守 `enableSyncUpdated` 的接管链路：

- `packages/vuact/src/__tests__/sync-updated.test.ts`：待挂载登记（交错登记两个实例都能认领、认领后幂等、不认领别人的 effect、摘除后不再认领），以及「挂载完成时组件 effect 已经被包装」
- `packages/vuact-dom/src/__tests__/ssr-no-render-effect.test.ts`：服务端不创建组件 effect（`instance.effect` 恒为 `null`），SSR 因此不登记

### 版本线

`peerDependencies` 声明 `^3.5.13`，覆盖 **3.5（长期支持线）** 与 **3.6（预览线）**。**主干（`next` / `main`）的安装版本由 [依赖更新流水线](./dependency-updates.md) 跟到最新**（稳定版或 RC，当前值看 `pnpm deps:plan`），发布声明始终是 `^3.5.13`；其他版本线不占用主干，也不做 CI 矩阵，而是从主干切出、按 Vue 版本命名的分支：

| 分支 | Vue | 角色 |
| --- | --- | --- |
| `next` / `main` | 由 `deps-update` 跟最新（稳定版 / RC，含同版本 fork） | 主干，安装层最新 |
| `ci/vue-3.5.13` | `3.5.13` + `3.5.13-vuact.2` | peer 下限——下限不被覆盖，`^3.5.13` 就没有依据 |
| `ci/vue-3.6` | 向 npm 解析最新 3.6.x（现在 `3.6.0-rc.20` + `3.6.0-rc.20-vuact.0`） | 预览线 |

`ci/vue-*` 负责「这条线还兼容吗」，`deps-update` 负责「主干装到最新了吗」：前者只生成分支、不碰主干，后者在门禁全绿后自动合入 `main`。两者共用同一套「改 overrides + 重算 lockfile」的语义。

这些分支由 `.github/workflows/vue-lines.yml` 生成，**每次都是 `next` + 改 overrides + 重算 lockfile 后 force push**，所以永远等于「主干在这个 Vue 版本下的样子」，不需要 rebase。触发时机：推 `next`（限 `packages/**` / `pnpm-workspace.yaml` / `pnpm-lock.yaml` / `scripts/ci/**` / workflow 改动）、每周一、手动 dispatch。

分支上的 `ci.yaml` 跑 `pnpm check` + `test:vuact` / `test:react18` / `test:react19`（`Vue line suites` 步骤按 `ci/vue-*` 前缀条件执行）。用 `GITHUB_TOKEN` 推分支不会自动触发 workflow，所以 `vue-lines.yml` 推完会显式 `gh workflow run ci.yaml --ref <branch>` 并 watch 到结束——它自己的结果就等于那条线的结果。

加一条线：在 `vue-lines.yml` 的 `matrix.include` 里加一行（`version` 支持具名线 `3.5` / `3.6`、动态 `3.6-latest`、具体版本号 `3.5.47`）。改完下一次同步就会建出对应分支。

本地调试某个版本：

```sh
pnpm vue:use 3.6          # 切到 3.6 预览线
pnpm vue:use 3.5.13       # 切到下限
pnpm vue:use 3.5          # 切回主干线
pnpm vue:lines            # 看当前线与可选线
```

切回主干：`git checkout -- pnpm-workspace.yaml pnpm-lock.yaml` 再 `pnpm install`。

不想手动切装，或者想一口气验一条线：

```sh
pnpm vue:run 3.6                                   # 切 → 跑三套上游套件 → 自动恢复
pnpm vue:publish 3.6 --branch ci/vue-3.6           # 本地重建版本分支（push + dispatch）
pnpm vue:publish 3.6 --branch ci/vue-3.6 --dry-run  # 只生成提交，不 push
```

`run` 与 `publish` 都在 `scripts/ci/vue-lines.mjs` 里，**CI 的 `vue-lines.yml` 只是 setup 后调 `node scripts/ci/vue-lines.mjs publish ...`**，所以「CI 怎么生成分支」和「本地怎么生成分支」是同一份实现。`run` 要求工作区干净，结束时自动把 overrides / lockfile / node_modules 恢复到跑之前那条线。

**为什么是「装哪一份」而不是「同装多份 + 运行时 alias」**：Vue 家族内部全走裸说明符互相引用（`vue` → `@vue/runtime-dom` → `@vue/runtime-core` → `@vue/reactivity` / `@vue/shared`），并用自己的实例做 identity 判断（`instanceof`、全局 devtools hook、effect 归属）。在同一次安装里塞两份再按 alias 拼一个「混血」依赖图，很容易出现两份 reactivity 同时生效的假绿或假红——测试跑的是哪一份都说不清。所以版本线在安装层切换，一份 lockfile 对应一条线，分支也正是靠「改 overrides + 重算 lockfile」来固化的。

**`@vuact/runtime-dom` 必须与 Vue 同版本**：vuact 依赖 fork 额外导出的 `rendererOptions`。`pin-vue-version.mjs` 会去 npm 上解析该版本的 `-vuact.N`，解析不到直接报错，不会悄悄退回官方包。

### 已实测结果

`3.5.13` / `3.5.48` / `3.6.0-rc.20` 三条线一致：`test:vuact` 380 passed / 3 skipped、`test:tools` 154 passed、`test:react18` 1366 passed（1623 skipped）、`test:react19` 2934 passed（1234 skipped）、port L2 全绿，且三条线的 `pnpm typecheck` 都通过。`EffectFlags` 探测公式在 3.5.13 上单独验证过（`PAUSED = 64`、`STOP = 0`）。

### 3.5 上需要兜底的三处

3.5 与 3.6 的差异不止调度：把依赖切到 3.5.13 跑上游用例后，暴露了三处「3.6 才修好、3.5 行为不同」的地方，都在 vuact 侧兜住了：

| 位置 | 3.5 的行为 | 兜底 |
| --- | --- | --- |
| `packages/vuact-dom/src/render.ts` | 没有 `setIsHydratingEnabled` 导出，直接调用会 `TypeError`，19 个水合用例全挂 | 存在性判断，3.5 降级 noop（3.5 的 `hydrate()` 自己管理该状态） |
| `packages/vuact/src/style.ts` + `element-to-vnode.ts` | `stringifyStyle` 只 hyphenate，不加前导 `-`，`msTransition` 序列化成 `ms-transition`，与 React 的 `-ms-transition` 不一致 | SSR 分支把 vendor prefix 的 key 直接换成带 `-` 的连字符形式 |
| `packages/vuact/src/element-to-vnode.ts` | SSR 属性序列化丢 bigint；`dangerouslySetInnerHTML` 的非字符串值（number / boolean / 带 `toString` 的对象）渲染不出来 | SSR 分支显式 `String()` 化 |

### 类型层也要按最低版本写

默认安装换成 3.5 后，`pnpm typecheck` 立刻暴露了「代码其实是照着 3.6 的 d.ts 写的」三处——3.5 的类型里根本没有这些成员，装 3.5 时直接编译不过：

| 位置 | 3.5 类型上缺什么 | 处理 |
| --- | --- | --- |
| `packages/vuact-dom/src/vue-internals.ts`（新增） | `vue` 没有 `setIsHydratingEnabled` 导出 | 命名空间取值 + 存在性判断，3.5 降级 noop；`render.ts` 不再具名导入它 |
| `packages/vuact/src/vue-effect-flags.ts` | `ReactiveEffect.flags` 非公开字段 | 本地结构类型 `EffectWithFlags`，并在探测时校验 `typeof flags === 'number'`，拿不到就抛错而不是静默 |
| `packages/vuact/src/react-to-vue.ts` | `ReactiveEffect` 没有 `notify` | `scheduler` / `notify` 都按结构类型赋值 |

`vue-private.test.ts` 同样处理：`flags` / `notify` 只在 3.6 的类型上，测试里用一个 `internals()` 结构转换取，保证「装 3.5 时测试文件本身也能 typecheck」。

结论性的规矩：**涉及 Vue 私有 API 的代码不要直接依赖 `vue` 的 d.ts 成员**，否则支持范围实际被绑到了类型最全的那个版本。

## 升级 Vue 时的检查清单

1. 跑 `pnpm test:vuact` / `pnpm test:react18` / `pnpm test:react19`（本地，或看 `ci/vue-*` 分支上的 CI）。调度钩子断开时 `vue-private.test.ts` 会失败，不会静默；SSR 序列化差异则由 react18/19 的上游用例兜住。
2. `new ReactiveEffect(fn)` 是否仍可直接构造；`notify` / `pause` / `resume` / `stop` 是否仍在原型上。
3. `pause()` / `stop()` 是否仍可被探测（`VUE_EFFECT_FLAG_PAUSED !== 0`）。
4. `ComponentInternalInstance.effect` 是否仍是「实例创建时就有的 data 字段、由 Vue 在 setup 之后赋值」：vuact 依赖「赋值早于首轮 `run()`」，且不能再把它改成访问器（`vue-private.test.ts` 里两条用例分别守这两点）。
5. `VNode.ref` 的 `i` / `r` 字段是否还在。
6. 组件 effect 的接管链路是否还成立：`ReactiveEffect.prototype.run` 是否仍在原型上且内部走 `this.fn()`、组件 effect 的 `fn` 是否还能被 own 属性遮蔽（`vue-private.test.ts` / `sync-updated.test.ts`）；SSR 是否仍不创建组件 effect（`ssr-no-render-effect.test.ts`）。
7. 若 Vue 再次更换调度入口：`notify` 覆盖会失效但不会报错，必须靠第 1 条的响应式更新用例发现——这也是这条用例存在的唯一理由。