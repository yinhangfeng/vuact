import Reconciler from 'react-reconciler';
// 优先级与 RootTag 的数值两代不一样（React 18: DefaultEventPriority=16，
// React 19: 32），硬编码必然在另一条线上调度到 NoLane，所以直接读装着的这份。
import {
  ConcurrentRoot,
  DefaultEventPriority,
  LegacyRoot,
} from 'react-reconciler/constants';
import {
  createHostOperations,
  createHostRoot,
  snapshotHostTree,
  type HostChild,
  type HostElement,
  type HostParent,
} from './host';
import {
  createBenchmarkElement,
  createInitialState,
  type BenchmarkAction,
  type ReactLike,
} from './workload';
import {
  installMarkRecorder,
  type BenchmarkRuntime,
  type RuntimeOptions,
} from './runtime';

export async function createReactRuntime(
  options: RuntimeOptions = {}
): Promise<BenchmarkRuntime> {
  const root = createHostRoot();
  const host = createHostOperations(root);
  const marks = installMarkRecorder(false);
  const controller = {};
  const reactPackageName = 'react';
  const React = (await import(reactPackageName)) as unknown as ReactLike;
  const initialState = createInitialState({ seed: options.seed ?? 1 });
  // `flushSync` 通过宿主的 set/getCurrentUpdatePriority 把优先级（Discrete）
  // 传进 reconciler；这两个必须真的读写同一个槽，写死成默认值会让更新排到
  // DefaultLane，sync flush 拿不到它。
  const updatePriority = { current: 0 }; // 0 = NoEventPriority
  const reconciler = createReactReconciler(host, updatePriority);
  // React 19（react-reconciler 0.34）动了这两个 API：
  // - `createContainer` 从 8 个参数扩到 11 个（拆出 onUncaughtError / onCaughtError，
  //   并加了 onDefaultTransitionIndicator）；
  // - `flushSync` 改名成 `flushSyncFromReconciler`。
  // 这个基准脚本要能在两代 reconciler 下都跑，所以按能力探测走两套调用。
  const isReconciler19 =
    typeof (reconciler as any).flushSyncFromReconciler === 'function';
  // React 19 删掉了 legacy root（`ReactDOM.render` 那套），只能建 concurrent root；
  // 同步语义靠下面每次 update 都包一层 flushSync 来保证，18 保留原来的 legacy root，
  // 免得动到既有的基准口径。
  const rootTag = isReconciler19 ? ConcurrentRoot : LegacyRoot;
  const createContainer = reconciler.createContainer as unknown as (
    ...args: any[]
  ) => ReturnType<typeof reconciler.createContainer>;
  const container = isReconciler19
    ? createContainer(
        root,
        rootTag,
        null,
        false,
        null,
        '',
        reportUncaughtError,
        reportCaughtError,
        reportRecoverableError,
        () => {},
        null
      )
    : createContainer(
        root,
        rootTag,
        null,
        false,
        null,
        '',
        reportRecoverableError,
        null
      );

  function flushSync(run: () => void) {
    const reconcilerApi = reconciler as any;
    if (typeof reconcilerApi.flushSyncFromReconciler === 'function') {
      reconcilerApi.flushSyncFromReconciler(run);
    } else {
      reconcilerApi.flushSync(run);
    }
  }

  function flush() {
    reconciler.flushPassiveEffects();
  }

  return {
    runtime: 'react',
    controller,
    async renderInitial() {
      flushSync(() => {
        reconciler.updateContainer(
          createBenchmarkElement(React, { initialState, controller }),
          container,
          null,
          null
        );
      });
      flush();
    },
    async dispatch(action: BenchmarkAction) {
      if (typeof (controller as any).dispatch !== 'function') {
        throw new Error('React benchmark runtime dispatch is not ready');
      }
      flushSync(() => {
        (controller as any).dispatch(action);
      });
      flush();
    },
    getState() {
      const state = (controller as any).state;
      if (!state) {
        throw new Error('React benchmark runtime state is not ready');
      }
      return state;
    },
    snapshot() {
      return snapshotHostTree(root);
    },
    resetCounters() {
      host.resetCounters();
    },
    snapshotCounters() {
      return host.snapshotCounters();
    },
    resetMarks() {
      marks.reset();
    },
    readMarks() {
      return marks.read();
    },
    dispose() {
      reconciler.updateContainer(null, container, null, null);
      marks.dispose();
    },
  };
}

