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

代码位置：`element-to-vnode.ts`（`reactComponentElementToVNode` / `lookupMemoReuseVNode` / `withMemoReuseScope`）、`react-to-vue.ts`（轮换，与查缓存共用 `shouldTrackMemoReuse` 判定）、`function-internal-instance.ts`（消费 pre-checked 标记）。

## 语义与边界

参与复用的条件（全部满足）：

- `element.type.$$typeof === REACT_MEMO_TYPE`；
- 比较谓词与 `memo` 自己一致：有 `compare` 就用它（返回 `true` 视为 props 等价），否则用内置 `shallowEqual`；
- 内部组件不是 class、`type` 不为空、没有 `shouldComponentUpdate`、没有 `defaultProps`（与 `memo.ts` 的 `nested` 分支同一套判定，那几个都会被包一层 `createBaseElementWithDefaultProps`）；
- element 有 `key`；
- **所在容器与上一轮相同**（见下）；
- `config.memoVNodeReuse === 'shallow'`，且不在 SSR / hydration 阶段。

缓存键是「容器身份 + `type` + `key`」，容器身份取该容器的 `tree context`（它是谁的子节点、在同级里排第几）：

- 同一容器内 keyed 重排、中间插入删除导致下标变化，仍然复用，DOM 的移动交给 Vue 的 keyed patch；
- 换容器（两个兄弟容器互换子节点、父级根元素类型切换）时容器身份不同，直接不复用——否则同一个 vnode 对象会被 patch 到两个位置。这个场景有专门用例；
- 转换时拿不到容器身份的地方（组件自己返回的根节点、`Activity` / `Suspense` 之外的 slot 求值路径）一律不复用，宁可不省也不猜；
- 缓存归属的渲染实例必须和「当前正在渲染的实例」一致：`reactPropToSlot` 这类延迟求值的闭包只快照了容器身份，如果它被 Vue 组件在自己的 render 里展开（例如用 `v2r` 把 Vue 组件放进 React 树），捕获时的实例和求值时的实例不是同一个，此时既不读也不写缓存；
- portal 的容器身份取 portal 元素自身在父级里的位置，不看 `containerInfo`。因此 portal 换 `to`（目标容器变化）时子节点仍会命中同一条缓存；实测 Teleport 换 `to` 会把已有内容移动到新容器（`'off'` 与 `'shallow'` 表现一致），内容本身等价，`'off'` / `'shallow'` 结果相同，只是这类命中不带来收益，按「不一定复用」理解即可。

明确的行为差异：

- 复用时子组件拿到的 `element` 停留在上一轮对象（props 浅相等，值等价；`_owner`、owner stack 显示的是旧 owner）；
- 复用命中时 wrapper 的 `beforeUpdate` / `updated` 整条链路都不执行，因此：`pendingEffects` 的同步 flush 推迟到异步队列或下一次真实更新（effect 提交晚一帧）、`oldElement` 不会被清空、`force` 不会重置、vnode 上旧的 props 会多保留一轮。这几条只是时序/持有差异，不改变最终渲染结果；
- 每轮每个子节点最多比较一次（`compare` / `shallowEqual` 都只调一次）；
- `shallowEqual` / `compare` 抛错时放弃复用，让原路径重新比较并抛出，错误归因不变（见下节，`compare` 会因此多调用一次）；
- 同一轮出现重复 key 时，第二次不再复用，避免同一个 vnode 对象被挂到两个位置；
- 卸载的子节点至多再留一轮：条目只在本轮实际转换时写入，卸载当轮 `prev` 里还会留着旧条目，要下一次轮换（也就是下一轮父渲染）才清掉；留下的条目不会被复用，只是持有到那一轮为止。

收益边界：`Activity` / `LegacyHidden` / `ViewTransition` / `Suspense` 包住的子树是经 slot 延迟求值的，容器身份随 slot 一起快照，能复用但省下的只是子节点那一轮更新；如果 memo 子节点正好是某个组件自己返回的根节点（没有容器），则完全不参与复用。

不受影响（走子组件自己的响应式依赖，与父级 vnode 无关）：

- `useContext` / `contextType` 更新（`readContext` 读的是 provider 的 ref）；
- Activity 隐藏/显示（render 闭包里读 `activityHidden.value`）；
- keyed 重排：复用的 vnode 仍是同一个对象，Vue 按 key 配对后执行 move。

之所以在 SSR / hydration 期间关闭：vnode 上的 `__vuactTreeContext` 与渲染位置绑定，复用会让 `useId` 的树上下文停在旧位置。client 模式的 id 来自全局计数器，不受影响。

## 自定义 `compare` 的兼容性

带 `compare` 的 memo 组件，复用前后的判定谓词是同一个（`compare ? compare(prev, next) : shallowEqual(...)`，取真值，与 `memo.ts` 的 `shouldComponentUpdate` 逐字一致），差别只在于调用位置和基准对象：

| | 关闭复用 | 开启复用 |
| --- | --- | --- |
| 调用位置 | 子组件的 `beforeUpdate`（子组件自己的更新 job 里） | 父组件转换 element 阶段，命中则子组件不再更新 |
| 每轮父渲染调用次数 | 1 | 1（命中/不命中都是 1，靠 `__vuactMemoPreChecked` 抑制重复比较） |
| 子组件自身 `setState` | 不调用（`element` 没变） | 不调用 |
| `prev` 指向 | 上一轮 element 的 props（含被跳过的轮次） | 上一次**真正渲染**的 props（跳过的轮次不推进基准） |
| `compare` 抛错 | 抛一次 | 转换层先抛一次（被吞掉后回退），子组件更新时再抛一次，最终错误与归因不变 |

