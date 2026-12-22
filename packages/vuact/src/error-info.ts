import type { VuactInternalInstance } from './types';

function getComponentName(componentType: any): string | null {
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
      const name = getComponentName(internal.componentType);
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
