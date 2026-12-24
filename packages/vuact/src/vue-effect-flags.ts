import { ReactiveEffect } from 'vue';

/**
 * `ReactiveEffect` 是 Vue 的内部 api，flags 的位定义没有从 `vue` 公共入口导出
 * （3.6 只在 `@vue/reactivity` 里 `export EffectFlags`，vuact 不直接依赖它）。
 * 而且位定义已经重排过一次：
 *
 * | 位          | 3.5.24 | 3.6.0-rc.20 |
 * | ----------- | ------ | ----------- |
 * | ACTIVE      | 1      | 1           |
 * | RUNNING     | 2      | 4           |
 * | DIRTY       | 16     | 16          |
 * | ALLOW_RECURSE | 32   | 128         |
 * | PAUSED      | 64     | 256         |
 * | STOP        | —（stop() 只清 ACTIVE 位） | 1024 |
 *
 * 所以这里不硬编码数字，而是在模块加载时用 Vue 自己的 `pause()` / `stop()`
 * 反推：这两个方法翻的就是运行时必须判断的那一位。详见
 * docs/vue-reactivity-internals.md
 */
/**
 * `flags` 在 3.6 的 `ReactiveEffect` 类型上是公开字段，3.5 的公开类型里没有——
 * 而 vuact 要同时支持两者，所以不依赖 Vue 的 d.ts，按结构取值。
 */
type EffectWithFlags = ReactiveEffect & { flags?: number };

function probeEffectFlags(): { paused: number; stop: number } {
  const probe = new ReactiveEffect(() => {}) as EffectWithFlags;
  if (typeof probe.flags !== 'number') {
    throw new Error(
      '[vuact] 无法从 ReactiveEffect.flags 探测位定义，Vue 的内部实现变了，' +
        '见 docs/vue-reactivity-internals.md 的升级检查清单'
    );
  }
  const before = probe.flags;
  probe.pause();
  // pause() 只做 flags |= PAUSED，扣掉构造时的初始位就是 PAUSED 本身
  const paused = probe.flags & ~before;
  probe.stop();
  // 3.6 的 stop() 是 flags = STOP（独占一位）；3.5 的 stop() 只清 ACTIVE 位，
  // 扣完剩下的位里没有独立的 STOP，此时得到 0，即“该版本不靠 flag 表示停止”
  const stop = probe.flags & ~(before | paused);
  return { paused, stop };
}

const { paused, stop } = probeEffectFlags();

/** 对应 Vue 的 `EffectFlags.PAUSED`：effect 被暂停时置位（3.5 = 64，3.6 = 256） */
export const VUE_EFFECT_FLAG_PAUSED = paused;

/** 对应 Vue 的 `EffectFlags.STOP`：3.6 起独占一位（1024）；3.5 为 0（无此语义） */
export const VUE_EFFECT_FLAG_STOP = stop;

/**
 * 暂停或已停止的 effect 不应该再往 Vue 的更新队列里塞任务。
 * 3.6 的默认 `notify()` 自带 `PAUSED` 判断（`if (!(flags & PAUSED) && this.dirty) run()`），
 * 我们覆盖了 `notify()`，所以必须自己补上；3.5 走 `trigger()` → `scheduler`，
 * 暂停由 Vue 内部处理，这里判断同样成立。
 */
export function isSuspendedEffect(effect: ReactiveEffect): boolean {
  const flags = (effect as EffectWithFlags).flags ?? 0;
  return (flags & (VUE_EFFECT_FLAG_PAUSED | VUE_EFFECT_FLAG_STOP)) !== 0;
}
