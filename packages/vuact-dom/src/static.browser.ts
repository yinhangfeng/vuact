import type { ReactNode } from 'react';
import {
  createStaticReadableStream,
  renderStaticHTML,
  type StaticRenderOptions,
  type StaticResult,
} from './static-core';

export type { StaticRenderOptions, StaticResult };

export async function prerender(
  element: ReactNode,
  options?: StaticRenderOptions
): Promise<StaticResult> {
  const html = await renderStaticHTML(element, options);
  return { prelude: createStaticReadableStream(html) };
}

export default {
  prerender,
};
