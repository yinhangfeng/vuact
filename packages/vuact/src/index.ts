import { nextTick } from 'vue';
import * as React from './react';
export * from './react';
export * from './react-to-vue';
export { reactToVue as r2v } from './react-to-vue';
export * from './vue-to-react';
export { vueToReact as v2r } from './vue-to-react';
export * from './symbols';
export { createBaseElement, cloneAndReplaceKey } from './element';
export { elementToVNode } from './element-to-vnode';
export {
  ANCHORLESS_FRAGMENT_TYPE,
  isAnchorlessFragmentVNode,
  getFirstDomNode,
  getLastDomNode,
} from './anchorless-fragment';
export {
  beginHydrationIdScope,
  endHydrationIdScope,
  isHydratingIds,
} from './id-context';
export { vNodeToElement } from './vnode-to-element';
export { isVuactComponentInstance } from './utils/vuact';
export {
  useRenderContext,
  provideRenderContext,
  provideRendereContext,
} from './render-context';
export { nextTick };
export { withCapturedOwnerStack } from './capture-owner-stack';
export { injectActivityHidden } from './activity';
export { VuactSuspense } from './suspense';
export { VuactViewTransition } from './view-transition';
export {
  VuactFragment,
  type VuactFragmentHost,
  type CreateFragmentInstance,
} from './fragment';
export * from './scheduler';
export {
  type VuactConfig,
  globalConfig,
  useConfig,
  useConfigProvider,
} from './config';
export { setupRenderer } from './renderer';
export {
  isInTransition,
  getTransitionRunningCount,
  startTransitionWithCallback,
  addTransitionEndCallback,
  deferInTransition,
  addTransitionType,
  whenTransitionSuspenseSettled,
  hasPendingTransitionSuspense,
  getTransitionUpdateVersion,
  markTransitionUpdate,
  markViewTransitionUpdate,
} from './transition';
export { provideContext, injectContext, VueContextProvider } from './context';
export { lazyReactToVue } from './lazy';
export * from './use-vue-effect-scope';
export {
  domComponentsRegistry,
  documentSingletonComponents,
} from './dom-components';
export {
  getComponentStackFromVueInstance,
  getRootOptionsFromVueInstance,
} from './error-info';
export * from './vue-interop';
export type {
  ReactComponentRefType,
  ToVuactDefineComponent,
  ToVuactDefineComponentWithOptions,
  VuactComponentInternalInstance,
} from './types';

export default React;
