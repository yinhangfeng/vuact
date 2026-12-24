import * as vue from 'vue';

/**
 * Vue 家族内部导出、但不同版本不一定存在的 API 收口在这里。
 *
 * 为什么不用 `import { setIsHydratingEnabled } from 'vue'`：这个导出是 3.6 才加的，
 * 在 3.5 的类型里根本不存在——直接具名导入会让「装 3.5 时 typecheck 直接红」，
 * 而 vuact 支持 3.5.13+。所以按命名空间取值 + 存在性判断，类型上也不依赖它。
 */
type SetIsHydratingEnabled = (enabled: boolean) => void;

const candidate = (vue as unknown as Record<string, unknown>)[
  'setIsHydratingEnabled'
];

/**
 * 3.6：hydrate 前必须显式开启 hydration，卸载/失败时必须关掉（否则状态泄漏到后续渲染）。
 * 3.5：没有该导出，`hydrate()` 自己管理，降级成 noop。
 */
export const setHydratingEnabled: SetIsHydratingEnabled =
  typeof candidate === 'function'
    ? (candidate as SetIsHydratingEnabled)
    : () => {};
