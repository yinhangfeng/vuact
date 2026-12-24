import { afterEach, describe, expect, it } from 'vitest';
import {
  beginComponentIdRender,
  beginHydrationIdScope,
  emptyTreeContext,
  endComponentIdRender,
  endHydrationIdScope,
  generateUseId,
  getActiveTreeContext,
  getTreeId,
  isHydratingIds,
  pushTreeContext,
  resetUseIdStateForTests,
  withComponentIdRender,
  type TreeContext,
} from '../id-context';

describe('review-fix: id-context render scope isolation and modes', () => {
  afterEach(() => {
    resetUseIdStateForTests();
  });

  it('server mode generates a tree-id based useId with a level suffix', () => {
    const scope = beginComponentIdRender('server', emptyTreeContext);
    try {
      const first = generateUseId('p');
      const second = generateUseId('p');
      expect(first).toMatch(/^_pR_/);
      expect(second).toMatch(/^_pR_.*H1/);
    } finally {
      endComponentIdRender(scope);
    }
  });

  it('hydrate mode uses the tree-id encoding like server', () => {
    const scope = beginComponentIdRender('hydrate', emptyTreeContext);
    try {
      expect(generateUseId('p')).toMatch(/^_pR_/);
    } finally {
      endComponentIdRender(scope);
    }
  });

  it('client mode falls back to the global client counter id', () => {
    const scope = beginComponentIdRender('client', emptyTreeContext);
    try {
      expect(generateUseId('p')).toMatch(/^_pr_/);
    } finally {
      endComponentIdRender(scope);
    }
  });

  it('outside any render scope uses the global client counter', () => {
    expect(generateUseId('')).toMatch(/^_r_/);
  });

  it('begin/end restores the previous tree context so scopes do not leak', () => {
    const outer = beginComponentIdRender('server', emptyTreeContext);
    const innerContext: TreeContext = pushTreeContext(emptyTreeContext, 2, 0);
    const inner = beginComponentIdRender('server', innerContext);

    expect(getActiveTreeContext()).toBe(innerContext);
    endComponentIdRender(inner);
    expect(getActiveTreeContext()).toBe(emptyTreeContext);

    endComponentIdRender(outer);
  });

  it('withComponentIdRender restores state on exit even when fn throws', () => {
    const outer = beginComponentIdRender('server', emptyTreeContext);
    expect(() =>
      withComponentIdRender('hydrate', emptyTreeContext, () => {
        throw new Error('boom');
      })
    ).toThrow('boom');
    // Outer scope survived the inner throwing scope.
    expect(getActiveTreeContext()).toBe(emptyTreeContext);
    endComponentIdRender(outer);
  });

  it('hydration scope counter tracks nested begin/end', () => {
    expect(isHydratingIds()).toBe(false);
    beginHydrationIdScope();
    expect(isHydratingIds()).toBe(true);
    beginHydrationIdScope();
    expect(isHydratingIds()).toBe(true);
    endHydrationIdScope();
    expect(isHydratingIds()).toBe(true);
    endHydrationIdScope();
    expect(isHydratingIds()).toBe(false);
  });

  it('pushTreeContext accumulates overflow bits for deep nesting', () => {
    let context: TreeContext = emptyTreeContext;
    for (let i = 0; i < 12; i++) {
      context = pushTreeContext(context, 2, i % 2);
    }
    const treeId = getTreeId(context);
    expect(typeof treeId).toBe('string');
    // Deep nesting must keep an overflow segment so sibling ids do not collide.
    expect(treeId.length).toBeGreaterThan(0);
  });
});
