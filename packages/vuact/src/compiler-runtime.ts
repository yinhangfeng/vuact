import { useMemoCache } from './hooks';

export function c(size: number): Array<any> {
  return useMemoCache(size);
}
