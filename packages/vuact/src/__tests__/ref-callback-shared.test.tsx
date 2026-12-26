import { describe, expect, it } from 'vitest';
import { h, nextTick, ref as vueRef, render } from 'vue';
import { createElement, memo, r2v } from 'vuact';

function mount(node: any) {
  const container = document.createElement('div');
  render(node, container);
  return { container, unmount: () => render(null, container) };
}

describe('同一个 callback ref 用在多个元素上', () => {
  it('父级重渲染不会重复回调（ref 通过 props 透传给宿主）', async () => {
    const bump = vueRef(0);
    const calls: string[] = [];
    const shared = (v: any) => {
      calls.push(v == null ? 'null' : (v.tagName ?? v));
    };

    // memo 的纯函数内部把 props.ref 透传给宿主元素；同一个 callback 也挂在兄弟节点上
    const Child = memo(function Child(props: any) {
      return createElement('span', { ref: props.ref }, 'child');
    });

    function App() {
      bump.value;
      return createElement(
        'div',
        null,
        createElement(Child, { key: 'c', ref: shared }),
        createElement('b', { key: 's', ref: shared }, 'sibling')
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['SPAN', 'B']);

    calls.length = 0;
    bump.value = 1;
    await nextTick();
    // 没有节点变动时不能重放 callback
    expect(calls).toEqual([]);
    expect(container.innerHTML).toBe(
      '<div><span>child</span><b>sibling</b></div>'
    );

    unmount();
  });

  it('每个元素各自用自己的 callback 时同样不重放', async () => {
    const bump = vueRef(0);
    const calls: string[] = [];
    const childRef = (v: any) =>
      calls.push('child:' + (v == null ? 'null' : v.tagName));
    const siblingRef = (v: any) =>
      calls.push('sib:' + (v == null ? 'null' : v.tagName));

    const Child = memo(function Child(props: any) {
      return createElement('span', { ref: props.ref }, 'child');
    });

    function App() {
      bump.value;
      return createElement(
        'div',
        null,
        createElement(Child, { key: 'c', ref: childRef }),
        createElement('b', { key: 's', ref: siblingRef }, 'sibling')
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(calls).toEqual(['child:SPAN', 'sib:B']);

    calls.length = 0;
    bump.value = 1;
    await nextTick();
    expect(calls).toEqual([]);
    expect(container.innerHTML).toBe(
      '<div><span>child</span><b>sibling</b></div>'
    );

    unmount();
  });
});
