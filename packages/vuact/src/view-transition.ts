import {
  defineComponent,
  getCurrentInstance,
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  type ComponentInternalInstance,
} from 'vue';
import {
  isInTransition,
  isViewTransitionUpdateInstance,
  getActiveTransitionTypes,
} from './transition';
import { useConfig } from './config';
import {
  SSRViewTransitionContextKey,
  createEmptySSRVTState,
  createViewTransitionSSRState,
  getVNodeSSRVTState,
  provideSSRVTState,
  withActiveSSRVTState,
  type SSRViewTransitionState,
} from './ssr-view-transition';

type ViewTransitionClassValue =
  | string
  | Record<string, string>
  | undefined
  | null;

export interface ViewTransitionProps {
  name?: string;
  default?: ViewTransitionClassValue;
  enter?: ViewTransitionClassValue;
  exit?: ViewTransitionClassValue;
  share?: ViewTransitionClassValue;
  update?: ViewTransitionClassValue;
  parentEnter?: ViewTransitionClassValue;
  parentExit?: ViewTransitionClassValue;
  onEnter?: ViewTransitionCallback;
  onExit?: ViewTransitionCallback;
  onShare?: ViewTransitionCallback;
  onUpdate?: ViewTransitionCallback;
  onParentEnter?: ViewTransitionCallback;
  onParentExit?: ViewTransitionCallback;
  children?: any;
}

type ViewTransitionCallback = (
  instance: any,
  types: string[]
) => void | (() => void);

interface ViewTransitionPseudoElement {
  element: null;
  animations: any[];
  animate(...args: any[]): { cancel(): void; finished: Promise<void> };
  getAnimations(): any[];
  getComputedStyle(): Record<string, string>;
}

function createPseudoElement(): ViewTransitionPseudoElement {
  return {
    element: null,
    animations: [],
    animate() {
      return {
        cancel() {},
        finished: Promise.resolve(),
      };
    },
    getAnimations() {
      return [];
    },
    getComputedStyle() {
      return {};
    },
  };
}

function createViewTransitionInstance(name: string | null) {
  return {
    name,
    group: createPseudoElement(),
    imagePair: createPseudoElement(),
    old: createPseudoElement(),
    new: createPseudoElement(),
  };
}

interface ViewTransitionHandle {
  vInstance: ComponentInternalInstance;
  parentHandle: ViewTransitionHandle | null;
  props: ViewTransitionProps;
  instance: ReturnType<typeof createViewTransitionInstance>;
  autoName: string | null;
  // Transition types captured at mark time (mount/update/unmount) so a later
  // flush does not read stale types from an already-finished transition.
  types: string[];
}

const handleByInstance = new WeakMap<
  ComponentInternalInstance,
  ViewTransitionHandle
>();
let viewTransitionClientId = 0;

function getViewTransitionName(handle: ViewTransitionHandle): string {
  const explicit = handle.props.name;
  if (explicit != null && explicit !== 'auto') {
    return explicit;
  }
  if (handle.autoName == null) {
    handle.autoName = `_t_${(viewTransitionClientId++).toString(32)}_`;
  }
  return handle.autoName;
}

function getHandleInstance(handle: ViewTransitionHandle) {
  if (!handle.instance.name) {
    handle.instance = createViewTransitionInstance(
      getViewTransitionName(handle)
    );
  }
  return handle.instance;
}

function getClassNameByType(
  classByType: ViewTransitionClassValue,
  activeTypes: string[]
): string | null | undefined {
  if (classByType == null || typeof classByType === 'string') {
    return classByType;
  }
  let className: string | null = null;
  for (const type of activeTypes) {
    const match = classByType[type];
    if (match != null) {
      if (match === 'none') {
        return 'none';
      }
      className = className == null ? match : `${className} ${match}`;
    }
  }
  if (className == null) {
    return classByType.default;
  }
  return className;
}

