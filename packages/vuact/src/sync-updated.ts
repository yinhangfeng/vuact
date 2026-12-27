import { ReactiveEffect } from 'vue';
import type { VuactInternalInstance } from './types';

/**
 * enableSyncUpdated 需要拿到 vue 内部 `componentUpdateFn` 执行结束的时机。
 *
 * 旧实现是在 setup 里把 `vInstance.effect` 重定义成访问器，等 vue 赋值时截获。
 * 但 vue 的组件实例在创建时就带 `effect` 字段（初值 null），把已有的 data 属性
 * 重定义成 accessor 会让 V8 把整个实例 normalize 成字典模式属性表 —— 每个组件
 * 多出一个 ~1.5KB 的 `(object properties)` 数组（sxs 实测 8000 个组件约 12MB）。
 *
 * 这里改成完全不碰实例：setup 时登记"待挂载的实例"，然后 patch 一次
 * `ReactiveEffect.prototype.run`，在挂载那次 run 之前把 effect 和实例对上，
 * 交给实例自己的 `installSyncUpdated()` 去包装 `effect.fn`（与旧实现等价）。
 *
 * 依赖的 vue 内部事实（由 `__tests__/vue-private.test.ts` 与 vuact-dom 的
 * `__tests__/ssr-no-render-effect.test.ts` 守着）：
 * - 组件 effect 在 setup 返回之后创建，`instance.effect` 的赋值早于首轮 `run()`；
 * - `run()` 在 `ReactiveEffect.prototype` 上（3.5 / 3.6 都不 override），内部走
 *   `this.fn()`；3.5 的 `fn` 是实例 own 属性、3.6 的 `SetupRenderEffect.fn` 是
 *   原型方法，两种形态下写 own 属性都能遮蔽；
 * - SSR 完全不创建组件 effect（`instance.effect` 恒为 null），所以服务端不登记。
 *
 * 另一个假设：vue 只在挂载时创建一个组件 effect，不会给同一个实例换 effect，
 * 因此每个 effect 只需要在首轮 `run()` 之前对上一次。
 */

/**
 * 登记表用 Set 而不是单槽：单槽在「两个实例先后 setup、effect 后 run」的交错场景
 * 下会覆盖前一个，被覆盖的实例就再也装不上 wrapper，挂载期语义（didMount、
 * useEffect / useLayoutEffect 初始回调、ref attach）会整块丢失且不报错。
 * 正常挂载下集合里最多 1 个元素，`pendingMountCount === 0` 是热路径的短路。
 */
const pendingMountInstances = new Set<VuactInternalInstance>();
let pendingMountCount = 0;
let installed = false;

export function setPendingMountInstance(instance: VuactInternalInstance) {
  if (pendingMountInstances.has(instance)) {
    return;
  }
  pendingMountInstances.add(instance);
  ++pendingMountCount;
}

/** 摘除登记（卸载 / 挂载失败等永远不会再 run 的实例），避免强引用滞留 */
export function removePendingMountInstance(instance: VuactInternalInstance) {
  if (pendingMountInstances.delete(instance)) {
    --pendingMountCount;
  }
}

export function installSyncUpdatedRunPatch() {
  if (installed) {
    return;
  }
  installed = true;
  const originRun = ReactiveEffect.prototype.run;
  // 组件 effect、vuact 自己的 renderEffect、用户 watch 都会经过这里，
  // 所以只读一个模块变量 + 一次集合遍历，不碰 effect 对象本身
  ReactiveEffect.prototype.run = function run(this: ReactiveEffect) {
    if (pendingMountCount !== 0) {
      for (const instance of pendingMountInstances) {
        if (instance.vInstance?.effect === this) {
          pendingMountInstances.delete(instance);
          --pendingMountCount;
          instance.installSyncUpdated?.();
          break;
        }
      }
    }
    return originRun.call(this);
  };
}
