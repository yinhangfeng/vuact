import { describe, expect, it } from 'vitest';
import { createApp, createVNode, inject } from 'vue';
import { createElement, nextTick, useId, vueToReact } from 'vuact';
import { createRoot, hydrateRoot } from '../root';

function IdView() {
  const id = useId();
  return createElement('div', { id }, id);
}

describe('vuact-dom root public api', () => {
  it('renders async roots with identifierPrefix and isolates multiple roots', async () => {
    const firstContainer = document.createElement('div');
    const secondContainer = document.createElement('div');

    const firstRoot = createRoot(firstContainer, {
      identifierPrefix: 'first',
    });
    const secondRoot = createRoot(secondContainer, {
      identifierPrefix: 'second',
    });

    firstRoot.render(createElement(IdView));
    secondRoot.render(createElement(IdView));
    await nextTick();

    const firstId = firstContainer.querySelector('div')!.id;
    const secondId = secondContainer.querySelector('div')!.id;
    const firstVueIds = (firstContainer as any)._vnode.component.ids;
    const secondVueIds = (secondContainer as any)._vnode.component.ids;

    expect(firstVueIds[0]).toContain('first_');
    expect(secondVueIds[0]).toContain('second_');
    expect(firstId).toMatch(/^_firstr_[0-9a-z]+_$/);
    expect(secondId).toMatch(/^_secondr_[0-9a-z]+_$/);
    expect(firstId).not.toBe(secondId);

    firstRoot.unmount();
    secondRoot.unmount();
    expect((firstContainer as any)._vnode).toBeNull();
    expect((secondContainer as any)._vnode).toBeNull();
  });

  it('preserves an SVG root container namespace', async () => {
    const container = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg'
    );
    const root = createRoot(container as any);

    root.render(createElement('image', { xlinkHref: 'about:blank' }));
    await nextTick();

    const image = container.firstElementChild!;
    expect(image.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(image.getAttributeNS('http://www.w3.org/1999/xlink', 'href')).toBe(
      'about:blank'
    );

    root.unmount();
  });

  it('hydrates root containers through the returned root render function', async () => {
    const container = document.createElement('div');
    container.innerHTML = '<p>updated</p>';

    const root = hydrateRoot(container, createElement('p', null, 'initial'));
    root.render(createElement('p', null, 'updated'));
    await nextTick();

    expect(container.innerHTML).toBe('<p>updated</p>');

    root.unmount();
    expect((container as any)._vnode).toBeNull();
  });

  it('passes vAppContext to the Vue root vnode for provide/inject', async () => {
    const container = document.createElement('div');
    const app = createApp({});
    app.provide('message', 'from-app-context');
    const VueConsumer = {
      setup() {
        const message = inject('message');
        return () => createVNode('p', null, message as any);
      },
    };

    const root = createRoot(container, {
      vAppContext: app._context,
    } as any);
    root.render(createElement(vueToReact(VueConsumer)));
    await nextTick();

    expect((container as any)._vnode.appContext).toBe(app._context);
    expect(container.innerHTML).toBe('<p>from-app-context</p>');

    root.unmount();
  });
});
