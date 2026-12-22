import { describe, expect, it } from 'vitest';
import { Component, Fragment, createElement } from 'vuact';
import { hydrate, render, unmountComponentAtNode } from '../render';

class ButtonClass extends Component {
  render() {
    return createElement('button', { id: 'class-button' }, 'Class');
  }
}

function ButtonFunction() {
  return createElement('button', { id: 'function-button' }, 'Function');
}

describe('vuact-dom public api', () => {
  it('clears unmanaged container on first legacy render and returns the DOM instance', () => {
    const container = document.createElement('div');
    container.innerHTML = '<span>stale</span>';
    let callbackThis: any;

    const instance = render(
      createElement('button', { id: 'save' }, 'Save'),
      container,
      function callback(this: any) {
        callbackThis = this;
      }
    );

    expect(container.innerHTML).toBe('<button id="save">Save</button>');
    expect(instance).toBe(container.querySelector('button'));
    expect(callbackThis).toBe(instance);
    expect((container as any)._vnode.component.subTree.el).toBe(instance);
    expect((container as any)._vnode).toBeTruthy();
  });

  it('does not clear a Vue-managed container on repeated legacy render', () => {
    const container = document.createElement('div');

    render(createElement('button', { id: 'first' }, 'First'), container);
    const firstVNode = (container as any)._vnode;

    render(createElement('button', { id: 'second' }, 'Second'), container);

    expect(firstVNode).toBeTruthy();
    expect((container as any)._vnode).toBeTruthy();
    expect(container.innerHTML).toBe('<button id="second">Second</button>');
  });

  it('hydrates existing markup and binds callback this to the hydrated DOM instance', () => {
    const container = document.createElement('div');
    container.innerHTML = '<button id="save">Save</button>';
    let callbackThis: any;

    const instance = hydrate(
      createElement('button', { id: 'save' }, 'Save'),
      container,
      function callback(this: any) {
        callbackThis = this;
      }
    );

    expect(container.innerHTML).toBe('<button id="save">Save</button>');
    expect(instance).toBe(container.querySelector('button'));
    expect(callbackThis).toBe(instance);
    expect((container as any)._vnode).toBeTruthy();
  });

  it('returns class component instances and binds callback this to exposed instance', () => {
    const container = document.createElement('div');
    let callbackThis: any;

    const instance = render(
      createElement(ButtonClass),
      container,
      function callback(this: any) {
        callbackThis = this;
      }
    );

    expect(instance).toBeInstanceOf(ButtonClass);
    expect(callbackThis).toBe(instance);
    expect(
      (container as any)._vnode.component.subTree.component.exposed.instance
    ).toBe(instance);
    expect(container.innerHTML).toBe(
      '<button id="class-button">Class</button>'
    );
  });

  it('uses component subTree path for function component return values', () => {
    const container = document.createElement('div');
    let callbackThis: any;

    const instance = render(
      createElement(ButtonFunction),
      container,
      function callback(this: any) {
        callbackThis = this;
      }
    );

    expect(instance).toBeNull();
    expect(callbackThis).toBeNull();
    expect((container as any)._vnode.component.subTree.component).toBeTruthy();
    expect(container.innerHTML).toBe(
      '<button id="function-button">Function</button>'
    );
  });

  it('returns the first rendered DOM node for legacy Fragment render', () => {
    const container = document.createElement('div');

    const instance = render(
      createElement(
        Fragment,
        null,
        createElement('span', null, 'A'),
        createElement('b', null, 'B')
      ),
      container
    );

    const first = container.querySelector('span');
    expect(instance).toBe(first);
    expect((container as any)._vnode.component.subTree.el).toBe(instance);
    expect(container.innerHTML).toBe('<span>A</span><b>B</b>');
  });

  it('returns Vue comment node and binds callback this for empty legacy render', () => {
    const container = document.createElement('div');
    let callbackThis: any = 'unset';

    const instance = render(
      null as any,
      container,
      function callback(this: any) {
        callbackThis = this;
      }
    );

    expect(instance).toBeInstanceOf(Comment);
    expect(callbackThis).toBe(instance);
    expect((container as any)._vnode.component.subTree.el).toBe(instance);
    expect(container.innerHTML).toBe('<!---->');
  });

  it('returns false for unmanaged unmount and true after a mounted root is removed', () => {
    const container = document.createElement('div');

    expect(unmountComponentAtNode(container)).toBe(false);

    render(createElement('span', null, 'mounted'), container);

    expect(unmountComponentAtNode(container)).toBe(true);
    expect((container as any)._vnode).toBeNull();
    expect(container.innerHTML).toBe('');
    expect(unmountComponentAtNode(container)).toBe(false);
  });
});
