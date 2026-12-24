import { inject, provide, type InjectionKey } from 'vue';

export type ViewTransitionClassValue =
  | string
  | Record<string, string>
  | null
  | undefined;

export interface SSRViewTransitionContext {
  update: string;
  enter: string;
  exit: string;
  share: string;
  parentEnter: string;
  parentExit: string;
  name: string;
  autoName: string;
  nameIdx: number;
}

export interface SSRViewTransitionState {
  tagScope: number;
  viewTransition: SSRViewTransitionContext | null;
}

const NO_SCOPE = 0;
export const FALLBACK_SCOPE = 0b0000100;
export const EXIT_SCOPE = 0b0001000;
export const ENTER_SCOPE = 0b0010000;
export const UPDATE_SCOPE = 0b0100000;
export const APPEARING_SCOPE = 0b1000000;
export const PARENT_EXIT_SCOPE = 0b10000000;
export const PARENT_ENTER_SCOPE = 0b100000000;
const SUBTREE_SCOPE = ~(ENTER_SCOPE | EXIT_SCOPE);

export const SSRViewTransitionContextKey: InjectionKey<SSRViewTransitionState> =
  Symbol.for('vuact.ssr-view-transition');

let activeSSRVTState: SSRViewTransitionState | undefined;

export function getActiveSSRVTState(): SSRViewTransitionState | undefined {
  return activeSSRVTState;
}

/**
 * Clear the module-level active SSR ViewTransition state. Intended for test
 * isolation and SSR teardown; concurrent render passes should still wrap their
 * render in `withActiveSSRVTState` so state is restored rather than leaked.
 */
export function resetSSRViewTransitionForTests(): void {
  activeSSRVTState = undefined;
}

export function withActiveSSRVTState<T>(
  state: SSRViewTransitionState | undefined,
  fn: () => T
): T {
  const previous = activeSSRVTState;
  activeSSRVTState = state;
  try {
    return fn();
  } finally {
    activeSSRVTState = previous;
  }
}

export function useInjectedSSRVTState(): SSRViewTransitionState | undefined {
  return inject(SSRViewTransitionContextKey, undefined);
}

export function provideSSRVTState(state: SSRViewTransitionState): void {
  provide(SSRViewTransitionContextKey, state);
}

export function createEmptySSRVTState(): SSRViewTransitionState {
  return { tagScope: NO_SCOPE, viewTransition: null };
}

function getClassNameByType(
  classByType: ViewTransitionClassValue
): string | null | undefined {
  if (classByType == null || typeof classByType === 'string') {
    return classByType;
  }
  return classByType.default;
}

export function getViewTransitionClassName(
  defaultClass: ViewTransitionClassValue,
  eventClass: ViewTransitionClassValue
): string | null | undefined {
  const className = getClassNameByType(defaultClass);
  const eventClassName = getClassNameByType(eventClass);
  if (eventClassName == null) {
    return className === 'auto' ? null : className;
  }
  if (eventClassName === 'auto') {
    return null;
  }
  return eventClassName;
}

