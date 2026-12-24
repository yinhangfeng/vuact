/// <reference types="node" />
import { Readable } from 'node:stream';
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

export async function prerenderToNodeStream(
  element: ReactNode,
  options?: StaticRenderOptions
): Promise<{
  postponed: PostponedState | null;
  prelude: NodeJS.ReadableStream;
}> {
  const { html, postponed, releaseLifetime } =
    await renderStaticHTMLWithLifetime(element, options);
  const prelude = new Readable({
    read() {},
  });
  prelude.once('end', releaseLifetime);
  prelude.once('close', releaseLifetime);
  prelude.push(html);
  prelude.push(null);
  return { postponed: normalizePostponed(postponed), prelude };
}

export { resumeAndPrerender };

export default {
  prerender,
  prerenderToNodeStream,
  resumeAndPrerender,
};
