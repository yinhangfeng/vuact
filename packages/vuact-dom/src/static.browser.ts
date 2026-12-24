import type { ReactNode } from 'react';
import {
  createStaticReadableStream,
  normalizePostponed,
  renderStaticHTMLWithLifetime,
  resumeAndPrerender,
  type PostponedState,
  type StaticRenderOptions,
  type StaticResult,
} from './static-core';

export type { StaticRenderOptions, StaticResult, PostponedState };

export async function prerender(
  element: ReactNode,
  options?: StaticRenderOptions
): Promise<StaticResult> {
  const { html, postponed, releaseLifetime } =
    await renderStaticHTMLWithLifetime(element, options);
  return {
    postponed: normalizePostponed(postponed),
    prelude: createStaticReadableStream(html, releaseLifetime),
  };
}

export { resumeAndPrerender };

export default {
  prerender,
  resumeAndPrerender,
};
