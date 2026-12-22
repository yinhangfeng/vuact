import { describe, expect, it, vi } from 'vitest';
import { Component, createElement } from 'vuact';
import { elementToVNode } from '../element-to-vnode';
import { resolveThenable } from '../thenable';

describe('vuact error paths', () => {
  it('throws a clear error when converting an element with invalid type', () => {
    const element = createElement(null as any);

    expect(() => elementToVNode(element as any)).toThrow(
      'Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: null'
    );
  });

  it('treats updates on unmounted class components as no-ops', () => {
    class Counter extends Component {
      render() {
        return null;
      }
    }
    const instance = new Counter({}, undefined) as any;
    const callback = vi.fn();

    expect(() => instance.setState({ count: 1 }, callback)).not.toThrow();
    expect(() => instance.forceUpdate(callback)).not.toThrow();
    expect(() => instance.replaceState({ count: 2 }, callback)).not.toThrow();
    expect(callback).not.toHaveBeenCalled();
  });

  it('throws a descriptive error for rejected thenables without a reason property', () => {
    const badThenable = {
      then() {},
      status: 'rejected' as const,
    };

    expect(() => resolveThenable(badThenable as any)).toThrow(
      'A rejected Promise was passed to React without a `reason` property.'
    );
  });

  it('preserves the rejection reason when a rejected thenable provides one', () => {
    const reason = new Error('original failure');
    const thenable = {
      then() {},
      status: 'rejected' as const,
      reason,
    };

    expect(() => resolveThenable(thenable as any)).toThrow(reason);
  });
});
