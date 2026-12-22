import { expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { flushAll } from 'vuact';
import { resetTransitionsForTests } from '../packages/vuact/src/transition';
import { resetUseIdStateForTests } from '../packages/vuact/src/id-context';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
// @ts-ignore vitest 运行时通过 alias 解析，类型检查阶段不再走 tsconfig paths
import RectNoop from 'react-noop-renderer';
import reactTestMatchers from './matchers/reactTestMatchers.js';
import toWarnDev from './matchers/toWarnDev.js';
import { getTestFlags } from './test-flags.js';
import Scheduler from './scheduler-mock.js';

const spyOn = vi.spyOn;
const noop = function () {};

global.spyOn = function () {
  throw new Error(
    'Do not use spyOn(). ' +
      'It can accidentally hide unexpected errors in production builds. ' +
      'Use spyOnDev(), spyOnProd(), or spyOnDevAndProd() instead.'
  );
};

if (process.env.NODE_ENV === 'production') {
  global.spyOnDev = noop;
  global.spyOnProd = spyOn;
  global.spyOnDevAndProd = spyOn;
} else {
  global.spyOnDev = spyOn;
  global.spyOnProd = noop;
  global.spyOnDevAndProd = spyOn;
}

expect.extend({
  ...reactTestMatchers,
  ...toWarnDev,
} as any);

// beforeAll(() => {});

// afterAll(() => {});

beforeEach(() => {
  resetTransitionsForTests();
  resetUseIdStateForTests();
  vi.resetModules();
  RectNoop._reset();
  Scheduler.unstable_clearYields();
});

afterEach(() => {
  Scheduler.unstable_clearYields();
});

global.jest = {
  resetModuleRegistry: vi.resetModules,
  ...vi,
};

global.xit = it.skip as any;

global.xdescribe = it.skip as any;

global.gate = (fn) => {
  const flags = getTestFlags();
  if (typeof fn === 'function') {
    return fn(flags);
  }
  return flags[fn];
};

global.nextTick = nextTick;
global.flushAll = flushAll;
