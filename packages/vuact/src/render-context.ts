import { inject, provide, type InjectionKey } from 'vue';
import type {
  VuactInternalFunctionInstance,
  VuactInternalInstance,
} from './types';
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
  /**
   * 正在排空 commit 队列（ref 的 attach/detach 就在这里落地）。
   *
   * React 会把 commit 阶段的 setState 批处理成一次更新，并且「净结果与上次渲染相同」时
   * 直接跳过重渲染；ref 回调里 `setState` 的组件（MUI Tooltip 的 `setChildNode`）遇到
   * 「ref 每次渲染都换新」的写法（react-router 的 `Link`）时正是靠这个不进入无限递归。
   */
  flushingCommit?: boolean;
  /** commit 阶段收到的 setState，待排空结束后统一判定 */
  pendingCommitStateEntries?: Array<{
    hook: BaseReducerHookLike;
    instance: VuactInternalFunctionInstance;
  }>;
}

/** 只用到 pendingActions/nextValue/value 这几个字段，避免 render-context 依赖 hooks 模块 */
export interface BaseReducerHookLike {
  type: number;
  value: any;
  nextValue?: any;
  pendingActions: any[];
  pendingActionIndex: number;
  pendingTransition?: boolean;
  pendingCommitActions?: any[];
  reducer?: (state: any, action: any) => any;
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