function createReactReconciler(
  host: ReturnType<typeof createHostOperations>,
  updatePriority: { current: number }
) {
  return Reconciler({
    supportsMutation: true,
    supportsPersistence: false,
    supportsHydration: false,
    isPrimaryRenderer: false,
    now: () => performance.now(),
    getRootHostContext: () => null,
    getChildHostContext: () => null,
    getPublicInstance: (instance: HostElement) => instance,
    prepareForCommit: () => null,
    resetAfterCommit: () => {},
    createInstance(type: string, props: Record<string, unknown>) {
      const element = host.createElement(type);
      patchInitialProps(host, element, props);
      return element;
    },
    appendInitialChild(parent: HostElement, child: HostChild) {
      host.insert(child, parent, null);
    },
    finalizeInitialChildren: () => false,
    prepareUpdate(
      _instance: HostElement,
      _type: string,
      oldProps: Record<string, unknown>,
      newProps: Record<string, unknown>
    ) {
      return diffProps(oldProps, newProps);
    },
    shouldSetTextContent: () => false,
    createTextInstance(text: string) {
      return host.createText(text);
    },
    scheduleTimeout: setTimeout,
    cancelTimeout: clearTimeout,
    noTimeout: -1,
    appendChild(parent: HostElement, child: HostChild) {
      host.insert(child, parent, null);
    },
    appendChildToContainer(parent: HostParent, child: HostChild) {
      host.insert(child, parent, null);
    },
    insertBefore(parent: HostElement, child: HostChild, anchor: HostChild) {
      host.insert(child, parent, anchor);
    },
    insertInContainerBefore(
      parent: HostParent,
      child: HostChild,
      anchor: HostChild
    ) {
      host.insert(child, parent, anchor);
    },
    removeChild(_parent: HostElement, child: HostChild) {
      host.remove(child);
    },
    removeChildFromContainer(_parent: HostParent, child: HostChild) {
      host.remove(child);
    },
    // React 18: commitUpdate(instance, updatePayload, type, oldProps, newProps)
    // React 19: commitUpdate(instance, type, oldProps, newProps, handle) —— 19 去掉了
    // prepareUpdate，差异要在 commitUpdate 里自己算。两种签名都接。
    commitUpdate(...args: any[]) {
      const instance = args[0] as HostElement;
      const payload = Array.isArray(args[1]) ? (args[1] as PropPatch[]) : null;
      const oldProps = (payload ? args[3] : args[2]) as Record<string, unknown>;
      const newProps = (payload ? args[4] : args[3]) as Record<string, unknown>;
      const patches = payload ?? diffProps(oldProps, newProps) ?? [];
      for (const patch of patches) {
        host.patchProp(
          instance,
          patch.key,
          patch.previousValue,
          patch.nextValue
        );
      }
    },
    commitTextUpdate(instance: HostChild, _oldText: string, newText: string) {
      if (instance.kind === 'text' || instance.kind === 'comment') {
        host.setText(instance, newText);
      }
    },
    clearContainer(parent: HostParent) {
      for (const child of [...parent.children]) {
        host.remove(child);
      }
    },
    hideInstance: () => {},
    unhideInstance: () => {},
    hideTextInstance: () => {},
    unhideTextInstance: () => {},
    detachDeletedInstance: () => {},
    getCurrentEventPriority: () => DefaultEventPriority,
    // React 19（reconciler 0.34）把 update priority 也交给宿主；18 的 legacy root
    // 不读这两个，所以直接跟着 reconciler 自己的读写走即可。
    getCurrentUpdatePriority: () => updatePriority.current,
    setCurrentUpdatePriority: (priority: number) => {
      updatePriority.current = priority;
    },
    resolveUpdatePriority: () =>
      updatePriority.current !== 0
        ? updatePriority.current
        : DefaultEventPriority,
    beforeActiveInstanceBlur: () => {},
    afterActiveInstanceBlur: () => {},
    preparePortalMount: () => {},
    prepareScopeUpdate: () => {},
    getInstanceFromScope: () => null,
    shouldAttemptEagerTransition: () => false,
    trackSchedulerEvent: () => {},
    resolveEventType: () => null,
    resolveEventTimeStamp: () => -1.1,
    maySuspendCommit: () => false,
    preloadInstance: () => true,
    startSuspendingCommit: () => {},
    suspendInstance: () => {},
    waitForCommitToBeReady: () => null,
    NotPendingTransition: null,
    HostTransitionContext: {},
  } as any);
}

interface PropPatch {
  key: string;
  previousValue: unknown;
  nextValue: unknown;
}

function patchInitialProps(
  host: ReturnType<typeof createHostOperations>,
  element: HostElement,
  props: Record<string, unknown>
) {
  for (const [key, value] of Object.entries(props)) {
    if (key !== 'children') {
      host.patchProp(element, key, undefined, value);
    }
  }
}

function diffProps(
  oldProps: Record<string, unknown>,
  newProps: Record<string, unknown>
): PropPatch[] | null {
  const patches: PropPatch[] = [];
  for (const key of Object.keys(oldProps)) {
    if (key !== 'children' && !(key in newProps)) {
      patches.push({ key, previousValue: oldProps[key], nextValue: undefined });
    }
  }
  for (const [key, nextValue] of Object.entries(newProps)) {
    if (key !== 'children' && !Object.is(oldProps[key], nextValue)) {
      patches.push({ key, previousValue: oldProps[key], nextValue });
    }
  }
  return patches.length ? patches : null;
}

function reportRecoverableError(error: unknown) {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(error);
  }
}

// React 19 的 createContainer 把错误回调拆成三个；基准脚本只需要别把错误吞掉。
function reportUncaughtError(error: unknown) {
  console.error('[benchmark] uncaught', error);
}

function reportCaughtError(error: unknown) {
  console.error('[benchmark] caught', error);
}
