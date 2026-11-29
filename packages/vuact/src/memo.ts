import type React from 'react';
import { shallowEqual } from './utils/shallow-equal';
import { createBaseElementWithDefaultProps } from './element';
import { REACT_MEMO_TYPE } from './symbols';
import type { VuactInternalFunctionInstance } from './types';
import { isReactClassComponent } from './utils/react';

export const memo: typeof React.memo = function memo(
  type: any,
  compare: any = null
) {
  const nested =
    type == null ||
    isReactClassComponent(type) ||
    type.prototype?.shouldComponentUpdate != null ||
    type.defaultProps != null;

  function Memoed(this: VuactInternalFunctionInstance, props: any) {
    if (nested) {
      return createBaseElementWithDefaultProps(
        type,
        props,
        null,
        this.element!.ref,
        undefined,
        false
      );
    }
    return type.call(this, props);
  }

  Memoed.prototype.shouldComponentUpdate = function shouldComponentUpdate(
    prevProps: any,
    nextProps: any,
    prevRef: any,
    nextRef: any
  ) {
    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.('memo.compare.calls');
    }
    if (prevRef !== nextRef) {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.('memo.compare.refChanged');
      }
      return true;
    }

    const propsEqual = compare
      ? compare(prevProps, nextProps)
      : shallowEqual(prevProps, nextProps);
    if (propsEqual) {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.('memo.compare.skipped');
      }
      return false;
    }

    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.('memo.compare.propsChanged');
    }
    return true;
  };

  Memoed.$$typeof = REACT_MEMO_TYPE;
  Memoed.type = type;
  Memoed.compare = compare;
  Memoed.displayName = `Memo(${type?.displayName || type?.name})`;
  Memoed._$forwarded = true;

  return Memoed as any;
};
