import { describe, expect, it } from 'vitest';
import { h, nextTick, ref as vueRef, render } from 'vue';
import { cloneElement, createElement, forwardRef, r2v, useState } from 'vuact';

// 这一组用例锁定「callback ref 的附着/卸载时机」与 React 一致。
// 背景：sxs 接 MUI Tooltip 时，Tooltip 在 ref 回调里 setState 记住子节点
// （useForkRef + cloneElement 注入 ref）；0.3.2 里 ref 会被每次 patch 重放，
// 一路把父组件重新渲染打到递归上限。下面的期望值都是拿同形态用例在 React 19
// 上跑出来的实测序列，改这里的断言等于改兼容性契约。

function mount(node: any) {
  const container = document.createElement('div');
  render(node, container);
  return { container, unmount: () => render(null, container) };
}

describe('callback ref 附着时机与 React 一致', () => {
  it('稳定 ref：父级重渲染不重放 callback', async () => {
    const calls: string[] = [];
    const bump = vueRef(0);
    const shared = (v: any) => calls.push(v ? 'attach' : 'detach');

    function App() {
      bump.value;
      return createElement('div', { ref: shared }, 'x');
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['attach']);

    bump.value = 1;
    await nextTick();
    bump.value = 2;
    await nextTick();
    expect(calls).toEqual(['attach']);

    unmount();
  });

  it('ref 身份变了：先跑旧 ref 的 cleanup，再附着新 ref', async () => {
    const calls: string[] = [];
    const bump = vueRef(0);

    const Child = forwardRef(function Child(props: any, ref: any) {
      return createElement('a', { ref, href: '#' }, 'x');
    });

    function App() {
      const version = bump.value;
      const r = (el: any) => {
        calls.push(version === 0 ? 'A:attach' : 'B:attach');
        return () => {
          calls.push(version === 0 ? 'A:cleanup' : 'B:cleanup');
        };
      };
      return createElement(Child, { ref: r });
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['A:attach']);

    calls.length = 0;
    bump.value = 1;
    await nextTick();
    expect(calls).toEqual(['A:cleanup', 'B:attach']);

    calls.length = 0;
    unmount();
    expect(calls).toEqual(['B:cleanup']);
  });

  it('同一个 ref 挂在两个节点上：各自卸载各跑自己的 cleanup', async () => {
    const calls: string[] = [];
    const shown = vueRef(1);
    const shared = (el: any) => {
      if (el == null) {
        calls.push('null');
        return;
      }
      const id = el.textContent;
      calls.push('attach:' + id);
      return () => {
        calls.push('cleanup:' + id);
      };
    };

    function App() {
      return createElement(
        'div',
        null,
        createElement('a', { key: 'a', ref: shared }, 'A'),
        shown.value ? createElement('b', { key: 'b', ref: shared }, 'B') : null
      );
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['attach:A', 'attach:B']);

    calls.length = 0;
    shown.value = 0;
    await nextTick();
    expect(calls).toEqual(['cleanup:B']);

    calls.length = 0;
    unmount();
    expect(calls).toEqual(['cleanup:A']);
  });

  it('cloneElement 注入 ref + ref 回调里 setState：不重放、不自旋', async () => {
    // MUI Tooltip 的形态：父组件把 handleRef 通过 cloneElement 塞给子元素，
    // 并在 ref 回调里 setState 记住子节点。
    const calls: string[] = [];
    let renders = 0;

    const Child = forwardRef(function Child(props: any, ref: any) {
      return createElement('a', { ref, href: '#', ...props }, 'x');
    });

    function Tooltip(props: any) {
      renders++;
      const [node, setNode] = useState<any>(null);
      const handleRef = (el: any) => {
        calls.push(el ? 'attach' : 'detach');
        setNode(el);
      };
      return cloneElement(props.children, {
        ref: handleRef,
        'data-node': node ? 'y' : 'n',
      });
    }

    const { container } = mount(
      h(
        r2v(function App() {
          return createElement(Tooltip, null, createElement(Child, null));
        }) as any
      )
    );
    await nextTick();
    await nextTick();

    // React 19 在同形态下是 attach → detach → attach（第一次 setState 让 Tooltip
    // 重渲染，handleRef 是新函数），随后稳定下来，不会每次 patch 都重放
    expect(calls).toEqual(['attach', 'detach', 'attach']);
    expect(renders).toBeLessThanOrEqual(3);
    expect(container.innerHTML).toBe('<a href="#" data-node="y">x</a>');
  });

  it('ref 返回 cleanup 时，卸载 → 重新挂载靠新的 cleanup 收尾（StrictMode 双挂载形态）', async () => {
    const calls: string[] = [];
    const shared = (el: any) => {
      calls.push(el ? 'attach' : 'null');
      return () => {
        calls.push('cleanup');
      };
    };

    function App() {
      return createElement('div', { ref: shared }, 'x');
    }

    // StrictMode 在 vuact 里是透传，这里手工做「挂载 → 卸载 → 再挂载」
    const first = mount(h(r2v(App) as any));
    expect(calls).toEqual(['attach']);
    first.unmount();
    expect(calls).toEqual(['attach', 'cleanup']);

    const second = mount(h(r2v(App) as any));
    expect(calls).toEqual(['attach', 'cleanup', 'attach']);

    calls.length = 0;
    second.unmount();
    // 重新挂载后的 cleanup 是这一轮新记的，不能因为上一轮已经清空就丢掉
    expect(calls).toEqual(['cleanup']);
  });

  it('同 ref + 换 key 重建元素：先跑旧节点的 cleanup，再附着新节点', async () => {
    const calls: string[] = [];
    const key = vueRef(0);
    const shared = (el: any) => {
      if (el == null) {
        calls.push('null');
        return;
      }
      const id = el.dataset.id;
      calls.push('attach:' + id);
      return () => {
        calls.push('cleanup:' + id);
      };
    };

    function App() {
      return createElement('div', {
        key: key.value,
        ref: shared,
        'data-id': key.value,
      });
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['attach:0']);

    calls.length = 0;
    key.value = 1;
    await nextTick();
    expect(calls).toEqual(['cleanup:0', 'attach:1']);

    calls.length = 0;
    unmount();
    expect(calls).toEqual(['cleanup:1']);
  });

  it('对象 ref（{current}）经同一 wrapper 仍然写元素、卸载写 null', async () => {
    const node: { current: any } = { current: null };

    function App() {
      return createElement('div', { ref: node }, 'x');
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(node.current).toBe(container.firstElementChild);
    expect(node.current?.tagName).toBe('DIV');

    unmount();
    expect(node.current).toBeNull();
  });

  // 已知偏差：React 逐 fiber 记账，删掉先附着的兄弟只跑它自己的 cleanup；
  // Vue 的 ref 回调卸载时只给 null、拿不到是哪个节点，这里只能按「后附着先卸载」
  // 摊还，于是 cleanup 会错位落到还挂着的兄弟上。等哪天能拿到卸载的 vnode 再修，
  // 届时这条 it.fails 会因为「意外通过」而报错，提醒把断言翻正。
  it.fails('已知偏差：先卸载先附着的兄弟时，cleanup 应只跑它自己的（React 语义）', async () => {
    const calls: string[] = [];
    const shown = vueRef(1);
    const shared = (el: any) => {
      if (el == null) {
        calls.push('null');
        return;
      }
      const id = el.textContent;
      calls.push('attach:' + id);
      return () => {
        calls.push('cleanup:' + id);
      };
    };

    function App() {
      return createElement(
        'div',
        null,
        shown.value ? createElement('a', { key: 'a', ref: shared }, 'A') : null,
        createElement('b', { key: 'b', ref: shared }, 'B')
      );
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['attach:A', 'attach:B']);

    // 先附着的 A 先卸载：React 只跑 cleanup:A
    calls.length = 0;
    shown.value = 0;
    await nextTick();
    expect(calls).toEqual(['cleanup:A']);

    calls.length = 0;
    unmount();
    expect(calls).toEqual(['cleanup:B']);
  });
});
