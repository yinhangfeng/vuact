import { describe, expect, it, vi } from 'vitest';
import { HookType, runCommitPhaseJobs } from '../hooks';
import { createRenderContext } from '../render-context';

/**
 * commit 阶段 setState 批量的内部不变量。走 `runCommitPhaseJobs` 的公开入口，
 * 但用最小假 hook/instance 把几条 render 层看不出来的规则钉死：
 * - 已卸载实例上的批次不再 enqueue；
 * - reducer 批次存的是算好的 state，原始 action 不回放（reducer 只跑一次）；
 * - 已有普通待处理更新时只并入队列，不在排空阶段急算。
 */
function stateHook(extra: Record<string, any> = {}) {
  return {
    type: HookType.State,
    value: [0, () => {}],
    pendingActions: [] as any[],
    pendingActionIndex: 0,
    ...extra,
  } as any;
}

function fakeInstance(vInstance: Record<string, any> = {}) {
  return {
    vInstance,
    enqueueForceUpdate: vi.fn(),
  } as any;
}

describe('commit 阶段批量的内部不变量', () => {
  it('已卸载的实例不再收到更新', () => {
    const renderContext = createRenderContext() as any;
    const hook = stateHook();
    const instance = fakeInstance({ isUnmounted: true });

    runCommitPhaseJobs(renderContext, () => {
      hook.pendingCommitActions = [1];
      renderContext.pendingCommitStateEntries = [{ hook, instance }];
    });

    expect(instance.enqueueForceUpdate).not.toHaveBeenCalled();
    expect(hook.pendingActions).toEqual([]);
  });

  it('reducer 批次只存算好的 state，原始 action 不回放', () => {
    const renderContext = createRenderContext() as any;
    const reducer = vi.fn((state: number, action: number) => state + action);
    const hook = stateHook({
      type: HookType.Reducer,
      value: [0, () => {}],
      reducer,
    });
    const instance = fakeInstance();
    const action = 2;

    runCommitPhaseJobs(renderContext, () => {
      hook.pendingCommitActions = [action];
      renderContext.pendingCommitStateEntries = [{ hook, instance }];
    });

    // 排空时只算一次
    expect(reducer).toHaveBeenCalledTimes(1);
    expect(instance.enqueueForceUpdate).toHaveBeenCalledTimes(1);
    // 入队的是结果，不是原始 action（否则 render 里会再跑一次 reducer）
    expect(hook.pendingActions).toHaveLength(1);
    expect(hook.pendingActions[0]).not.toBe(action);
  });

  it('已有普通待处理更新时只并入队列，不在排空阶段急算', () => {
    const renderContext = createRenderContext() as any;
    const reducer = vi.fn((state: number, action: number) => state + action);
    const hook = stateHook({
      type: HookType.Reducer,
      value: [0, () => {}],
      pendingActions: [1],
      reducer,
    });
    const instance = fakeInstance();

    runCommitPhaseJobs(renderContext, () => {
      hook.pendingCommitActions = [2];
      renderContext.pendingCommitStateEntries = [{ hook, instance }];
    });

    expect(reducer).not.toHaveBeenCalled();
    expect(hook.pendingActions).toEqual([1, 2]);
    expect(instance.enqueueForceUpdate).toHaveBeenCalledTimes(1);
  });

  it('净结果与上次相同时整批丢弃，不 enqueue', () => {
    const renderContext = createRenderContext() as any;
    const hook = stateHook();
    const instance = fakeInstance();

    runCommitPhaseJobs(renderContext, () => {
      hook.pendingCommitActions = [0];
      renderContext.pendingCommitStateEntries = [{ hook, instance }];
    });

    expect(instance.enqueueForceUpdate).not.toHaveBeenCalled();
    expect(hook.pendingActions).toEqual([]);
  });
});
