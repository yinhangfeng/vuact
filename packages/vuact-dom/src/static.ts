/// <reference types="node" />
import { Readable } from 'node:stream';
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

export async function prerenderToNodeStream(
  element: ReactNode,
  options?: StaticRenderOptions
): Promise<{ postponed: null; prelude: NodeJS.ReadableStream }> {
  const { html, releaseLifetime } = await renderStaticHTMLWithLifetime(
    element,
    options
  );
  const prelude = new Readable({
    read() {},
  });
  prelude.once('end', releaseLifetime);
  prelude.once('close', releaseLifetime);
  prelude.push(html);
  prelude.push(null);
  return { postponed: null, prelude };
}

export default {
  prerender,
  prerenderToNodeStream,
};
