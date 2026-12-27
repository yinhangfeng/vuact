import { describe, it, expect } from 'vitest';
import {
  createVNode,
  ref,
  ReactiveEffect,
  defineComponent,
  h,
  getCurrentInstance,
  nextTick,
  onBeforeMount,
  render,
  type ComponentInternalInstance,
} from 'vue';
import { createElement, memo, r2v } from 'vuact';
import {
  VUE_EFFECT_FLAG_PAUSED,
  VUE_EFFECT_FLAG_STOP,
  isSuspendedEffect,
} from '../vue-effect-flags';

/**
 * `flags` / `notify` 只存在于 3.6 的 ReactiveEffect 公开类型里，3.5 的类型上没有——
 * 但 vuact 支持 3.5.13+，测试要在装 3.5 时也能 typecheck。
 */
type EffectInternals = ReactiveEffect & {
  flags?: number;
  notify?: () => void;
};
const internals = (effect: ReactiveEffect) =>
  effect as unknown as EffectInternals;

describe('vue private api', () => {
  it('vnode.ref', () => {
    const vnode = createVNode('div', {
      ref: ref(),
    });
    expect(vnode.ref).toBeDefined();
    expect('i' in vnode.ref!).toBeTruthy();
    expect('r' in vnode.ref!).toBeTruthy();
  });

  it('ReactiveEffect', () => {
    const ref1 = ref(0);
    const fn = () => {
      return ref1.value;
    };
    const renderEffect = new ReactiveEffect(fn);
    let schedulerCalledCount = 0;
    // react-to-vue 用的就是这条调度钩子：3.5 是 scheduler，3.6 起是 notify
    internals(renderEffect).notify = () => {
      if (!isSuspendedEffect(renderEffect)) {
        ++schedulerCalledCount;
      }
    };
    expect(renderEffect.fn).toBe(fn);
    expect(renderEffect.run()).toBe(0);
    ref1.value++;
    expect(schedulerCalledCount).toBe(1);
    expect(renderEffect.run()).toBe(1);
  });

  it('derives PAUSED / STOP bits from Vue own pause() and stop()', () => {
    const effect = new ReactiveEffect(() => {});

    // PAUSED 两个版本都有（3.5 = 64，3.6 = 256）
    expect(VUE_EFFECT_FLAG_PAUSED).not.toBe(0);

    // 新建的 effect 既没有暂停也没有停止
    expect(internals(effect).flags! & VUE_EFFECT_FLAG_PAUSED).toBe(0);
    expect(isSuspendedEffect(effect)).toBe(false);

    effect.pause();
    expect(internals(effect).flags! & VUE_EFFECT_FLAG_PAUSED).toBe(
      VUE_EFFECT_FLAG_PAUSED
    );
    expect(isSuspendedEffect(effect)).toBe(true);

    effect.resume();
    expect(isSuspendedEffect(effect)).toBe(false);

    effect.stop();
    expect(internals(effect).flags! & VUE_EFFECT_FLAG_PAUSED).toBe(0);
    // 3.6 的 stop() 独占一位；3.5 的 stop() 只清 ACTIVE 位，探测结果为 0
    if (VUE_EFFECT_FLAG_STOP !== 0) {
      expect(internals(effect).flags! & VUE_EFFECT_FLAG_STOP).toBe(
        VUE_EFFECT_FLAG_STOP
      );
      expect(isSuspendedEffect(effect)).toBe(true);
    } else {
      expect(isSuspendedEffect(effect)).toBe(false);
    }
  });

  it('does not schedule a paused effect, and resumes scheduling after resume()', () => {
    const source = ref(0);
    const effect = new ReactiveEffect(() => {
      source.value;
    });
    let scheduled = 0;
    // 真实链路里 notify 之后由 Vue 组件的 render 调用 effect.run()，
    // 3.6 只有在 run 之后才会清掉位标记，否则后续触发会被去重吞掉，
    // 所以这里让 handler 也 run，保持和 react-to-vue 一致。
    internals(effect).notify = () => {
      if (!isSuspendedEffect(effect)) {
        ++scheduled;
        effect.run();
      }
    };
    effect.run();

    source.value++;
    expect(scheduled).toBe(1);

    effect.pause();
    source.value++;
    expect(scheduled).toBe(1);

    // 恢复路径两个版本不同：3.6 的 resume() 发现 effect 在暂停期间被标记过会立刻
    // 补一次 notify；3.5 的 resume() 走 trigger() → scheduler（这里没装 scheduler，
    // 直接 runIfDirty）。所以只断言「恢复后重新可调度」，不钉 resume 自身的次数。
    effect.resume();
    effect.run();
    scheduled = 0;

    source.value++;
    expect(scheduled).toBe(1);
  });

  it('does not schedule a stopped effect', () => {
    const source = ref(0);
    const effect = new ReactiveEffect(() => {
      source.value;
    });
    let scheduled = 0;
    internals(effect).notify = () => {
      if (!isSuspendedEffect(effect)) {
        ++scheduled;
      }
    };
    effect.run();

    effect.stop();
    source.value++;
    // 两个版本都不会再调度：3.5 是 stop() 直接断开依赖，3.6 是 STOP 位拦住 notify
    expect(scheduled).toBe(0);
    if (VUE_EFFECT_FLAG_STOP !== 0) {
      expect(isSuspendedEffect(effect)).toBe(true);
    }
  });

  it('re-renders a React component when a Vue ref read during render changes', async () => {
    // 守「notify 这条调度钩子还接通」：Vue 若再改调度入口，React 组件的
    // 响应式更新会整体失效但不报错，只能靠这类断言发现
    const count = ref(0);
    function Counter() {
      return createElement('span', null, `count:${count.value}`);
    }

    const container = document.createElement('div');
    render(h(r2v(Counter) as any), container);
    expect(container.innerHTML).toBe('<span>count:0</span>');

    count.value = 1;
    await nextTick();
    expect(container.innerHTML).toBe('<span>count:1</span>');
  });

  it('keeps a memo component subscribed to a Vue ref across repeated updates', async () => {
    // memo 会走 shouldComponentUpdate 的跳过路径。3.6 里 notify 覆盖后只有
    // effect.run() 才会清位标记，若跳过路径真的绕过了 renderEffect.run()，
    // 第二次变化就会被去重吞掉——这条用例专门守这个不变量
    const count = ref(0);
    const Counter = memo(function Counter() {
      return createElement('span', null, `count:${count.value}`);
    });

    const container = document.createElement('div');
    render(h(r2v(Counter) as any), container);
    expect(container.innerHTML).toBe('<span>count:0</span>');

    count.value = 1;
    await nextTick();
    expect(container.innerHTML).toBe('<span>count:1</span>');

    count.value = 2;
    await nextTick();
    expect(container.innerHTML).toBe('<span>count:2</span>');
  });

  it('组件 effect 在首轮 run 之前赋值，且 instance.effect 是普通 data 属性', async () => {
    // sync-updated.ts 在这条缝上认领组件 effect：`instance.effect` 必须早于挂载那次
    // `run()` 就挂到实例上（否则待挂载登记永远对不上）。同时**不能**把它重定义成
    // 访问器 —— vue 的组件实例自带 effect 字段，data → accessor 会让整个实例退化成
    // 字典模式，每个组件多出一个 ~1.5KB 的 PropertyArray。
    let instance: ComponentInternalInstance = null as any;
    let effectAtBeforeMount: ReactiveEffect | null = null;
    const count = ref(0);

    const Component = defineComponent({
      name: 'TestComponent',
      setup() {
        instance = getCurrentInstance()!;
        onBeforeMount(() => {
          // 挂载分支里 effect 已经赋值，接下来才是首轮 run
          effectAtBeforeMount = instance.effect;
        });
        return () => h('div', { class: `cls${count.value}` });
      },
    });

    const container = document.createElement('div');
    render(h(Component), container);

    expect(effectAtBeforeMount).toBeInstanceOf(ReactiveEffect);
    expect(instance.effect).toBe(effectAtBeforeMount);
    expect(container.innerHTML).toBe('<div class="cls0"></div>');

    // 必须是 data 属性（value），不能是被改写的 accessor
    const descriptor = Object.getOwnPropertyDescriptor(instance, 'effect');
    expect(descriptor?.get).toBeUndefined();
    expect(descriptor?.set).toBeUndefined();
    expect(descriptor?.value).toBe(effectAtBeforeMount);

    // 更新沿用同一个 effect：sync-updated.ts 的前提是「组件 effect 只在挂载时创建一次」
    count.value++;
    await nextTick();
    expect(container.innerHTML).toBe('<div class="cls1"></div>');
    expect(instance.effect).toBe(effectAtBeforeMount);
  });

  it('ReactiveEffect.run 在原型上，且内部走 this.fn()（own fn 可以遮蔽）', () => {
    // vuact 用一次性 patch `ReactiveEffect.prototype.run` 覆盖所有 effect，再给组件
    // effect 写 own `fn` 来包装 componentUpdateFn：
    // - 3.5 的 `fn` 是实例 own 属性；
    // - 3.6 的 `SetupRenderEffect.fn` 是原型方法，own 属性照样遮蔽；
    // 两个版本 run() 内部都走 `this.fn()`，所以「写 own fn 能改掉 run 的主体」成立。
    expect(typeof ReactiveEffect.prototype.run).toBe('function');

    const effect = new ReactiveEffect(() => 0);
    // run 必须是原型方法：否则 patch 原型覆盖不到实例
    expect(Object.prototype.hasOwnProperty.call(effect, 'run')).toBe(false);

    let shadowedCalls = 0;
    effect.fn = function shadowed(this: ReactiveEffect) {
      ++shadowedCalls;
      return 7;
    };
    expect(effect.run()).toBe(7);
    expect(shadowedCalls).toBe(1);
  });
});
