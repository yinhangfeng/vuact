import { describe, expect, it, vi } from 'vitest';
import { Fragment as VueFragment, Teleport, isVNode } from 'vue';
import { Fragment, createElement, vueToReact } from 'vuact';
import { elementToVNode } from '../element-to-vnode';
import { ANCHORLESS_FRAGMENT_TYPE } from '../anchorless-fragment';
import { REACT_PORTAL_TYPE } from '../symbols';

describe('elementToVNode', () => {
  it('converts native React element props into Vue VNode props', () => {
    const onClick = vi.fn();
    const ref = { current: null };
    const element = createElement(
      'button',
      {
        key: 'save',
        ref,
        className: 'primary',
        style: { height: 10, lineHeight: 1.5 },
        dangerouslySetInnerHTML: { __html: '<span>raw</span>' },
        htmlFor: 'field',
        onClick,
      },
      'ignored by innerHTML'
    );

    const vnode = elementToVNode(element as any);

    expect(isVNode(vnode)).toBe(true);
    expect(vnode.type).toBe('button');
    expect(vnode.props).toMatchObject({
      key: 'save',
      class: 'primary',
      style: {
        height: '10px',
        lineHeight: 1.5,
      },
      innerHTML: '<span>raw</span>',
      for: 'field',
      onClick: (onClick as any)._$proxy,
    });
    expect(vnode.ref).toMatchObject({
      i: vnode.ctx,
      r: (ref as any)._$v_ref,
      f: false,
    });
    expect((element as any)._$vnode_props).toBe(vnode.props);
  });

  it('converts Fragment children into anchorless client Fragment VNodes', () => {
    const element = createElement(
      Fragment,
      { key: 'group' },
      createElement('span', null, 'A'),
      false,
      createElement('b', null, 'B')
    );

    const vnode = elementToVNode(element as any);

    expect(vnode.type).toBe(ANCHORLESS_FRAGMENT_TYPE);
    expect(vnode.props).toMatchObject({ key: 'group' });
    expect(vnode.children).toHaveLength(2);
    expect(vnode.children[0].type).toBe('span');
    expect(vnode.children[1].type).toBe('b');
  });

  it('keeps Vue Fragment VNodes when serializing for SSR', () => {
    const element = createElement(
      Fragment,
      null,
      createElement('span', null, 'A')
    );

    const vnode = elementToVNode(element as any, undefined, {
      isSSR: true,
    } as any);

    expect(vnode.type).toBe(VueFragment);
  });

  it('converts React portal objects into Vue Teleport VNodes', () => {
    const target = document.createElement('div');
    const portal = {
      $$typeof: REACT_PORTAL_TYPE,
      key: 'portal-key',
      containerInfo: target,
      children: createElement('span', { id: 'teleported' }, 'T'),
    };

    const vnode = elementToVNode(portal as any);

    expect(vnode.type).toBe(Teleport);
    expect(vnode.props).toMatchObject({
      key: 'portal-key',
      to: target,
    });
    expect(vnode.children).toHaveLength(1);
    expect(vnode.children[0].type).toBe('span');
  });

  it('converts vueToReact components back into Vue component VNodes with slots', () => {
    const VuePanel = {
      name: 'VuePanel',
      props: ['title'],
      setup() {
        return () => null;
      },
    };
    const ReactPanel = vueToReact(VuePanel as any);
    const element = createElement(
      ReactPanel as any,
      {
        key: 'panel',
        className: 'box',
        title: 'Dashboard',
      },
      createElement('span', { id: 'slot' }, 'slot')
    );

    const vnode = elementToVNode(element as any);

    expect(vnode.type).toBe(ReactPanel);
    expect(vnode.props).toMatchObject({
      key: 'panel',
      class: 'box',
      title: 'Dashboard',
    });
    const slotVNode = vnode.children.default();
    expect(slotVNode.type).toBe('span');
    expect(slotVNode.props).toMatchObject({ id: 'slot' });
  });
});