function getViewTransitionClassName(
  defaultClass: ViewTransitionClassValue,
  eventClass: ViewTransitionClassValue,
  activeTypes: string[]
): string | null | undefined {
  const className = getClassNameByType(defaultClass, activeTypes);
  const eventClassName = getClassNameByType(eventClass, activeTypes);
  if (eventClassName == null) {
    return className === 'auto' ? null : className;
  }
  if (eventClassName === 'auto') {
    return null;
  }
  return eventClassName;
}

function isTransitionContext(vInstance: ComponentInternalInstance): boolean {
  if (isInTransition()) {
    return true;
  }
  let current: any = vInstance;
  while (current) {
    if (isViewTransitionUpdateInstance(current)) {
      return true;
    }
    current = current.parent;
  }
  return false;
}

interface PendingViewTransitions {
  entered: Set<ViewTransitionHandle>;
  exited: Set<ViewTransitionHandle>;
  updated: Set<ViewTransitionHandle>;
  scheduled: boolean;
}

let pending: PendingViewTransitions = {
  entered: new Set(),
  exited: new Set(),
  updated: new Set(),
  scheduled: false,
};

function scheduleFlush() {
  if (pending.scheduled) {
    return;
  }
  pending.scheduled = true;
  queueMicrotask(flushViewTransitions);
}

function typesFor(handle: ViewTransitionHandle, fallback: string[]): string[] {
  return handle.types.length ? handle.types : fallback;
}

function invokeCallback(
  handle: ViewTransitionHandle,
  callback: ViewTransitionCallback | undefined,
  activeTypes: string[]
) {
  if (typeof callback !== 'function') {
    return;
  }
  callback(getHandleInstance(handle), typesFor(handle, activeTypes));
}

function buildChildrenMap(handles: Set<ViewTransitionHandle>) {
  const childrenMap = new Map<ViewTransitionHandle, ViewTransitionHandle[]>();
  for (const handle of handles) {
    let ancestor = handle.parentHandle;
    while (ancestor && !handles.has(ancestor)) {
      ancestor = ancestor.parentHandle;
    }
    if (ancestor) {
      const children = childrenMap.get(ancestor);
      if (children) {
        children.push(handle);
      } else {
        childrenMap.set(ancestor, [handle]);
      }
    }
  }
  return childrenMap;
}

function isTopLevel(
  handle: ViewTransitionHandle,
  handles: Set<ViewTransitionHandle>
) {
  let ancestor = handle.parentHandle;
  while (ancestor) {
    if (handles.has(ancestor)) {
      return false;
    }
    ancestor = ancestor.parentHandle;
  }
  return true;
}

function runParentRelay(
  outer: ViewTransitionHandle,
  childrenMap: Map<ViewTransitionHandle, ViewTransitionHandle[]>,
  direction: 'enter' | 'exit',
  activeTypes: string[]
) {
  const walk = (parent: ViewTransitionHandle) => {
    const children = childrenMap.get(parent);
    if (!children) {
      return;
    }
    for (const child of children) {
      const props = child.props;
      const childTypes = typesFor(child, activeTypes);
      const classProp =
        direction === 'enter' ? props.parentEnter : props.parentExit;
      const handler =
        direction === 'enter' ? props.onParentEnter : props.onParentExit;
      const hasClass = classProp !== undefined;
      const hasHandler = typeof handler === 'function';
      if (!hasClass && !hasHandler) {
        continue;
      }
      let relay = true;
      if (hasClass) {
        const className = getViewTransitionClassName(
          props.default,
          classProp,
          childTypes
        );
        if (className === 'none') {
          relay = false;
        } else if (hasHandler) {
          invokeCallback(child, handler, childTypes);
        }
      } else if (hasHandler) {
        invokeCallback(child, handler, childTypes);
      }
      if (relay) {
        walk(child);
      }
    }
  };
  walk(outer);
}

/**
 * Flush timing (M-B3):
 * - Handles are recorded on mount/update/unmount, then the flush runs in a
 *   post-commit microtask. The exit/enter/update callbacks are invoked inside
 *   the browser's `update` lifecycle: the old snapshot has already been
 *   captured, DOM/class mutations happen in `update`, and the new snapshot is
 *   taken afterward.
 * - If the browser `startViewTransition` API is unavailable, the callbacks
 *   run synchronously right after commit.
 * - Vuact commits the DOM before this flush, so the old snapshot cannot
 *   capture the pre-commit DOM; this matches the Vue-interop architecture and
 *   is a documented limitation rather than a timing bug.
 */
