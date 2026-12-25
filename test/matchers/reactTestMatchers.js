import { flushSync } from 'react-dom';
import ReactDOMClient from 'react-dom/client';
import { version as reactVersion } from 'react';
import SchedulerMatchers from './schedulerTestMatchers';

// 期望树是用 vuact 的 createElement 造出来的元素（`$$typeof` 是 React 18 的
// `react.element`），而这里要用**真** react-dom 去渲染它。React 19 只认
// `react.transitional.element`，不换符号会渲染出空字符串，所以先按装着的
// react 大版本把符号改对，再交给真 react-dom 当基准。
const ELEMENT_SYMBOL =
  Number.parseInt(reactVersion, 10) >= 19
    ? Symbol.for('react.transitional.element')
    : Symbol.for('react.element');

function toRenderableElement(node) {
  if (Array.isArray(node)) {
    return node.map(toRenderableElement);
  }
  if (node && typeof node === 'object' && node.props && node.$$typeof) {
    return {
      ...node,
      $$typeof: ELEMENT_SYMBOL,
      props: {
        ...node.props,
        children: toRenderableElement(node.props.children),
      },
    };
  }
  return node;
}

function captureAssertion(fn) {
  try {
    fn();
  } catch (error) {
    return {
      pass: false,
      message: () => error.message,
    };
  }
  return { pass: true };
}

function toMatchRenderedOutput(ReactNoop, expectedJSX) {
  return captureAssertion(() => {
    const root = ReactNoop.root ?? ReactNoop;
    const container = root._internalRoot.containerInfo;
    const expectedContainer = document.createElement('div');
    // TODO expectedJSX 是 vuact 创建的
    flushSync(() => {
      ReactDOMClient.createRoot(expectedContainer).render(
        toRenderableElement(expectedJSX)
      );
    });
    // await new Promise((resolve) => setTimeout(resolve, 20));
    // ReactDOMClient.render(expectedJSX, expectedContainer);
    expect(container.innerHTML?.replaceAll('<!---->', '')).toEqual(
      expectedContainer.innerHTML
    );
  });
}

export default {
  ...SchedulerMatchers,
  toMatchRenderedOutput,
};
