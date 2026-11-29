import { describe, expect, it } from 'vitest';
import { Component, createElement } from 'vuact';
import TestUtils, {
  act,
  isCompositeComponent,
  isCompositeComponentWithType,
  isDOMComponent,
  isDOMComponentElement,
  isElement,
  isElementOfType,
  renderIntoDocument,
} from '../test-utils';

class Example extends Component {
  render() {
    return createElement('button', null, 'ok');
  }
}

describe('vuact-dom test-utils public api', () => {
  it('renders elements into a detached document container', () => {
    const instance = renderIntoDocument(createElement('button', null, 'ok'));

    expect(isDOMComponent(instance)).toBe(true);
    expect(instance.tagName).toBe('BUTTON');
    expect(instance.textContent).toBe('ok');
  });

  it('classifies React elements, DOM nodes and composite instances', () => {
    const element = createElement(Example);
    const domElement = createElement('button');
    const domNode = document.createElement('button');
    const composite = new Example({}, undefined);

    expect(isElement(element)).toBe(true);
    expect(isElementOfType(element, Example)).toBe(true);
    expect(isElementOfType(domElement, 'button')).toBe(true);
    expect(isDOMComponent(domNode)).toBe(true);
    expect(isDOMComponentElement(domElement)).toBe(false);
    expect(isCompositeComponent(composite)).toBe(true);
    expect(isCompositeComponent(domNode)).toBe(false);
    expect(isCompositeComponentWithType(composite, Example)).toBe(true);
  });

  it('keeps default export aligned with named test-utils exports', () => {
    expect(TestUtils.act).toBe(act);
    expect(TestUtils.renderIntoDocument).toBe(renderIntoDocument);
    expect(TestUtils.isElement).toBe(isElement);
    expect(TestUtils.isDOMComponent).toBe(isDOMComponent);
    expect(TestUtils.isCompositeComponent).toBe(isCompositeComponent);
  });
});
