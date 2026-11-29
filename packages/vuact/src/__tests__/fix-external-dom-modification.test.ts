import { describe, expect, it, vi } from 'vitest';
import { Comment } from 'vue';
import { fixExternalDomModification } from '../fix-external-dom-modification';

describe('fixExternalDomModification', () => {
  it('detects detached comment subTree and forces parent Vuact instance retry', () => {
    vi.useFakeTimers();
    const enqueueUpdate = vi.fn();
    const detachedComment = document.createComment('');
    const parentEl = document.createElement('div');
    const targetInternalInstance: any = {
      enqueueUpdate,
    };
    const targetVInstance: any = {
      subTree: {
        el: parentEl,
      },
      _$vuactInternalInstance: targetInternalInstance,
      parent: null,
    };
    const childVInstance: any = {
      subTree: {
        type: Comment,
        el: detachedComment,
      },
      vnode: {},
      parent: targetVInstance,
    };

    expect(() => fixExternalDomModification(childVInstance, {})).toThrow();

    expect(typeof childVInstance.vnode.key).toBe('symbol');
    expect(
      targetInternalInstance.externalDomModificationErrorCaptured
    ).toBeInstanceOf(Function);

    const captured =
      targetInternalInstance.externalDomModificationErrorCaptured;
    const error = (() => {
      try {
        fixExternalDomModification(childVInstance, {});
      } catch (e) {
        return e;
      }
    })();

    expect(captured(error)).toBe(false);
    expect(targetInternalInstance.externalDomModificationRetryCount).toBe(1);

    vi.runOnlyPendingTimers();

    expect(enqueueUpdate).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('stops retrying after the retry guard is exceeded', () => {
    vi.useFakeTimers();
    const enqueueUpdate = vi.fn();
    const detachedComment = document.createComment('');
    const targetInternalInstance: any = {
      enqueueUpdate,
      externalDomModificationRetryCount: 21,
    };
    const targetVInstance: any = {
      subTree: {
        el: document.createElement('div'),
      },
      _$vuactInternalInstance: targetInternalInstance,
      parent: null,
    };
    const childVInstance: any = {
      subTree: {
        type: Comment,
        el: detachedComment,
      },
      vnode: {},
      parent: targetVInstance,
    };

    let error: unknown;
    try {
      fixExternalDomModification(childVInstance, {});
    } catch (e) {
      error = e;
    }

    targetInternalInstance.externalDomModificationErrorCaptured(error);
    vi.runOnlyPendingTimers();

    expect(enqueueUpdate).not.toHaveBeenCalled();
    expect(targetInternalInstance.externalDomModificationRetryCount).toBe(21);
    vi.useRealTimers();
  });
});
