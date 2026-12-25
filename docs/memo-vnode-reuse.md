# memo 子节点 vnode 复用

`config.memoVNodeReuse = 'shallow'` 时，父组件转换 element 的阶段就会对 memo 子节点做一次浅比较；命中时直接复用上一轮的 vnode，让 Vue 的 patch 走 `n1 === n2` 提前返回。

## 背景：现在的 bailout 省的是最后一步

memo 命中时，`function-internal-instance.ts` 的 `beforeUpdate` 调 `shouldComponentUpdate` → `renderSkipped = true`，`react-to-vue.ts` 的 render 闭包返回 `vInstance.subTree`，于是 `patch(prevTree, nextTree)` 命中 `n1 === n2` 直接返回。

问题在于：返回的是**子组件自己的 subTree**，父级 children 数组里那个 vnode 仍是每轮新建的。所以每个 memo 子节点仍要付一整轮 Vue 组件更新：

1. 转换层建 vnode：`createVNode` + `__vuactTreeContext` + `defineProperty('__vuactReactProps')` + `syncComponentVNodeEl`（`memo` 标记 + `el` 访问器 + 两个闭包）；
2. `processComponent` → `updateComponent` → `shouldUpdateComponent`（props 浅比较）→ `invalidateJob` → 入队 → `queueFlush`；
3. `updateComponentPreRender`：`instance.vnode = n2`、`updateProps`（写 props/attrs，触发 reactive）、`updateSlots`；
4. `componentUpdateFn`：`toggleRecurse` + `renderComponentRoot`（`elementRef` computed 失效后重算）；
5. `beforeUpdate` 钩子 → `elementRef.value` + `contextRef.value` + memo compare；
6. `onUpdated` → `asyncUpdated` → `updated(false)` 遍历 hooks + `commit()` + 往 `renderContext.commitQueue` push job，根部再用 `callWithErrorHandling` 跑一遍。

Node-only benchmark（1000 行 keyed 列表）里这部分是 select / delete 落后 React 的全部原因。

## 做法

- 父内部实例上维护两层 `Map<type, Map<key, {element, vnode}>>` 缓存（`types.ts` 的 `memoVNodeReusePrev/Cur`）；
- 每轮转换前轮换：`prev = cur; cur = undefined`，本轮没有再出现的条目自动丢弃，不持有已卸载的子树；
- 转换时按 `(type, key)` 查 `prev`，`ref` 相等且 props 浅相等就返回旧 vnode，并把条目原样带进 `cur`；
- 未命中（props 不相等）时把「比较基准 element」挂到新 vnode 的 `__vuactMemoPreChecked` 上，wrapper 的 `beforeUpdate` 见到 `preCheckedBase === oldElement` 就不再调一次 compare。

代码位置：`element-to-vnode.ts`（`reactComponentElementToVNode` / `lookupMemoReuseVNode`）、`react-to-vue.ts`（轮换）、`function-internal-instance.ts`（消费 pre-checked 标记）。

## 语义与边界

参与复用的条件（全部满足）：

- `element.type.$$typeof === REACT_MEMO_TYPE`；
- 没有自定义 `compare`（一期只覆盖内置 `shallowEqual`）；
- 内部组件不是 class、也没有 `shouldComponentUpdate`（避开 `memo.ts` 的 `nested` 分支）；
- element 有 `key`；
- `config.memoVNodeReuse === 'shallow'`，且不在 SSR / hydration 阶段。

明确的行为差异：

- 复用时子组件拿到的 `element` 停留在上一轮对象（props 浅相等，值等价；`_owner`、owner stack 显示的是旧 owner）；
- 每轮每个子节点最多比较一次；
- `shallowEqual` 抛错时放弃复用，让原路径重新比较并抛出，错误归因不变；
- 同一轮出现重复 key 时，第二次不再复用，避免同一个 vnode 对象被挂到两个位置；
- 卸载的子节点不会留在缓存里：条目只在本轮实际转换时写入，`prev` 轮换即丢弃。

不受影响（走子组件自己的响应式依赖，与父级 vnode 无关）：

- `useContext` / `contextType` 更新（`readContext` 读的是 provider 的 ref）；
- Activity 隐藏/显示（render 闭包里读 `activityHidden.value`）；
- keyed 重排：复用的 vnode 仍是同一个对象，Vue 按 key 配对后执行 move。

之所以在 SSR / hydration 期间关闭：vnode 上的 `__vuactTreeContext` 与渲染位置绑定，复用会让 `useId` 的树上下文停在旧位置。client 模式的 id 来自全局计数器，不受影响。

## 用法

```ts
import { globalConfig } from 'vuact';

globalConfig.memoVNodeReuse = 'shallow';
```

默认是 `'off'`，行为与未引入该能力时完全一致。

## 实测（Node-only framework benchmark，1000 行 keyed）

`--iterations 9 --warmup 2`，同一台机器：

| 操作 | 关闭 | 开启 | 同轮 vue-jsx |
| --- | ---: | ---: | ---: |
| run | 69.03 | 85.08 | 17.71 |
| add | 83.91 | 59.09 | 20.30 |
| update | 21.53 | 3.51 | 2.35 |
| select | 19.64 | 1.39 | 1.02 |
| delete | 14.20 | 1.40 | 1.48 |
| clear | 5.87 | 4.20 | 2.00 |

单跑一次有 ±2x 的机器抖动，跨进程数字不能直接比；要看差别请用同一进程内的交错 A/B（见下）。clear 不受影响，因为它是卸载路径。

## 验证

```bash
# A/B：同一进程内切换配置，配合 scripts/node-framework-benchmark 的 runner
VUACT_MEMO_REUSE=1 pnpm benchmark:node-framework -- --ops select,delete,update --iterations 9
```

单测：`packages/vuact/src/__tests__/memo-vnode-reuse.test.tsx`，覆盖复用命中、关闭对照、props 变化、context 穿透、非 memo 子节点、重复 key、keyed 重排、key 移除、ref 变化、带 state 的挂载/卸载。

兼容性回归：`pnpm test:vuact`、`pnpm test:react18`、`pnpm test:react19`（把 `globalConfig.memoVNodeReuse` 临时改成 `'shallow'` 跑一遍），以及 `pnpm test:ports`。