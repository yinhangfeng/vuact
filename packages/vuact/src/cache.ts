import type React from 'react';

export const cache: typeof React.cache = function cache(fn: Function) {
  return function () {
    return fn.apply(null, arguments);
  } as any;
};

export const cacheSignal: typeof React.cacheSignal = function cacheSignal() {
  return null;
};
