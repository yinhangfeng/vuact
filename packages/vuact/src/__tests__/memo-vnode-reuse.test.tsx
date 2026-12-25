import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick, ref, render } from 'vue';
import {
  beginHydrationIdScope,
  Component,
  createContext,
  createElement,
  endHydrationIdScope,
  memo,
  r2v,
  useContext,
  useId,
  useState,
} from 'vuact';
import { globalConfig } from '../config';
import { shouldTrackMemoReuse } from '../element-to-vnode';
import { currentRenderingInstance } from '../render-context';

const originalReuse = globalConfig.memoVNodeReuse;

afterEach(() => {
  globalConfig.memoVNodeReuse = originalReuse;
});

function useReuse(mode: 'off' | 'shallow' = 'shallow') {
  globalConfig.memoVNodeReuse = mode;
}

/**
 * 复用是否命中，以转换层打的标记为准：这里的子组件在 memo 命中时不会重渲染，
 * vnode 身份在 defaultProps / class 这些 nested 分支上也不可靠。
 */
function trackReuseHits() {
  const hits = { count: 0 };
  const previous = (globalThis as any).__VUACT_BENCH_RECORD__;
  (globalThis as any).__VUACT_BENCH_RECORD__ = (name?: string) => {
    if (name === 'memo.reuse.hit') {
      hits.count++;
    }
  };
  return {
    hits,
    restore: () => {
      (globalThis as any).__VUACT_BENCH_RECORD__ = previous;
    },
  };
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

    const Row = memo(function Row(props: { label: string }) {
      renders++;
      return createElement('span', null, props.label);
    });

    function App() {
      return createElement(
        'div',
        null,
        createElement(Row, { key: 'a', label: label.value })
      );
    }

    const { hits, restore } = trackReuseHits();
    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    label.value = 'y';
    await nextTick();

    // props 变了就不复用，走正常的比较 + 重渲染
    expect(hits.count).toBe(0);
    expect(renders).toBe(2);
    expect(container.innerHTML).toBe('<div><span>y</span></div>');

    restore();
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

describe('memoVNodeReuse 的关闭条件', () => {
  it('只在开启、非 SSR、非 hydration 时维护缓存', () => {
    expect(shouldTrackMemoReuse({ memoVNodeReuse: 'shallow' } as any)).toBe(
      true
    );
    expect(shouldTrackMemoReuse({ memoVNodeReuse: 'off' } as any)).toBe(false);
    expect(shouldTrackMemoReuse(undefined)).toBe(false);
    expect(
      shouldTrackMemoReuse({ memoVNodeReuse: 'shallow', isSSR: true } as any)
    ).toBe(false);

    beginHydrationIdScope();
    try {
      expect(shouldTrackMemoReuse({ memoVNodeReuse: 'shallow' } as any)).toBe(
        false
      );
    } finally {
      endHydrationIdScope();
    }
  });

  it('不复用带自定义 compare 的 memo 组件', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let compareCalls = 0;
    let childInstance: any;

    const Row = memo(
      function Row(props: { label: string }) {
        childInstance = currentRenderingInstance;
        return createElement('span', null, props.label);
      },
      () => {
        compareCalls++;
        return true;
      }
    );

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Row, { key: 'a', label: 'x' })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    const firstVNode = childInstance.vInstance.vnode;

    tick.value = 1;
    await nextTick();

    // 自定义 compare 的组件仍走「新建 vnode + wrapper 里调 compare」那条路
    expect(childInstance.vInstance.vnode).not.toBe(firstVNode);
    expect(compareCalls).toBe(1);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    unmount();
  });

  it('不复用 memo 包裹的 class 组件', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let renders = 0;

    class Inner extends Component {
      render() {
        renders++;
        return createElement('span', null, 'class');
      }
    }
    const Row = memo(Inner as any);

    function App() {
      tick.value;
      return createElement('div', null, createElement(Row, { key: 'a' }));
    }

    const { hits, restore } = trackReuseHits();
    const { container, unmount } = mount(h(r2v(App) as any));

    tick.value = 1;
    await nextTick();

    expect(hits.count).toBe(0);
    expect(renders).toBe(1);
    expect(container.innerHTML).toBe('<div><span>class</span></div>');

    restore();
    unmount();
  });

  it('不复用带 defaultProps 的 memo 组件', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let renders = 0;

    function Inner(props: { label?: string }) {
      renders++;
      return createElement('span', null, props.label);
    }
    (Inner as any).defaultProps = { label: 'dflt' };
    const Row = memo(Inner as any);

    function App() {
      tick.value;
      return createElement('div', null, createElement(Row, { key: 'a' }));
    }

    const { hits, restore } = trackReuseHits();
    const { container, unmount } = mount(h(r2v(App) as any));
    // defaultProps 仍然生效
    expect(container.innerHTML).toBe('<div><span>dflt</span></div>');

    tick.value = 1;
    await nextTick();

    expect(hits.count).toBe(0);
    // props 没变，memo 仍然跳过渲染，但走的是新建 vnode + wrapper 比较那条路
    expect(renders).toBe(1);
    expect(container.innerHTML).toBe('<div><span>dflt</span></div>');

    restore();
    unmount();
  });

  it('不复用内部带 shouldComponentUpdate 的 memo 组件', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let renders = 0;

    function Inner(props: { label: string }) {
      renders++;
      return createElement('span', null, props.label);
    }
    (Inner as any).prototype.shouldComponentUpdate = () => false;
    const Row = memo(Inner as any);

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(Row as any, { key: 'a', label: 'x' })
      );
    }

    const { hits, restore } = trackReuseHits();
    const { container, unmount } = mount(h(r2v(App) as any));

    tick.value = 1;
    await nextTick();

    expect(hits.count).toBe(0);
    expect(renders).toBe(1);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    restore();
    unmount();
  });

  it('不复用没有 key 的 memo 子节点', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let childInstance: any;

    const Row = memo(function Row() {
      childInstance = currentRenderingInstance;
      return createElement('span', null, 'x');
    });

    function App() {
      tick.value;
      return createElement('div', null, createElement(Row, null));
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    const firstVNode = childInstance.vInstance.vnode;

    tick.value = 1;
    await nextTick();

    expect(childInstance.vInstance.vnode).not.toBe(firstVNode);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    unmount();
  });
});

