import { describe, expect, it, vi } from 'vitest';
import { reactRefToVueRef, setRef } from '../ref';
import type { RenderContext } from '../render-context';

describe('ref internal bridge', () => {
  it('creates and reuses a Vue ref wrapper for React callback refs', () => {
    const values: any[] = [];
    const ref: any = (value: any) => values.push(value);

    const vRef = reactRefToVueRef(ref);
    const reused = reactRefToVueRef(ref);

    expect(reused).toBe(vRef);
    expect(ref._$v_ref).toBe(vRef);
    expect(vRef.__v_isRef).toBe(true);

    vRef.value = 'mounted';

    expect(values).toEqual(['mounted']);
  });

  it('shares one React callback ref across several values without replaying', () => {
    // React 允许同一个 callback ref 同时挂在多个元素上，每个元素各自拿到自己的值；
    // 去重只针对「同一个值重复附着」，不能被别的值顶掉
    const values: any[] = [];
    const ref: any = (value: any) => values.push(value);
    const vRef = reactRefToVueRef(ref);

    vRef.value = 'a';
    vRef.value = 'b';
    expect(values).toEqual(['a', 'b']);

    // 父级重渲染时 Vue 会拿同一个 vue ref 重放已挂载的节点
    vRef.value = 'a';
    vRef.value = 'b';
    expect(values).toEqual(['a', 'b']);

    vRef.value = null;
    expect(values).toEqual(['a', 'b', null]);
  });

  it('does not notify a stable React ref twice for the same value', () => {
    const values: any[] = [];
    const ref: any = (value: any) => values.push(value);
    const vRef = reactRefToVueRef(ref);

    vRef.value = 'mounted';
    vRef.value = 'mounted';

    expect(values).toEqual(['mounted']);
  });

  it('queues React ref updates through render context during commit', () => {
    const values: any[] = [];
    const ref: any = (value: any) => values.push(value);
    const renderContext = {
      currentUpdateRootInstance: {},
      beforeCommitQueue: [],
      commitQueue: [],
    } as unknown as RenderContext;

    const vRef = reactRefToVueRef(ref, renderContext);
    vRef('mounted');
    vRef(null);

    expect(renderContext.commitQueue).toHaveLength(1);
    expect(renderContext.beforeCommitQueue).toHaveLength(1);
    expect(values).toEqual([]);

    renderContext.commitQueue[0]();
    renderContext.beforeCommitQueue[0]();

    expect(values).toEqual(['mounted', null]);
  });

  it('runs callback ref cleanup instead of calling ref with null', () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup) as any;

    setRef(ref, 'mounted');
    setRef(ref, null);

    expect(ref).toHaveBeenCalledTimes(1);
    expect(ref).toHaveBeenCalledWith('mounted');
    expect(ref._$cleanup).toBe(cleanup);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