function runViewTransitionUpdate(callbacks: () => void) {
  const doc = typeof document !== 'undefined' ? document : null;
  const startViewTransition = doc && (doc as any).startViewTransition;
  if (typeof startViewTransition === 'function') {
    try {
      const result = startViewTransition.call(doc, { update: callbacks });
      if (result && typeof result.finished?.catch === 'function') {
        result.finished.catch(() => {});
      }
      return;
    } catch {
      // Fall through to running the callbacks without the browser API.
    }
  }
  callbacks();
}

function flushViewTransitions() {
  const current = pending;
  pending = {
    entered: new Set(),
    exited: new Set(),
    updated: new Set(),
    scheduled: false,
  };

  const { entered, exited, updated } = current;
  if (entered.size === 0 && exited.size === 0 && updated.size === 0) {
    return;
  }

  const activeTypes = getActiveTransitionTypes() ?? [];
  const enteredTopLevel = new Set<ViewTransitionHandle>();
  for (const handle of entered) {
    if (isTopLevel(handle, entered)) {
      enteredTopLevel.add(handle);
    }
  }
  const exitedTopLevel = new Set<ViewTransitionHandle>();
  for (const handle of exited) {
    if (isTopLevel(handle, exited)) {
      exitedTopLevel.add(handle);
    }
  }

  // Pair named exits and enters so they share instead of entering/exiting.
  const enteringByName = new Map<string, ViewTransitionHandle>();
  for (const handle of enteredTopLevel) {
    const name = handle.props.name;
    if (name != null && name !== 'auto') {
      enteringByName.set(name, handle);
    }
  }
  const pairedExiting = new Map<ViewTransitionHandle, ViewTransitionHandle>();
  const pairedEntering = new Map<ViewTransitionHandle, ViewTransitionHandle>();
  for (const exitingHandle of exitedTopLevel) {
    const name = exitingHandle.props.name;
    if (name == null || name === 'auto') {
      continue;
    }
    const enteringHandle = enteringByName.get(name);
    if (!enteringHandle) {
      continue;
    }
    const className = getViewTransitionClassName(
      exitingHandle.props.default,
      exitingHandle.props.share,
      typesFor(exitingHandle, activeTypes)
    );
    if (className === 'none') {
      continue;
    }
    pairedExiting.set(exitingHandle, enteringHandle);
    pairedEntering.set(enteringHandle, exitingHandle);
    enteringByName.delete(name);
  }

  const enteredChildren = buildChildrenMap(entered);
  const exitedChildren = buildChildrenMap(exited);

  const callbacks = () => {
    for (const handle of exitedTopLevel) {
      const paired = pairedExiting.get(handle);
      const handleTypes = typesFor(handle, activeTypes);
      if (paired) {
        const className = getViewTransitionClassName(
          handle.props.default,
          handle.props.share,
          handleTypes
        );
        if (className !== 'none') {
          invokeCallback(handle, handle.props.onShare, handleTypes);
        }
        continue;
      }
      const exitClass = getViewTransitionClassName(
        handle.props.default,
        handle.props.exit,
        handleTypes
      );
      if (exitClass === 'none') {
        continue;
      }
      invokeCallback(handle, handle.props.onExit, handleTypes);
      runParentRelay(handle, exitedChildren, 'exit', handleTypes);
    }

    for (const handle of enteredTopLevel) {
      if (pairedEntering.has(handle)) {
        continue;
      }
      const handleTypes = typesFor(handle, activeTypes);
      const enterClass = getViewTransitionClassName(
        handle.props.default,
        handle.props.enter,
        handleTypes
      );
      if (enterClass === 'none') {
        continue;
      }
      invokeCallback(handle, handle.props.onEnter, handleTypes);
      runParentRelay(handle, enteredChildren, 'enter', handleTypes);
    }

    for (const handle of updated) {
      if (entered.has(handle) || exited.has(handle)) {
        continue;
      }
      const handleTypes = typesFor(handle, activeTypes);
      const updateClass = getViewTransitionClassName(
        handle.props.default,
        handle.props.update,
        handleTypes
      );
      if (updateClass === 'none') {
        continue;
      }
      invokeCallback(handle, handle.props.onUpdate, handleTypes);
    }
  };

  const hasTopLevelEntranceOrExit =
    enteredTopLevel.size > 0 || exitedTopLevel.size > 0;
  const hasUpdated = updated.size > 0;
  if (!hasTopLevelEntranceOrExit && !hasUpdated) {
    return;
  }

  runViewTransitionUpdate(callbacks);
}

