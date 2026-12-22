/// <reference types="node" />
import { Readable } from 'node:stream';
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

export async function prerenderToNodeStream(
  element: ReactNode,
  options?: StaticRenderOptions
): Promise<{ prelude: NodeJS.ReadableStream }> {
  const html = await renderStaticHTML(element, options);
  const prelude = new Readable({
    read() {},
  });
  prelude.push(html);
  prelude.push(null);
  return { prelude };
}

export default {
  prerender,
  prerenderToNodeStream,
};
