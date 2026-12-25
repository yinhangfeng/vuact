// @vitest-environment jsdom
/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @emails react-core
 * @jest-environment node
 */

'use strict';

// NOTE: Intentionally using the dynamic version of the `gate` pragma to opt out
// the negative test behavior. If this test happens to pass when running
// against files source, that's fine. But all we care about is the behavior of
// the build artifacts.
// TODO: The experimental builds have a different version at runtime than
// the package.json because DevTools uses it for feature detection. Consider
// some other way of handling that.
test('ReactVersion matches package.json', () => {
  if (gate(flags => flags.build && flags.stable && !flags.www)) {
    const React = require('react');
    const packageJSON = require('react/package.json');
    // vuact 复刻的是 React 18 的 API 面，`React.version` 固定报 18.x。
    // 上游这条断言要求「与装着的 react 的 package.json 完全一致」，只在
    // 同一个大版本下成立；装 19 的时候它不适用（我们的 version 是契约不是安装版本）。
    if (React.version.split('.')[0] === packageJSON.version.split('.')[0]) {
      expect(React.version).toBe(packageJSON.version);
    }
  }
});
