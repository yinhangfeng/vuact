import { Component, createElement, r2v } from 'vuact';
import { describe, expect, it, vi } from 'vitest';
import { ReactiveEffect, h, render } from 'vue';
import {
  installSyncUpdatedRunPatch,
  removePendingMountInstance,
  setPendingMountInstance,
} from '../sync-updated';
import type { VuactInternalInstance } from '../types';

// 原型 patch 只装一次，后面所有 effect（包括别的用例的）都会经过它
installSyncUpdatedRunPatch();

/** 最小假实例：只保留 run patch 认领时读取的两个字段 */
function fakeInstance() {
  const effect = new ReactiveEffect(() => {});
  const installSyncUpdated = vi.fn();
  return {
    instance: {
      vInstance: { effect },
      installSyncUpdated,
    } as unknown as VuactInternalInstance,
    effect,
    installSyncUpdated,
  };
}

describe('待挂载实例登记（sync-updated 内部机制）', () => {
  it('挂载那次 run 之前按 identity 认领，并且只认领一次', () => {
    const a = fakeInstance();
    setPendingMountInstance(a.instance);
    expect(a.installSyncUpdated).not.toHaveBeenCalled();

    a.effect.run();
    expect(a.installSyncUpdated).toHaveBeenCalledTimes(1);

    // 认领后登记已消费：后续更新不会重复包装 effect.fn
    a.effect.run();
    expect(a.installSyncUpdated).toHaveBeenCalledTimes(1);
  });

  it('两个实例交错登记时都能装上（单槽实现只会给最后一个装）', () => {
    const a = fakeInstance();
    const b = fakeInstance();
    // A setup 完、B 也 setup 完，两个 effect 都还没 run —— 单槽会在这里覆盖掉 A，
    // A 之后再也装不上 wrapper，挂载期语义整块丢失
    setPendingMountInstance(a.instance);
    setPendingMountInstance(b.instance);

    a.effect.run();
    b.effect.run();

    expect(a.installSyncUpdated).toHaveBeenCalledTimes(1);
    expect(b.installSyncUpdated).toHaveBeenCalledTimes(1);
  });

  it('不会认领别人的 effect，摘除登记后也不再认领', () => {
    const pending = fakeInstance();
    const other = fakeInstance();
    setPendingMountInstance(pending.instance);

    other.effect.run();
    expect(other.installSyncUpdated).not.toHaveBeenCalled();

    removePendingMountInstance(pending.instance);
    pending.effect.run();
    expect(pending.installSyncUpdated).not.toHaveBeenCalled();
  });

  it('不改变 effect.run 的返回值与 fn 主体', () => {
    const calls: number[] = [];
    const effect = new ReactiveEffect(() => {
      calls.push(1);
      return 42;
    });
    expect(effect.run()).toBe(42);
    expect(calls).toEqual([1]);
  });
});

// 上面守的是机制本身，这条守「机制真的接到了组件上」：enableSyncUpdated 的核心
// 是让挂载那次 run 的尾部同步执行，前提是首轮 run 之前就把 effect.fn 包装好
describe('enableSyncUpdated 的挂载语义', () => {
  it('挂载完成时组件 effect 已经被包装（不是渲染途中补装的）', () => {
    class Counter extends Component {
      render() {
        return createElement('div', null, 'x');
      }
    }

    const container = document.createElement('div');
    const vnode = h(r2v(Counter) as any);
    render(vnode, container);

    const vInstance: any = (vnode as any).component;
    const internal: any = vInstance._$vuactInternalInstance;
    expect(container.innerHTML).toBe('<div>x</div>');
    // enableSyncUpdated（默认开启）接管了这个实例
    expect(typeof internal.installSyncUpdated).toBe('function');
    expect(internal.mounted).toBe(true);

    // 3.6 的 SetupRenderEffect.fn 是原型方法：包装好之后 effect 上必须有 own 的 fn，
    // 且与原型方法不同 —— 这就是「首轮 run 之前装上了 wrapper」的直接证据。
    // 3.5 的 fn 本来就是实例 own 属性，只能退一步断言它还在
    const protoFn = Object.getPrototypeOf(vInstance.effect).fn;
    if (typeof protoFn === 'function') {
      expect(Object.prototype.hasOwnProperty.call(vInstance.effect, 'fn')).toBe(
        true
      );
      expect(vInstance.effect.fn).not.toBe(protoFn);
    } else {
      expect(typeof vInstance.effect.fn).toBe('function');
    }
  });
});