describe('memoVNodeReuse 的跨位置与 id', () => {
  it('父级根元素类型切换后 memo 子节点跟着重挂', async () => {
    useReuse('shallow');
    const tag = ref<'div' | 'section'>('div');

    const Row = memo(function Row() {
      return createElement('span', null, 'x');
    });

    function App() {
      return createElement(
        tag.value,
        null,
        createElement(Row, { key: 'a' } as any)
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    tag.value = 'section';
    await nextTick();
    expect(container.innerHTML).toBe('<section><span>x</span></section>');

    unmount();
  });

  it('两个兄弟容器互换 memo 子节点后 DOM 仍然正确', async () => {
    useReuse('shallow');
    const swapped = ref(false);

    const Row = memo(function Row(props: { label: string }) {
      return createElement('span', null, props.label);
    });

    function App() {
      const left = createElement(Row, { key: 'a', label: 'A' });
      const right = createElement(Row, { key: 'b', label: 'B' });
      return createElement(
        'div',
        null,
        createElement('div', { key: 'c1' }, swapped.value ? right : left),
        createElement('div', { key: 'c2' }, swapped.value ? left : right)
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe(
      '<div><div><span>A</span></div><div><span>B</span></div></div>'
    );

    swapped.value = true;
    await nextTick();
    expect(container.innerHTML).toBe(
      '<div><div><span>B</span></div><div><span>A</span></div></div>'
    );

    swapped.value = false;
    await nextTick();
    expect(container.innerHTML).toBe(
      '<div><div><span>A</span></div><div><span>B</span></div></div>'
    );

    unmount();
  });

  it('hydration 阶段整体关闭复用', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let childInstance: any;

    const Row = memo(function Row() {
      childInstance = currentRenderingInstance;
      return createElement('span', null, 'x');
    });

    function App() {
      tick.value;
      return createElement('div', null, createElement(Row, { key: 'a' }));
    }

    beginHydrationIdScope();
    let mounted: ReturnType<typeof mount> | undefined;
    try {
      mounted = mount(h(r2v(App) as any));
      const firstVNode = childInstance.vInstance.vnode;

      tick.value = 1;
      await nextTick();

      // 不写缓存也不命中，仍走原来的新建 vnode + shouldComponentUpdate 路径
      expect(childInstance.vInstance.vnode).not.toBe(firstVNode);
    } finally {
      endHydrationIdScope();
      mounted?.unmount();
    }
  });

  it('复用不影响 useId，同轮兄弟 id 不重复', async () => {
    useReuse('shallow');
    const tick = ref(0);

    const A = memo(function A() {
      return createElement('span', null, useId());
    });
    const B = memo(function B() {
      return createElement('b', null, useId());
    });

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(A, { key: 'a' }),
        createElement(B, { key: 'b' })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    const readIds = () =>
      [...container.querySelectorAll('span,b')].map((el) => el.textContent);
    const firstIds = readIds();
    expect(firstIds).toHaveLength(2);
    expect(firstIds[0]).not.toBe(firstIds[1]);

    tick.value = 1;
    await nextTick();
    // 复用命中后子组件不重渲染，id 保持不变
    expect(readIds()).toEqual(firstIds);

    unmount();
  });
});
