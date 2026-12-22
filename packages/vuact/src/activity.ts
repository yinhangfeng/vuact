import {
  computed,
  defineComponent,
  getCurrentInstance,
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  Fragment as VFragment,
  Teleport,
  type ComponentInternalInstance,
  type ComputedRef,
} from 'vue';

export const activityHiddenKey: symbol = Symbol('vuact.activityHidden');

export function injectActivityHidden(): ComputedRef<boolean> | null {
  return inject(activityHiddenKey, null);
}

const hiddenElementCounts = new WeakMap<HTMLElement, number>();

function collectActivityRootElements(
  vnode: any,
  topLevel: boolean,
  result: HTMLElement[]
) {
  if (!vnode || typeof vnode !== 'object') {
    return;
  }

  if (vnode.type === Teleport) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectActivityRootElements(child, true, result);
      }
    } else {
      collectActivityRootElements(children, true, result);
    }
    return;
  }

  if (vnode.type === VFragment) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectActivityRootElements(child, topLevel, result);
      }
    }
    return;
  }

  if (typeof vnode.type === 'string') {
    if (topLevel && vnode.el && vnode.el.nodeType === 1) {
      result.push(vnode.el as HTMLElement);
    }
    // Nested portals still need their own root hosts hidden even when they
    // live inside an already-hidden host element.
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectActivityRootElements(child, false, result);
      }
    }
    return;
  }

  if (vnode.component?.subTree) {
    collectActivityRootElements(vnode.component.subTree, topLevel, result);
    return;
  }

  const children = vnode.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      collectActivityRootElements(child, topLevel, result);
    }
  }
}

function hideRootElement(element: HTMLElement, owned: Set<HTMLElement>) {
  if (owned.has(element)) {
    return;
  }
  owned.add(element);
  const count = hiddenElementCounts.get(element) ?? 0;
  hiddenElementCounts.set(element, count + 1);
  if (count === 0) {
    element.style.display = 'none';
  }
}

function showRootElement(element: HTMLElement, owned: Set<HTMLElement>) {
  if (!owned.delete(element)) {
    return;
  }
  const count = hiddenElementCounts.get(element) ?? 0;
  if (count <= 1) {
    hiddenElementCounts.delete(element);
    element.style.display = '';
  } else {
    hiddenElementCounts.set(element, count - 1);
  }
}

function syncActivityVisibility(
  vInstance: ComponentInternalInstance,
  hidden: boolean,
  owned: Set<HTMLElement>
) {
  if (hidden) {
    const roots: HTMLElement[] = [];
    collectActivityRootElements(vInstance.subTree, true, roots);
    for (const element of roots) {
      hideRootElement(element, owned);
    }
  } else {
    for (const element of Array.from(owned)) {
      showRootElement(element, owned);
    }
  }
}

const VuactActivityComponent = defineComponent({
  name: 'Activity',
  props: {
    mode: {
      type: String,
      default: 'visible',
    },
  },
  setup(props, { slots }) {
    const parentHidden = injectActivityHidden();
    const hidden = computed(
      () => props.mode !== 'visible' || !!parentHidden?.value
    );
    provide(activityHiddenKey, hidden);

    const vInstance = getCurrentInstance()!;
    const ownedHiddenElements = new Set<HTMLElement>();

    function sync() {
      syncActivityVisibility(vInstance, hidden.value, ownedHiddenElements);
    }

    onMounted(sync);
    onUpdated(sync);
    onBeforeUnmount(() => {
      for (const element of Array.from(ownedHiddenElements)) {
        showRootElement(element, ownedHiddenElements);
      }
    });

    return () => {
      // Subscribe to both parent and own visibility changes.
      hidden.value;
      return slots.default?.();
    };
  },
});

(VuactActivityComponent as any).__vuactActivity = true;

export const VuactActivity = VuactActivityComponent;

export const VuactLegacyHidden = defineComponent({
  name: 'LegacyHidden',
  setup(_, { slots }) {
    return () => slots.default?.();
  },
});
