import type { RefObject } from 'react';
import { createVueCompatRef } from './ref-object';

export function createRef<T>(): RefObject<T> {
  return createVueCompatRef<T>(null) as RefObject<T>;
}