- 调用次数与 React 对齐：React 也在父级 reconciliation 里调用 `compare`，`prevProps` 就是 `memoizedProps`（bailout 不更新它）。开启复用后 vuact 的 `prev` 语义反而更贴近 React；关闭复用时会拿到被跳过轮次的 props，这一点只在 `compare` 不纯或只比较部分 key 时才可能观察到。
- 时序提前了：`compare` 现在在父组件 render 期间同步执行，早于子组件更新 job。因此 `compare` 必须是纯函数（React 同样要求），不要在里面读外部可变状态或产生副作用。
- ref 变化时不会调用 `compare`（`memo.ts` 的 `shouldComponentUpdate` 先判 ref 直接返回 `true`），转换层也会因为 ref 不等而跳过复用。
- 命中复用不会挡住子组件自身的 `setState`、`useContext` 更新：它们走子组件自己的响应式依赖，复用只跳过父级那次 props patch。

以上行为都有对应用例（`packages/vuact/src/__tests__/memo-vnode-reuse.test.tsx` 里的「与自定义 compare 的兼容性」分组）。

## 用法

```ts
import { globalConfig } from 'vuact';

globalConfig.memoVNodeReuse = 'shallow';
```

默认开启（`'shallow'`）；设为 `'off'` 可以完全回到未引入该能力时的行为，用于对照排查。SSR / hydration 阶段内部会自动关闭。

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

改用「容器 + key」判定后在同一台机器复测（`--iterations 9`，同一 CLI，关闭 vs 开启）：select 11.35→1.21ms、delete 11.36→1.10ms、update 12.45→3.07ms。keyed 重排、中间插入删除仍复用（容器没变），只有换容器才失效。

## js-framework-benchmark（真实 DOM）

`pnpm benchmark:jfb --full`，vuact 条目为 `keyed/vuact-hooks-use-transition`（upstream `afe7c118`）。同一台机器上先跑关闭态、再跑开启态（`--iterations` 为官方默认 25），单次有机器抖动，看方向：

| 操作 | 关闭 | 开启 | 开启/关闭 | React（同批） |
| --- | ---: | ---: | ---: | ---: |
| 01_run1k | 110.7 | 102.1 | 0.92 | 88.0 |
| 02_replace1k | 127.9 | 116.2 | 0.91 | 93.1 |
| 03_update10th1k_x16 | 133.5 | 91.2 | 0.68 | 94.2 |
| 04_select1k | 84.9 | 22.2 | 0.26 | 43.6 |
| 05_swap1k | 134.2 | 77.0 | 0.57 | 363.7 |
| 06_remove-one-1k | 85.5 | 57.1 | 0.67 | 61.7 |
| 07_create10k | 1118 | 999.1 | 0.89 | 963.7 |
| 08_create1k-after1k_x2 | 146.1 | 116.6 | 0.80 | 105.2 |
| 09_clear1k_x8 | 73.8 | 71.8 | 0.97 | 52.9 |

单看 `script` 段（去掉 layout/paint 噪声）：select 73.7→10.7ms、swap 67.1→10.6ms、remove 31.8→5.0ms、update 76.6→28.8ms，命中复用的那几行确实没再走组件更新管线。

注意这个条目用的是**自定义 `compare`**（`prevProps.selected === nextProps.selected && prevProps.item === nextProps.item`）。一期实现只支持内置 `shallowEqual` 时，这里一次都不会命中、数字与关闭态完全一样；现在比较谓词与 `memo` 保持一致，才拿到上面的收益。

## 验证

```bash
# A/B：同一进程内切换配置，配合 scripts/node-framework-benchmark 的 runner
VUACT_MEMO_REUSE=1 pnpm benchmark:node-framework -- --ops select,delete,update --iterations 9
```

单测：`packages/vuact/src/__tests__/memo-vnode-reuse.test.tsx`，覆盖复用命中、关闭对照、props 变化、context 穿透、非 memo 子节点、重复 key、keyed 重排、key 移除、ref 变化、带 state 的挂载/卸载；以及关闭条件（自定义 compare、`memo(class)`、内部 scu、`defaultProps`、无 key）、SSR/hydration 关闭、父级根类型切换、兄弟容器互换、`useId` 不重复；跨结构位置再补嵌套 portal、两个 portal 互换子节点、三个容器轮转，以及 Suspense 挂起再恢复（含恢复后仍可复用）、Activity 隐藏/恢复。

写命中相关的断言时注意：「是否复用」靠转换层打的 `memo.reuse.hit` 事件统计，该打点在 `__DEV__` 下才生效，而测试进程的 `NODE_ENV` 是 `test`。用例里需要临时把 `globalThis.__DEV__` 置为 `true`（`trackReuseHits()` 已经做了这件事），否则所有「未复用」断言都会假通过。

兼容性回归：`pnpm test:vuact`、`pnpm test:react18`、`pnpm test:react19`（把 `globalConfig.memoVNodeReuse` 临时改成 `'shallow'` 跑一遍），以及 `pnpm test:ports`。