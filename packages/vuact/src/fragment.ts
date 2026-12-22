import type React from 'react';
import {
  defineComponent,
  getCurrentInstance,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  watch,
  type ComponentInternalInstance,
} from 'vue';
import { REACT_FRAGMENT_TYPE } from './symbols';
import { setRef } from './ref';
import { useRenderContext } from './render-context';
import { injectActivityHidden } from './activity';
import { useConfig } from './config';
import { createAnchorlessFragment } from './anchorless-fragment';

function Fragment(props: any) {
  return props.children;
}

Fragment.$$typeof = REACT_FRAGMENT_TYPE;

const ReactFragment = Fragment as typeof React.Fragment;

export interface VuactFragmentHost {
  getSubTree(): any;
  getVInstance(): ComponentInternalInstance;
  isHidden?: () => boolean;
}

export type CreateFragmentInstance = (host: VuactFragmentHost) => any;

function createDefaultFragmentInstance(host: VuactFragmentHost) {
  const instance: any = {
    _fragmentFiber: host.getVInstance(),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return true;
    },
    focus() {},
    focusLast() {},
    blur() {},
    observeUsing() {},
    unobserveUsing() {},
    getClientRects() {
      return [];
    },
    getRootNode() {
      return this;
    },
    compareDocumentPosition() {
      return 0;
    },
    scrollIntoView() {},
    syncChildren() {},
    unmount() {},
  };
  return instance;
}

const VuactFragmentComponent = defineComponent({
  name: 'Fragment',
  inheritAttrs: false,
  props: {
    fragmentRef: {
      default: null,
    },
    createFragmentInstance: {
      default: null,
    },
  },
  setup(props, { slots }) {
    const vInstance = getCurrentInstance()!;
    const renderContext = useRenderContext();
    const config = useConfig();
    const activityHidden = injectActivityHidden();
    const host: VuactFragmentHost = {
      getSubTree: () => vInstance.subTree,
      getVInstance: () => vInstance,
      isHidden: () => !!activityHidden?.value,
    };
    const createInstance: CreateFragmentInstance =
      (props.createFragmentInstance as CreateFragmentInstance | null) ??
      createDefaultFragmentInstance;
    const instance = createInstance(host);
    if (instance._fragmentFiber == null) {
      instance._fragmentFiber = vInstance;
    }

    let activeRef: any = null;

    function runBeforeCommit(job: () => void) {
      if (renderContext.currentUpdateRootInstance) {
        renderContext.beforeCommitQueue.push(job as any);
      } else {
        job();
      }
    }

    function runCommit(job: () => void) {
      if (renderContext.currentUpdateRootInstance) {
        renderContext.commitQueue.push(job as any);
      } else {
        job();
      }
    }

    function detachRef(ref: any) {
      if (ref) {
        setRef(ref, null as any);
      }
    }

    function attachRef(ref: any) {
      if (ref) {
        setRef(ref, instance);
      }
    }

    if (activityHidden) {
      watch(
        () => activityHidden.value,
        () => {
          instance.syncChildren?.();
        },
        { flush: 'post' }
      );
    }
    onMounted(() => {
      instance.syncChildren?.();
    });
    onUpdated(() => {
      instance.syncChildren?.();
    });
    onBeforeUnmount(() => {
      if (activeRef) {
        const ref = activeRef;
        activeRef = null;
        runBeforeCommit(() => detachRef(ref));
      }
      instance.unmount?.();
    });

    return () => {
      const nextRef = props.fragmentRef ?? null;
      if (nextRef !== activeRef) {
        const previousRef = activeRef;
        activeRef = nextRef;
        if (previousRef) {
          runBeforeCommit(() => detachRef(previousRef));
        }
        if (nextRef) {
          runCommit(() => attachRef(nextRef));
        }
      }
      const result = slots.default?.();
      if (!config?.isSSR && Array.isArray(result)) {
        return createAnchorlessFragment(result);
      }
      return result;
    };
  },
});

(VuactFragmentComponent as any).__vuactFragment = true;

export const VuactFragment = VuactFragmentComponent;

export { ReactFragment as Fragment };
