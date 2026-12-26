// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createElement, useEffect, useState } from 'vuact';
import { createRoot } from 'vuact-dom/client';

/**
 * 回调 ref 的调用时序回归。
 *
 * 背景：react-router 的 `Link` 每次渲染都会新建 `mergeRefs(...)` 函数 ref，MUI 的
 * Tooltip / ButtonBase 又把 `setChildNode` 放进 ref 回调里。如果 Vuact 把「旧 ref
 * detach（null）→ 新 ref attach」这中间的 null 当真落地，就会触发一次多余的渲染，
 * 新渲染又新建 ref，最终 Vue 报 `Maximum recursive updates exceeded`。
 */
const flush = async () => {
  await new Promise((resolve) => setTimeout(resolve, 30));
};

async function settle() {
  await flush();
  await flush();
}

describe('回调 ref 调用时序', () => {
  it('ref 身份稳定时，重渲染不再重复调用（对齐 React）', async () => {
    const calls: any[] = [];
    const ref = (el: any) => {
      calls.push(el);
    };

    function Child({ n }: { n: number }) {
      return createElement('div', { ref }, `n=${n}`);
    }

    function App() {
      const [n, setN] = useState(0);
      useEffect(() => {
        setN(1);
      }, []);
      return createElement(Child, { n });
    }

    const container = document.createElement('div');
    createRoot(container).render(createElement(App));
    await settle();

    expect(container.textContent).toBe('n=1');
    expect(calls).toHaveLength(1);
    expect(calls[0]).toBeInstanceOf(HTMLElement);
  });

  it('每次渲染新建函数 ref（react-router Link 模式）+ ref 里 setState 不进入递归', async () => {
    let renders = 0;
    const calls: Array<'attach' | 'detach'> = [];

    function App() {
      renders++;
      const [node, setNode] = useState<any>(null);
      const [, setTick] = useState(0);
      // 模拟 react-router 的 mergeRefs：每次渲染新建函数 ref
      const ref = (el: any) => {
        calls.push(el ? 'attach' : 'detach');
        setNode(el);
      };
      useEffect(() => {
        setTick(1);
      }, []);
      return createElement(
        'div',
        null,
        createElement('a', { ref, href: '#' }, 'link'),
        String(node ? 'has-node' : 'no-node')
      );
    }

    const container = document.createElement('div');
    createRoot(container).render(createElement(App));
    await settle();

    // 收敛到「有节点」的稳定态：ref 换身份时的 detach(null) → attach(el) 只发生一轮，
    // 不能因为中间那次 null 触发重渲染而无限递归
    expect(container.textContent).toBe('linkhas-node');
    expect(renders).toBeLessThanOrEqual(3);
    expect(
      calls.filter((call) => call === 'attach').length
    ).toBeLessThanOrEqual(2);
  });

  it('卸载时 ref 收到 null', async () => {
    const calls: any[] = [];
    const ref = (el: any) => {
      calls.push(el);
    };

    function App() {
      const [show, setShow] = useState(true);
      useEffect(() => {
        setShow(false);
      }, []);
      return show ? createElement('div', { ref }) : null;
    }

    const container = document.createElement('div');
    createRoot(container).render(createElement(App));
    await settle();

    expect(calls).toHaveLength(2);
    expect(calls[0]).toBeInstanceOf(HTMLElement);
    expect(calls[1]).toBeNull();
  });

  it('节点真的换了：旧 ref 收到 null，新 ref 收到新节点', async () => {
    const calls: string[] = [];
    const refA = (el: any) => {
      calls.push(el ? 'A:el' : 'A:null');
    };
    const refB = (el: any) => {
      calls.push(el ? 'B:el' : 'B:null');
    };

    function App() {
      const [useA, setUseA] = useState(true);
      useEffect(() => {
        setUseA(false);
      }, []);
      return createElement(
        useA ? 'div' : 'section',
        { ref: useA ? refA : refB },
        'x'
      );
    }

    const container = document.createElement('div');
    createRoot(container).render(createElement(App));
    await settle();

    expect(calls).toEqual(['A:el', 'A:null', 'B:el']);
  });
});