function findParentHandle(
  vInstance: ComponentInternalInstance
): ViewTransitionHandle | null {
  let current: any = vInstance.parent;
  while (current) {
    const handle = handleByInstance.get(current);
    if (handle) {
      return handle;
    }
    current = current.parent;
  }
  return null;
}

const VuactViewTransitionComponent = defineComponent({
  name: 'ViewTransition',
  inheritAttrs: false,
  props: {
    name: String,
    default: [String, Object],
    enter: [String, Object],
    exit: [String, Object],
    share: [String, Object],
    update: [String, Object],
    parentEnter: [String, Object],
    parentExit: [String, Object],
    onEnter: Function,
    onExit: Function,
    onShare: Function,
    onUpdate: Function,
    onParentEnter: Function,
    onParentExit: Function,
  },
  setup(props, { slots }) {
    const vInstance = getCurrentInstance()!;
    const config = useConfig();
    const injectedVTState = inject(SSRViewTransitionContextKey, undefined);
    let ssrNextState: SSRViewTransitionState | undefined;
    if (config.isSSR) {
      const parentVTState =
        getVNodeSSRVTState(vInstance.vnode) ??
        injectedVTState ??
        createEmptySSRVTState();
      const explicitName =
        props.name != null && props.name !== 'auto' ? props.name : null;
      let autoName: string;
      if (explicitName) {
        autoName = explicitName;
      } else {
        const configAny = config as any;
        const id = configAny.__vuactVTId ?? 0;
        configAny.__vuactVTId = id + 1;
        autoName = `_R_${id}_`;
      }
      ssrNextState = createViewTransitionSSRState(
        parentVTState,
        props as any,
        autoName
      );
      provideSSRVTState(ssrNextState);
    }
    const handle: ViewTransitionHandle = {
      vInstance,
      parentHandle: null,
      props: props as any,
      instance: createViewTransitionInstance(null),
      autoName: null,
      types: [],
    };
    handle.parentHandle = findParentHandle(vInstance);
    handleByInstance.set(vInstance, handle);

    onMounted(() => {
      if (!isTransitionContext(vInstance)) {
        return;
      }
      handle.types = getActiveTransitionTypes() ?? [];
      pending.entered.add(handle);
      scheduleFlush();
    });

    onUpdated(() => {
      if (!isTransitionContext(vInstance)) {
        return;
      }
      if (pending.entered.has(handle) || pending.exited.has(handle)) {
        return;
      }
      handle.types = getActiveTransitionTypes() ?? [];
      pending.updated.add(handle);
      scheduleFlush();
    });

    onBeforeUnmount(() => {
      if (!isTransitionContext(vInstance)) {
        return;
      }
      handle.types = getActiveTransitionTypes() ?? [];
      pending.updated.delete(handle);
      pending.exited.add(handle);
      scheduleFlush();
    });

    if (config.isSSR) {
      return () => withActiveSSRVTState(ssrNextState, () => slots.default?.());
    }
    return () => slots.default?.();
  },
});

(VuactViewTransitionComponent as any).__vuactViewTransition = true;

export const VuactViewTransition = VuactViewTransitionComponent;

export function resetViewTransitionsForTests() {
  pending = {
    entered: new Set(),
    exited: new Set(),
    updated: new Set(),
    scheduled: false,
  };
  viewTransitionClientId = 0;
}
