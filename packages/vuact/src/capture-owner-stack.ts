import { currentRenderingInstance } from './render-context';
import type { VuactInternalInstance, VuactOwner } from './types';
import { resolveComponentName } from './error-info';

const OWNER_STACK_LIMIT = 500;

let capturedOwnerStackOverride: string | null | undefined;

export function withCapturedOwnerStack<T>(
  stack: string | null,
  fn: () => T
): T {
  const previous = capturedOwnerStackOverride;
  capturedOwnerStackOverride = stack;
  try {
    return fn();
  } finally {
    capturedOwnerStackOverride = previous;
  }
}

function getComponentName(owner: VuactOwner): string | null {
  const componentType = (owner as VuactInternalInstance).componentType;
  if (!componentType) {
    return null;
  }
  return resolveComponentName(componentType) ?? 'UnknownOwner';
}

export function captureOwnerStack(): string | null {
  if (!__DEV__) {
    return null;
  }
  if (capturedOwnerStackOverride !== undefined) {
    return capturedOwnerStackOverride;
  }

  const current = currentRenderingInstance;
  if (!current?.element) {
    return null;
  }

  let owner = (current.element._owner as VuactInternalInstance | null) ?? null;
  if (!owner) {
    return null;
  }

  let stack = '';
  let count = 0;
  while (owner && count < OWNER_STACK_LIMIT) {
    const name = getComponentName(owner);
    if (name) {
      stack += `\n    in ${name} (at **)`;
    }
    owner = (owner.element?._owner as VuactInternalInstance | null) ?? null;
    count++;
  }
  return stack || null;
}
