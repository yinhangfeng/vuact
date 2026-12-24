import type React from 'react';
import {
  createVNode,
  defineComponent,
  getCurrentInstance,
  onBeforeUnmount,
  shallowRef,
  triggerRef,
} from 'vue';
import type { ComponentType } from 'react';
import { REACT_LAZY_TYPE } from './symbols';
import {
  createBaseElementWithDefaultProps,
  processDefaultProps,
} from './element';
import type { VuactComponentTypeInner, VuactElement } from './types';
import { resolveThenable, type Thenable } from './thenable';
import { reactToVue } from './react-to-vue';

function makeRejectedThenable(reason: any): Thenable<{ default: any }> {
  return {
    then() {},
    status: 'rejected',
    reason,
  } as Thenable<{ default: any }>;
}

export const lazy: typeof React.lazy = function lazy(load) {
  let thenable:
    | Thenable<{
        default: any;
      }>
    | undefined;
  // Whether the lazy component is currently mounted. The closure thenable is
  // reused across plain re-renders; a retry only happens after an unmount
  // (explicit remount), matching React's remount-retry semantics.
  let mounted = false;

  const Lazy = defineComponent({
    $$typeof: REACT_LAZY_TYPE,
    inheritAttrs: false,
    _result: null,
    setup(_, { attrs }) {
      if (!thenable || (!mounted && thenable.status === 'rejected')) {
        let loaded: Thenable<{ default: any }>;
        try {
          loaded = load();
        } catch (reason) {
          // A synchronous throw from the loader must still enter the rejected
          // state machine instead of escaping the Suspense boundary.
          loaded = makeRejectedThenable(reason);
        }
        thenable = loaded;
        if ((thenable as any).status === undefined) {
          (thenable as any).status = 'pending';
        }
        try {
          thenable.then(
            (res) => {
              if (thenable!.status === 'pending') {
                thenable!.status = 'fulfilled';
                thenable!.value = res;
              }
              Lazy._result = res?.default;
            },
            (reason) => {
              if (thenable!.status === 'pending') {
                thenable!.status = 'rejected';
                thenable!.reason = reason;
              }
            }
          );
        } catch (reason) {
          thenable.status = 'rejected';
          thenable.reason = reason;
        }
      }

      const instance = getCurrentInstance()!;
      const updateRef = shallowRef(0);
      (instance as any)._$forceUpdate = () => {
        triggerRef(updateRef);
      };

      mounted = true;
      onBeforeUnmount(() => {
        mounted = false;
      });

      return () => {
        updateRef.value;
        const component = resolveThenable(thenable!).default;
        const lazyElement = attrs.$element as VuactElement;

        const element = createBaseElementWithDefaultProps(
          component,
          lazyElement.props,
          null,
          lazyElement.ref,
          undefined,
          false
        );

        if (Lazy.defaultProps) {
          if (!component.defaultProps) {
            element.props = {
              ...element.props,
            };
          }
          processDefaultProps(element.props, Lazy.defaultProps);
        }

        return createVNode(reactToVue(component), {
          $element: element,
        });
      };
    },
  });

  // 伪装成 react-to-vue 转换过的
  (Lazy as VuactComponentTypeInner)._$vue_component = Lazy;

  return Lazy as any;
};

/**
 * 等价于 reactToVue(lazy(load))
 */
export function lazyReactToVue<T extends ComponentType<any>>(
  load: () => Promise<{ default: T }>
) {
  return reactToVue(lazy(load));
}
