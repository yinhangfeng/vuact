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
