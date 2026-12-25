import { createRenderer, h, nextTick } from 'vue';
import {
  createHostOperations,
  createHostRoot,
  snapshotHostTree,
  type HostChild,
  type HostElement,
  type HostParent,
} from './host';
import {
  createBenchmarkComponents,
  createInitialState,
  type BenchmarkAction,
  type ReactLike,
} from './workload';
import {
  installMarkRecorder,
  installVuactGlobals,
  type BenchmarkRuntime,
  type RuntimeOptions,
} from './runtime';

export async function createVuactRuntime(
  options: RuntimeOptions = {}
): Promise<BenchmarkRuntime> {
  installVuactGlobals(Boolean(options.profile));
  const vuactPackageName = 'vuact';
  const Vuact = (await import(vuactPackageName)) as unknown as ReactLike & {
    reactToVue(component: any): any;
    globalConfig: { memoVNodeReuse?: 'off' | 'shallow' };
  };
  // A/B：VUACT_MEMO_REUSE=1 打开 memo 子节点 vnode 复用
  Vuact.globalConfig.memoVNodeReuse =
    process.env.VUACT_MEMO_REUSE === '1' ? 'shallow' : 'off';
  const root = createHostRoot();
  const host = createHostOperations(root);
  const marks = installMarkRecorder(Boolean(options.profile));
  const controller = {};
  const initialState = createInitialState({ seed: options.seed ?? 1 });
  const renderer = createPlainVueRenderer(host);
  const { Main } = createBenchmarkComponents(Vuact);
  const VMain = Vuact.reactToVue(Main);

  async function flush() {
    await nextTick();
    await nextTick();
  }

  return {
    runtime: 'vuact',
    controller,
    async renderInitial() {
      renderer.render(h(VMain, { initialState, controller }), root as any);
      await flush();
    },
    async dispatch(action: BenchmarkAction) {
      if (typeof (controller as any).dispatch !== 'function') {
        throw new Error('Vuact benchmark runtime dispatch is not ready');
      }
      (controller as any).dispatch(action);
      await flush();
    },
    getState() {
      const state = (controller as any).state;
      if (!state) {
        throw new Error('Vuact benchmark runtime state is not ready');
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
