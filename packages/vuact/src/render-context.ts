import { inject, provide, type InjectionKey } from 'vue';
import type { VuactInternalInstance } from './types';
import type { SchedulerJob } from './scheduler';

export let currentRenderingInstance: VuactInternalInstance | undefined;

export function getCurrentRenderingInstance() {
  return currentRenderingInstance;
}

export function setCurrentRenderingInstance(
  component: VuactInternalInstance | undefined
) {
  currentRenderingInstance = component;
}

export interface RenderContext {
  currentUpdateRootInstance?: VuactInternalInstance;
  beforeCommitQueue: SchedulerJob[];
  commitQueue: SchedulerJob[];
  currentUnmountRootInstance?: VuactInternalInstance;
  unmountQueue: SchedulerJob[];
}

const RenderInjectionKey: InjectionKey<RenderContext> = Symbol.for(
  'vuact.render-context'
);

export function createRenderContext() {
  return {
    beforeCommitQueue: [],
    commitQueue: [],
    unmountQueue: [],
  };
}

export function useRenderContext() {
  let context = inject(RenderInjectionKey, undefined);
  if (context == null) {
    context = createRenderContext();
    provide(RenderInjectionKey, context);
  }
  return context;
}

/**
 * 创建并注入一个新的渲染上下文（commit/unmount 队列等）。
 * 正确拼写为 `provideRenderContext`；历史拼写 `provideRendereContext` 作为兼容别名保留。
 */
export function provideRenderContext() {
  const context = createRenderContext();
  provide(RenderInjectionKey, context);
  return context;
}

/** @deprecated 拼写有误，保留兼容别名，请改用 `provideRenderContext` */
export const provideRendereContext = provideRenderContext;
