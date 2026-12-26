import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref, render } from 'vue';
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
  v2r,
} from 'vuact';
import { REACT_PORTAL_TYPE } from '../symbols';
import { Suspense } from '../suspense';
import { Activity } from '../react';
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
  // 命中打点在 __DEV__ 下才生效，测试进程默认 NODE_ENV=test 会静默关掉，
  // 不打开的话所有「未复用」断言都会假通过。
  const previousDev = (globalThis as any).__DEV__;
  (globalThis as any).__DEV__ = true;
  (globalThis as any).__VUACT_BENCH_RECORD__ = (name?: string) => {
    if (name === 'memo.reuse.hit') {
      hits.count++;
    }
  };
  return {
    hits,
    restore: () => {
      (globalThis as any).__VUACT_BENCH_RECORD__ = previous;
      (globalThis as any).__DEV__ = previousDev;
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

  it('自定义 compare 返回相等时复用，返回不等时不复用', async () => {
    useReuse('shallow');
    const tick = ref(0);
    const variant = ref(1);
    let compareCalls = 0;
    let childInstance: any;

    const Row = memo(
      function Row(props: { label: string }) {
        childInstance = currentRenderingInstance;
        return createElement('span', null, props.label);
      },
      () => {
        compareCalls++;
        // 奇数轮认为是「没变」，偶数轮认为是「变了」
        return variant.value % 2 === 1;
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
    // compare 说相等 → 直接复用上一轮 vnode
    expect(childInstance.vInstance.vnode).toBe(firstVNode);
    expect(compareCalls).toBe(1);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    variant.value = 2;
    const { hits, restore } = trackReuseHits();
    tick.value = 2;
    await nextTick();
    // compare 说不等 → 不复用，走原来的比较 + 重渲染
    expect(hits.count).toBe(0);
    expect(childInstance.vInstance.vnode).not.toBe(firstVNode);
    expect(compareCalls).toBe(2);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');
    restore();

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

describe('memoVNodeReuse 与自定义 compare 的兼容性', () => {
  it('每轮父渲染只调用一次 compare，开启与关闭一致', async () => {
    for (const mode of ['off', 'shallow'] as const) {
      useReuse(mode);
      const tick = ref(0);
      let compareCalls = 0;
      let renders = 0;
      let childInstance: any;

      const Row = memo(
        function Row() {
          renders++;
          childInstance = currentRenderingInstance;
          return createElement('span', null, 'x');
        },
        () => {
          compareCalls++;
          return true;
        }
      );

      function App() {
        tick.value;
        return createElement('div', null, createElement(Row, { key: 'a' }));
      }

      const { container, unmount } = mount(h(r2v(App) as any));
      const firstVNode = childInstance.vInstance.vnode;

      tick.value = 1;
      await nextTick();
      expect(compareCalls, mode).toBe(1);
      expect(renders, mode).toBe(1);

      tick.value = 2;
      await nextTick();
      expect(compareCalls, mode).toBe(2);
      // 两种模式下 compare 说相等都不会重渲染子组件
      expect(renders, mode).toBe(1);
      if (mode === 'shallow') {
        expect(childInstance.vInstance.vnode).toBe(firstVNode);
      }
      expect(container.innerHTML, mode).toBe('<div><span>x</span></div>');

      unmount();
    }
  });

  it('compare 说不等时只调用一次，新 props 正常生效', async () => {
    for (const mode of ['off', 'shallow'] as const) {
      useReuse(mode);
      const tick = ref(0);
      let compareCalls = 0;
      let renders = 0;

      const Row = memo(
        function Row(props: { label: string }) {
          renders++;
          return createElement('span', null, props.label);
        },
        (prev: any, next: any) => {
          compareCalls++;
          return prev.label === next.label;
        }
      );

      function App() {
        const n = tick.value;
        return createElement(
          'div',
          null,
          createElement(Row, { key: 'a', label: `v${n}` })
        );
      }

      const { container, unmount } = mount(h(r2v(App) as any));

      tick.value = 1;
      await nextTick();
      // 转换层比过并判定不等后，会把基准挂到 vnode 上，
      // 子组件 beforeUpdate 采信后不再比第二次
      expect(compareCalls, mode).toBe(1);
      expect(renders, mode).toBe(2);
      expect(container.innerHTML, mode).toBe('<div><span>v1</span></div>');

      tick.value = 2;
      await nextTick();
      expect(compareCalls, mode).toBe(2);
      expect(renders, mode).toBe(3);
      expect(container.innerHTML, mode).toBe('<div><span>v2</span></div>');

      unmount();
    }
  });

  it('不参与复用时 compare 仍在子组件里执行', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let compareCalls = 0;
    let renders = 0;

    // 没有 key → 转换层不参与复用，compare 只能落到子组件自己的
    // shouldComponentUpdate 里，这条路径必须保持可用
    const Row = memo(
      function Row(props: { label: string }) {
        renders++;
        return createElement('span', null, props.label);
      },
      (prev: any, next: any) => {
        compareCalls++;
        return prev.label === next.label;
      }
    );

    function App() {
      const n = tick.value;
      return createElement('div', null, createElement(Row, { label: `v${n}` }));
    }

    const { container, unmount } = mount(h(r2v(App) as any));

    tick.value = 1;
    await nextTick();
    expect(compareCalls).toBe(1);
    expect(renders).toBe(2);
    expect(container.innerHTML).toBe('<div><span>v1</span></div>');

    unmount();
  });

  it('compare 只在父级传入新 element 时调用，子组件自身更新不调用', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let compareCalls = 0;
    let renders = 0;
    let bump: (() => void) | undefined;

    const Row = memo(
      function Row() {
        renders++;
        const [count, setCount] = useState(0);
        bump = () => setCount((n: number) => n + 1);
        return createElement('span', null, String(count));
      },
      () => {
        compareCalls++;
        return true;
      }
    );

    function App() {
      tick.value;
      return createElement('div', null, createElement(Row, { key: 'a' }));
    }

    const { container, unmount } = mount(h(r2v(App) as any));

    bump!();
    await nextTick();
    // 自更新没有新 element，compare 不该被调用，但渲染要正常发生
    expect(compareCalls).toBe(0);
    expect(renders).toBe(2);
    expect(container.innerHTML).toBe('<div><span>1</span></div>');

    tick.value = 1;
    bump!();
    await nextTick();
    // 父 + 子同一批次：compare 只按父渲染记一次，子状态更新照样生效
    expect(compareCalls).toBe(1);
    expect(renders).toBe(3);
    expect(container.innerHTML).toBe('<div><span>2</span></div>');

    unmount();
  });

  it('命中会跳过中间轮次，prevProps 始终是上一次真正渲染的 props', async () => {
    // 关闭复用：beforeUpdate 每轮都会更新 this.element，被跳过那轮的 props
    // 会成为下一轮的比较基准；开启复用后基准停在最后一次真正渲染的 props 上，
    // 与 React memo 的 memoizedProps 语义一致。
    const seen: Record<string, any[][]> = {};

    for (const mode of ['off', 'shallow'] as const) {
      useReuse(mode);
      const tick = ref(0);
      const calls: any[][] = [];
      seen[mode] = calls;

      const Row = memo(
        function Row(props: { label: string }) {
          return createElement('span', null, props.label);
        },
        (prev: any, next: any) => {
          calls.push([prev, next]);
          return prev.label === next.label;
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

      const { unmount } = mount(h(r2v(App) as any));

      tick.value = 1;
      await nextTick();
      tick.value = 2;
      await nextTick();

      expect(calls.length, mode).toBe(2);
      unmount();
    }

    // 第二轮被跳过（label 相等），第三轮的 prev 身份才是分歧点
    expect(seen.off![1]![0]).toBe(seen.off![0]![1]);
    expect(seen.shallow![1]![0]).toBe(seen.shallow![0]![0]);
    expect(seen.shallow![1]![0]).not.toBe(seen.shallow![0]![1]);
  });

  it('compare 抛错时放弃复用，错误仍从子组件更新路径抛出', async () => {
    for (const mode of ['off', 'shallow'] as const) {
      useReuse(mode);
      const tick = ref(0);
      let compareCalls = 0;
      let renders = 0;

      const Row = memo(
        function Row() {
          renders++;
          return createElement('span', null, 'x');
        },
        () => {
          compareCalls++;
          throw new Error(`boom-${mode}`);
        }
      );

      function App() {
        tick.value;
        return createElement('div', null, createElement(Row, { key: 'a' }));
      }

      const { container, unmount } = mount(h(r2v(App) as any));

      tick.value = 1;
      let error: any;
      // prod 构建下 Vue 只把错误打到 console.error，dev 下会从 nextTick 抛出，
      // 两种都算「错误照常冒出来」，这里把两边都收一下
      const logged: string[] = [];
      const originalError = console.error;
      console.error = (...args: any[]) => {
        logged.push(args.map((arg) => String(arg)).join(' '));
      };
      try {
        await nextTick();
      } catch (err) {
        error = err;
      } finally {
        console.error = originalError;
      }

      expect(`${error?.message ?? ''} ${logged.join(' ')}`, mode).toContain(
        `boom-${mode}`
      );
      // 转换层比较抛错后回退到原路径，由子组件再比较一次并抛出，
      // 所以开启复用时会多一次调用（只在 compare 本身抛错的场景）
      expect(compareCalls, mode).toBe(mode === 'shallow' ? 2 : 1);
      // 抛错打断的位置随构建模式不同（dev 直接中断 beforeUpdate，prod 抛完继续渲染），
      // 但最终 DOM 不该被破坏
      expect(renders, mode).toBeLessThanOrEqual(2);
      expect(container.innerHTML, mode).toBe('<div><span>x</span></div>');

      unmount();
    }
  });

  it('compare 返回真值（非 true）也按相等处理', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let childInstance: any;

    const Row = memo(
      function Row() {
        childInstance = currentRenderingInstance;
        return createElement('span', null, 'x');
      },
      // memo.ts 里是 `if (propsEqual)`，非布尔真值同样代表「相等」
      (() => 1) as any
    );

    function App() {
      tick.value;
      return createElement('div', null, createElement(Row, { key: 'a' }));
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    const firstVNode = childInstance.vInstance.vnode;

    const { hits, restore } = trackReuseHits();
    tick.value = 1;
    await nextTick();

    expect(hits.count).toBe(1);
    expect(childInstance.vInstance.vnode).toBe(firstVNode);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    restore();
    unmount();
  });

  it('ref 变化时不复用，也不会调用 compare', async () => {
    useReuse('shallow');
    const tick = ref(0);
    let compareCalls = 0;
    let renders = 0;
    let childInstance: any;
    const refA = { current: null };
    const refB = { current: null };

    const Row = memo(
      function Row() {
        renders++;
        childInstance = currentRenderingInstance;
        return createElement('span', null, 'x');
      },
      () => {
        compareCalls++;
        return true;
      }
    );

    function App() {
      return createElement(
        'div',
        null,
        createElement(Row as any, { key: 'a', ref: tick.value ? refB : refA })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    const firstVNode = childInstance.vInstance.vnode;

    tick.value = 1;
    await nextTick();

    // memo 的 scu 先判 ref 再看 compare，所以 ref 变化时 compare 不会被调用
    expect(compareCalls).toBe(0);
    expect(renders).toBe(2);
    expect(childInstance.vInstance.vnode).not.toBe(firstVNode);
    expect(container.innerHTML).toBe('<div><span>x</span></div>');

    unmount();
  });

  it('带 compare 的 memo 子组件不会挡住 context 更新', async () => {
    useReuse('shallow');
    const Ctx = createContext('default');
    const value = ref('v1');
    let renders = 0;
    let seen: string | undefined;

    const Child = memo(
      function Child() {
        renders++;
        seen = useContext(Ctx);
        return createElement('span', null, seen);
      },
      () => true
    );

    function App() {
      return createElement(
        Ctx.Provider,
        { value: value.value },
        createElement(Child, { key: 'a' })
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    expect(container.innerHTML).toBe('<span>v1</span>');

    value.value = 'v2';
    await nextTick();

    expect(seen).toBe('v2');
    expect(renders).toBe(2);
    expect(container.innerHTML).toBe('<span>v2</span>');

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

function portal(key: string, containerInfo: Element, children: any): any {
  return {
    $$typeof: REACT_PORTAL_TYPE,
    key,
    containerInfo,
    children,
  };
}

describe('memoVNodeReuse 与 Portal / 多容器', () => {
  let targets: HTMLElement[] = [];

  function makeTarget() {
    const el = document.createElement('div');
    document.body.appendChild(el);
    targets.push(el);
    return el;
  }

  afterEach(() => {
    for (const el of targets) {
      el.remove();
    }
    targets = [];
  });

  it('嵌套 portal 里的 memo 子节点更新后仍在正确容器里', async () => {
    useReuse('shallow');
    const tick = ref(0);
    const outerTarget = makeTarget();
    const innerTarget = makeTarget();

    const Row = memo(function Row(props: { label: string }) {
      return createElement('span', null, props.label);
    });

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        portal(
          'outer',
          outerTarget,
          portal(
            'inner',
            innerTarget,
            createElement(Row, { key: 'a', label: 'A' })
          )
        )
      );
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(innerTarget.textContent).toBe('A');
    expect(outerTarget.textContent).toBe('');

    const { hits, restore } = trackReuseHits();
    tick.value = 1;
    await nextTick();

    // 同一容器（内层 portal）里位置和 props 都没变 → 复用，DOM 不变
    expect(hits.count).toBe(1);
    expect(innerTarget.textContent).toBe('A');
    expect(outerTarget.textContent).toBe('');

    restore();
    unmount();
  });

  it('两个 portal 互换 memo 子节点后 DOM 仍然正确', async () => {
    useReuse('shallow');
    const swapped = ref(false);
    const t1 = makeTarget();
    const t2 = makeTarget();

    const Row = memo(function Row(props: { label: string }) {
      return createElement('span', null, props.label);
    });

    function App() {
      const a = createElement(Row, { key: 'a', label: 'A' });
      const b = createElement(Row, { key: 'b', label: 'B' });
      // 两个 portal 的目标容器固定，只在它们之间交换子节点：
      // 子节点换了容器就不能复用，必须重新挂到新容器里
      return createElement(
        'div',
        null,
        portal('p1', t1, swapped.value ? b : a),
        portal('p2', t2, swapped.value ? a : b)
      );
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect(t1.textContent).toBe('A');
    expect(t2.textContent).toBe('B');

    swapped.value = true;
    await nextTick();
    expect(t1.textContent).toBe('B');
    expect(t2.textContent).toBe('A');

    swapped.value = false;
    await nextTick();
    expect(t1.textContent).toBe('A');
    expect(t2.textContent).toBe('B');

    unmount();
  });

  it('三个容器轮转 memo 子节点后 DOM 仍然正确', async () => {
    useReuse('shallow');
    const round = ref(0);
    const t1 = makeTarget();
    const t2 = makeTarget();
    const t3 = makeTarget();

    const Row = memo(function Row(props: { label: string }) {
      return createElement('span', null, props.label);
    });

    function App() {
      const items = [
        createElement(Row, { key: 'a', label: 'A' }),
        createElement(Row, { key: 'b', label: 'B' }),
        createElement(Row, { key: 'c', label: 'C' }),
      ];
      const shift = round.value % 3;
      const rotated = [...items.slice(shift), ...items.slice(0, shift)];
      return createElement(
        'div',
        null,
        portal('p1', t1, rotated[0]),
        portal('p2', t2, rotated[1]),
        portal('p3', t3, rotated[2])
      );
    }

    const { unmount } = mount(h(r2v(App) as any));
    expect([t1.textContent, t2.textContent, t3.textContent]).toEqual([
      'A',
      'B',
      'C',
    ]);

    round.value = 1;
    await nextTick();
    expect([t1.textContent, t2.textContent, t3.textContent]).toEqual([
      'B',
      'C',
      'A',
    ]);

    round.value = 2;
    await nextTick();
    expect([t1.textContent, t2.textContent, t3.textContent]).toEqual([
      'C',
      'A',
      'B',
    ]);

    round.value = 3;
    await nextTick();
    expect([t1.textContent, t2.textContent, t3.textContent]).toEqual([
      'A',
      'B',
      'C',
    ]);

    unmount();
  });
});

describe('memoVNodeReuse 与 Vue 组件宿主', () => {
  it('延迟求值的 slot 在 Vue 组件里展开时不复用，渲染结果与关闭时一致', async () => {
    // 用 v2r 把 Vue 组件放进 React 树：children 会变成 slot，由 Vue 组件在
    // 自己的 render 里展开，此时转换层捕获的渲染实例和求值时的实例对不上，
    // 缓存归属不可信 —— 必须退化成「不参与复用」
    const outcome: Record<string, string[]> = {};

    for (const mode of ['off', 'shallow'] as const) {
      useReuse(mode);
      const tick = ref(0);
      const renders: string[] = [];
      const { hits, restore } = trackReuseHits();

      const Row = memo(function Row(props: { label: string }) {
        renders.push(props.label);
        return createElement('span', null, props.label);
      });

      const VueHost = defineComponent({
        setup(_props, { slots }) {
          return () =>
            h(
              'div',
              { class: 'host' },
              slots.default ? slots.default() : undefined
            );
        },
      });
      const VueHostReact: any = v2r(VueHost);

      function App() {
        const n = tick.value;
        return createElement(
          'section',
          null,
          createElement(
            VueHostReact,
            null,
            createElement(Row, { key: 'a', label: `v${n}` })
          )
        );
      }

      const { container, unmount } = mount(h(r2v(App) as any));
      tick.value = 1;
      await nextTick();

      expect(hits.count, mode).toBe(0);
      expect(renders.length, mode).toBe(2);
      outcome[mode] = [container.innerHTML];
      restore();
      unmount();
    }

    expect(outcome.shallow).toEqual(outcome.off);
    expect(outcome.shallow![0]).toBe(
      '<section><div class="host"><span>v1</span></div></section>'
    );
  });
});

describe('memoVNodeReuse 与 Portal 换 to', () => {
  it('portal 换目标容器时内容跟着移动，开启与关闭结果一致', async () => {
    const outcome: Record<string, string[]> = {};

    for (const mode of ['off', 'shallow'] as const) {
      useReuse(mode);
      const tick = ref(0);
      const boxA = document.createElement('div');
      const boxB = document.createElement('div');
      document.body.append(boxA, boxB);

      const Row = memo(function Row(props: { label: string }) {
        return createElement('span', null, props.label);
      });

      function App() {
        const n = tick.value;
        return createElement(
          'div',
          null,
          portal(
            'k1',
            n === 0 ? boxA : boxB,
            createElement(Row, { key: 'p', label: `v${n}` })
          )
        );
      }

      const container = document.createElement('div');
      render(h(r2v(App) as any), container);
      expect(boxA.innerHTML, mode).toBe('<span>v0</span>');

      tick.value = 1;
      await nextTick();
      outcome[mode] = [boxA.innerHTML, boxB.innerHTML];

      render(null, container);
      boxA.remove();
      boxB.remove();
    }

    // 目标容器变化时内容会整体搬到新容器，两种模式一致
    expect(outcome.off).toEqual(['', '<span>v1</span>']);
    expect(outcome.shallow).toEqual(outcome.off);
  });
});

describe('memoVNodeReuse 与 Suspense / Activity', () => {
  it('Suspense 挂起再恢复后 memo 子节点内容正确，恢复后可复用', async () => {
    useReuse('shallow');
    let resolved = false;
    let notifier: (() => void) | null = null;
    const tick = ref(0);

    const Row = memo(function Row(props: { label: string }) {
      return createElement('span', { className: 'row' }, props.label);
    });

    function Gate() {
      if (!resolved) {
        throw {
          then(resolve: () => void) {
            notifier = () => {
              resolved = true;
              resolve();
            };
          },
        };
      }
      return createElement(
        'div',
        null,
        createElement(Row, { key: 'a', label: 'A' })
      );
    }

    function App() {
      tick.value;
      return createElement(
        'div',
        null,
        createElement(
          Suspense as any,
          { fallback: createElement('i', { className: 'fb' }, 'loading') },
          createElement(Gate, { key: 'g' })
        )
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    await nextTick();
    expect(container.innerHTML).toContain('loading');

    (notifier as any)();
    for (let i = 0; i < 10; i++) {
      await nextTick();
      await Promise.resolve();
    }

    const rows = () =>
      Array.from(container.querySelectorAll('.row')).map(
        (el) => el.textContent
      );
    expect(rows()).toEqual(['A']);

    const { hits, restore } = trackReuseHits();
    tick.value = 1;
    await nextTick();
    // 恢复之后父级再渲染，同容器同 props 仍然可以复用
    expect(hits.count).toBe(1);
    expect(rows()).toEqual(['A']);

    restore();
    unmount();
  });

  it('Activity 隐藏期间不改 DOM，恢复后 memo 子节点仍然正确', async () => {
    useReuse('shallow');
    const mode = ref<'hidden' | 'visible'>('visible');
    const label = ref('A');

    const Row = memo(function Row(props: { label: string }) {
      return createElement('span', { className: 'row' }, props.label);
    });

    function App() {
      return createElement(
        'div',
        null,
        createElement(
          Activity as any,
          { mode: mode.value },
          createElement(Row, { key: 'a', label: label.value })
        )
      );
    }

    const { container, unmount } = mount(h(r2v(App) as any));
    const row = () => container.querySelector('.row') as HTMLElement | null;
    expect(row()?.textContent).toBe('A');

    mode.value = 'hidden';
    await nextTick();
    expect(row()?.textContent).toBe('A');
    expect(row()?.style.display).toBe('none');

    mode.value = 'visible';
    await nextTick();
    expect(row()?.style.display).toBe('');
    expect(row()?.textContent).toBe('A');

    label.value = 'B';
    await nextTick();
    expect(row()?.textContent).toBe('B');

    unmount();
  });
});
