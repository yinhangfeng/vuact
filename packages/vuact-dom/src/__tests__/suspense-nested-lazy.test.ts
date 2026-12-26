// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { Suspense, act, createElement, lazy } from 'vuact';
import { createRoot } from 'vuact-dom/client';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** 排空 microtask 与调度队列，替代手写 setTimeout 轮询 */
async function tick() {
  await act(async () => {
    await Promise.resolve();
  });
}

function makeLazy(text: string, renders?: { count: number }) {
  return lazy(() => {
    renders && (renders.count += 1);
    return Promise.resolve({ default: () => createElement('b', null, text) });
  });
}

/** 把 children 原样往下传的中间组件，等价于 Outlet / 各种包装组件 */
function Passthrough({ children }: { children?: ReactNode }) {
  return children as any;
}

/** 把 children 塞进宿主元素的中间组件 */
function Wrapper({ children }: { children?: ReactNode }) {
  return createElement('div', { className: 'wrapper' }, children);
}

function mountWithFallback(children: ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  root.render(
    createElement(
      Suspense,
      { fallback: createElement('i', null, 'FB') },
      children
    )
  );
  return { container, root };
}

describe('Suspense 中的 lazy 经中间组件渲染', () => {
  it('直接子元素仍然正常渲染', async () => {
    const Page = makeLazy('直接');
    const { container, root } = mountWithFallback(createElement(Page));
    await tick();
    expect(container.textContent).toBe('直接');
    root.unmount();
    container.remove();
  });

  it('经函数组件 children 传递：解析后渲染内容', async () => {
    const Page = makeLazy('经中间组件');
    const { container, root } = mountWithFallback(
      createElement(Wrapper, null, createElement(Page))
    );
    await tick();
    // 关键断言：抛错的 lazy 组件必须被重新渲染，而不是停在注释占位
    expect(container.querySelector('.wrapper')?.textContent).toBe('经中间组件');
    expect(container.textContent).toBe('经中间组件');
    root.unmount();
    container.remove();
  });

  it('经函数组件 children 传递：挂起期间显示 fallback', async () => {
    const gate = deferred<{ default: () => any }>();
    const Page = lazy(() => gate.promise);
    const { container, root } = mountWithFallback(
      createElement(Wrapper, null, createElement(Page))
    );
    await tick();
    expect(container.textContent).toBe('FB');

    await act(async () => {
      gate.resolve({ default: () => createElement('b', null, '来了') });
      await gate.promise;
    });
    await tick();
    expect(container.textContent).toBe('来了');
    root.unmount();
    container.remove();
  });

  it('两层中间组件（等价于 Outlet 再包一层）同样能恢复', async () => {
    const Page = makeLazy('两层');
    const { container, root } = mountWithFallback(
      createElement(
        Wrapper,
        null,
        createElement(Passthrough, null, createElement(Page))
      )
    );
    await tick();
    expect(container.textContent).toBe('两层');
    root.unmount();
    container.remove();
  });

  it('同一 boundary 下多个经中间组件的 lazy 都能恢复', async () => {
    const A = makeLazy('A');
    const B = makeLazy('B');
    const { container, root } = mountWithFallback(
      createElement(
        Wrapper,
        null,
        createElement(A),
        createElement(Passthrough, null, createElement(B))
      )
    );
    await tick();
    await tick();
    expect(container.textContent).toBe('AB');
    root.unmount();
    container.remove();
  });

  it('中间组件自身也抛 thenable 时仍能恢复', async () => {
    const gate = deferred<{ default: () => any }>();
    const LazyInner = lazy(() => gate.promise);
    function ThrowingWrapper({ children }: { children?: ReactNode }) {
      // 中间组件自己也渲染一个 lazy，再带上 children
      return createElement('div', null, createElement(LazyInner), children);
    }
    const Gate = deferred<{ default: () => any }>();
    const LazyChild = lazy(() => Gate.promise);
    const { container, root } = mountWithFallback(
      createElement(ThrowingWrapper, null, createElement(LazyChild))
    );
    await tick();
    expect(container.textContent).toBe('FB');

    await act(async () => {
      gate.resolve({ default: () => createElement('b', null, 'INNER ') });
      Gate.resolve({ default: () => createElement('b', null, 'CHILD') });
      await Promise.all([gate.promise, Gate.promise]);
    });
    await tick();
    expect(container.textContent).toBe('INNER CHILD');
    root.unmount();
    container.remove();
  });

  it('解析后只重试一次（不会对同一 promise 反复重渲染）', async () => {
    const renders = { count: 0 };
    const Page = makeLazy('一次', renders);
    const { container, root } = mountWithFallback(
      createElement(Wrapper, null, createElement(Page))
    );
    await tick();
    await tick();
    expect(container.textContent).toBe('一次');
    expect(renders.count).toBe(1);
    root.unmount();
    container.remove();
  });

  it('挂起期间卸载 boundary：之后解析不会再动已卸载的树', async () => {
    const gate = deferred<{ default: () => any }>();
    const Page = lazy(() => gate.promise);
    const { container, root } = mountWithFallback(
      createElement(Wrapper, null, createElement(Page))
    );
    await tick();
    expect(container.textContent).toBe('FB');

    root.unmount();
    expect(container.textContent).toBe('');

    // 卸载后才解析：重试回调必须变成 no-op
    await act(async () => {
      gate.resolve({ default: () => createElement('b', null, '迟到') });
      await gate.promise;
    });
    await tick();
    expect(container.textContent).toBe('');
    container.remove();
  });
});
