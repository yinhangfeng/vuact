import type { VuactInternalInstance } from './types';

/**
 * 共享的组件名解析逻辑：优先取 displayName，其次 name；
 * 兼容函数组件、forwardRef/memo 包装组件（`.type`/`.render`）。
 * 供错误栈、owner stack 等多处复用，避免各处规则漂移。
 */
export function resolveComponentName(componentType: any): string | null {
  if (!componentType) {
    return null;
  }
  if (typeof componentType === 'string') {
    return componentType;
  }
  const displayName =
    componentType.displayName ||
    componentType.type?.displayName ||
    componentType.render?.displayName;
  const name =
    displayName ||
    componentType.name ||
    componentType.type?.name ||
    componentType.render?.name;
  if (!name || name === 'VuactRootComponent') {
    return null;
  }
  return name;
}

function unwrapVueInstance(vInstance: any): any {
  let current = vInstance;
  if (current && current.$) {
    current = current.$;
  }
  return current;
}

export function getComponentStackFromVueInstance(vInstance: any): string {
  let current = unwrapVueInstance(vInstance);
  if (!current) {
    return '';
  }
  if (!current.parent && current.$) {
    current = unwrapVueInstance(current.$);
  }
  const lines: string[] = [];
  const seen = new Set<any>();
  while (current && !seen.has(current)) {
    seen.add(current);
    const internal: VuactInternalInstance | undefined =
      current._$vuactInternalInstance;
    if (internal) {
      const name = resolveComponentName(internal.componentType);
      if (name) {
        lines.push(`\n    in ${name} (at **)`);
      }
    }
    current = current.parent;
  }
  return lines.join('');
}

export function getRootOptionsFromVueInstance(vInstance: any): any {
  let current = unwrapVueInstance(vInstance);
  if (!current) {
    return undefined;
  }
  const root = current.root || current;
  return (
    root?.__vuactRootOptions ||
    root?.vnode?.__vuactRootOptions ||
    current.appContext?.config?.__vuactRootOptions
  );
}
