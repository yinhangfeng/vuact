import { describe, expect, it } from 'vitest';
import { Comment, Fragment as VueFragment, Text, createVNode } from 'vue';
import { Fragment as ReactFragment } from '../fragment';
import { vNodeToElement } from '../vnode-to-element';
import { reactToVue } from '../react-to-vue';

describe('vNodeToElement', () => {
  it('converts native Vue VNode props into React props', () => {
    const vnode = createVNode('section', {
      class: 'panel',
      style: {
        backgroundColor: 'red',
        fontSize: '12px',
      },
      innerHTML: '<span>raw</span>',
      id: 'hero',
      'data-kind': 'native',
    });

    const element = vNodeToElement(vnode);

    expect(element.props).toMatchObject({
      className: 'panel',
      style: {
        backgroundColor: 'red',
        fontSize: '12px',
      },
      dangerouslySetInnerHTML: {
        __html: '<span>raw</span>',
      },
      id: 'hero',
      'data-kind': 'native',
    });
    expect(element._$vue_vnode).toBe(vnode);
    expect(element._$origin_vue_vnode).toBe(vnode);
  });

  it('converts Vue text, comment and fragment nodes into React-compatible values', () => {
    const textVNode = createVNode(Text, null, 'hello');
    const commentVNode = createVNode(Comment, null, 'skip');
    const childVNode = createVNode('span', { id: 'child' });
    const fragmentVNode = createVNode(VueFragment, { key: 'items' }, [
      textVNode,
      childVNode,
    ]);

    const fragmentElement = vNodeToElement(fragmentVNode);

    expect(vNodeToElement(textVNode)).toBe('hello');
    expect(vNodeToElement(commentVNode)).toBeNull();
    expect(fragmentElement.type).toBe(ReactFragment);
    expect(fragmentElement.key).toBe('items');
    expect(fragmentElement.ref).toBeNull();
    expect(fragmentElement.props.children).toHaveLength(2);
    expect(fragmentElement.props.children[0]).toBe('hello');
    expect(fragmentElement.props.children[1].type).toBe('span');
    expect(fragmentElement.props.children[1].props).toMatchObject({
      id: 'child',
    });
    expect(fragmentElement._$origin_vue_vnode).toBe(fragmentVNode);
  });

  it('wraps Vue components as React component elements with slot children', () => {
    const VueChild = {
      name: 'VueChild',
      props: ['label'],
      template: '<button>{{ label }}</button>',
    };
    const vnode = createVNode(
      VueChild,
      {
        class: 'primary',
        label: 'Save',
      },
      {
        default: () => [createVNode('span', { id: 'slot' })],
      }
    );

    const element = vNodeToElement(vnode);

    expect(element.type._$origin_vue_component).toBe(VueChild);
    expect(element.props).toMatchObject({
      className: 'primary',
      label: 'Save',
    });
    expect(element.props.children).toHaveLength(1);
    expect(element.props.children[0].type).toBe('span');
    expect(element.props.children[0].props).toMatchObject({ id: 'slot' });
    expect(element._$vue_vnode).toBe(vnode);
    expect(element._$origin_vue_vnode).toBe(vnode);
  });

  it('unwraps a single slot child for r2v-backed React components', () => {
    const ReactChild = (props: { children?: any }) => props.children;
    const Wrapped = reactToVue(ReactChild as any);
    const vnode = createVNode(Wrapped, null, {
      default: () => [createVNode('em', { id: 'single' })],
    });

    const element = vNodeToElement(vnode);

    expect(element.props.children.type).toBe('em');
    expect(element.props.children.props).toMatchObject({ id: 'single' });
  });
});
