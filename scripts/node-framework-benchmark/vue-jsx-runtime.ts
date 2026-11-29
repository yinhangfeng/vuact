import { createRenderer, h, nextTick, reactive } from 'vue';
import {
  createHostOperations,
  createHostRoot,
  snapshotHostTree,
  type HostChild,
  type HostParent,
  type HostElement,
} from './host';
import {
  createInitialState,
  type BenchmarkAction,
  reduceState,
  type BenchmarkState,
  type BenchmarkRow,
  DEFAULT_OPERATIONS,
  actionForOperation,
} from './workload';
import {
  installMarkRecorder,
  type BenchmarkRuntime,
  type RuntimeOptions,
} from './runtime';

function createPlainVueRenderer(host: ReturnType<typeof createHostOperations>) {
  return createRenderer<HostChild, HostParent>({
    patchProp(element, key, previousValue, nextValue) {
      host.patchProp(element as HostElement, key, previousValue, nextValue);
    },
    insert(child, parent, anchor = null) {
      host.insert(child, parent, anchor);
    },
    remove(child) {
      host.remove(child);
    },
    createElement(type) {
      return host.createElement(type);
    },
    createText(text) {
      return host.createText(text);
    },
    createComment(text) {
      return host.createComment(text);
    },
    setText(node, text) {
      host.setText(node as any, text);
    },
    setElementText(element, text) {
      host.setElementText(element as HostElement, text);
    },
    parentNode(node) {
      return node.parent;
    },
    nextSibling(node) {
      const parent = node.parent;
      if (!parent) {
        return null;
      }
      const index = parent.children.indexOf(node);
      return index >= 0 ? (parent.children[index + 1] ?? null) : null;
    },
    querySelector: () => null,
    setScopeId: () => {},
    cloneNode(node) {
      if (node.kind === 'element') {
        const cloned = host.createElement(node.type);
        for (const [key, value] of Object.entries(node.props)) {
          host.patchProp(cloned, key, undefined, value);
        }
        for (const child of node.children) {
          host.insert(cloneHostNode(host, child), cloned, null);
        }
        return cloned;
      }
      if (node.kind === 'text') {
        return host.createText(node.text);
      }
      return host.createComment(node.text);
    },
    insertStaticContent(content, parent, anchor) {
      const text = host.createText(content);
      host.insert(text, parent, anchor);
      return [text, text];
    },
  });
}

function cloneHostNode(
  host: ReturnType<typeof createHostOperations>,
  node: HostChild
): HostChild {
  if (node.kind === 'element') {
    const cloned = host.createElement(node.type);
    for (const [key, value] of Object.entries(node.props)) {
      host.patchProp(cloned, key, undefined, value);
    }
    for (const child of node.children) {
      host.insert(cloneHostNode(host, child), cloned, null);
    }
    return cloned;
  }
  if (node.kind === 'text') {
    return host.createText(node.text);
  }
  return host.createComment(node.text);
}

function VueRow({
  row,
  selected,
  dispatch,
}: {
  row: BenchmarkRow;
  selected: boolean;
  dispatch: (action: BenchmarkAction) => void;
}) {
  return h(
    'tr',
    { 'data-id': String(row.id), class: selected ? 'danger' : '' },
    [
      h('td', { class: 'col-md-1' }, String(row.id)),
      h(
        'td',
        { class: 'col-md-4' },
        h(
          'a',
          {
            onClick: () => dispatch({ type: 'select', id: row.id }),
          },
          row.label
        )
      ),
      h(
        'td',
        { class: 'col-md-1' },
        h(
          'button',
          {
            ariaLabel: `remove-${row.id}`,
            onClick: () => dispatch({ type: 'delete', id: row.id }),
          },
          'x'
        )
      ),
    ]
  );
}

export async function createVueJsxRuntime(
  options: RuntimeOptions = {}
): Promise<BenchmarkRuntime> {
  const root = createHostRoot();
  const host = createHostOperations(root);
  const marks = installMarkRecorder(Boolean(options.profile));
  const controller = {};
  const initialState = createInitialState({ seed: options.seed ?? 1 });
  // 把状态创建在组件外面，防止重新渲染时重置
  const state = reactive<BenchmarkState>({ ...initialState });
  (controller as any).state = state;

  function dispatch(action: BenchmarkAction) {
    const nextState = reduceState(state, action);
    Object.assign(state, nextState);
  }
  (controller as any).dispatch = dispatch;

  // 写一个简单的渲染函数，直接用 state，不需要把状态管理放组件里
  function App() {
    return h('div', { id: 'main' }, [
      h(
        'div',
        { class: 'actions' },
        DEFAULT_OPERATIONS.map((operation) =>
          h(
            'button',
            {
              key: operation,
              id: `btn-${operation}`,
              onClick: () => dispatch(actionForOperation(operation, state)),
            },
            operation
          )
        )
      ),
      h(
        'table',
        { class: 'table table-hover table-striped test-data' },
        h(
          'tbody',
          null,
          state.data.map((row) =>
            h(VueRow, {
              key: row.id,
              row,
              selected: state.selected === row.id,
              dispatch,
            })
          )
        )
      ),
    ]);
  }

  const renderer = createPlainVueRenderer(host);

  async function flush() {
    await nextTick();
    await nextTick();
  }

  return {
    runtime: 'vue-jsx',
    controller,
    async renderInitial() {
      renderer.render(h(App), root as any);
      await flush();
    },
    async dispatch(action: BenchmarkAction) {
      if (typeof (controller as any).dispatch !== 'function') {
        throw new Error('Vue JSX benchmark runtime dispatch is not ready');
      }
      (controller as any).dispatch(action);
      await flush();
    },
    getState() {
      const state = (controller as any).state;
      if (!state) {
        throw new Error('Vue JSX benchmark runtime state is not ready');
      }
      return state;
    },
    snapshot() {
      return snapshotHostTree(root);
    },
    resetCounters() {
      host.resetCounters();
    },
    snapshotCounters() {
      return host.snapshotCounters();
    },
    resetMarks() {
      marks.reset();
    },
    readMarks() {
      return marks.read();
    },
    dispose() {
      renderer.render(null, root as any);
      marks.dispose();
    },
  };
}
