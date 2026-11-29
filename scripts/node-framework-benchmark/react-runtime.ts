import Reconciler from 'react-reconciler';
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

const LegacyRoot = 0;
const DefaultEventPriority = 16;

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
  const reconciler = createReactReconciler(host);
  const container = reconciler.createContainer(
    root,
    LegacyRoot,
    null,
    false,
    null,
    '',
    reportRecoverableError,
    null
  );

  function flush() {
    reconciler.flushPassiveEffects();
  }

  return {
    runtime: 'react',
    controller,
    async renderInitial() {
      reconciler.flushSync(() => {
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
      reconciler.flushSync(() => {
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

function createReactReconciler(host: ReturnType<typeof createHostOperations>) {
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
    commitUpdate(
      instance: HostElement,
      updatePayload: PropPatch[],
      _type: string,
      _oldProps: Record<string, unknown>,
      _newProps: Record<string, unknown>
    ) {
      for (const patch of updatePayload) {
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
