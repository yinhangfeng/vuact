import { describe, it, expect } from 'vitest';
import { createElement, Component, Fragment, nextTick } from 'vuact';
import { createRoot } from 'vuact-dom/client';
import { createPortal, findDOMNode } from 'vuact-dom';
import { Teleport, isVNode } from 'vue';

function findTeleportVNode(node: any): any {
  if (!isVNode(node)) {
    return;
  }
  if (node.type === Teleport) {
    return node;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const result = Array.isArray(child)
        ? child.map(findTeleportVNode).find(Boolean)
        : findTeleportVNode(child);
      if (result) {
        return result;
      }
    }
  }
  if (node.component?.subTree) {
    return findTeleportVNode(node.component.subTree);
  }
}

describe('findDOMNode with Teleport', () => {
  it('handles null, DOM nodes and invalid objects explicitly', () => {
    const div = document.createElement('div');

    expect(findDOMNode(null)).toBeNull();
    expect(findDOMNode(undefined)).toBeNull();
    expect(findDOMNode(div)).toBe(div);
    expect(() => findDOMNode({ foo: 1 } as any)).toThrow(
      'Argument appears to not be a ReactComponent. Keys: foo'
    );
  });

  it('should not throw when external clear empty dom', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const portalContainer = document.createElement('div');

    let teleportDom: any;

    function Portal() {
      return createPortal(
        [createElement('div', {}, 'test1'), createElement('div', {}, 'test2')],
        portalContainer
      );
    }

    class Test extends Component {
      componentDidMount() {
        teleportDom = findDOMNode(this);
      }

      render() {
        return [null, createElement(Portal)];
      }
    }

    root.render(createElement(Test));

    await nextTick();
    await nextTick();

    expect(teleportDom.innerHTML).toBe('test1');
  });

  it('finds teleported DOM after Fragment and empty anchor nodes', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const portalContainer = document.createElement('div');
    let instance: Test | undefined;

    function Portal() {
      return createPortal(
        createElement('button', {}, 'teleported'),
        portalContainer
      );
    }

    class Test extends Component {
      componentDidMount() {
        instance = this;
      }

      render() {
        return createElement(
          Fragment,
          null,
          null,
          false,
          createElement(Portal)
        );
      }
    }

    root.render(createElement(Test));
    await nextTick();
    await nextTick();

    const teleportVNode = findTeleportVNode(
      (instance as any)._$internalInstance.vInstance.subTree
    );

    expect(teleportVNode.type).toBe(Teleport);
    expect(teleportVNode.targetStart).toBeInstanceOf(Text);
    expect(findDOMNode(instance!)).toBe(
      portalContainer.querySelector('button')
    );
  });

  it('finds nested Teleport VNodes through component subTree and nested Fragment', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const portalContainer = document.createElement('div');
    let instance: Test | undefined;

    function NestedPortal() {
      return createElement(
        Fragment,
        null,
        createPortal(createElement('strong', {}, 'nested'), portalContainer)
      );
    }

    function Wrapper() {
      return createElement(Fragment, null, createElement(NestedPortal));
    }

    class Test extends Component {
      componentDidMount() {
        instance = this;
      }

      render() {
        return createElement(Fragment, null, createElement(Wrapper));
      }
    }

    root.render(createElement(Test));
    await nextTick();
    await nextTick();

    const subTree = (instance as any)._$internalInstance.vInstance.subTree;
    const teleportVNode = findTeleportVNode(subTree);

    expect(subTree.component?.subTree ?? subTree.children?.[0]).toBeTruthy();
    expect(teleportVNode.type).toBe(Teleport);
    expect(teleportVNode.targetStart).toBeInstanceOf(Text);
    expect(findDOMNode(instance!)).toBe(
      portalContainer.querySelector('strong')
    );
  });

  it('throws a clear error for unmounted class component instances', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    let instance: Test | undefined;

    class Test extends Component {
      componentDidMount() {
        instance = this;
      }

      render() {
        return createElement('div', {}, 'mounted');
      }
    }

    root.render(createElement(Test));
    await nextTick();

    expect(findDOMNode(instance!)).toBe(container.querySelector('div'));

    root.unmount();

    expect(() => findDOMNode(instance!)).toThrow(
      'Unable to find node on an unmounted component.'
    );
  });
});
