// Ids are base 32 strings whose binary representation corresponds to the
// position of a node in a tree, matching React's useId tree-id algorithm.

export type TreeContext = {
  id: number;
  overflow: string;
};

export const emptyTreeContext: TreeContext = {
  id: 1,
  overflow: '',
};

export type IdGenerationMode = 'server' | 'hydrate' | 'client';

type IdRenderState = {
  mode: IdGenerationMode;
  context: TreeContext;
  localIdCounter: number;
};

let activeRenderState: IdRenderState | undefined;
let activeTreeContext: TreeContext = emptyTreeContext;
let activeHydrationScopes = 0;
let globalClientIdCounter = 0;

function getBitLength(number: number): number {
  return 32 - Math.clz32(number);
}

function getLeadingBit(id: number): number {
  return 1 << (getBitLength(id) - 1);
}

export function getTreeId(context: TreeContext): string {
  const overflow = context.overflow;
  const idWithLeadingBit = context.id;
  const id = idWithLeadingBit & ~getLeadingBit(idWithLeadingBit);
  return id.toString(32) + overflow;
}

export function pushTreeContext(
  baseContext: TreeContext,
  totalChildren: number,
  index: number
): TreeContext {
  const baseIdWithLeadingBit = baseContext.id;
  const baseOverflow = baseContext.overflow;

  const baseLength = getBitLength(baseIdWithLeadingBit) - 1;
  const baseId = baseIdWithLeadingBit & ~(1 << baseLength);

  const slot = index + 1;
  const length = getBitLength(totalChildren) + baseLength;

  if (length > 30) {
    const numberOfOverflowBits = baseLength - (baseLength % 5);
    const newOverflowBits = (1 << numberOfOverflowBits) - 1;
    const newOverflow = (baseId & newOverflowBits).toString(32);
    const restOfBaseId = baseId >> numberOfOverflowBits;
    const restOfBaseLength = baseLength - numberOfOverflowBits;
    const restOfLength = getBitLength(totalChildren) + restOfBaseLength;
    const restOfNewBits = slot << restOfBaseLength;
    const id = restOfNewBits | restOfBaseId;
    const overflow = newOverflow + baseOverflow;
    return {
      id: (1 << restOfLength) | id,
      overflow,
    };
  }

  const newBits = slot << baseLength;
  const id = newBits | baseId;
  return {
    id: (1 << length) | id,
    overflow: baseOverflow,
  };
}

export function beginComponentIdRender(
  mode: IdGenerationMode,
  context: TreeContext
) {
  const previousRenderState = activeRenderState;
  const previousTreeContext = activeTreeContext;
  const state: IdRenderState = {
    mode,
    context,
    localIdCounter: 0,
  };
  activeRenderState = state;
  activeTreeContext = context;
  return {
    state,
    previousRenderState,
    previousTreeContext,
  };
}

export function endComponentIdRender(scope: {
  state: IdRenderState;
  previousRenderState: IdRenderState | undefined;
  previousTreeContext: TreeContext;
}) {
  activeRenderState = scope.previousRenderState;
  activeTreeContext = scope.previousTreeContext;
}

export function getComponentIdRenderState(scope: { state: IdRenderState }) {
  return scope.state;
}

/**
 * Run `fn` inside a fresh component-id render scope, restoring the previous
 * render state and tree context on exit. Production-safe enter/exit wrapper
 * used to isolate one render pass / SSR request from module-level state.
 */
export function withComponentIdRender<T>(
  mode: IdGenerationMode,
  context: TreeContext,
  fn: () => T
): T {
  const scope = beginComponentIdRender(mode, context);
  try {
    return fn();
  } finally {
    endComponentIdRender(scope);
  }
}

export function getActiveTreeContext(): TreeContext {
  return activeTreeContext;
}

export function withTreeContext<T>(context: TreeContext, fn: () => T): T {
  const previousTreeContext = activeTreeContext;
  activeTreeContext = context;
  try {
    return fn();
  } finally {
    activeTreeContext = previousTreeContext;
  }
}

export function recordUseIdHook() {
  if (activeRenderState) {
    activeRenderState.localIdCounter++;
  }
}

export function generateUseId(identifierPrefix: string): string {
  recordUseIdHook();
  if (!activeRenderState) {
    const id = globalClientIdCounter++;
    return '_' + identifierPrefix + 'r_' + id.toString(32) + '_';
  }
  if (activeRenderState.mode === 'client') {
    const id = globalClientIdCounter++;
    return '_' + identifierPrefix + 'r_' + id.toString(32) + '_';
  }
  const localId = activeRenderState.localIdCounter - 1;
  const treeId = getTreeId(activeRenderState.context);
  let id = '_' + identifierPrefix + 'R_' + treeId;
  if (localId > 0) {
    id += 'H' + localId.toString(32);
  }
  id += '_';
  return id;
}

export function beginHydrationIdScope() {
  activeHydrationScopes++;
}

export function endHydrationIdScope() {
  if (activeHydrationScopes > 0) {
    activeHydrationScopes--;
  }
}

export function isHydratingIds(): boolean {
  return activeHydrationScopes > 0;
}

/**
 * Test/SSR teardown only. Remaining app-level limitation: `globalClientIdCounter`
 * is process-global, so client-mode ids stay unique across roots but the
 * counter is never reset in production. Concurrent SSR render passes must
 * wrap their work in `beginComponentIdRender`/`endComponentIdRender` (or
 * `withComponentIdRender`) so `activeRenderState`/`activeTreeContext` are
 * restored instead of leaking between requests.
 */
export function resetUseIdStateForTests() {
  activeRenderState = undefined;
  activeTreeContext = emptyTreeContext;
  activeHydrationScopes = 0;
  globalClientIdCounter = 0;
}
