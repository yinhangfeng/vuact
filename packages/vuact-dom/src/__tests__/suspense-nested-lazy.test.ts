// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { Suspense, createElement, lazy } from 'vuact';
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

const flush = (rounds = 6) =>
  new Promise<void>((done) => {
    let i = 0;
    const step = () => {
      i += 1;
      if (i >= rounds) {
        done();
        return;
      }
      setTimeout(step, 10);
    };
    setTimeout(step, 10);
  });

function makeLazy(text: string) {
  return lazy(() =>
    Promise.resolve({ default: () => createElement('b', null, text) })
  );
}

/** 把 children 原样往下传的中间组件，等价于 Outlet / 各种包装组件 */
function Passthrough({ children }: { children?: ReactNode }) {
  return children as any;
}

/** 把 children 塞进宿主元素的中间组件 */
function Wrapper({ children }: { children?: ReactNode }) {
  return createElement('div', { className: 'wrapper' }, children);
}

describe('Suspense 中的 lazy 经中间组件渲染', () => {
  it('直接子元素仍然正常渲染', async () => {
    const Page = makeLazy('直接');
    const container = document.createElement('div');
    createRoot(container).render(
      createElement(
        Suspense,
        { fallback: createElement('i', null, 'FB') },
        createElement(Page)
      )
    );
    await flush();
    expect(container.textContent).toBe('直接');
  });

  it('经函数组件 children 传递：解析后渲染内容', async () => {
    const Page = makeLazy('经中间组件');
    const container = document.createElement('div');
    createRoot(container).render(
      createElement(
        Suspense,
        { fallback: createElement('i', null, 'FB') },
        createElement(Wrapper, null, createElement(Page))
      )
    );
    await flush();
    // 关键断言：抛错的 lazy 组件必须被重新渲染，而不是停在注释占位
    expect(container.querySelector('.wrapper')?.textContent).toBe('经中间组件');
    expect(container.textContent).toBe('经中间组件');
  });

  it('经函数组件 children 传递：挂起期间显示 fallback', async () => {
    const gate = deferred<{ default: () => any }>();
    const Page = lazy(() => gate.promise);
    const container = document.createElement('div');
    createRoot(container).render(
      createElement(
        Suspense,
        { fallback: createElement('i', null, '加载中') },
        createElement(Wrapper, null, createElement(Page))
      )
    );
    await flush();
    expect(container.textContent).toBe('加载中');

    gate.resolve({ default: () => createElement('b', null, '来了') });
    await flush();
    expect(container.textContent).toBe('来了');
  });

  it('两层中间组件（等价于 Outlet 再包一层）同样能恢复', async () => {
    const Page = makeLazy('两层');
    const container = document.createElement('div');
    createRoot(container).render(
      createElement(
        Suspense,
        { fallback: createElement('i', null, 'FB') },
        createElement(
          Wrapper,
          null,
          createElement(Passthrough, null, createElement(Page))
        )
      )
    );
    await flush();
    expect(container.textContent).toBe('两层');
  });

  it('同一 boundary 下多个经中间组件的 lazy 都能恢复', async () => {
    const A = makeLazy('A');
    const B = makeLazy('B');
    const container = document.createElement('div');
    createRoot(container).render(
      createElement(
        Suspense,
        { fallback: createElement('i', null, 'FB') },
        createElement(
          Wrapper,
          null,
          createElement(A),
          createElement(Passthrough, null, createElement(B))
        )
      )
    );
    await flush(10);
    expect(container.textContent).toBe('AB');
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
    const container = document.createElement('div');
    createRoot(container).render(
      createElement(
        Suspense,
        { fallback: createElement('i', null, 'FB') },
        createElement(ThrowingWrapper, null, createElement(LazyChild))
      )
    );
    await flush();
    expect(container.textContent).toBe('FB');

    gate.resolve({ default: () => createElement('b', null, 'INNER ') });
    Gate.resolve({ default: () => createElement('b', null, 'CHILD') });
    await flush(10);
    expect(container.textContent).toBe('INNER CHILD');
  });
});