export function createViewTransitionSSRState(
  parentState: SSRViewTransitionState,
  props: Record<string, any>,
  autoName: string
): SSRViewTransitionState {
  const updateRaw = getViewTransitionClassName(props.default, props.update);
  const enterRaw = getViewTransitionClassName(props.default, props.enter);
  const exitRaw = getViewTransitionClassName(props.default, props.exit);
  const shareRaw = getViewTransitionClassName(props.default, props.share);
  const parentEnterRaw =
    props.parentEnter !== undefined
      ? getViewTransitionClassName(props.default, props.parentEnter)
      : undefined;
  const parentExitRaw =
    props.parentExit !== undefined
      ? getViewTransitionClassName(props.default, props.parentExit)
      : undefined;

  const update = updateRaw == null ? 'auto' : updateRaw;
  let enter = enterRaw == null ? 'auto' : enterRaw;
  let exit = exitRaw == null ? 'auto' : exitRaw;
  let share: string | null | undefined = shareRaw;
  let name: string | null = props.name == null ? null : String(props.name);

  if (name == null) {
    if (parentState.viewTransition !== null) {
      name = parentState.viewTransition.name;
      share = parentState.viewTransition.share;
    } else {
      name = 'auto';
      share = 'none';
    }
  } else if (share == null) {
    share = 'auto';
  }

  if ((parentState.tagScope & EXIT_SCOPE) === 0) {
    exit = 'none';
  }
  if ((parentState.tagScope & ENTER_SCOPE) === 0) {
    enter = 'none';
  }

  let resolvedParentEnter = 'none';
  let resolvedParentExit = 'none';
  if (
    parentEnterRaw != null &&
    (parentState.tagScope & PARENT_ENTER_SCOPE) !== 0
  ) {
    resolvedParentEnter = parentEnterRaw;
  }
  if (
    parentExitRaw != null &&
    (parentState.tagScope & PARENT_EXIT_SCOPE) !== 0
  ) {
    resolvedParentExit = parentExitRaw;
  }

  const viewTransition: SSRViewTransitionContext = {
    update,
    enter,
    exit,
    share: share == null ? 'none' : share,
    parentEnter: resolvedParentEnter,
    parentExit: resolvedParentExit,
    name,
    autoName,
    nameIdx: 0,
  };

  let subtreeScope = parentState.tagScope & SUBTREE_SCOPE;
  if (update !== 'none') {
    subtreeScope |= UPDATE_SCOPE;
  } else {
    subtreeScope &= ~UPDATE_SCOPE;
  }
  if (enter !== 'none') {
    subtreeScope |= APPEARING_SCOPE;
  }
  if (enter !== 'none') {
    subtreeScope |= PARENT_ENTER_SCOPE;
  } else if (
    (parentState.tagScope & PARENT_ENTER_SCOPE) !== 0 &&
    (parentEnterRaw === 'none' ||
      (parentEnterRaw === undefined && props.onParentEnter == null))
  ) {
    subtreeScope &= ~PARENT_ENTER_SCOPE;
  }
  if (exit !== 'none') {
    subtreeScope |= PARENT_EXIT_SCOPE;
  } else if (
    (parentState.tagScope & PARENT_EXIT_SCOPE) !== 0 &&
    (parentExitRaw === 'none' ||
      (parentExitRaw === undefined && props.onParentExit == null))
  ) {
    subtreeScope &= ~PARENT_EXIT_SCOPE;
  }

  return {
    tagScope: subtreeScope,
    viewTransition,
  };
}

function getSuspenseViewTransition(
  parentState: SSRViewTransitionState
): SSRViewTransitionContext | null {
  const parentViewTransition = parentState.viewTransition;
  if (parentViewTransition === null) {
    return null;
  }
  return {
    update: parentViewTransition.update,
    enter: 'none',
    exit: 'none',
    share: parentViewTransition.update,
    parentEnter: 'none',
    parentExit: 'none',
    name: parentViewTransition.autoName,
    autoName: parentViewTransition.autoName,
    nameIdx: 0,
  };
}

export function getSuspenseFallbackSSRState(
  parentState: SSRViewTransitionState
): SSRViewTransitionState {
  return {
    tagScope: parentState.tagScope | FALLBACK_SCOPE | EXIT_SCOPE,
    viewTransition: getSuspenseViewTransition(parentState),
  };
}

export function getSuspenseContentSSRState(
  parentState: SSRViewTransitionState
): SSRViewTransitionState {
  const viewTransition = getSuspenseViewTransition(parentState);
  let tagScope = parentState.tagScope | ENTER_SCOPE;
  if (viewTransition !== null && viewTransition.share !== 'none') {
    tagScope |= APPEARING_SCOPE;
  }
  return {
    tagScope,
    viewTransition,
  };
}

export function getClearedHostSSRVTState(
  state: SSRViewTransitionState
): SSRViewTransitionState {
  return {
    tagScope: state.tagScope & SUBTREE_SCOPE,
    viewTransition: null,
  };
}

export function applyViewTransitionAttrs(
  target: Record<string, any>,
  viewTransition: SSRViewTransitionContext
): void {
  if (viewTransition.name !== 'auto') {
    target['vt-name'] =
      viewTransition.nameIdx === 0
        ? viewTransition.name
        : viewTransition.name + '_' + viewTransition.nameIdx;
    viewTransition.nameIdx++;
  }
  target['vt-update'] = viewTransition.update;
  if (viewTransition.enter !== 'none') {
    target['vt-enter'] = viewTransition.enter;
  }
  if (viewTransition.exit !== 'none') {
    target['vt-exit'] = viewTransition.exit;
  }
  if (viewTransition.share !== 'none') {
    target['vt-share'] = viewTransition.share;
  }
  if (viewTransition.parentEnter !== 'none') {
    target['vt-parent-enter'] = viewTransition.parentEnter;
  }
  if (viewTransition.parentExit !== 'none') {
    target['vt-parent-exit'] = viewTransition.parentExit;
  }
}

export function getVNodeSSRVTState(
  vnode: any
): SSRViewTransitionState | undefined {
  return vnode?.__vuactSsrVTState;
}

export function attachVNodeSSRVTState(
  vnode: any,
  state: SSRViewTransitionState | undefined
): void {
  if (state !== undefined) {
    Object.defineProperty(vnode, '__vuactSsrVTState', {
      value: state,
      configurable: true,
      writable: true,
    });
  }
}
