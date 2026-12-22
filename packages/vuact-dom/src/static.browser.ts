import type { ReactNode } from 'react';
import {
  createStaticReadableStream,
  renderStaticHTMLWithLifetime,
  type StaticRenderOptions,
  type StaticResult,
} from './static-core';

export type { StaticRenderOptions, StaticResult };

export async function prerender(
  element: ReactNode,
  options?: StaticRenderOptions
): Promise<StaticResult> {
  const { html, releaseLifetime } = await renderStaticHTMLWithLifetime(
    element,
    options
  );
  return {
    postponed: null,
    prelude: createStaticReadableStream(html, releaseLifetime),
  };
}

export default {
  prerender,
};
