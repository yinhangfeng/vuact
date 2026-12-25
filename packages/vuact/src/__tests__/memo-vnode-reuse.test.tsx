import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick, ref, render } from 'vue';
import {
  createContext,
  createElement,
  memo,
  r2v,
  useContext,
  useState,
} from 'vuact';
import { globalConfig } from '../config';
import { currentRenderingInstance } from '../render-context';

const originalReuse = globalConfig.memoVNodeReuse;

afterEach(() => {
  globalConfig.memoVNodeReuse = originalReuse;
});

function useReuse(mode: 'off' | 'shallow' = 'shallow') {
  globalConfig.memoVNodeReuse = mode;
}

function mount(node: any) {
  const container = document.createElement('div');
  render(node, container);
  return {
    container,
    unmount: () => render(null, container),
  };
}

describe('memoVNodeReuse', () => {
  it('reuses the previous vnode so the memo child is not updated at all', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let renders = 0;
    let childInstance: any;

    const Row = memo(function Row(props: { label: string }) {
      renders++;
      childInstance = currentRenderingInstance;
      return createElement('span', null, props.label);
    });

    function App() {
      // 读 vue ref 让父组件在本轮更新中被重新渲染
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Row, { key: 'a', label: 'x' })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<div><span>x</span></div>');
    expect(renders).toBe(1);

    const firstElement = childInstance.element;
    const firstVNode = childInstance.vInstance.vnode;

    tick.value = 1;
    await nextTick();

    // 子组件完全没有重渲染
    expect(renders).toBe(1);
    // 复用的是同一个 vnode，子组件拿到的还是上一轮的 element
    expect(childInstance.vInstance.vnode).toBe(firstVNode);
    expect(childInstance.element).toBe(firstElement);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    unmount();
  });

  it('keeps the old behavior when reuse is off', async () => {
    useReuse('off');
    const tick = ref(0);
    let renders = 0;
    let childInstance: any;

    const Row = memo(function Row(props: { label: string }) {
      renders++;
      childInstance = currentRenderingInstance;
      return createElement('span', null, props.label);
    });

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Row, { key: 'a', label: 'x' })
      );
    }

    const { unmount } = mount(h(r2v(App) as any));
    const firstElement = childInstance.element;
    const firstVNode = childInstance.vInstance.vnode;

    tick.value = 1;
    await nextTick();

    // memo 仍然跳过了渲染，但走的还是「新建 vnode + shouldComponentUpdate」那条路
    expect(renders).toBe(1);
    expect(childInstance.vInstance.vnode).not.toBe(firstVNode);
    expect(childInstance.element).not.toBe(firstElement);

    unmount();
  });

  it('still re-renders the child when props change', async () => {
    useReuse('shallow');
    const label = ref('x');
    let renders = 0;
    let childInstance: any;

    const Row = memo(function Row(props: { label: string }) {
      renders++;
      childInstance = currentRenderingInstance;
      return createElement('span', null, props.label);
    });

    function App() {
      return createElement(
        'div',
        null,
        createElement(Row, { key: 'a', label: label.value })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    label.value = 'y';
    await nextTick();

    expect(renders).toBe(2);
    expect(container.innerHTML).toBe('<div><span>y</span></div>');

    unmount();
  });

  it('does not block context updates even though props are unchanged', async () => {
    useReuse('shallow');
    const Ctx = createContext('default');
    const value = ref('v1');
    let renders = 0;
    let seen: string | undefined;

    const Child = memo(function Child() {
      renders++;
      seen = useContext(Ctx);
      return createElement('span', null, seen);
    });

    function App() {
      return createElement(
        Ctx.Provider,
        { value: value.value },
        createElement(Child, { key: 'a' })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<span>v1</span>');
    expect(renders).toBe(1);

    value.value = 'v2';
    await nextTick();

    // context 走子组件自己的响应式依赖，复用不能把它挡掉
    expect(seen).toBe('v2');
    expect(renders).toBe(2);
    expect(container.innerHTML).toBe('<span>v2</span>');

    unmount();
  });

  it('keeps re-rendering non-memo children', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let renders = 0;

    function Plain(props: { label: string }) {
      renders++;
      return createElement('span', null, props.label);
    }

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Plain, { key: 'a', label: 'x' })
      );
    }

    mount(h(r2v(App) as any));
    expect(renders).toBe(1);

    tick.value = 1;
    await nextTick();

    expect(renders).toBe(2);
  });

  it('never shares one vnode between duplicate keys', async () => {
    useReuse('shallow');
    const tick = ref(0);

    const Item = memo(function Item(props: { label: string }) {
      return createElement('span', null, props.label);
    });

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Item, { key: 'dup', label: 'A' }),
        createElement(Item, { key: 'dup', label: 'B' })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<div><span>A</span><span>B</span></div>');

    tick.value = 1;
    await nextTick();
    expect(container.innerHTML).toBe('<div><span>A</span><span>B</span></div>');

    tick.value = 2;
    await nextTick();
    expect(container.innerHTML).toBe('<div><span>A</span><span>B</span></div>');

    unmount();
  });

  it('moves reused vnodes on keyed reorder', async () => {
    useReuse('shallow');
    const order = ref<'ab' | 'ba'>('ab');

    const Item = memo(function Item(props: { label: string }) {
      return createElement('li', null, props.label);
    });

    function App() {
      const ids = order.value === 'ab' ? ['a', 'b'] : ['b', 'a'];
      return createElement(
        'ul',
        null,
        ids.map((id) => createElement(Item, { key: id, label: id }))
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<ul><li>a</li><li>b</li></ul>');

    order.value = 'ba';
    await nextTick();
    expect(container.innerHTML).toBe('<ul><li>b</li><li>a</li></ul>');

    unmount();
  });

  it('drops cached vnodes for removed keys', async () => {
    useReuse('shallow');
    const items = ref(['a', 'b', 'c']);
    let renders = 0;

    const Item = memo(function Item(props: { label: string }) {
      renders++;
      return createElement('li', null, props.label);
    });

    function App() {
      return createElement(
        'ul',
        null,
        items.value.map((id) => createElement(Item, { key: id, label: id }))
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<ul><li>a</li><li>b</li><li>c</li></ul>');
    expect(renders).toBe(3);

    items.value = ['a', 'c'];
    await nextTick();
    expect(container.innerHTML).toBe('<ul><li>a</li><li>c</li></ul>');

    // 删掉的那一项不能残留在缓存里把位置串掉
    items.value = ['a', 'c', 'd'];
    await nextTick();
    expect(container.innerHTML).toBe('<ul><li>a</li><li>c</li><li>d</li></ul>');

    unmount();
  });

  it('re-renders when the ref changes', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let renders = 0;

    const Item = memo(function Item(props: { label: string }) {
      renders++;
      return createElement('span', null, props.label);
    });

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Item as any, { key: 'a', label: 'x', ref: () => {} })
      );
    }

    mount(h(r2v(App) as any));
    expect(renders).toBe(1);

    tick.value = 1;
    await nextTick();
    // ref 每次都是新函数 → 不能复用
    expect(renders).toBe(2);
  });

  it('mounts and unmounts a memo child with state', async () => {
    useReuse('shallow');
    const shown = ref(true);

    const Counter = memo(function Counter() {
      const [n, setN] = useState(0);
      return createElement('button', { onClick: () => setN(n + 1) }, `n:${n}`);
    });

    function App() {
      return createElement(
        'div',
        null,
        shown.value ? createElement(Counter, { key: 'c' }) : null
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<div><button>n:0</button></div>');

    (container.querySelector('button') as HTMLButtonElement).click();
    await nextTick();
    expect(container.innerHTML).toBe('<div><button>n:1</button></div>');

    shown.value = false;
    await nextTick();
    expect(container.innerHTML).toBe('<div></div>');

    shown.value = true;
    await nextTick();
    expect(container.innerHTML).toBe('<div><button>n:0</button></div>');

    unmount();
  });
});
